# Plan — Fase 4 del flujo de compras / importación: informe «Importación por proyecto» (T1207; lectura F4 × G2 en T1211)

> **Estado:** implementada, testeada y documentada el **2026-12-20** (pedido del usuario: «continuemos
> con lo que indiques», tras recomendar F4 al cerrar la Fase 3 / T1206). **Backend
> `baac6a6f`** · **frontend `45094039`** · **raíz `9c875f3`**
> (hashes a completar por el commit de cierre). **Sin migración ni cambio de schema; sin asientos
> contables nuevos.** **Playwright F4:** **2 passed (10,9 min; `auth.setup` + 1 caso)** en
> `pw-f4report-ui-1.log`, con `erp_test` restaurada (huella idéntica `326586f3efef` en 227 tablas).
> **Actualización T1211 (2026-12-21) — enganche de lectura F4 × G2 (ver §9).** El informe incorpora
> las revalorizaciones **G2 `APPLIED` del período** sobre los pares (artículo, almacén) que tocan
> los PDE del proyecto: `summary.revaluationDelta`, `projects[].revaluationDelta`,
> `projects[].revaluations[]` e `items[].revaluationDelta`; tarjeta **«Revalorizaciones G2
> (período)»**, columna **«Revaloriz. G2»**, sección **«Revalorizaciones G2 del período»** en el
> detalle, CSV y `notes` (**6** notas). `revaluationDelta` es **informativa**: no se suma a
> `inventoryValue` ni altera `landedInInventory`, `expenseTotalBase`, `capitalizedTotal` ni
> `cogsTotal`; puede ser negativa. **Sin generación automática de G2 desde el PDE, sin migración,
> sin cambio de schema y sin cambios contables.** **Backend `47fb44a5`** · **frontend
> `2fbcbef5`** · **raíz `PENDIENTE_HASH_ROOT`**; **cierre verificado (root):** pre-push BE **421 suites / 5.775 tests PASS** (141,11 s; `root-be-push-t1211.log`), pre-push FE **Karma 5.644 SUCCESS** y bundle **158,6 / 2.334,5 kB** (`root-fe-push-t1211.log`); UAT `erp_uat2` sin migración nueva + smoke (`revaluationDelta` 0, `revaluations` [], `notes` 6, totales PDE intactos); on-prem demo **b.32** / TLS **b.33** sanos con conteos idénticos; `ci:local` **13/13**; **Playwright F3.3: 4 passed (7,9 min)**, `pw-f33-run1.log`, §4.5).
> **Antecedentes:** [`plan-g1-precio-entrega.md`](plan-g1-precio-entrega.md) §7/§13.3 (F4) y
> [`plan-compras-importacion-fase2.md`](plan-compras-importacion-fase2.md),
> [`plan-compras-importacion-fase3.md`](plan-compras-importacion-fase3.md) §7 (límite F4).
> **Evidencia:** `%TEMP%\purchase-audit-fase2\` (`be-f4report-e2e-20261220-154546.log`,
> `be-f4report-e2e-final-20261220-160721.log`, `be-f4report-e2e-final-20261220-162028.log`,
> `be-f4report-unit-20261220-1600.log`,
> `be-f4report-unit-final-20261220-1615.log`, `pw-f4report-ui-1.log`) y `%TEMP%\`
> (`fe-f4-karma-3.log`, `fe-f4-build.log`, `fe-f4-lint.log`, `fe-f4-audit-ci-3.log`,
> `fe-f4report-tsc-app-20261220-1600.log`, `fe-f4report-tsc-spec-20261220-1600.log`).

---

## 0. Resumen para decidir (leer primero)

| Pedido / decisión | Qué quedó implementado | Evidencia |
|---|---|---|
| **Informe «Importación por proyecto»** (F4 del plan G1; el pendiente visible que dejaron las Fases 1–3) | **Backend:** `GET /reports/purchase-imports-by-project` (`reports:view`; filtros `from?`, `to?`, `projectId?`, `branchId?`) devuelve `{ filters, generatedAt, summary, projects[], notes[] }`. **Frontend:** card **«Importación por Proyecto»** en **Informes** (entre Compras y Rentabilidad), ruta `/reports/purchase-imports`, filtros Desde/Hasta/Proyecto, botón **Generar** (sin autoload), **Exportar CSV**, tarjetas de resumen, tabla por proyecto con detalle seleccionable y notas | E2E backend **4/4** en el árbol final (`be-f4report-e2e-final-20261220-162028.log`); unit backend **22/22**; Karma **16/16**; Playwright F4 **2 passed** (`auth.setup` + 1 caso; §4.3) |
| **T1211 — F4 × G2 (lectura)** | **Backend:** `GET /reports/purchase-imports-by-project` agrega `summary.revaluationDelta`, `projects[].revaluationDelta`, `projects[].revaluations[]` (`PurchaseImportRevaluationRow`) e `items[].revaluationDelta`; G2 `APPLIED` del período (`StockRevaluation.date` dentro de `from/to`; si se filtra `branchId`, de esa sucursal; sin filtro, todas) atribuidas por **par (artículo, almacén)**; `notes` pasa a **6**. **Frontend:** tarjeta «Revalorizaciones G2 (período)», columna «Revaloriz. G2» en proyectos y artículos, sección «Revalorizaciones G2 del período» en el detalle (Código G2, Fecha, Motivo, Artículo, Almacén, Cantidad, Ajuste con signo), notas del backend y CSV con `revaluationDelta` + sección G2. **Es solo lectura informativa** | §9; unit BE **28/28**; E2E G2 **2/2 PASS** (suite 42,805 s / jest 44,232 s; `be-f4g2-e2e-g2-final.log`); regresión E2E **4/4** (suite 47,671 s / jest 49,545 s; `be-f4g2-e2e-regresion-final.log`); Karma FE **21/21** (`fe-f4g2-karma-focal.log`); `ng build` OK (61,851 s); §4.5, §9.5 |
| **¿Qué significa cada número?** | **Gastos** = `expenseTotalBase`; **capitalizado** = `capitalizedTotal`; **COGS** = `cogsTotal`; **landed en existencia** = estimación por línea de costo `allocatedToInventory × min(1, max(0, stockPhysical) / quantity)`; **existencia valorizada** = stock **actual** de los pares únicos `(itemId, warehouseId)` del proyecto: `Stock.stockPhysical × Stock.avgCost`; el `summary.inventoryValue` **deduplica** pares entre proyectos (la fila de proyecto puede solaparse y lo aclara `notes`). **G2 (T1211):** `revaluationDelta` es informativa (G2 `APPLIED` del período por par; **no se suma** a la existencia valorizada; §9) | §2.2, §2.3, §9; `notes` de la respuesta; E2E caso (1); E2E G2 |
| **¿Qué documentos entran?** | **Solo PDE `APPLIED`**. Los `DRAFT` y `CANCELLED` **no suman** y se informan en `summary.draftsIgnored` / `summary.cancelledIgnored` (con el **mismo** filtro de fecha/proyecto/sucursal); la pantalla muestra un aviso cuando son > 0 | E2E caso (2); §2.1 |
| **Fechas y moneda** | Los bordes `from`/`to` son **días del tenant** (`AAAA-MM-DD`) y se anclan a la zona del tenant (`tenantDateRange` sobre `LandedCost.date`); la salida `date`/`postingDate` es date-only `AAAA-MM-DD` (`postingDate` con `postingDay`: una medianoche UTC exacta —el alta con un payload de día— conserva el día escrito; otro instante se lee en la zona del tenant); los importes van en **moneda base** (la pantalla los rotula «Bs») y `expenseTotalBase = capitalizedTotal + cogsTotal` por PDE | E2E caso (3); unitarios de filtros; §2.1 |
| **Pruebas** | T1207: backend unit `purchase-import-report.service.spec.ts` **22/22**; E2E `purchase-import-report.e2e-spec.ts` **4/4 PASS** (70,2 s; aislada previa 66,2 s; **árbol final 78,8 s**); FE Karma focal **16/16**, `tsc` app/spec 0, `ng build` de producción, `ng lint` y `audit:ci` verdes; Playwright F4 **2 passed** (`auth.setup` + 1 caso; 10,9 min). **T1211:** unit BE **28/28** (23 previos + 5 G2); E2E G2 **2/2 PASS**; regresión **4/4**; Karma FE **21/21**; Playwright F3.3 **4 passed (7,9 min)** (`pw-f33-run1.log`); §4.5 y §9.5 | §4; §9.5 |

**Lo que NO se hizo (declarado en T1207):** **enganche con G2** (revalorización de inventario) ni
revalorización propia; **imputación exacta por proyecto** (la existencia valorizada es el stock
actual de los pares tocados y puede incluir otros orígenes / solaparse entre proyectos);
**migración, cambio de schema o asientos nuevos** (el informe es de **solo lectura** sobre documentos
ya costeados); **filtro de sucursal en la UI** (el endpoint acepta `branchId`, la pantalla no lo
expone); F3 (origen Factura de Compra, lotes/serie, dimensiones por línea de gasto, import/export de
tipos). **Actualización T1208:** F3.1 (visibilidad contable del PDE, dimensiones por línea de gasto,
CSV de tipos) quedó implementada después — ver [`plan-importacion-f3.md`](plan-importacion-f3.md).
**Actualización T1209:** F3.2 (origen **Factura de Compra directa**, almacén transitorio operativo,
asiento preliminar estándar y 2 vs 3 líneas) quedó implementada después — ver
[`plan-importacion-f3.md`](plan-importacion-f3.md) §10–§14; el informe F4 suma
`purchaseInvoiceId/purchaseInvoiceCode` y la columna/CSV «Origen». **Actualización T1210:** F3.3
(costeo por **lote/serie**) quedó implementada después — ver el mismo plan §17–§18.
**Actualización T1211:** el **enganche de lectura** con G2 quedó implementado (§9); siguen **sin**
generación automática de G2 desde el PDE, sin revalorización propia, sin imputación exacta por
proyecto, sin migración/schema y sin cambios contables; el **Playwright de F3.3** se agregó en T1211
(`landed-cost-f33-ui.spec.ts`, §4.5) y **corrió** en T1211: **4 passed (7,9 min)** (`pw-f33-run1.log`). La
**decisión contable pendiente** de cuenta de tránsito/clearing o provisión estimada sigue **no
implementada** (decisión del usuario, no un bug: §9.6 y `ACCOUNTING_ENTRIES_GUIDE.md` §7.d).

---

## 1. Contexto y alcance

La Fase 1 (T1204) corrigió el Precio de Entrega (PDE), la Fase 2 (T1205/T1205b) lo llevó al mapa y
automatizó los gastos del proyecto, y la Fase 3 (T1206) congeló su ciclo de vida. El plan G1 dejaba
**F4 (P2)** como pendiente: un **informe «Importación por proyecto»** que mostrara, por **Proyecto /
código de importación**, **gastos vs capitalizado a inventario vs COGS vs existencia valorizada**.

**Decisión de producto.** El informe es una **lectura agregada** de lo que ya está aplicado (no crea
documentos, no revaloriza, no contabiliza). Para que los números sean confiables y no prometan más de
lo que hay, publica con la respuesta **notas** (`notes`) que explican las definiciones y los límites:
solo `APPLIED`; existencia valorizada actual (puede solaparse); landed en existencia como
**estimación**; moneda base y origen del PDE; y, desde **T1211 (sexta nota)**, las revalorizaciones
G2 del período: atribución por par, no aditividad, solapamiento, `APPLIED` y `CANCELLED` excluidas.
En T1207 eran cuatro notas; T1209 sumó la del origen (5) y T1211 la de G2 (6).

**Alcance:** backend (`src/reports/purchase-import-report.service.ts`, DTO, controller y module de
`reports`, spec unitario y E2E) y frontend (`pages/reports/purchase-import-report/*`, servicio, ruta,
card del menú de Informes, Karma y Playwright de UI). **Sin schema, migración ni cambios contables.**
**T1211** amplía ese mismo servicio y esa pantalla con la **lectura** de G2 (`StockRevaluationItem`
`APPLIED` del período; ver §9) y agrega `test/purchase-import-report-g2.e2e-spec.ts`; **sin
migración, sin schema y sin asientos nuevos**.

---

## 2. Backend

### 2.1 Endpoint y contrato

`GET /reports/purchase-imports-by-project` — hereda `@RequirePermission('reports', 'view')` del
`ReportsController` (401 sin sesión; 403 si el usuario no tiene el permiso; 200 para el admin).

**Filtros (query, DTO `PurchaseImportReportFiltersDto`):**

| Filtro | Tipo | Regla |
|---|---|---|
| `from?` | día `AAAA-MM-DD` del tenant | `@IsTenantDay`; la cadena vacía equivale a «sin filtro»; se ancla con `tenantDateRange(from, to, timeZone)` sobre `LandedCost.date` y, desde T1211, sobre `StockRevaluation.date` para la lectura G2; un día inexistente responde **400** con el valor en el mensaje (no filtra en silencio un rango vacío) |
| `to?` | día `AAAA-MM-DD` del tenant | igual que `from`; ambos son **inclusivos** |
| `projectId?` | entero ≥ 1 | acota `LandedCost.projectId` (aplica también a los contadores de ignorados); **no** filtra G2 (G2 no tiene proyecto: la atribución es por par) |
| `branchId?` | entero ≥ 1 | acota `LandedCost.branchId` (la sucursal **del PDE**) y, desde T1211, `StockRevaluation.branchId` (la sucursal de la G2); opcional, **no** obliga a nada; sin filtro, entran todas las sucursales |

La zona horaria sale de `SettingsService.getAll(tenantId)` (`timeZone || 'America/La_Paz'`). Los
límites del día se anclan a la zona del **tenant**, no a la del proceso.

**Respuesta:**

```jsonc
{
  "filters": { "from": "AAAA-MM-DD | null", "to": "AAAA-MM-DD | null", "projectId": 1, "branchId": null },
  "generatedAt": "ISO-8601",
  "summary": {
    "projectCount": 0, "pdeCount": 0,
    "expenseTotalBase": 0, "capitalizedTotal": 0, "cogsTotal": 0,
    "landedInInventory": 0, "inventoryValue": 0,
    "revaluationDelta": 0,
    "draftsIgnored": 0, "cancelledIgnored": 0
  },
  "projects": [ /* una fila por proyecto o «Sin proyecto» */ ],
  "notes": [ /* 6 advertencias */ ]
}
```

- **Resumen:** `projectCount`, `pdeCount`, `expenseTotalBase`, `capitalizedTotal`, `cogsTotal`,
  `landedInInventory`, `inventoryValue`, `revaluationDelta` (T1211), `draftsIgnored`,
  `cancelledIgnored`.
- **Fila de proyecto:** `projectId`, `projectCode`, `projectName`, `pdeCount`, `pdeCodes[]`,
  `expenseTotalBase`, `capitalizedTotal`, `cogsTotal`, `landedInInventory`, `inventoryValue`,
  `revaluationDelta` (T1211), `revaluations[]` (T1211), `items[]`, `pdes[]`.
  - `projectId = null` agrupa los PDE aplicados **sin proyecto** («Sin proyecto», al final).
  - `projectCode` sale de `LandedCost.projectCode` o, si falta, del maestro `Project.code`;
    `projectName` del maestro. El grupo se arma por `projectId` (no por código).
- **`pdes[]`** (solo `APPLIED`): `id`, `code`, `status: 'APPLIED'`, `date` (día del tenant del
  documento), `postingDate` (día contable: una medianoche UTC exacta —como la que deja el alta con
  un payload `AAAA-MM-DD`— se interpreta como el día escrito; cualquier otro instante se lee en la
  zona del tenant; helper `postingDay`), `appliedAt` (instante ISO o `null`),
  `projectId`/`projectCode`, `receiptId`/`receiptCode`, `supplierId`/`supplierName`, `currency`,
  `exchangeRate`, `expenseTotal`, `expenseTotalBase`, `capitalizedTotal`, `cogsTotal`,
  `landedInInventory` y `expenses[]`.
  - **`expenses[]`:** `id`, `lineNum`, `accountId`, `accountCode`, `accountName`, `description`,
    `amount`, `amountBase`, `currency`, `allocationMethod`, `expenseTypeId`, `expenseTypeName`,
    `purchaseInvoiceId`, `purchaseInvoiceCode`.
- **`items[]`** (pares artículo/almacén del proyecto): `itemId`, `itemCode`, `itemName`,
  `warehouseId`, `warehouseCode`, `warehouseName`, `receivedQty` (Σ `LandedCostItem.quantity`),
  `qtyOnHand` (`Stock.stockPhysical` actual), `avgCost` (`Stock.avgCost` actual), `inventoryValue`,
  `revaluationDelta` (T1211: Σ G2 del par en el proyecto; 0 si no hay),
  `allocatedToInventory` (Σ `LandedCostItem.allocatedToInventory`), `landedInInventory`.
- **`revaluations[]`** (T1211; `PurchaseImportRevaluationRow`; solo `APPLIED` del período):
  `stockRevaluationId`, `code`, `date` (`AAAA-MM-DD` del tenant, de `StockRevaluation.date`),
  `reason`, `itemId`, `itemCode`, `itemName`, `warehouseId`, `warehouseCode`, `warehouseName`,
  `quantityOnHand` (existencia del par al momento de revaluar), `deltaValue` (con signo, moneda base,
  centavos). `[]` si no hay G2 para los pares del proyecto. Se **atribuye por par**
  `(itemId, warehouseId)` porque G2 no tiene proyecto: si dos proyectos comparten par, la misma G2
  aparece en ambas filas. Orden: `date` asc, `code` asc, `lineNum` asc, `id` asc. No publica
  `postingDate` ni `status` (solo `APPLIED`).
- `appliedAt` es instante; `date` y `postingDate` son **date-only** `AAAA-MM-DD` (el `postingDate`
  guarda el día que se escribió: una medianoche UTC exacta no se corre al día anterior en La Paz).
  Todos los importes y
  cantidades se publican como **números** (no strings); los importes se redondean a centavos y las
  cantidades/tasa hasta 6 decimales.

**Orden estable (sin depender del locale del proceso):** PDE por `date` asc, `id` asc; gastos por
`lineNum`, `id`; proyectos por `projectCode` ascendente con «Sin proyecto» al final; artículos por
`itemCode`, `warehouseCode`, `itemId`, `warehouseId`; `revaluations[]` por `date` asc, `code` asc,
`lineNum` asc, `id` asc.

**`notes` (6 advertencias de la raíz, viajan en la respuesta y la pantalla las muestra):**

1. Solo se incluyen PDE `APPLIED`; borradores y anulados no suman y se informan en
   `summary.draftsIgnored` / `summary.cancelledIgnored`.
2. La **existencia valorizada** (`inventoryValue`) es el stock **actual** de los artículos/almacenes
   tocados por los PDE aplicados del proyecto (`stockPhysical × avgCost`, moneda base). Puede incluir
   existencias de otros orígenes y **solaparse entre proyectos**: en `summary.inventoryValue` cada par
   artículo/almacén se cuenta **una sola vez**.
3. El **landed en existencia** (`landedInInventory`) es una **estimación** proporcional a la
   existencia actual: por cada línea de costo, `allocatedToInventory × min(1, max(0, stockPhysical) /
   quantity)`, 0 si `quantity <= 0`. Con otras recepciones del mismo artículo/almacén es aproximada.
4. Los importes están en **moneda base** del tenant y por PDE `expenseTotalBase = capitalizedTotal +
   cogsTotal`. (T1211 quitó de esta nota la frase «No incluye enganche con G2»; la definición de G2
   vive en la nota 6.)
5. El **origen** del Precio de Entrega puede ser una recepción (`receiptId`/`receiptCode`) o una
   Factura de Compra directa sin recepción (`purchaseInvoiceId`/`purchaseInvoiceCode`, T1209); el
   campo que no aplica viaja en `null`.
6. **Revalorizaciones G2** (`revaluationDelta` y `revaluations`, T1211): se incluyen las
   `StockRevaluation` **`APPLIED`** cuya fecha (`StockRevaluation.date`) cae en el rango `from/to` y,
   si se filtra `branchId`, de esa sucursal; las **`CANCELLED`** quedan excluidas. G2 no tiene
   proyecto: se atribuye por el par (artículo, almacén) de los PDE aplicados del proyecto y puede
   solaparse entre proyectos (en `summary.revaluationDelta` cada par se cuenta una sola vez).
   `inventoryValue` ya refleja estas revalorizaciones en `avgCost`; `revaluationDelta` es informativa
   y no se suma a `inventoryValue` ni modifica `landedInInventory`, `expenseTotalBase`,
   `capitalizedTotal` ni `cogsTotal`.

### 2.2 Definiciones y reglas de cálculo

| Métrica | Fórmula / origen | Advertencia publicada |
|---|---|---|
| **Gastos** `expenseTotalBase` | Σ de `LandedCost.expenseTotalBase` de los PDE `APPLIED` (moneda base) — por PDE y por proyecto; en el resumen, Σ de proyectos | `expenseTotalBase = capitalizedTotal + cogsTotal` por PDE; `expenseTotal` es el total en la moneda del documento (solo en el PDE) |
| **Capitalizado** `capitalizedTotal` | Σ de `LandedCost.capitalizedTotal` (lo que fue al costo del inventario) | moneda base |
| **COGS** `cogsTotal` | Σ de `LandedCost.cogsTotal` (la parte ya vendida) | moneda base |
| **Landed en existencia** `landedInInventory` | **Estimación por línea de costo** `LandedCostItem`: `allocatedToInventory × min(1, max(0, stockPhysical) / quantity)`; 0 si `quantity <= 0` (o si `allocatedToInventory <= 0` / no hay stock). Se **redondea por línea** (`Money.mulMoney`) y se suma en `Decimal`: así proyecto = Σ artículos y resumen = Σ proyectos, al céntimo | «estimación»; depende de la existencia **actual** del par y es aproximada si hay otras recepciones del mismo artículo/almacén |
| **Existencia valorizada** `inventoryValue` | Stock **actual** de los pares únicos `(itemId, warehouseId)` tocados por los PDE aplicados: `Stock.stockPhysical × Stock.avgCost` (a centavos; 0 si no hay fila de `Stock`). La fila de proyecto suma sus pares; el `summary` **deduplica** los pares compartidos entre proyectos | puede incluir existencias de otros orígenes y **solaparse** entre filas de proyecto; el resumen cuenta cada par una vez |
| **Revalorización G2** `revaluationDelta` (T1211) | Σ de `StockRevaluationItem.deltaValue` (con signo, moneda base, centavos) de las G2 `APPLIED` del período sobre los pares del proyecto (`StockRevaluation.date` dentro de `from/to`; `StockRevaluation.branchId` si se filtra; `CANCELLED` excluidas). Por proyecto = Σ `items[].revaluationDelta`; el `summary` **deduplica por par único** (como `inventoryValue`). Atribución **por par**: G2 no tiene proyecto | **Informativa**: no se suma a `inventoryValue` ni altera `landedInInventory`, `expenseTotalBase`, `capitalizedTotal` ni `cogsTotal`; puede ser **negativa**; se solapa entre proyectos que comparten par; `inventoryValue` sigue siendo stock actual × `avgCost` actual (refleja todas las G2 aplicadas hasta hoy, no solo las del rango) |
| **Filas G2** `projects[].revaluations[]` (T1211) | `StockRevaluationItem` + `StockRevaluation` + artículo/almacén; solo `APPLIED`; mismo rango de días tenant y filtro de sucursal; orden `date asc, code asc, lineNum asc, id asc` | puede haber varias filas del mismo documento; `[]` si no hay; no incluye `CANCELLED` ni `postingDate`/`status` |
| **PDE ignorados** `draftsIgnored` / `cancelledIgnored` | `count` de `LandedCost` en estado `DRAFT` / `CANCELLED` con el **mismo** filtro (`tenantId`, fecha, proyecto, sucursal). No suman en ningún total; ni su código ni su importe aparecen en `projects` | solo se cuentan |
| **Conteos** | `projectCount` = filas publicadas (incluido «Sin proyecto» si tiene PDE aplicados); `pdeCount` = PDE `APPLIED` agrupados | — |

**G2 (T1211) — definición honesta del alcance.** Es un **enganche de lectura** del informe, no una
revalorización: **no genera G2 ni asientos**, no imputa una G2 a un proyecto (la atribuye por par
`(itemId, warehouseId)`), no incluye G2 `CANCELLED`, no es una conciliación histórica completa y no
cambia la contabilidad. `revaluationDelta` mide el efecto de las G2 `APPLIED` **del período filtrado**
sobre los pares tocados por los PDE del proyecto; `inventoryValue` mide el stock actual a `avgCost`
actual (que ya incluye todas las revalorizaciones aplicadas hasta hoy, también las de fuera del rango
y las de ayer). Por eso **no** se suman: `inventoryValue ≠ inventoryValue_antes + revaluationDelta`,
y el resumen deduplica pares compartidos (el proyecto los repite). **No hay generación automática de
G2 desde el PDE** (fuera de T1211). Ver §9.

**Redondeo y consistencia.** El dinero se opera con `Decimal`/`Money` (`money`, `mulMoney`,
`roundMoney`, `sumMoney`); `.toNumber()` solo al serializar. `landedInInventory` se redondea **por
línea** y se suma; `inventoryValue` se calcula por par y se suma; `revaluationDelta` se redondea a
centavos por fila (`deltaValue`) y se acumula en `Decimal` por par (el `summary` deduplica pares; el
proyecto es la Σ de sus pares). El E2E de T1207 comprueba, con dos proyectos que comparten el mismo
par artículo/almacén, que:

- proyecto A: gastos 400 → capitalizado 120 + COGS 280; stock final 8 u @ 129,375;
  `landedInInventory = 120 × min(1, 8/10) = 96`; `inventoryValue = 8 × 129,375 = 1.035`;
- proyecto B: gastos 115 → capitalizado 115, COGS 0; `landedInInventory = 115 × min(1, 8/5) = 115`;
  `inventoryValue = 1.035` (el **mismo** par vale lo mismo en las dos filas);
- resumen: gastos 515, capitalizado 235, COGS 280, landed 211, **`inventoryValue` 1.035** (no 2.070:
  el par se cuenta una vez), `draftsIgnored: 1` (un PDE `DRAFT` del proyecto A), `cancelledIgnored: 0`.

El E2E de G2 (T1211) fija además que `revaluationDelta` **no** se suma a `inventoryValue`: con el
stock en 15 u y una G2 de ayer que dejó el `avgCost` en 125, el informe de hoy publica
`inventoryValue = 1.875` (15 × 125) y `summary.revaluationDelta = 150` (+300 de aumento −150 de
disminución de hoy); 1.875 **no** es 1.650 + 150. Ver §9.5.

### 2.3 Consultas y rendimiento

- Los PDE aplicados se leen en **una** consulta con `select` de relaciones (proyecto, proveedor,
  recepción, gastos con cuenta/tipo y líneas de costo con artículo/almacén): **sin N+1**.
- El `Stock` de todos los pares únicos se lee en **una** consulta (`OR` de pares, `take: pairs.size`,
  una fila como máximo por el `@@unique([tenantId, itemId, warehouseId])` de `Stock`).
- **G2 (T1211):** cuando hay pares, **una** consulta a `stockRevaluationItem.findMany` con
  `tenantId`, `OR` de los pares únicos y `stockRevaluation: { tenantId, status: APPLIED,
  date: dateRange (si from/to), branchId (si el filtro viene) }`; `select` acotado (ids, línea,
  cantidades, delta, artículo, almacén, código/fecha/motivo de la G2), `orderBy` por fecha/código de
  la G2 y `lineNum`/`id`, y **reordenamiento en memoria** con el mismo criterio (el contrato no
  depende del orden del join). **Sin `take`**: la cota es el conjunto de pares y el rango/sucursal
  del usuario (un `take` escondería G2 y publicaría un delta falso); está declarado con
  `// collection-caps-ok:` en el servicio (gate `audit:collection-caps`). Si no hay pares, **no** se
  consulta G2. Sin N+1.
- La consulta de PDE **no lleva `take`**: la cota es el filtro del usuario (rango + proyecto +
  sucursal) y un `take` escondería PDE del proyecto y publicaría totales falsos; está declarado con
  `// collection-caps-ok:` en el servicio (gate `audit:collection-caps`).
- `tenantId` está en **todas** las consultas; `DRAFT`/`CANCELLED` se cuentan con dos `count` en
  paralelo con el mismo `baseWhere`.

**Archivos backend:** `src/reports/purchase-import-report.service.ts` (servicio, definiciones,
`REPORT_NOTES` —6 notas— y `REVALUATION_SELECT`/`PurchaseImportRevaluationRow` de T1211),
`src/reports/dto/purchase-import-report.dto.ts`, `src/reports/reports.controller.ts` (+ endpoint),
`src/reports/reports.module.ts` (+ provider), `src/reports/purchase-import-report.service.spec.ts`
(**28** tests: 23 previos + 5 de G2), `test/purchase-import-report.e2e-spec.ts` (4 casos) y **nuevo**
`test/purchase-import-report-g2.e2e-spec.ts` (2 casos, T1211). **T1211 no cambia el DTO de filtros ni
el endpoint.**

---

## 3. Frontend

**Ruta y entrada:** `/reports/purchase-imports` (`REPORTS_ROUTES`, carga diferida de
`PurchaseImportReportComponent`). En **Informes** (`/reports`) hay una card **«Importación por
Proyecto»** (icono `truck`, `data-testid="report-card-purchase-imports"`), **entre Compras y
Rentabilidad**, con la descripción «Gastos, capitalizado, COGS y existencia valorizada por proyecto
(código de importación)».

**Pantalla (`pages/reports/purchase-import-report/`, OnPush, standalone, LUNA):**

- **Filtros:** **Desde** (`#pi-from`) y **Hasta** (`#pi-to`), tipo fecha; **Proyecto** (`#pi-project`,
  «Todos los proyectos» + `código — nombre`). El informe **no se carga solo**: se pide al pulsar
  **Generar** (en carga muestra «Cargando…»). Un rango invertido (`desde > hasta`) no consulta y avisa
  por toast. **Exportar CSV** está deshabilitado mientras no haya datos.
- **Resumen del período (tarjetas):** Gastos de importación, Capitalizado a inventario, COGS, Landed
  en existencia (est.), Existencia valorizada y, desde T1211, **Revalorizaciones G2 (período)**
  (`data-testid="purchase-import-g2-card"`; importe **con signo**: `+1.250,50`, `-80,00`, `0,00`;
  pista «Informativa · no se suma a la existencia valorizada») —todas en **Bs** con formato es-BO
  (`1.2-2`)—; meta con **PDEs aplicados**, **Proyectos** y **Generado** (fecha/hora del tenant);
  aviso
  `purchase-import-ignored` solo si `draftsIgnored` o `cancelledIgnored` > 0 («1 borrador ignorado»,
  «N PDEs anulados ignorados», sufijo «Solo se incluyen PDEs aplicados.»).
- **Tabla por proyecto:** Proyecto / Código importación («código — nombre» o «Sin proyecto»), PDEs
  («N · PDE-1, PDE-2»), Gastos (Bs), Capitalizado (Bs), COGS (Bs), Landed en existencia (est., Bs),
  Existencia valorizada (Bs), **Revaloriz. G2 (Bs)** (T1211, con signo) y acción **Ver detalle**; el
  click en la fila también selecciona. Se selecciona la primera fila al generar y se conserva la
  selección si sigue existiendo.
- **Detalle seleccionable:** título «Detalle: {proyecto}»; tablas **PDEs del proyecto** (Código,
  Fecha —con «Contab.: fecha» si difiere—, Recepción, Proveedor, Gastos, Capitalizado, COGS, Landed
  en exist. (est., Bs), Estado «Aplicado», Aplicado), **Gastos del proyecto** (Código PDE, Fecha,
  Cuenta, Descripción, Tipo de gasto, Factura, Reparto, Importe base (Bs)) y **Artículos y
  existencia** (Artículo, Almacén, Recibido, En existencia, Costo promedio (Bs), Valor existencia
  (Bs), Landed en existencia (est., Bs), **Revaloriz. G2 (Bs)** —celda
  `data-testid="purchase-import-item-g2"`—). Bajo la tabla de artículos, **T1211** agrega la sección
  **«Revalorizaciones G2 del período»** (`purchase-import-g2-title`, tabla `purchase-import-g2-table`):
  Código G2, Fecha, Motivo, Artículo (nombre + código), Almacén, Cantidad y Ajuste (Bs con signo);
  filas `purchase-import-g2-row`; estado vacío explícito `purchase-import-g2-empty` («Sin
  revalorizaciones G2 en el período para los pares del proyecto»); pie **Total G2 del proyecto**
  (`purchase-import-g2-total`) solo si hay filas. Notas «Notas del informe» bajo la tabla (las **6**
  que envía el backend; la pantalla no hardcodea las viejas).
- **Estados:** `loading` en la tabla, **vacío** («Sin datos» antes de generar; «Sin importaciones en
  el período» tras generar sin PDE), **error** persistente en la tabla con reintento y toast («No se
  pudo cargar el informe de importación por proyecto…»), y descarte de respuestas tardías por
  secuencia de petición.
- **Formato:** importes con `formatNumber(..., locale, '1.2-2')`, cantidades `1.0-6`, fechas
  date-only `dd/MM/yyyy` (se formatean sin convertir zona), `appliedAt` con la zona del tenant.

**Exportar CSV (`importacion-por-proyecto-AAAA-MM-DD.csv`):** usa `downloadCsv` (BOM UTF-8,
separador `;`, CRLF; la fecha del nombre es la local del navegador). Antes de la tabla fija tres
líneas: «Resumen de importación por proyecto (importes base en Bs)», «La existencia valorizada puede
solaparse entre proyectos; landed en existencia es una estimación.» y, desde T1211, «La
revalorización G2 es informativa: no se suma a la existencia valorizada ni modifica landed en
existencia, y puede solaparse entre proyectos.». Incluye: **Resumen por proyecto** (cabecera, filas y
fila **TOTAL** con `summary`; columna **Revalorización G2 (Bs)** con `revaluationDelta` en filas y
TOTAL), **detalle del proyecto seleccionado** (PDEs, Gastos del proyecto, Artículos y existencia —con
`Revalorización G2 (Bs)` por artículo— y, desde T1211, sección **Revalorizaciones G2 del período**:
Código G2, Fecha, Motivo, Artículo, Código artículo, Almacén, Cantidad, Revalorización G2 (Bs)) y
**Notas del informe**. Los importes se emiten como números crudos.

**Archivos frontend:** `src/app/pages/reports/purchase-import-report/purchase-import-report.component.{ts,html,scss,spec.ts}`,
`src/app/pages/reports/reports.service.ts` (tipos y `getPurchaseImportReport`; solo envía filtros
definidos y no vacíos), `src/app/pages/reports/reports.routes.ts`,
`src/app/pages/reports/reports-menu.component.ts` y `e2e/purchase-import-report-ui.spec.ts`. **T1211**
suma a `reports.service.ts` `PurchaseImportRevaluationRow` y los campos `revaluationDelta`/
`revaluations[]`, y en el componente la tarjeta, la columna, la sección G2, `formatSignedMoney` y el
CSV; **no hay Playwright específico de G2** (la lectura G2 se valida por unit/E2E backend y Karma
FE; el Playwright nuevo de T1211 es el de F3.3: `e2e/landed-cost-f33-ui.spec.ts`, §4.5).

---

## 4. Pruebas y mediciones

### 4.1 Backend

| Prueba | Resultado | Evidencia |
|---|---|---|
| Unit `src/reports/purchase-import-report.service.spec.ts` (**22** tests) | **22/22 PASS** (11,3 s final; incluye el test 22 de `postingDate`/`postingDay`; 21/21 en `...1600.log` antes de agregarlo) | `be-f4report-unit-final-20261220-1615.log` |
| E2E `test/purchase-import-report.e2e-spec.ts` (**4** casos) | **4/4 PASS** (70,178 s; total 72,546 s) | `be-f4report-e2e-20261220-154546.log` |
| Re-corrida E2E aislada previa (root, 16:07:21; tras terminar Playwright) | **4/4 PASS** (66,188 s; total 68,501 s) | `be-f4report-e2e-final-20261220-160721.log` |
| **E2E del árbol final** (16:20:28; tras el amend con `postingDay`, test 22 y los asserts de `postingDate`) | **4/4 PASS** (78,753 s; total 81,941 s) | `be-f4report-e2e-final-20261220-162028.log` |
| Primera corrida E2E (15:43:44) | **3/4**: falló el caso (4) en el **login** de `getAuthToken` (`expected 201, got 400`), no en una aserción del informe; los casos 1–3 pasaron. Reintento a los 2 min: 4/4 | `be-f4report-e2e-20261220-154344.log` |
| Re-corrida E2E (15:55:14) | **3/4**: falló el caso (1) en `salidaStock(7)` con **400 «Stock físico insuficiente… no existe stock»** porque arrancó mientras el lane **Playwright** (`pw-f4report-ui-1.log`) iniciaba sobre la **misma `erp_test`** (regla 1 de `AGENTS.md`: nunca dos suites E2E a la vez). **No es defecto de producto**: la evidencia válida es el 4/4 de `154546`, el de la aislada previa (`160721`) y el del **árbol final** (`162028`) | `be-f4report-e2e-20261220-155514.log`; `pw-f4report-ui-1.log` |

**Los 4 casos del E2E** (con datos propios de la corrida; `erp_test` restaurada por el arnés):

1. **Agrupación, COGS, estimación y dedupe:** dos proyectos que comparten el mismo par
   artículo/almacén; cuadra `gasto = capitalizado + COGS`; el landed estimado usa la existencia
   actual (96 y 115); la existencia valorizada vale 1.035 en cada fila de proyecto y **1.035** en el
   resumen (no 2.070); el borrador no aparece ni por código ni por importe; `projectId` y `branchId`
   acotan también los ignorados y una sucursal inexistente devuelve el informe vacío en ceros.
2. **DRAFT/CANCELLED ignorados:** un `DRAFT` y un `CANCELLED` quedan fuera de totales y `projects`
   (ni su código ni sus importes aparecen), se cuentan en `draftsIgnored: 1` / `cancelledIgnored: 1`
   y con `projectId` cada uno se cuenta en **su** proyecto.
3. **`from`/`to` por día del tenant:** el PDE de ayer no entra en el rango de hoy.
4. **Sesión y permiso:** 401 sin token, 403 para un `USER` sin `reports:view`, 200 para el admin.

**Unitarios (22):** agrupación/orden/«Sin proyecto» al final; solo `APPLIED` + ignorados con el mismo
filtro; `projectCode` del documento con fallback al maestro; `projectId`, `branchId`, `from`/`to`
(solo `from`, combinación de filtros, zona horaria del tenant, día inexistente → 400, cadena vacía =
sin filtro); estimación `landedInInventory` (onHand < qty, = qty, > qty, 0, quantity 0, stock
negativo, sensibilidad a la existencia actual); `inventoryValue` (pares, dedupe del resumen, par sin
fila de `Stock`); estados, orden y vacío (sin PDE; ignorados sin aplicados); y **`postingDate`**
(medianoche UTC exacta = día escrito; instante = día en la zona del tenant; `postingDate = date`).

### 4.2 Frontend

| Gate | Resultado | Evidencia |
|---|---|---|
| Karma focal `purchase-import-report.component.spec.ts` (**16** casos) | **16/16 SUCCESS** (1,602 s) | `fe-f4-karma-3.log` |
| `tsc --noEmit -p tsconfig.app.json` | **0** errores (exit 0) | `fe-f4report-tsc-app-20261220-1600.log` |
| `tsc --noEmit -p tsconfig.spec.json` | **0** errores (exit 0) | `fe-f4report-tsc-spec-20261220-1600.log` |
| `ng build` (producción) | OK; solo avisos preexistentes de presupuesto/imports de otros módulos | `fe-f4-build.log` |
| `ng lint` | «All files pass linting.» | `fe-f4-lint.log` |
| `npm run audit:ci` | verde (incluye `a11y`, `density`, `important`, `ng-deep`, `tokens`, `format:check`, etc.) | `fe-f4-audit-ci-3.log` |

Los 16 casos de Karma: montaje y catálogo de proyectos; Generar con filtros y pintado de resumen y
filas; selección automática del primer proyecto con PDEs/gastos/artículos/notas; «Ver detalle» de la
fila «Sin proyecto»; click en la fila; conservar la selección al regenerar (y caer a la primera si
desaparece); avisos de ignorados cuando superan cero y ausencia cuando no; estado vacío; error
persistente + toast; rango invertido no consulta; Exportar CSV deshabilitado sin datos y habilitado
tras generar; exportación del CSV con resumen y detalle seleccionado; y **3** del servicio
(sin filtros sin query string; solo filtros definidos y no vacíos; `from`, `to`, `projectId` —incluido
0— cuando están definidos).

**Manifiesto de rutas:** `e2e/smoke-routes.manifest.json` quedó actualizado a **332 pantallas**
(incluye `/reports/purchase-imports` y sus variantes de ruta; generado con `gen-smoke-routes` +
`resolve-smoke-route-ids`). **No es un cambio funcional**; entró en el amend final del FE
(`45094039`).

**Presupuesto de bundle (`audit:bundle:check`).** La feature suma **7,7 kB** al total medido con el
mismo HEAD base `d594c948`: **2318,1 → 2325,8 kB** (el techo anterior era 2325 ⇒ excedía **0,8 kB**);
el arranque **no cambia** (**158,6** de 163). Se **subió el techo 2325 → 2335 kB** (10 kB, ~9 kB de
margen) con la razón escrita en `scripts/audit-bundle-budget.mjs` y en el cuerpo del commit: es
**producto** (informe pedido por el usuario), **no una dependencia nueva**; no se recorta la feature
para pasar el gate (mismo precedente que las subidas anteriores del script).

### 4.3 Playwright (UI)

Spec `erp-frontend/e2e/purchase-import-report-ui.spec.ts` (1 caso serial, `test.setTimeout(300000)`):
datos propios de la corrida (proyecto `IMP-F4-<stamp>`, recepción manual con proyecto, FCP de gasto
confirmada, PDE aplicado y un PDE `DRAFT` del mismo proyecto) y comparación de lo pintado contra la
respuesta real del API. Recorre: `/reports` → card → `/reports/purchase-imports` (sin autoload) →
Generar → resumen/tabla/detalle (PDE aplicado, recepción, proveedor, gasto con cuenta/descripción/
factura/reparto/importe, artículo/almacén, notas) → filtro por proyecto (con `draftsIgnored` y aviso
`purchase-import-ignored`, sin que el borrador entre en tablas ni totales) → filtro de fechas
(Desde/Hasta = hoy del tenant, con `from`, `to` y `projectId` en la petición).

**Resultado (lane `pw-f4report`, `pw-f4report-ui-1.log`): 2 passed (10,9 min)** — `auth.setup` + el
caso F4 (`[2/2] ... T1207 / F4 — Importación por Proyecto (UI)`), sin fallos. Salida medida de la
corrida: `setup OK · proyecto=IMP-F4-129198 (id=44) · recepción=REC-1 · FCP=FCP-1 · PDE=PDE-1 APPLIED ·
borrador=PDE-2 · gasto neto=261,00 · landed=261 · existencia=10 u @ 1676.1 = 16761`; `GET sin filtros`,
`GET filtrado` (`projectId=44`) y `GET con from/to=2026-12-20` devuelven el mismo `summary`
`{"projectCount":1,"pdeCount":1,"expenseTotalBase":261,"capitalizedTotal":261,"cogsTotal":0,
"landedInInventory":261,"inventoryValue":16761,"draftsIgnored":1,"cancelledIgnored":0}`; `UI OK ·
proyecto=IMP-F4-129198 · PDE=PDE-1 · FCP=FCP-1 · recepción=REC-1 · gasto=261,00 · capitalizado=261,00 ·
COGS=0,00 · landed=261,00 · existencia=16761,00 · borradores ignorados=1`. La base `erp_test` quedó
**restaurada y verificada**: huella idéntica `326586f3efef` en 227 tablas.

**Marcado `conditional-ok` (4).** El spec marca con `conditional-ok` y su razón las afirmaciones que
dependen de datos del fixture/BD: nombre de la cuenta (2), nombre del almacén (1) y total exacto de
PDE en BD limpia (1); el código, importe y factura se afirman siempre. Es la convención del gate
`audit:e2e-conditional`.

### 4.4 Gates de documentación y código

- `npm run audit:encoding:check` (raíz): **VERDE** — 0 hallazgos sin declarar, 0 declaraciones
  huérfanas (4261 ficheros medidos: raíz, backend y frontend).
- `npm run audit:agents-figures`: **VERDE — 30/30 figuras** (`figuras=30 verdes=30 rojas=0
  no_medidas=0 anclas_no_evaluables=0 hallazgos=0 problemas=0`; corrida final
  `docs-f4-agents-figures-final.log`, igual que `docs-f4-agents-figures.log`).
  T1207 movió `date-class-apariciones` **1727 → 1731** (el servicio y su E2E
  nombran `date`/`postingDate` de `LandedCost`; 0 hallazgos, 1489 ambiguos); actualizado en
  `AGENTS.md` y `scripts/audit-agents-figures.declarations.json` **en el mismo empujón**.
- `git diff --check`: **verde** en raíz, `backend-erp` y `erp-frontend` (exit 0).
- **Commits y CHANGELOG:** backend **`baac6a6f`** (amend de `5a28be47`: `postingDay`, test 22, E2E
  final y **CHANGELOG #116 corregido**: 620 → **642** líneas del servicio, 21 → **22** tests,
  helper `postingDay` y el fallo/arreglo medido del día contable); **frontend `45094039`** (código +
  CHANGELOG #131 + Playwright con 4 `conditional-ok` + manifiesto de rutas 332 + techo de bundle
  2325 → 2335 kB con razón en `scripts/audit-bundle-budget.mjs`; amends de
  `c46faaad`/`72f99941`/`1439a132`); **raíz `9c875f3`** (la completa el root
  en `AUDIT.md` T1207).
- **Cierre verificado:** pre-push backend **418 suites / 5.691 tests** verde (326,6 s;
  `root-be-push-t1207.log`); `baac6a6f` empujado a **origin y deploy** (ambos `ls-remote` =
  HEAD); pre-push FE **Karma 5.592 SUCCESS** y bundle **2.325,8 kB ≤ 2.335 kB** (arranque
  158,6/163; `root-fe-push-t1207-5.log`), `45094039` empujado a origin; UAT build T1207 API
  `:3000` (pid 27956, `/health` 200) sobre `erp_uat2`, smoke de solo lectura del endpoint:
  `projectCount 1, pdeCount 1, gastos 348 = capitalizado 319 + COGS 29, landed 319, existencia
  3.197,31, 4 notas`; FE dev `:4200` (pid 26612, 200); sin migración/schema y sin tocar datos
  UAT; on-prem demo **b.24** (:4300) y TLS **b.25** (:8443) sanos con conteos de datos idénticos.
  La raíz queda en `9c875f3` (documentación) y el cierre en el commit siguiente.

### 4.5 T1211 — F4 × G2 (lectura) y Playwright F3.3

**Medido en el árbol de trabajo (2026-12-21; logs en `%TEMP%\purchase-audit-fase2\` salvo que se
diga):**

| Prueba / gate | Resultado | Evidencia |
|---|---|---|
| Unit backend `src/reports/purchase-import-report.service.spec.ts` | **28/28 PASS** (23 previos + **5** nuevos de G2; 4,962 s) | `be-f4g2-unit-final.log` |
| E2E backend **nuevo** `test/purchase-import-report-g2.e2e-spec.ts` (**2** casos) | **2/2 PASS** (suite 42,805 s; jest 44,232 s) | `be-f4g2-e2e-g2-final.log` |
| Regresión E2E `test/purchase-import-report.e2e-spec.ts` (**4** casos; `notes` = 6) | **4/4 PASS** (suite 47,671 s; jest 49,545 s) | `be-f4g2-e2e-regresion-final.log` |
| `nest build`, `typecheck:all` y `lint:ci` backend | OK (0 errores; `typecheck:all` 0; `lint:ci` 0/0 en 158 s) | `be-f4g2-build.log`, `be-f4g2-typecheck-final.log`, `be-f4g2-lint-ci.log` |
| FE Karma focal `purchase-import-report.component.spec.ts` (**21** casos: 14 previos del componente + 3 del servicio + **4** nuevos T1211) | **21/21 SUCCESS** (1,297 s) | `%TEMP%\fe-f4g2-karma-focal.log` |
| FE `tsc` app/spec, `eslint`, prettier | 0 errores / OK (logs de `tsc` y `eslint` vacíos; prettier «All matched files use Prettier code style!») | `fe-f4g2-tsc-app.log`, `fe-f4g2-tsc-spec.log`, `fe-f4g2-eslint.log`, `fe-f4g2-prettier*.log`, `fe-f4g2-format-touched.log` |
| FE `audit:ci` | verde (cadena completa; termina en `audit:token-axes:check` VERDE) | `fe-f4g2-audit-ci.log` |
| FE `ng build` AOT | OK (61,851 s; solo avisos de presupuesto preexistentes) | `%TEMP%\fe-f4g2-ng-build.log` |
| Pre-push BE/FE, UAT, on-prem, `ci:local`, hashes | **Verificado:** pre-push BE **421 suites / 5.775 tests PASS** (141,11 s; `root-be-push-t1211.log`), pre-push FE **Karma 5.644 SUCCESS** y bundle **158,6 / 2.334,5 kB** (`root-fe-push-t1211.log`); UAT `erp_uat2` sin migración nueva + smoke (`summary.revaluationDelta=0`, `revaluations=[]`, `notes=6`, totales PDE intactos); on-prem demo **b.32** / TLS **b.33**; `ci:local` **13/13**; BE `47fb44a5` (origin=deploy), FE `2fbcbef5` (origin) | root |
| **Playwright F3.3** `e2e/landed-cost-f33-ui.spec.ts` (3 casos chromium: LOT, SERIAL y control NONE + `auth.setup`) | **4 passed (7,9 min; exit 0)** — frío 06:10:26→06:18:21 (7m55s); `erp_test` restaurada, huella `e32ebda2004d` en 228 tablas; puertos libres | `pw-f33-run1.log` (443.536 B) |

**Los 2 casos del E2E de G2** (`test/purchase-import-report-g2.e2e-spec.ts`; datos propios, sin
fixtures muertas; `erp_test` la restauran los arneses):

1. **G2 `APPLIED` del período por par/proyecto, sin alterar totales.** Dos PDE aplicados sobre el
   **mismo par**: proyecto A (10 u @100 + flete 100 → 10 u @110) y proyecto B (5 u @100 + flete 50 →
   15 u @110). Foto previa a G2: `expenseTotalBase 150`, `capitalizedTotal 150`, `cogsTotal 0`,
   `landedInInventory 150`, `inventoryValue 1.650`, `revaluationDelta 0`. Con G2 reales por API:
   aumento PRICE 130 → **+300** (15 u @130 = 1.950); disminución TOTAL 1.800 → **−150** (15 u @120 =
   1.800); G2 PRICE 140 → **anulada** (`CANCELLED`, su +300 queda fuera); G2 de **ayer** PRICE 125 →
   +75 (fuera del rango de hoy; deja el `avgCost` actual en 125 → 1.875); por Prisma, una G2 de
   **otra sucursal** sobre el par (+50, hoy) y otra de **otro par** (+999,99, hoy, sucursal
   principal). Informe de hoy + sucursal principal: `notes` = 6 y sin «No incluye enganche con G2»;
   totales del PDE **idénticos** a la foto previa; `summary.revaluationDelta = 150` (+300 −150);
   `summary.inventoryValue = 1.875` (15 × 125; **no** 1.650 + 150; incluye la G2 de ayer); proyecto A
   y B publican `revaluationDelta = 150`, las **mismas** 2 filas (`date asc, code asc`, con sus
   campos y `deltaValue` 300/−150) y `inventoryValue = 1.875` en ambos; `items[].revaluationDelta`
   = 150; el **resumen deduplica** el par (150, no 300) mientras las filas de proyecto lo repiten
   (Σ 300, Σ `inventoryValue` 3.750). Los códigos de la anulada, la de ayer, la de otra sucursal y
   la de otro par **no aparecen** en el JSON. `projectId` solo acota los PDE (proyecto B sigue
   mostrando 150); rango ayer..hoy → 225; sin filtro de sucursal → 200 (entra la otra sucursal; el
   otro par sigue fuera); sin filtro de fecha y solo sucursal principal → 225; `inventoryValue`
   siempre 1.875.
2. **Sin G2:** `summary.revaluationDelta = 0`, `projects[].revaluationDelta = 0`,
   `revaluations = []`, `items[].revaluationDelta = 0` y los totales del PDE no cambian; sin PDE, el
   informe vacío en ceros.

---

## 5. Criterios de aceptación (verificables)

1. `GET /reports/purchase-imports-by-project` exige `reports:view` (401/403/200) y devuelve
   `{filters, generatedAt, summary, projects[], notes[]}`; `notes` = **6** desde T1211 (en T1207 eran
   ≥ 4). ✅ E2E caso 4 y caso 1; E2E G2.
2. Agrupa por proyecto/código de importación (con «Sin proyecto» al final), suma solo `APPLIED`,
   cuadra `expenseTotalBase = capitalizedTotal + cogsTotal` por PDE y proyecto, y publica el detalle
   de gastos y artículos. ✅ E2E caso 1.
3. `DRAFT`/`CANCELLED` no suman ni aparecen en `projects`; se cuentan en `draftsIgnored` /
   `cancelledIgnored` con el mismo filtro (incluido `projectId`). ✅ E2E caso 2.
4. `from`/`to` filtran por día del tenant sobre `LandedCost.date`; un día inexistente → 400. ✅ E2E
   caso 3; unitarios.
5. `landedInInventory` aplica `allocatedToInventory × min(1, max(0, stockPhysical)/quantity)` por
   línea y se redondea por línea; `inventoryValue` es `stockPhysical × avgCost` del par actual y el
   `summary` lo deduplica entre proyectos. ✅ E2E caso 1; unitarios.
6. UI: card en Informes entre Compras y Rentabilidad; `/reports/purchase-imports`; filtros
   Desde/Hasta/Proyecto; **Generar** explícito; resumen, tabla, detalle seleccionable y notas; aviso
   de ignorados; estados loading/empty/error; CSV con BOM/`;`/resumen+detalle+notas. ✅ Karma 16/16;
   Playwright F4 **2 passed** (`auth.setup` + caso UI; §4.3).
7. Sin regresiones: backend unit **22/22**, E2E **4/4** (incluida la corrida del árbol final
   `162028`) y suite completa **418 suites / 5.691 tests**; FE tsc/build/lint/audit:ci, Karma focal
   16/16 y suite completa **5.592 SUCCESS**, bundle 2.325,8 ≤ 2.335 kB, Playwright F4 2 passed. ✅ §4.
8. Documentación: este plan; G1 §7/§13.3/§13.5 y nuevo §13.7; Fases 2 y 3 §7 (F4 resuelto); matriz;
   manual 07-compras §10; `FLUJOS_DOCUMENTOS.md`; `ACCOUNTING_ENTRIES_GUIDE.md`; `AUDIT.md` T1207;
   CHANGELOG backend **#116** y FE **#131**. ✅ (gates de raíz al cierre).
9. **F4 × G2 (T1211):** `GET /reports/purchase-imports-by-project` publica `summary.revaluationDelta`,
   `projects[].revaluationDelta/revaluations[]` e `items[].revaluationDelta` con las G2 `APPLIED`
   del período y sucursal filtrada, atribuidas por par; `CANCELLED`, otra fecha, otra sucursal (si
   se filtra), otro par y otro tenant quedan fuera; el `summary` deduplica por par; `revaluationDelta`
   no altera `inventoryValue` ni los totales del PDE y puede ser negativo. ✅ E2E G2 2/2; unit 28/28.
10. **UI/CSV G2:** tarjeta «Revalorizaciones G2 (período)» con signo, columna «Revaloriz. G2» en
    proyectos y artículos, sección «Revalorizaciones G2 del período» con estado vacío explícito,
    notas del backend (6) y CSV con `revaluationDelta` + sección G2. ✅ Karma FE 21/21.
11. **Playwright F3.3:** spec `e2e/landed-cost-f33-ui.spec.ts` con LOT, SERIAL y control negativo
    NONE: panel en la pestaña Detalle con filas/`data-testid`/importes y costos, ausencia de panel en
    el borrador sin allocations y en NONE. ✅ **Playwright 4 passed (7,9 min; exit 0; `pw-f33-run1.log`)**;
    `auth.setup` + 3 casos; `erp_test` restaurada con huella `e32ebda2004d` en 228 tablas.
12. **Decisión contable pendiente documentada (no implementada):** cuenta de tránsito/clearing o
    provisión estimada = decisión contable del usuario, no un bug; circuito actual válido; sin
    implementar. ✅ §9.6; `ACCOUNTING_ENTRIES_GUIDE.md` §7.d; `plan-g1-precio-entrega.md` §13.11;
    `plan-importacion-f3.md` §19.

**Hashes:** backend `baac6a6f` (commit enmendado con `postingDay` + test 22 + E2E
aislado en árbol final) · frontend **`45094039`** · raíz `9c875f3` (root los completa en
`AUDIT.md` T1207).

---

## 6. Límites honestos y lo que sigue

1. **G2 es solo lectura (T1211):** el informe publica `revaluationDelta`/`revaluations[]` de las G2
   `APPLIED` del período sobre los pares del proyecto, pero **no revalúa, no genera G2 ni asientos,
   no imputa una G2 a un proyecto** (la atribuye por par; pares compartidos se solapan y el resumen
   deduplica). `inventoryValue` sigue siendo el stock actual × `avgCost` actual e incluye todas las
   revalorizaciones aplicadas hasta hoy, no solo las del rango: **no** es `inventoryValue_antes +
   revaluationDelta` ni una conciliación histórica. **No hay generación automática de G2 desde el
   PDE** (fuera de T1211) ni Playwright específico de G2.
2. **La existencia valorizada es el stock actual del par artículo/almacén**, no la porción atribuible
   al proyecto: puede incluir existencias de otros orígenes y **solaparse entre proyectos**; el
   `summary` deduplica pares (cada par una vez) y la respuesta lo advierte (`notes[1]`).
3. **El landed en existencia es una estimación** (`allocatedToInventory × min(1, max(0,
   stockPhysical)/quantity)`): depende de la existencia **actual** y es aproximada cuando hay otras
   recepciones del mismo artículo/almacén (`notes[2]`). No sustituye a la imputación exacta por
   proyecto.
4. **Solo `APPLIED`**: un PDE `DRAFT` o `CANCELLED` no informa importes; solo se cuenta. No es un
   informe de PDE por estado (para el detalle del documento está el listado de Precios de Entrega).
5. **Filtro de sucursal**: el endpoint lo soporta (`branchId`), la pantalla no lo muestra; la UI
   filtra por Desde/Hasta/Proyecto.
6. **El CSV incluye el detalle del proyecto seleccionado**, no el detalle de todos los proyectos.
7. **F3.3 (costeo por lote/serie)** quedó implementada en **T1210** y su **Playwright** se agregó en
   **T1211** (`landed-cost-f33-ui.spec.ts`, §4.5); quedan como límites heredados de Fases 2–3 (UOM en
   multi; kardex con 2 líneas del mismo artículo; D8 con otras recepciones; D7 pre-fix; legacy
   fallback de cuenta sin backfill; la FRC no aplica IVA no computable). **F3.1** (visibilidad
   contable del PDE, dimensiones por línea de gasto e import/export CSV del maestro de tipos) quedó
   implementada en **T1208**; **F3.2** (origen Factura de Compra directa, almacén transitorio
   operativo y asiento preliminar) en **T1209** — ver [`plan-importacion-f3.md`](plan-importacion-f3.md).
   **Decisión contable pendiente:** cuenta de tránsito/clearing o provisión estimada **no
   implementada** (decisión del usuario, no un bug; §9.6).
8. **E2E: 4/4 PASS** en la aislada previa (66,2 s; `be-f4report-e2e-final-20261220-160721.log`) y en
   el **árbol final** (78,8 s; `be-f4report-e2e-final-20261220-162028.log`, tras `postingDay` + test
   22 + asserts de `postingDate`). El fallo de las 15:55 se declara como colisión de
   entorno (dos suites sobre `erp_test`), no como defecto. **Playwright F4: 2 passed** (§4.3).
9. **Límites finos de la lectura G2 (T1211):** solo `APPLIED` (las `CANCELLED` quedan excluidas por
   completo); el rango `from/to` se aplica a `StockRevaluation.date` (día tenant, inclusivo), no a
   `postingDate`; `branchId` se aplica a `StockRevaluation.branchId` y sin filtro entran todas las
   sucursales; `projectId` **no** filtra G2; la fila G2 no publica `postingDate`/`status`; los pares
   compartidos se repiten en las filas de proyecto y el resumen los deduplica; `deltaValue` puede ser
   0 o negativo; `revaluations[]` incluye todas las líneas G2 del período que tocan los pares (puede
   haber varias del mismo documento). La lectura no es una conciliación histórica ni una imputación
   por proyecto; **no** existe generación automática de G2 desde el PDE ni Playwright específico de
   G2.

---

## 7. Operación (cómo se usa)

1. **Informes → «Importación por Proyecto»** (card entre Compras y Rentabilidad) o
   `/reports/purchase-imports`.
2. Elija **Desde** / **Hasta** (días del tenant, inclusivos) y, si quiere, un **Proyecto**; pulse
   **Generar**. La pantalla no consulta hasta que lo pide (no hay autoload).
3. Lea las tarjetas: **Gastos** (lo que costaron los gastos de importación de los PDE aplicados),
   **Capitalizado** (lo que fue a inventario), **COGS** (lo ya vendido), **Landed en existencia
   (est.)** (estimación de lo que queda en stock) y **Existencia valorizada** (stock actual de los
   artículos/almacenes del proyecto). Desde T1211, también **Revalorizaciones G2 (período)**: el
   efecto neto (con signo) de las G2 `APPLIED` del período sobre los pares del proyecto; es
   **informativa** y no se suma a la existencia valorizada.
4. Si hay borradores o anulados bajo el filtro, aparece el aviso y se cuentan aparte: **no suman**.
5. Seleccione un proyecto en la tabla (o **Ver detalle**) para ver sus PDE aplicados, sus gastos
   (cuenta, tipo, factura, reparto, importe base), sus artículos/existencia (con la columna
   **Revaloriz. G2**) y la sección **«Revalorizaciones G2 del período»** (Código G2, Fecha, Motivo,
   Artículo, Almacén, Cantidad y Ajuste con signo; estado vacío si no hay; pie **Total G2 del
   proyecto**).
6. **Exportar CSV** descarga `importacion-por-proyecto-AAAA-MM-DD.csv` (BOM, `;`) con resumen,
   detalle del proyecto seleccionado (incluida la sección G2) y notas; el resumen, los proyectos y
   los artículos incluyen `Revalorización G2 (Bs)`.
7. Lea las **Notas del informe**: la existencia valorizada puede solaparse entre proyectos, el
   landed en existencia es una estimación, `revaluationDelta` es informativa (no se suma a la
   existencia valorizada), las G2 se atribuyen por par y pueden solaparse entre proyectos, y las
   `CANCELLED` quedan fuera.
8. **Signo y cero:** un ajuste positivo se muestra con `+` (p. ej. `+300,00`), uno negativo con `-`
   (`-150,00`) y sin G2 se muestra `0,00` (sin signo) con el estado vacío explícito en el detalle.
   No sume la revalorización G2 a la existencia valorizada: la existencia ya refleja las G2 en el
   costo promedio actual.

---

## 8. Referencias

- Plan G1: [`plan-g1-precio-entrega.md`](plan-g1-precio-entrega.md) (§7, §13.3, §13.7).
- **T1211 (F4 × G2):** §9 de este plan; `ACCOUNTING_ENTRIES_GUIDE.md` **§7.d**;
  `plan-g1-precio-entrega.md` **§13.11**; `plan-importacion-f3.md` **§19** (Playwright F3.3 y
  decisión contable); `07-compras.md` §10.3; `11-contabilidad-y-reportes.md` §5.1;
  `FLUJOS_DOCUMENTOS.md` §3 C4/§4; `matriz-flujos.md` §7.8; `AUDIT.md` **T1211**; CHANGELOG backend
  **#120**; CHANGELOG frontend **#135**.
- **Código T1211:** `backend-erp/src/reports/purchase-import-report.service.ts` (`revaluationDelta`,
  `revaluations`, `REVALUATION_SELECT`),
  `backend-erp/src/reports/purchase-import-report.service.spec.ts`,
  `backend-erp/test/purchase-import-report-g2.e2e-spec.ts`,
  `erp-frontend/src/app/pages/reports/purchase-import-report/*`,
  `erp-frontend/src/app/pages/reports/reports.service.ts`,
  `erp-frontend/e2e/landed-cost-f33-ui.spec.ts`.
- Fases previas: [`plan-compras-importacion-fase1.md`](plan-compras-importacion-fase1.md),
  [`plan-compras-importacion-fase2.md`](plan-compras-importacion-fase2.md),
  [`plan-compras-importacion-fase3.md`](plan-compras-importacion-fase3.md).
- Matriz de flujos: [`matriz-flujos.md`](matriz-flujos.md) (§4.1, §7.4).
- Manual: [`07-compras.md`](../user-manual/07-compras.md) §10.
- Flujos: [`FLUJOS_DOCUMENTOS.md`](../guides/FLUJOS_DOCUMENTOS.md) §3 C4.
- Asientos: [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) (§7.b; T1207 no
  crea asientos).
- Código: `backend-erp/src/reports/purchase-import-report.service.ts`,
  `backend-erp/src/reports/dto/purchase-import-report.dto.ts`,
  `backend-erp/test/purchase-import-report.e2e-spec.ts`,
  `erp-frontend/src/app/pages/reports/purchase-import-report/`,
  `erp-frontend/e2e/purchase-import-report-ui.spec.ts`.
- Ledger: `AUDIT.md` **T1207**; CHANGELOG backend **#116**; CHANGELOG frontend **#131**.
- Logs: `%TEMP%\purchase-audit-fase2\be-f4report-e2e-20261220-154546.log`,
  `be-f4report-e2e-final-20261220-160721.log`, `be-f4report-unit-20261220-1600.log`,
  `be-f4report-e2e-final-20261220-162028.log`, `be-f4report-unit-final-20261220-1615.log`,
  `pw-f4report-ui-1.log`; `%TEMP%\fe-f4-karma-3.log`,
  `fe-f4-build.log`, `fe-f4-lint.log`, `fe-f4-audit-ci-3.log`.

---

## 9. T1211 (2026-12-21) — F4 × G2: enganche de lectura de revalorizaciones en «Importación por proyecto»

> **Estado:** implementado y documentado el **2026-12-21** (pedido de continuación tras T1210).
> **Backend `47fb44a5`** · **frontend `2fbcbef5`** · **raíz `PENDIENTE_HASH_ROOT`**;
> **cierre verificado (root):** pre-push BE 421 suites / 5.775 tests PASS, pre-push FE Karma 5.644 y bundle 158,6 / 2.334,5 kB; UAT sin migración nueva + smoke; on-prem demo b.32/TLS b.33; `ci:local` 13/13.
> **Playwright F3.3: 4 passed (7,9 min; exit 0; `pw-f33-run1.log`)** — ver §4.5/§9.5. **Sin migración,
> sin cambio de schema y sin cambios contables**: es un **enganche de lectura** del informe F4. **G2 no se genera desde el PDE**
> (no forma parte de T1211). La **decisión contable pendiente** de cuenta de tránsito/clearing o
> provisión estimada sigue **no implementada** (§9.6).

### 9.1 Decisión y alcance

Hasta T1210 el informe F4 advertía «No incluye enganche con G2 (revalorización de inventario)». T1211
reemplaza esa frase por un **enganche de lectura**: `GET /reports/purchase-imports-by-project` lee
las **revalorizaciones G2 `APPLIED` del período** sobre los pares `(artículo, almacén)` que tocan los
PDE aplicados del proyecto y las publica junto al resto del informe. No crea G2, no revalúa, no genera
asientos, no escribe `Stock`/`StockMovement`/`StockRevaluation` y no cambia el contrato de filtros ni
los totales existentes. **Backend y frontend** de la misma pantalla (`/reports/purchase-imports`) se
amplían; no hay endpoint nuevo, ni migración, ni cambios contables.

**Lo que T1211 cubre:** efecto de las G2 `APPLIED` del período filtrado sobre los pares del proyecto
(`revaluationDelta` en resumen/proyecto/artículo, filas `revaluations[]` en el detalle, tarjeta,
columna, sección y CSV, más las notas). **Lo que T1211 NO cubre:** generar G2 desde el PDE, revalorizar,
imputar una G2 a un proyecto (se atribuye por par; pares compartidos se solapan), incluir `CANCELLED`,
reconciliar históricamente `inventoryValue` con las G2 del rango, ni cambiar la contabilidad. Ver
§9.3.

### 9.2 Contrato backend (campos nuevos; sin cambio de endpoint ni de filtros)

| Campo | Tipo | Regla |
|---|---|---|
| `summary.revaluationDelta` | `number` (centavos, con signo) | Σ de `deltaValue` de las G2 `APPLIED` del período/sucursal por **par único** (dedupe como `inventoryValue`); puede ser negativo |
| `projects[].revaluationDelta` | `number` | Σ de los pares del proyecto = Σ `items[].revaluationDelta`; se repite entre proyectos que comparten par |
| `projects[].revaluations[]` | `PurchaseImportRevaluationRow[]` | filas G2 `APPLIED` del período que tocan pares del proyecto; `[]` si no hay; orden `date asc, code asc, lineNum asc, id asc` |
| `projects[].items[].revaluationDelta` | `number` | Σ G2 del par dentro de los filtros; `0` si no hay |
| `notes` | `string[]` (6) | la 4.ª ya no dice «No incluye enganche con G2»; la 6.ª define revaluaciones G2, no aditividad, solapamiento, APPLIED/CANCELLED |

`PurchaseImportRevaluationRow`: `stockRevaluationId`, `code`, `date` (`AAAA-MM-DD` del tenant),
`reason`, `itemId`, `itemCode`, `itemName`, `warehouseId`, `warehouseCode`, `warehouseName`,
`quantityOnHand`, `deltaValue` (con signo). No publica `postingDate` ni `status`.

**Filtros:** `from`/`to` (días tenant, inclusivos) se aplican también a `StockRevaluation.date`;
`branchId` se aplica también a `StockRevaluation.branchId` (sin filtro, todas las sucursales);
`projectId` **no** filtra G2. **Consulta:** una `stockRevaluationItem.findMany` con `tenantId`, `OR` de
pares y `stockRevaluation: { tenantId, status: APPLIED, date: rango, branchId? }`, `select` acotado,
`orderBy` y reordenamiento en memoria; sin `take` (declarado `// collection-caps-ok:`); si no hay
pares, no se consulta. **Sin N+1.** Ver §2.1–§2.3.

### 9.3 Definiciones y límites (lectura honesta)

- **`revaluationDelta` = efecto de las G2 APPLIED del período filtrado**, valorado en moneda base y
  atribuido por **par (artículo, almacén)**. Puede ser positivo o negativo y **no se suma** a
  `inventoryValue`.
- **`inventoryValue` no cambia:** sigue siendo `Stock.stockPhysical × Stock.avgCost` **actual**; ya
  refleja las revalorizaciones en `avgCost` (todas las aplicadas hasta hoy, también las de fuera del
  rango). Por eso `inventoryValue ≠ inventoryValue_antes + revaluationDelta` (E2E: 1.875 frente a
  1.650 + 150). `landedInInventory`, `expenseTotalBase`, `capitalizedTotal` y `cogsTotal` tampoco
  cambian.
- **G2 no tiene proyecto:** se atribuye por el par de los PDE `APPLIED` del proyecto. Un par
  compartido por dos proyectos aparece en **ambas** filas (= ambos `revaluationDelta` e
  `items[].revaluationDelta`); el `summary.revaluationDelta` cuenta cada par **una vez**.
- **Solo `APPLIED`:** las `CANCELLED` no aparecen en `revaluations[]` ni suman; tampoco las de otra
  fecha (según `StockRevaluation.date`), otra sucursal (si se filtra `branchId`), otro par u otro
  tenant. El rango usa el día tenant de `StockRevaluation.date` (no `postingDate`), con los mismos
  límites anclados a la zona del tenant que los PDE.
- **No es revalorización ni asiento:** T1211 no genera G2, no revalúa, no contabiliza, no cambia
  `Stock`/kardex. **No hay generación automática de G2 desde el PDE** (fuera de alcance).
- **No es conciliación histórica ni imputación por proyecto:** `revaluationDelta` es informativa; la
  existencia valorizada puede incluir otros orígenes; no hay Playwright específico de G2 (se valida
  por unit/E2E backend y Karma FE).

### 9.4 UI, notas y CSV (frontend)

- **Tarjeta «Revalorizaciones G2 (período)»** (`data-testid="purchase-import-g2-card"`): importe con
  signo explícito (`+1.250,50`, `-80,00`, `0,00`) y pista «Informativa · no se suma a la existencia
  valorizada».
- **Columna «Revaloriz. G2 (Bs)»** en la tabla de proyectos y en la de artículos (celdas
  `purchase-import-item-g2`).
- **Sección «Revalorizaciones G2 del período»** en el detalle (`purchase-import-g2-title`; tabla
  `purchase-import-g2-table`): Código G2, Fecha, Motivo, Artículo (nombre + código), Almacén,
  Cantidad, Ajuste (Bs con signo); filas `purchase-import-g2-row`; estado vacío
  `purchase-import-g2-empty`; pie `purchase-import-g2-total` si hay filas.
- **Notas:** se renderizan las 6 que envía el backend (no se hardcodean las viejas).
- **CSV:** `Revalorización G2 (Bs)` en resumen (filas y TOTAL), proyectos y artículos; sección
  «Revalorizaciones G2 del período» del proyecto seleccionado (Código G2, Fecha, Motivo, Artículo,
  Código artículo, Almacén, Cantidad, Revalorización G2 (Bs)); tercera línea de advertencia sobre su
  carácter informativo. Ver §3.

### 9.5 Evidencia, pruebas, hashes y pendientes

- **Unit backend** `src/reports/purchase-import-report.service.spec.ts`: **28/28 PASS** (23 previos +
  **5** nuevos de G2: `G2 APPLIED del período`, `branchId`, sin filtro/CANCELLED/otro tenant, sin G2,
  orden `date asc/code asc/lineNum asc/id asc`; 4,962 s; `be-f4g2-unit-final.log`).
- **E2E backend nuevo** `test/purchase-import-report-g2.e2e-spec.ts`: **2/2 PASS** (suite 42,805 s;
  jest 44,232 s; `be-f4g2-e2e-g2-final.log`). Escenario en §4.5.
- **Regresión E2E** `test/purchase-import-report.e2e-spec.ts`: **4/4 PASS** (suite 47,671 s; jest
  49,545 s; `be-f4g2-e2e-regresion-final.log`; `notes` = 6).
- **FE Karma focal** `purchase-import-report.component.spec.ts`: **21/21 SUCCESS** (14 previos del
  componente + 3 del servicio + 4 nuevos T1211: tarjeta/columnas con deltas +/-; estado vacío y ceros
  sin signo; notas del backend; CSV con G2; `%TEMP%\fe-f4g2-karma-focal.log`).
- **FE** `tsc` app/spec 0, `eslint` 0, prettier OK, `audit:ci` verde y `ng build` AOT OK (61,851 s;
  `%TEMP%\fe-f4g2-ng-build.log`) (`%TEMP%\fe-f4g2-*`).
- **Backend** `nest build` OK (`be-f4g2-build.log`); `typecheck:all` 0 (incluye `typecheck:tools`;
  `be-f4g2-typecheck-final.log`); `lint:ci` 0/0 en 158 s (`be-f4g2-lint-ci.log`).
- **Playwright F3.3 (T1211, spec nuevo `erp-frontend/e2e/landed-cost-f33-ui.spec.ts`):** 3 casos
  chromium —**LOT** (A 4 u/B 6 u @100, 1 u de A vendida; gasto 200 → A 3 u @120 Inv 60/COGS 20, B 6 u
  @120 Inv 120, asiento 180/20/200; borrador sin panel; aplicado con 2 filas `LOT` y costo 100→120),
  **SERIAL** (3 series @200 con S3 vendida; gasto 90 por igualdad → `purchaseCost` 230, Inv 60/COGS
  30, 3 filas `SERIAL`, costo —→230) y control negativo **NONE** (2 u @50, gasto 20 →
  `trackingAllocations=[]`, sin panel ni encabezado «Costeo por lote / serie»; asiento Dr Inv 20 / Cr
  gasto 20 y resto del detalle intacto)— en la pestaña **Detalle**, con `data-testid`
  (`pde-tracking-allocations`, `pde-tracking-row`, `pde-tracking-kind`, `pde-tracking-code`,
  `pde-tracking-cost-before/after`) y contraste contra `GET /landed-costs/:id`. **Resultado
  (`pw-f33-run1.log`): 4 passed (7,9 min; exit 0)** — `auth.setup` + 3 casos; frío 06:10:26→06:18:21
  (7m55s); `erp_test` restaurada con huella `e32ebda2004d` en 228 tablas; puertos libres. Escenario
  real: proyecto `IMP-F33-MXX4EXU44Z3`; **LOT** `ART-00105` (lotes `E2E-F33-LA`/`LB-MXX4EXU44Z3`
  4u+6u @100, venta 1u A @150; PDE-1 id 319 gasto 200 → A 4,00 u: asig 80,00 = Inv 60,00 + COGS
  20,00, 100→120; B 6,00: asig 120,00 = Inv 120,00 + COGS 0, 100→120; asiento `ASI-000028` Dr Inv
  180 / Dr COGS 20 / Cr gasto 200); **SERIAL** `ART-00106` (series `E2E-F33-S1/S2/S3-MXX4EXU44Z3`
  @200, venta S3 @350; PDE-2 id 320 gasto 90 → 3 filas SERIAL 1,00 · 30,00; S1/S2 Inv 30, S3 COGS
  30; —→230; asiento `ASI-000025` 60/30/90); **NONE** `ART-00107` (PDE-3 id 321 gasto 20;
  allocations `[]`; Detalle sin panel/heading; asiento `ASI-000027` 20/20); Cabecera por defecto,
  click Detalle, `pde-tracking-allocations`, filas `[data-testid="pde-tracking-row"][data-tracking-code=...]`,
  `data-tracking-type`, testids internos, 7 celdas/headers, borrador sin panel y sin panel en
  Cabecera, panel contable/resto intacto, consola limpia. El spec entra en el commit FE de T1211
  **`fcf7af29`**.
- **Cierre verificado (root):** pre-push BE **421 suites / 5.775 tests PASS** (141,11 s; `root-be-push-t1211.log`), pre-push FE **Karma 5.644 SUCCESS** y bundle **158,6 / 2.334,5 kB** (`root-fe-push-t1211.log`); UAT `erp_uat2` sin migración nueva + smoke del informe (`summary.revaluationDelta=0`, `revaluations=[]`, `notes=6`, totales PDE intactos); on-prem demo **b.32** (:4300, 324 s) / TLS **b.33** (:8443, 82 s) sanos con conteos idénticos; `ci:local` **13/13**; BE `47fb44a5` origin=deploy, FE `2fbcbef5` origin, raíz `PENDIENTE_HASH_ROOT`.
- **Hashes:** backend `47fb44a5` · frontend `2fbcbef5` · raíz
  `PENDIENTE_HASH_ROOT`.

### 9.6 Decisión contable pendiente: cuenta de tránsito/clearing o provisión estimada (NO implementada)

**No es un bug ni un olvido: es una decisión contable pendiente del usuario.** T1211 no la implementa
y el circuito actual es válido y consistente. Opciones y por qué no están hechas:

1. **Clearing estilo SAP B1 (*Landed Costs Allocation Account*).** Exigiría que la **FCP del gasto
   de importación** debite una **cuenta de asignación/clearing** desde su propia contabilización (no
   la cuenta de gasto) y que el **PDE acredite esa cuenta** al aplicar. Hoy la FCP ya postea **Dr
   gasto / Cr CxP** y el PDE reclasifica **Dr Inventario + Dr COGS / Cr gasto**: cambiar solo el PDE
   no limpia nada (acreditaría una cuenta que nunca se debitó) y dejaría el gasto en resultado.
   Requiere decidir **qué cuentas** (por tipo de gasto), **qué tipos de gasto** entran, **cómo se
   marca** la línea de la FCP (matriz de mapeo/flag), y el impacto en asientos (aplicar/anular/D8),
   en reportes y en la conciliación con la factura del broker.
2. **Provisión estimada de aduana/landed cost.** Exigiría **capturar una estimación** al recibir o
   devengar (Dr Inventario / Cr provisión) y luego **ajustar contra la factura real / PDE**
   (reversa/ajuste de la diferencia), con una política de estimación y de tratamiento de diferencias.
   Hoy **no hay campo ni proceso de estimación** en recepción/FCP/PDE.
3. **El circuito actual** (capitalizar el gasto real al aplicar el PDE, con split Inventario/COGS y
   costeo por lote/serie desde T1210, y la explicación 3 vs 2 líneas de §7.c) es **válido y
   consistente** con NIC 2/IAS 2; el **almacén transitorio** de T1209 es operativo (un almacén), no
   una cuenta. **Recomendación:** mantener el circuito actual; si se quiere **paridad SAP B1**, hacer
   un incremento específico con **decisión del usuario** sobre cuál de las dos opciones y con qué
   cuentas/marcas. **No se implementa aquí.** Detalle ampliado: `ACCOUNTING_ENTRIES_GUIDE.md` §7.d.6
   y §7.c.3; `plan-g1-precio-entrega.md` §13.11; `plan-importacion-f3.md` §19.

**G2 tras T1211:** la **lectura** de G2 en F4 está implementada (esta sección); **lo que no hay** es
**generación automática de G2 desde el PDE** (fuera de T1211). No confundir con el clearing/provisión:
son tres piezas distintas (G2 = revalorización; clearing = cuenta de asignación; provisión =
estimación).

### 9.7 Gates de documentación y cierre

- `npm run audit:encoding:check` (raíz): **VERDE** — 0 hallazgos sin declarar, 0 declaraciones
  huérfanas (4287 ficheros medidos: raíz, backend y frontend; R1 caracteres de control = 0,
  R2 secuencias doble-codificadas = 24, todas cubiertas por declaración).
- `npm run audit:agents-figures`: **VERDE — 30/30 figuras** (`RESUMEN: figuras=30 verdes=30 rojas=0
  no_medidas=0 anclas_no_evaluables=0 hallazgos=0 problemas=0`; `docs-t1211-agents-figures.log`).
  T1211 movió `date-class-apariciones` **1739 → 1746** (0 hallazgos; ambiguos 1504) y
  `collection-caps-produccion` volvió a **0** (el `findMany` de G2 queda con `// collection-caps-ok:`
  en la línea inmediatamente anterior; sin `take`); actualizados `AGENTS.md` y
  `scripts/audit-agents-figures.declarations.json` en el mismo empujón.
- `git diff --check`: **verde** en raíz, `backend-erp` y `erp-frontend` (exit 0).
- **Commits y CHANGELOG:** backend **`47fb44a5`** (impl. **`94019f10`** con CHANGELOG **#120**; cierre **`47fb44a5`**; origin = deploy); frontend **`2fbcbef5`** (impl. **`fcf7af29`** con CHANGELOG **#135** y el spec Playwright F3.3; cierre **`2fbcbef5`**; origin); raíz **`PENDIENTE_HASH_ROOT`**; **cierre verificado (root):** pre-push BE 421 suites / 5.775 tests PASS, pre-push FE Karma 5.644 y bundle 158,6 / 2.334,5 kB; UAT sin migración nueva + smoke; on-prem b.32/b.33; `ci:local` 13/13.
