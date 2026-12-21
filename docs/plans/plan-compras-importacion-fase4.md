# Plan — Fase 4 del flujo de compras / importación: informe «Importación por proyecto» (T1207)

> **Estado:** implementada, testeada y documentada el **2026-12-20** (pedido del usuario: «continuemos
> con lo que indiques», tras recomendar F4 al cerrar la Fase 3 / T1206). **Backend
> `baac6a6f`** · **frontend `45094039`** · **raíz `9c875f3`**
> (hashes a completar por el commit de cierre). **Sin migración ni cambio de schema; sin asientos
> contables nuevos.** **Playwright F4:** **2 passed (10,9 min; `auth.setup` + 1 caso)** en
> `pw-f4report-ui-1.log`, con `erp_test` restaurada (huella idéntica `326586f3efef` en 227 tablas).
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
| **¿Qué significa cada número?** | **Gastos** = `expenseTotalBase`; **capitalizado** = `capitalizedTotal`; **COGS** = `cogsTotal`; **landed en existencia** = estimación por línea de costo `allocatedToInventory × min(1, max(0, stockPhysical) / quantity)`; **existencia valorizada** = stock **actual** de los pares únicos `(itemId, warehouseId)` del proyecto: `Stock.stockPhysical × Stock.avgCost`; el `summary.inventoryValue` **deduplica** pares entre proyectos (la fila de proyecto puede solaparse y lo aclara `notes`). **No incluye G2 / revalorización** | §2.2, §2.3; `notes` de la respuesta; E2E caso (1) |
| **¿Qué documentos entran?** | **Solo PDE `APPLIED`**. Los `DRAFT` y `CANCELLED` **no suman** y se informan en `summary.draftsIgnored` / `summary.cancelledIgnored` (con el **mismo** filtro de fecha/proyecto/sucursal); la pantalla muestra un aviso cuando son > 0 | E2E caso (2); §2.1 |
| **Fechas y moneda** | Los bordes `from`/`to` son **días del tenant** (`AAAA-MM-DD`) y se anclan a la zona del tenant (`tenantDateRange` sobre `LandedCost.date`); la salida `date`/`postingDate` es date-only `AAAA-MM-DD` (`postingDate` con `postingDay`: una medianoche UTC exacta —el alta con un payload de día— conserva el día escrito; otro instante se lee en la zona del tenant); los importes van en **moneda base** (la pantalla los rotula «Bs») y `expenseTotalBase = capitalizedTotal + cogsTotal` por PDE | E2E caso (3); unitarios de filtros; §2.1 |
| **Pruebas** | Backend unit `purchase-import-report.service.spec.ts` **22/22**; E2E `purchase-import-report.e2e-spec.ts` **4/4 PASS** (70,2 s; aislada previa 66,2 s; **árbol final 78,8 s**); FE Karma focal **16/16**, `tsc` app/spec 0, `ng build` de producción, `ng lint` y `audit:ci` verdes; Playwright F4 **2 passed** (`auth.setup` + 1 caso; 10,9 min) | §4 |

**Lo que NO se hizo (declarado):** **enganche con G2** (revalorización de inventario) ni revalorización
propia; **imputación exacta por proyecto** (la existencia valorizada es el stock actual de los pares
tocados y puede incluir otros orígenes / solaparse entre proyectos); **migración, cambio de schema o
asientos nuevos** (el informe es de **solo lectura** sobre documentos ya costeados); **filtro de
sucursal en la UI** (el endpoint acepta `branchId`, la pantalla no lo expone); F3 (origen Factura de
Compra, lotes/serie, dimensiones por línea de gasto, import/export de tipos). **Actualización
T1208:** F3.1 (visibilidad contable del PDE, dimensiones por línea de gasto, CSV de tipos) quedó
implementada después — ver [`plan-importacion-f3.md`](plan-importacion-f3.md); siguen pendientes
**F3.2 (origen Factura de Compra)** y **F3.3 (lote/serie)**. **Actualización T1209:** F3.2 (origen
**Factura de Compra directa**, almacén transitorio operativo, asiento preliminar estándar y 2 vs 3
líneas) quedó implementada después — ver [`plan-importacion-f3.md`](plan-importacion-f3.md)
§10–§14; el informe F4 suma `purchaseInvoiceId/purchaseInvoiceCode` y la columna/CSV «Origen»;
**F3.3 (lote/serie) sigue pendiente**.

---

## 1. Contexto y alcance

La Fase 1 (T1204) corrigió el Precio de Entrega (PDE), la Fase 2 (T1205/T1205b) lo llevó al mapa y
automatizó los gastos del proyecto, y la Fase 3 (T1206) congeló su ciclo de vida. El plan G1 dejaba
**F4 (P2)** como pendiente: un **informe «Importación por proyecto»** que mostrara, por **Proyecto /
código de importación**, **gastos vs capitalizado a inventario vs COGS vs existencia valorizada**.

**Decisión de producto.** El informe es una **lectura agregada** de lo que ya está aplicado (no crea
documentos, no revaloriza, no contabiliza). Para que los números sean confiables y no prometan más de
lo que hay, publica con la respuesta **cuatro notas** (`notes`) que explican las definiciones y los
límites: solo `APPLIED`; existencia valorizada actual (puede solaparse); landed en existencia como
**estimación**; moneda base y ausencia de enganche con G2.

**Alcance:** backend (`src/reports/purchase-import-report.service.ts`, DTO, controller y module de
`reports`, spec unitario y E2E) y frontend (`pages/reports/purchase-import-report/*`, servicio, ruta,
card del menú de Informes, Karma y Playwright de UI). **Sin schema, migración ni cambios contables.**

---

## 2. Backend

### 2.1 Endpoint y contrato

`GET /reports/purchase-imports-by-project` — hereda `@RequirePermission('reports', 'view')` del
`ReportsController` (401 sin sesión; 403 si el usuario no tiene el permiso; 200 para el admin).

**Filtros (query, DTO `PurchaseImportReportFiltersDto`):**

| Filtro | Tipo | Regla |
|---|---|---|
| `from?` | día `AAAA-MM-DD` del tenant | `@IsTenantDay`; la cadena vacía equivale a «sin filtro»; se ancla con `tenantDateRange(from, to, timeZone)` sobre `LandedCost.date`; un día inexistente responde **400** con el valor en el mensaje (no filtra en silencio un rango vacío) |
| `to?` | día `AAAA-MM-DD` del tenant | igual que `from`; ambos son **inclusivos** |
| `projectId?` | entero ≥ 1 | acota `LandedCost.projectId` (aplica también a los contadores de ignorados) |
| `branchId?` | entero ≥ 1 | acota `LandedCost.branchId` (la sucursal **del PDE**); opcional, **no** obliga a nada |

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
    "draftsIgnored": 0, "cancelledIgnored": 0
  },
  "projects": [ /* una fila por proyecto o «Sin proyecto» */ ],
  "notes": [ /* 4 advertencias */ ]
}
```

- **Resumen:** `projectCount`, `pdeCount`, `expenseTotalBase`, `capitalizedTotal`, `cogsTotal`,
  `landedInInventory`, `inventoryValue`, `draftsIgnored`, `cancelledIgnored`.
- **Fila de proyecto:** `projectId`, `projectCode`, `projectName`, `pdeCount`, `pdeCodes[]`,
  `expenseTotalBase`, `capitalizedTotal`, `cogsTotal`, `landedInInventory`, `inventoryValue`,
  `items[]`, `pdes[]`.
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
  `allocatedToInventory` (Σ `LandedCostItem.allocatedToInventory`), `landedInInventory`.
- `appliedAt` es instante; `date` y `postingDate` son **date-only** `AAAA-MM-DD` (el `postingDate`
  guarda el día que se escribió: una medianoche UTC exacta no se corre al día anterior en La Paz).
  Todos los importes y
  cantidades se publican como **números** (no strings); los importes se redondean a centavos y las
  cantidades/tasa hasta 6 decimales.

**Orden estable (sin depender del locale del proceso):** PDE por `date` asc, `id` asc; gastos por
`lineNum`, `id`; proyectos por `projectCode` ascendente con «Sin proyecto» al final; artículos por
`itemCode`, `warehouseCode`, `itemId`, `warehouseId`.

**`notes` (4 advertencias de la raíz, viajan en la respuesta y la pantalla las muestra):**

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
   cogsTotal`. **No incluye enganche con G2** (revalorización de inventario) ni imputación exacta por
   proyecto.

### 2.2 Definiciones y reglas de cálculo

| Métrica | Fórmula / origen | Advertencia publicada |
|---|---|---|
| **Gastos** `expenseTotalBase` | Σ de `LandedCost.expenseTotalBase` de los PDE `APPLIED` (moneda base) — por PDE y por proyecto; en el resumen, Σ de proyectos | `expenseTotalBase = capitalizedTotal + cogsTotal` por PDE; `expenseTotal` es el total en la moneda del documento (solo en el PDE) |
| **Capitalizado** `capitalizedTotal` | Σ de `LandedCost.capitalizedTotal` (lo que fue al costo del inventario) | moneda base |
| **COGS** `cogsTotal` | Σ de `LandedCost.cogsTotal` (la parte ya vendida) | moneda base |
| **Landed en existencia** `landedInInventory` | **Estimación por línea de costo** `LandedCostItem`: `allocatedToInventory × min(1, max(0, stockPhysical) / quantity)`; 0 si `quantity <= 0` (o si `allocatedToInventory <= 0` / no hay stock). Se **redondea por línea** (`Money.mulMoney`) y se suma en `Decimal`: así proyecto = Σ artículos y resumen = Σ proyectos, al céntimo | «estimación»; depende de la existencia **actual** del par y es aproximada si hay otras recepciones del mismo artículo/almacén |
| **Existencia valorizada** `inventoryValue` | Stock **actual** de los pares únicos `(itemId, warehouseId)` tocados por los PDE aplicados: `Stock.stockPhysical × Stock.avgCost` (a centavos; 0 si no hay fila de `Stock`). La fila de proyecto suma sus pares; el `summary` **deduplica** los pares compartidos entre proyectos | puede incluir existencias de otros orígenes y **solaparse** entre filas de proyecto; el resumen cuenta cada par una vez |
| **PDE ignorados** `draftsIgnored` / `cancelledIgnored` | `count` de `LandedCost` en estado `DRAFT` / `CANCELLED` con el **mismo** filtro (`tenantId`, fecha, proyecto, sucursal). No suman en ningún total; ni su código ni su importe aparecen en `projects` | solo se cuentan |
| **Conteos** | `projectCount` = filas publicadas (incluido «Sin proyecto» si tiene PDE aplicados); `pdeCount` = PDE `APPLIED` agrupados | — |

**Redondeo y consistencia.** El dinero se opera con `Decimal`/`Money` (`money`, `mulMoney`,
`roundMoney`, `sumMoney`); `.toNumber()` solo al serializar. `landedInInventory` se redondea **por
línea** y se suma; `inventoryValue` se calcula por par y se suma. El E2E comprueba, con dos proyectos
que comparten el mismo par artículo/almacén, que:

- proyecto A: gastos 400 → capitalizado 120 + COGS 280; stock final 8 u @ 129,375;
  `landedInInventory = 120 × min(1, 8/10) = 96`; `inventoryValue = 8 × 129,375 = 1.035`;
- proyecto B: gastos 115 → capitalizado 115, COGS 0; `landedInInventory = 115 × min(1, 8/5) = 115`;
  `inventoryValue = 1.035` (el **mismo** par vale lo mismo en las dos filas);
- resumen: gastos 515, capitalizado 235, COGS 280, landed 211, **`inventoryValue` 1.035** (no 2.070:
  el par se cuenta una vez), `draftsIgnored: 1` (un PDE `DRAFT` del proyecto A), `cancelledIgnored: 0`.

### 2.3 Consultas y rendimiento

- Los PDE aplicados se leen en **una** consulta con `select` de relaciones (proyecto, proveedor,
  recepción, gastos con cuenta/tipo y líneas de costo con artículo/almacén): **sin N+1**.
- El `Stock` de todos los pares únicos se lee en **una** consulta (`OR` de pares, `take: pairs.size`,
  una fila como máximo por el `@@unique([tenantId, itemId, warehouseId])` de `Stock`).
- La consulta de PDE **no lleva `take`**: la cota es el filtro del usuario (rango + proyecto +
  sucursal) y un `take` escondería PDE del proyecto y publicaría totales falsos; está declarado con
  `// collection-caps-ok:` en el servicio (gate `audit:collection-caps`).
- `tenantId` está en **todas** las consultas; `DRAFT`/`CANCELLED` se cuentan con dos `count` en
  paralelo con el mismo `baseWhere`.

**Archivos backend:** `src/reports/purchase-import-report.service.ts` (servicio, 642 líneas, con las
definiciones y `REPORT_NOTES`), `src/reports/dto/purchase-import-report.dto.ts`,
`src/reports/reports.controller.ts` (+ endpoint), `src/reports/reports.module.ts` (+ provider),
`src/reports/purchase-import-report.service.spec.ts` (21 tests) y
`test/purchase-import-report.e2e-spec.ts` (4 casos).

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
  en existencia (est.), Existencia valorizada —todas en **Bs** con formato es-BO (`1.2-2`)—; meta con
  **PDEs aplicados**, **Proyectos** y **Generado** (fecha/hora del tenant); aviso
  `purchase-import-ignored` solo si `draftsIgnored` o `cancelledIgnored` > 0 («1 borrador ignorado»,
  «N PDEs anulados ignorados», sufijo «Solo se incluyen PDEs aplicados.»).
- **Tabla por proyecto:** Proyecto / Código importación («código — nombre» o «Sin proyecto»), PDEs
  («N · PDE-1, PDE-2»), Gastos (Bs), Capitalizado (Bs), COGS (Bs), Landed en existencia (est., Bs),
  Existencia valorizada (Bs) y acción **Ver detalle**; el click en la fila también selecciona. Se
  selecciona la primera fila al generar y se conserva la selección si sigue existiendo.
- **Detalle seleccionable:** título «Detalle: {proyecto}»; tablas **PDEs del proyecto** (Código,
  Fecha —con «Contab.: fecha» si difiere—, Recepción, Proveedor, Gastos, Capitalizado, COGS, Landed
  en exist. (est., Bs), Estado «Aplicado», Aplicado), **Gastos del proyecto** (Código PDE, Fecha,
  Cuenta, Descripción, Tipo de gasto, Factura, Reparto, Importe base (Bs)) y **Artículos y
  existencia** (Artículo, Almacén, Recibido, En existencia, Costo promedio (Bs), Valor existencia
  (Bs), Landed en existencia (est., Bs)). Notas «Notas del informe» bajo la tabla.
- **Estados:** `loading` en la tabla, **vacío** («Sin datos» antes de generar; «Sin importaciones en
  el período» tras generar sin PDE), **error** persistente en la tabla con reintento y toast («No se
  pudo cargar el informe de importación por proyecto…»), y descarte de respuestas tardías por
  secuencia de petición.
- **Formato:** importes con `formatNumber(..., locale, '1.2-2')`, cantidades `1.0-6`, fechas
  date-only `dd/MM/yyyy` (se formatean sin convertir zona), `appliedAt` con la zona del tenant.

**Exportar CSV (`importacion-por-proyecto-AAAA-MM-DD.csv`):** usa `downloadCsv` (BOM UTF-8,
separador `;`, CRLF; la fecha del nombre es la local del navegador). Antes de la tabla fija dos
líneas: «Resumen de importación por proyecto (importes base en Bs)» y «La existencia valorizada puede
solaparse entre proyectos; landed en existencia es una estimación.». Incluye: **Resumen por
proyecto** (cabecera, filas y fila **TOTAL** con `summary`), **detalle del proyecto seleccionado**
(PDEs, Gastos del proyecto y Artículos y existencia) y **Notas del informe**. Los importes se emiten
como números crudos.

**Archivos frontend:** `src/app/pages/reports/purchase-import-report/purchase-import-report.component.{ts,html,scss,spec.ts}`,
`src/app/pages/reports/reports.service.ts` (tipos y `getPurchaseImportReport`; solo envía filtros
definidos y no vacíos), `src/app/pages/reports/reports.routes.ts`,
`src/app/pages/reports/reports-menu.component.ts` y `e2e/purchase-import-report-ui.spec.ts`.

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

---

## 5. Criterios de aceptación (verificables)

1. `GET /reports/purchase-imports-by-project` exige `reports:view` (401/403/200) y devuelve
   `{filters, generatedAt, summary, projects[], notes[]}` con `notes` de longitud ≥ 4. ✅ E2E caso 4 y
   caso 1.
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

**Hashes:** backend `baac6a6f` (commit enmendado con `postingDay` + test 22 + E2E
aislado en árbol final) · frontend **`45094039`** · raíz `9c875f3` (root los completa en
`AUDIT.md` T1207).

---

## 6. Límites honestos y lo que sigue

1. **Sin enganche con G2** ni revalorización: el informe no revalúa el inventario ni imputa la
   existencia a un proyecto en particular. Queda como pendiente del plan G1.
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
7. **Sigue pendiente** (fuera de F4): **F3.3 (costeo por lote/serie)**, y los límites heredados de
   Fases 2–3 (UOM en multi; kardex con 2 líneas del mismo
   artículo; D8 con otras recepciones; D7 pre-fix; legacy fallback de cuenta sin backfill; la FRC no
   aplica IVA no computable). **F3.1** (visibilidad contable del PDE, dimensiones por línea de gasto
   e import/export CSV del maestro de tipos) quedó implementada después en **T1208** — ver
   [`plan-importacion-f3.md`](plan-importacion-f3.md); **F3.2** (origen Factura de Compra directa,
   almacén transitorio operativo y asiento preliminar) en **T1209** — ver el mismo plan §10–§14.
8. **E2E: 4/4 PASS** en la aislada previa (66,2 s; `be-f4report-e2e-final-20261220-160721.log`) y en
   el **árbol final** (78,8 s; `be-f4report-e2e-final-20261220-162028.log`, tras `postingDay` + test
   22 + asserts de `postingDate`). El fallo de las 15:55 se declara como colisión de
   entorno (dos suites sobre `erp_test`), no como defecto. **Playwright F4: 2 passed** (§4.3).

---

## 7. Operación (cómo se usa)

1. **Informes → «Importación por Proyecto»** (card entre Compras y Rentabilidad) o
   `/reports/purchase-imports`.
2. Elija **Desde** / **Hasta** (días del tenant, inclusivos) y, si quiere, un **Proyecto**; pulse
   **Generar**. La pantalla no consulta hasta que lo pide (no hay autoload).
3. Lea las tarjetas: **Gastos** (lo que costaron los gastos de importación de los PDE aplicados),
   **Capitalizado** (lo que fue a inventario), **COGS** (lo ya vendido), **Landed en existencia
   (est.)** (estimación de lo que queda en stock) y **Existencia valorizada** (stock actual de los
   artículos/almacenes del proyecto).
4. Si hay borradores o anulados bajo el filtro, aparece el aviso y se cuentan aparte: **no suman**.
5. Seleccione un proyecto en la tabla (o **Ver detalle**) para ver sus PDE aplicados, sus gastos
   (cuenta, tipo, factura, reparto, importe base) y sus artículos/existencia.
6. **Exportar CSV** descarga `importacion-por-proyecto-AAAA-MM-DD.csv` (BOM, `;`) con resumen,
   detalle del proyecto seleccionado y notas.
7. Lea las **Notas del informe**: la existencia valorizada puede solaparse entre proyectos, el
   landed en existencia es una estimación y no hay enganche con G2.

---

## 8. Referencias

- Plan G1: [`plan-g1-precio-entrega.md`](plan-g1-precio-entrega.md) (§7, §13.3, §13.7).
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
