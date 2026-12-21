# Plan — parametrización contable (P1): apertura/cierre sin códigos fijos (E1/E2), catálogo/cobertura de mapeos (E4) y validación de cuentas en maestros/asientos (E3/E9, T1214)

> **Estado (2026-12-21, mismo cierre).** **T1213 implementado**: E1, E2 y E4 de la auditoría T1212
> pasan a **resueltos**. **T1214 implementado en el mismo cierre** (solo backend): **E3/E9 pasan a
> resueltos** con el validador central `account-usage-validation.util.ts` aplicado a los maestros
> (categorías de activo, cuentas bancarias, tipos de retención y `contraAccountId` del alta de
> activo) y a los asientos manuales (`persistManualJournalEntry` y `POST/PATCH /journal-entries`).
> **E6–E8, E10–E17** siguen pendientes (incluida E17/C7: reporte de saldo de clearing); la
> **provisión estimada** sigue pendiente. **Sin schema, sin migración, sin cuentas nuevas y sin
> permisos nuevos**; el único cambio de datos de plantilla son **5 filas** nuevas en
> `DEFAULT_MAPPINGS_BO` (91 → **96** filas) y **3 `EntryType`** nuevos (47 → **50**).
>
> **Origen.** Auditoría independiente de T1212 (solo lectura,
> `%TEMP%\purchase-audit-fase2\audit-acct-report.md` §3 y §6): 33 familias de asientos automáticos,
> 17 excepciones **E1–E17** y 7 hallazgos **C1–C7** (+ C8). T1213 es el incremento P1 que saca los
> **últimos códigos fijos** de apertura/cierre (E1/E2) y hace **visible y creable** la
> parametrización contable (E4).
>
> **Guías y ledger.** Contabilidad: [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md)
> **§7.f** (T1213) y **§7.g** (T1214) nuevas, §7.e.6/§7.e.8 actualizadas; parametrización:
> [`guia-parametrizacion-cuentas.md`](../guides/guia-parametrizacion-cuentas.md) **§2.6/§2.7/§9/§10**;
> manuales: [`03-contabilidad-e-impuestos.md`](../user-manual/03-contabilidad-e-impuestos.md)
> §2.3–2.5 y [`11-contabilidad-y-reportes.md`](../user-manual/11-contabilidad-y-reportes.md) §2.4/§3/§6;
> flujos: [`FLUJOS_DOCUMENTOS.md`](../guides/FLUJOS_DOCUMENTOS.md) §4 y
> [`matriz-flujos.md`](matriz-flujos.md) **§7.10**; ledger: [`AUDIT.md`](../../AUDIT.md) **T1213**;
> CHANGELOG backend **#122** y frontend **#137**.

---

## 0. Resumen ejecutivo

| Pieza | Hallazgo de la auditoría T1212 | Estado tras T1213 | Dónde se ve |
|---|---|---|---|
| **E1** | Apertura de inventario contra el código fijo `3.1.4.01.001` (409 si el plan no lo tiene) | **RESUELTO**: fila `OPENING_BALANCE / INVENTORY_OPENING`; fallback legado por código; sin cuenta → **400 accionable** (antes 409) | §2.3; guía de parametrización §2.6 |
| **E2** | Cierre/apertura de ejercicio con códigos fijos `3.1.3.02.001/002`; en apertura la pata del resultado se **omitía en silencio** y luego fallaba «no balancea» | **RESUELTO**: filas `OPENING_BALANCE / RETAINED_EARNINGS`, `OPENING_BALANCE / ACCUMULATED_LOSS`, `YEAR_CLOSING / RETAINED_EARNINGS`, `YEAR_CLOSING / ACCUMULATED_LOSS`; fallback legado; **400 accionable** si falta | §2.4–§2.5; guía de parametrización §2.6 |
| **E4** | `coverage` solo recorría roles de artículo; la pantalla solo dibujaba placeholders de `STOCK_ENTRY/EXIT/ADJUSTMENT` y dejaba documentos inalcanzables | **RESUELTO**: catálogo dinámico por documento (`GET /account-mappings/document-entry-types`), `coverage` extendido (`documentos[]`, `maestros[]`, resúmenes y faltantes), tarjeta **«Cobertura de parametrización»** y placeholders creables en `/account-mappings` | §3; guía de parametrización §2.7 |
| **E3 / E9** | Cuentas de maestros leídas «en crudo» y `persistManualJournalEntry` sin validar cuentas | **RESUELTO EN T1214** (mismo cierre, backend): validador central `account-usage-validation.util.ts` en `asset-categories`, `banks`, `withholding-taxes`, `contraAccountId` del alta de activo y en `persistManualJournalEntry` / `POST/PATCH /journal-entries` | §7; guía §10 |
| **E6–E8 / E10–E17** | Huecos de validación, rol muerto `ICE_EXPENSE`, sin reporte de saldo de clearing | **PENDIENTES — no tocados por T1213/T1214** | §6; guía §10 |
| **Provisión estimada** | Devengo/variación al recibo; G2 automática | **PENDIENTE** (decisión contable del usuario, §7.d.6) | `ACCOUNTING_ENTRIES_GUIDE.md` §7.d.6/§7.e.8 |
| **Reporte de saldo de clearing** (C7/E17) | Conciliación guiada del saldo de tránsito | **PENDIENTE** | `ACCOUNTING_ENTRIES_GUIDE.md` §7.e.8 |

**Lo que gana el usuario.** Las cinco cuentas de apertura/cierre se configuran en **Configuración →
Mapeos contables** (pestaña **General**), con el mismo patrón que el resto de mapeos: una fila
activa manda; si no hay fila activa, el motor conserva el comportamiento anterior por **código
legado**; si no hay ninguna, el error dice **qué fila, qué código legado y qué pantalla** tocar. La
pantalla de Mapeos publica **todos** los documentos y roles que el motor espera —incluso los que no
tienen fila— y una tarjeta de **cobertura** de solo lectura dice qué falta por mapear y qué maestros
tienen cuentas sin configurar.

**Lo que NO cambia.** El resto del asiento de apertura (Dr Inventario por jerarquía del artículo,
balance, período, exclusiones T149/T121, idempotencia), el cierre (cuentas de resultado, D2,
idempotencia), el clearing de T1212, la determinación de cuentas y todos los demás huecos.

---

## 1. Contexto, alcance y no-alcance

### 1.1 Lo que pedía la auditoría (§6, P1)

1. Sacar los códigos fijos de apertura/cierre a parametrización (E1/E2).
2. Validar las cuentas de los maestros que hoy se leen en crudo (E3/E9).
3. Extender la cobertura de parametrización y publicar los roles esperados por documento (E4).
4. Reporte de saldo de clearing (C7/E17) — **no** entra en T1213.

**T1213 toma 1 y 3** (E1/E2/E4). **T1214, en el mismo cierre, toma 2** (E3/E9); el punto 4
(reporte de saldo de clearing, C7/E17) sigue pendiente. **E3/E9 no se implementan en T1213** (sí en
T1214, §7) y **E6–E8/E10–E17 siguen pendientes**. La **provisión estimada** sigue siendo una
decisión contable pendiente del usuario, no un bug ni un olvido.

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
> `persistManualJournalEntry` y `POST/PATCH /journal-entries`. Detalle en **§7**. **No** toma E13
> (indicador de impuesto al guardar): sigue pendiente.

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

**Cierre (root):** pre-push BE **427 suites / 5.977 tests PASS** (178,19 s; `root-be-push-t1213.log`; auditorías + `typecheck:all` + `lint:ci` 0/0; origin = deploy), pre-push FE **Karma 5.665 SUCCESS** y bundle **158,6 / 2.338,3 kB** (techos 163 / 2345; `root-fe-push-t1213.log`; sin subir techo); UAT `erp_uat2` sin migración nueva (138 finalizadas / 139 filas, 1 `rolled_back` histórica) + smoke de lectura: catálogo 20/96, cobertura **89 MAPEADO + 5 LEGADO + 2 FALTAN** (`FIXED_ASSET/DISPOSAL_GAIN` y `DISPOSAL_LOSS`) y maestros 13/15 (`indicadoresImpuesto` 2/4: `IVA13`, `IVA13SIN`), report `notes=6`/`revaluationDelta=0`/`projects=1`, API :3000 pid 20876 y FE :4200 pid 12548, sin mutar datos; on-prem demo **b.36** (:4300, 339 s; `SaleInvoice=1`; migración 138/138; catálogo 20/96, 91 MAPEADO + 5 LEGADO + 0 FALTAN, maestros 28/29, report `notes=6`/`revaluationDelta=0`/`projects=0`) y TLS **b.37** (:8443, 92 s; `SaleInvoice=2`; migración 138/138; health 200; smoke autenticado no ejecutado: las credenciales por defecto no son válidas en ese stack), `ci:local` **13 pasos en verde** (ver `root-push-t1213.log`); BE `c87ec3c2` (impl. `e79a858a`; origin = deploy), FE `6acfd629` (impl. `869d6303`; origin). Hashes: backend **`c87ec3c2`** (impl. `e79a858a`), frontend **`6acfd629`** (impl. `869d6303`), raíz **`PENDIENTE_HASH_ROOT`**.

**Gates de documentación (raíz):** `npm run audit:encoding:check`, `npm run audit:agents-figures`,
`git diff --check` — resultado al cierre (ver reporte de `docs-t1213` y `AUDIT.md` T1213).

---

## 6. Próximos pasos (no implementados en T1213/T1214)

1. **E3/E9 — implementado en T1214 (§7)**, en el mismo cierre (backend, CHANGELOG **#123**):
   validador central `account-usage-validation.util.ts` en `asset-categories`, `banks`,
   `withholding-taxes`, `contraAccountId` del alta de activo y en los asientos
   (`persistManualJournalEntry` y `POST/PATCH /journal-entries`). No repetir como pendiente.
2. **E6–E8, E10–E17**: ajuste de inventario DECREASE (validar capturada contra
   `INVENTORY_OFFSET_EXIT`), ensamblaje, revalorización G2, extracto, conciliación, cobros a cuenta,
   indicador de impuesto al guardar (E13), FX global, `ICE_EXPENSE` (rol muerto), drift de
   comentarios (E16).
3. **E17/C7 — reporte de saldo de clearing**: débitos FCP/FRC − créditos PDE/NC, por tipo/cuenta y
   documentos; hoy se concilia por el mayor.
4. **Provisión estimada / devengo y variación** (`accrualAccountId` + `varianceAccountId` por tipo;
   estimado al recibo, ajuste contra el real, G2 automática si se pide): decisión contable pendiente
   del usuario, no un bug (`ACCOUNTING_ENTRIES_GUIDE.md` §7.d.6).
5. **Mantenimiento documental**: `docs/guides/guia-implementacion-configuracion.md` y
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

## 8. Enlaces

- Auditoría T1212: `%TEMP%\purchase-audit-fase2\audit-acct-report.md` §3 (E1/E2/E4) y §6 (P1).
- Matriz de fuentes y estado E1–E17/C1–C8:
  [`guia-parametrizacion-cuentas.md`](../guides/guia-parametrizacion-cuentas.md) **§9–§10**.
- Contabilidad: [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) **§7.f**
  (T1213) y **§7.g** (T1214).
- Manuales: [`03-contabilidad-e-impuestos.md`](../user-manual/03-contabilidad-e-impuestos.md) §2.3–2.5;
  [`11-contabilidad-y-reportes.md`](../user-manual/11-contabilidad-y-reportes.md) §2.4/§3/§6.
- Flujos: [`FLUJOS_DOCUMENTOS.md`](../guides/FLUJOS_DOCUMENTOS.md) §4;
  [`matriz-flujos.md`](matriz-flujos.md) §7.10.
- Ledger: [`AUDIT.md`](../../AUDIT.md) **T1213** y **T1214**; CHANGELOG backend **#122** (T1213),
  frontend **#137** (T1213) y backend **#123** (T1214).
- Planes que continúan aquí: [`plan-importacion-f3.md`](plan-importacion-f3.md) §20,
  [`plan-compras-importacion-fase4.md`](plan-compras-importacion-fase4.md) §10,
  [`plan-g1-precio-entrega.md`](plan-g1-precio-entrega.md) §13.12 (nota breve en cada uno).
