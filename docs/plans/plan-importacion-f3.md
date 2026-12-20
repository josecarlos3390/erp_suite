# Plan — F3 del flujo de compras / importación: F3.1 (T1208) contabilidad visible del PDE, dimensiones por línea de gasto e import/export CSV de tipos

> **Estado:** **F3.1 implementada, testeada y documentada el 2026-12-20** (pedido del usuario:
> «continuemos con lo que sigue» + pregunta contable «¿por qué nuestro Precio de Entrega no genera
> asiento contable como SAP Business One? ¿no debería tener asiento? ¿qué dicen las buenas
> prácticas?» y captura SAP B1 de un asiento manual de comisión). **Backend
> `2e1c0776`** · **frontend `25a9d850`** · **raíz `PENDIENTE_HASH_ROOT`**
> (backend y frontend ya commiteados; el hash de la raíz lo completa el root en el commit de cierre;
> ver `AUDIT.md` T1208).
> **Sin migración ni cambio de schema.**
> **F3.2 (origen Factura de Compra) y F3.3 (costeo por lote/serie): PENDIENTES.**
> **Antecedentes:** [`plan-g1-precio-entrega.md`](plan-g1-precio-entrega.md) (§7, §13.3),
> [`plan-compras-importacion-fase1.md`](plan-compras-importacion-fase1.md) (T1204),
> [`plan-compras-importacion-fase2.md`](plan-compras-importacion-fase2.md) (T1205/T1205b),
> [`plan-compras-importacion-fase3.md`](plan-compras-importacion-fase3.md) (T1206) y
> [`plan-compras-importacion-fase4.md`](plan-compras-importacion-fase4.md) (T1207).
> **Respuesta contable completa:** [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md)
> §7.b (T1208) — «¿Genera asiento el PDE? — comparación con SAP B1 y buenas prácticas».
> **Evidencia:** `%TEMP%\purchase-audit-fase2\be-f3a-*` (unit, E2E, auditorías, censos) y
> `%TEMP%\fe-f3a-*` (Karma, lint, build, audit:ci).

---

## 0. Resumen para decidir (leer primero)

| Pedido / decisión | Qué quedó implementado | Evidencia |
|---|---|---|
| **«¿Por qué nuestro Precio de Entrega no genera asiento como SAP B1?»** | **Sí genera asiento automático al aplicar** (`LandedCostsService.apply` → `AccountingEngineService.createLandedCostJournalEntry`): **Dr Inventario** (lo que queda en stock) + **Dr COGS** (lo ya vendido) / **Cr cuentas de gasto**; el **borrador no contabiliza**; al anular se revierte (original `CANCELLED` + espejo `REVERSAL`) y, si cambia la partición, se emite la reclasificación D8. **Lo que faltaba era visibilidad**: el formulario no mostraba el asiento. **T1208** agrega `accountingEntries` en `GET /landed-costs/:id` y el panel **«Asiento contable»** con enlace al asiento. La captura SAP del usuario es un **asiento manual** de tránsito/clearing (`Dr Almacén Transitorio / Cr Gastos de Importación`), no el asiento automático del documento Landed Costs de SAP | §2; `ACCOUNTING_ENTRIES_GUIDE.md` §7.b; UAT `erp_uat2` PDE-1 → **ASI-000010**; unit `landed-costs` 37/37; E2E `landed-costs` 11/11 |
| **Visibilidad contable del PDE** (lo que T1208 resuelve) | `GET /landed-costs/:id` publica `accountingEntries[]` (aplicación + reclasificación D8 + reversas enlazadas por `reversalJournalEntryId`, orden id asc). En el formulario del PDE guardado, sección **«Asiento contable»**: borrador → aviso; aplicado → entradas, código, estado, fecha, moneda/TC, líneas (cuenta, descripción, proyecto/dims, debe/haber en moneda base), totales y notas; anulado → original anulado + reversa/reclasificación; **«Ver asiento»** → `/journal-entries/:id` solo con `journal-entries:view`; sin permiso el código se ve sin enlace; degradación sin entradas. La **pantalla del asiento** (`journal-entries-form`) ahora muestra el código `ASI-…` en la cabecera (fix del root, fuera de los write scopes de fe-f3a) | §3.1, §4.1; unit 6 casos nuevos; E2E 11/11; Karma 13 casos nuevos |
| **Dimensiones contables por línea de gasto** (F3.1) | `GET /landed-costs/project-expenses` devuelve `projectCode`/`dimension1..5` de la línea de factura; el formulario captura/edita proyecto y dims **por fila** (auto-cargadas heredan; manuales nacen vacías; etiquetas y centros de costo del tenant); el payload envía siempre las seis claves (`null` explícito al borrar). Backend: `explicitOrInheritedText` — `null`/`''` borran la herencia; solo `undefined` hereda de la línea trazada (antes `??` re-heredaba). El asiento ya llevaba dims por gasto (T1204) | §3.2, §4.2; unit 2 casos nuevos; E2E caso nuevo; Karma 13 casos nuevos |
| **Import/export CSV del maestro de tipos** (F3.1) | `GET /landed-cost-types/export` (`landed-costs:view`; BOM UTF-8, `;`, cabecera `codigo;nombre;descripcion;cuentaCodigo;metodoReparto;estado`, CRLF, cuenta por código, todos los estados, escapado, hasta 5000). `POST /landed-cost-types/import` (`landed-costs:create`; body `{csv}` ≤ 200000; parser BOM/CRLF/`;` o `,`/comillas/alias; valida **todo** antes de escribir; **atómico**; upsert por `(tenantId, code)` en una sentencia `INSERT … ON CONFLICT DO UPDATE` que conserva `id`/`isSystem`; estados ACTIVE/INACTIVE; cuentas bloqueadas/inactivas rechazadas; máximo 1000 filas; 400 `Fila N: …` hasta 8 + «y N más»; `{created, updated, total}`). FE listado de tipos: **Exportar CSV** / **Importar CSV** (solo con `landed-costs:create`), banner de resumen/errores y recarga; descarga `tipos-gasto-importacion.csv` | §3.3, §3.4, §4.3; unit `landed-cost-types CSV` 13/13; E2E `landed-cost-types-csv` 5/5; Karma 6 casos nuevos |
| **F3.2 — origen Factura de Compra para el PDE** | **PENDIENTE.** Sin diseño cerrado ni implementación: el PDE sigue naciendo de una **recepción** (`purchaseReceiptId`) | §7.1 |
| **F3.3 — costeo por lote/serie** | **PENDIENTE.** El costeo sigue aplicándose al par **artículo + almacén** (`Stock.avgCost`); no hay reparto del PDE por lote ni por serie | §7.2 |
| **Lo que NO se hizo** | Cuenta de **tránsito/clearing** por tipo ni **provisión estimada** de aduana/landed costs (decisión de mapeo/circuito, no implementada); edición manual del asiento del PDE; cambios al motor contable, cuentas, mapeos, permisos o schema; migración; recalcular o reescribir asientos históricos | §7.3 |

**Pruebas medidas:** backend unit 2 suites / **50/50** (`landed-costs` **37/37** + `landed-cost-types`
CSV **13/13**); E2E `landed-costs` **11/11** y `landed-cost-types-csv` **5/5**; FE Karma focal **81
SUCCESS** (form 58 + servicio 9 + `landed-cost-types` 14); `tsc` app/spec 0, `ng lint`, prettier,
`ng build` AOT y `audit:ci` verdes. **Playwright T1208 — 3 passed (11,6 min; exit 0;
`pw-f3a-20261220-run4.log`)** con `e2e/landed-cost-f3-ui.spec.ts` + `auth.setup` y `erp_test`
restaurada (huella `8ca072b01bc3` en 227 tablas): PDE-1 `IMP-F3-627737` con dims capturadas →
aplicado → `ASI-000019` `POSTED` (transactionId 1336) con enlace `/journal-entries/1336` y chip
visible; CSV export 4 filas, import `TIPO-F3-638598` creado y cuenta `9.9.9.999` rechazada. Detalle
en §5 y en `AUDIT.md` T1208. **Suite completa del backend y Karma completo del frontend (pre-push),
push/UAT/on-premise: root cierra.**

---

## 1. Contexto y alcance

La F3 original del plan G1 ([`plan-g1-precio-entrega.md`](plan-g1-precio-entrega.md) §7) juntaba
cuatro cosas de distinta naturaleza: **origen Factura de Compra** en el PDE, **costeo por lote/serie**,
**dimensiones contables por línea de gasto** e **import/export del maestro de tipos**. Tras la Fase 4
(T1207) el usuario pidió «continuemos con lo que sigue» y, en paralelo, preguntó por qué su Precio de
Entrega no generaba asiento como SAP B1 (adjuntó una captura de un asiento manual de comisión). La
revisión del código y de la evidencia UAT mostró que **el asiento del PDE existe desde T1204** y que
el hueco real era **verlo** en el documento; además, las dimensiones por línea y el CSV del maestro
eran piezas autocontenidas que no necesitan schema. Por eso **F3 se dividió**:

- **F3.1 — T1208 (esta entrega):** contabilidad visible del PDE (`accountingEntries` + panel),
  dimensiones contables por línea de gasto (herencia/borrado explícito) e import/export CSV del
  maestro de tipos de gasto. **Sin migración ni cambio de schema.**
- **F3.2 — pendiente:** origen **Factura de Compra** para el PDE (además de recepción). No se tocó.
- **F3.3 — pendiente:** costeo por **lote/serie**. No se tocó.

La respuesta contable completa (SAP B1, NIC 2/IAS 2, la captura de tránsito, qué falta y cómo verlo
en pantalla) está en
[`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) §7.b; aquí queda el resumen y
lo que la UI/API exponen.

---

## 2. Respuesta contable en una página

### 2.1 ¿El PDE genera asiento?

**Sí.** Al **aplicar** (`POST /landed-costs/:id/apply`) el PDE genera un asiento automático y
balanceado:

```
Dr  INVENTORY  (parte de la mercadería aún en stock; por línea de costo)
Dr  COGS       (parte ya vendida; por línea de costo)
    Cr  cuenta de gasto (por cada línea de gasto: flete, seguro, aduana, servicio…)
```

El **borrador no contabiliza** (`accountingEntries: []`). Al **anular** se revierte: el original pasa
a `CANCELLED`, se crea el espejo `REVERSAL` (`(REVERSAL, originalJE.id)` enlazado por
`reversalJournalEntryId` del original) y, si cambia la partición inventario/COGS, se emite la
reclasificación **D8** `POSTED` (misma `(LANDED_COST, doc.id)` que el original). Multi-moneda: reparto
por mayor residuo (T1204); proyecto y dimensiones en las líneas según T1204/T1208.

**Evidencia real UAT `erp_uat2`, PDE-1 → ASI-000010** (`POSTED`, 2026-12-12, USD, TC 1):

| Línea | Cuenta | Debe USD | Haber USD | Base Bs |
|---|---|---|---|---|
| Dr | Inventario General `1.1.3.01.001` | 45,83 | — | 318,98 (debe) |
| Dr | Costos de Mercaderías Vendidas `5.1.1.01.001` | 4,17 | — | 29,02 (debe) |
| Cr | Otros Gastos de Administración `6.1.1.01.011` | — | 50,00 | 348,00 (haber) |

Cuadra documento (45,83 + 4,17 = 50,00 USD) y base (318,98 + 29,02 = 348,00 Bs); notas del asiento:
«Asiento automático — PDE-1». El asiento existía en el módulo de asientos; **lo que faltaba era que
el formulario del PDE lo mostrara** (T1208).

### 2.2 SAP Business One: qué hace y qué es la captura

- **SAP B1 con inventario perpetuo** genera al añadir el documento de **Landed Costs** un asiento
  automático: **debe a la cuenta de inventario / haber a la cuenta de asignación de landed costs**
  (*Landed Costs Allocation Account*, una cuenta de *clearing*). Cuando llega la factura del broker
  (A/P invoice basada en el documento de landed costs), se **debita la cuenta de asignación y se
  acredita al proveedor**, y la cuenta de asignación queda en cero. SAP exige esa cuenta de
  asignación **solo** a empresas con inventario perpetuo.
- **SAP B1 con inventario no perpetuo** **no** genera asiento al añadir el landed cost.
- **La captura del usuario** es un **asiento manual** (Registro en el diario, origen **DI**, con la
  anotación «se agregó manual la comisión»): **Dr Almacén Transitorio 190.198,23 Bs / Cr Gastos de
  Importación 190.198,23 Bs**. No es el asiento automático del documento Landed Costs de SAP: es un
  paso **manual** de un circuito de importación (tránsito/clearing) para mover una comisión entre
  cuentas. Nuestro PDE **no** usa una cuenta de tránsito/clearing por tipo ni provisiones estimadas:
  capitaliza directamente **Dr Inventario/COGS / Cr la cuenta del gasto ya contabilizado** (la FCP
  del gasto debitó esa cuenta; el PDE la acredita para que no quede doble gasto).

Fuentes SAP: [SAP Learning — Managing Landed Costs During the Import Process](https://learning.sap.com/courses/discovering-sap-business-one-web-client-logistics/managing-landed-costs-during-the-import-process_a7dd5cce-1de6-4715-9a8d-130fbdf06248)
(«Effect in Accounting»: débito a inventario / crédito a la cuenta de asignación; «en una empresa no
perpetua no se crea asiento») · [SAP Help — Landed Costs](https://help.sap.com/docs/SAP_BUSINESS_ONE/68a2e87fb29941b5bf959a184d9c6727/44f8c616445241aae10000000a114a6b.html) ·
[SAP Help — Defining G/L Accounts for Landed Costs (Perpetual Inventory Companies)](https://help.sap.com/docs/SAP_BUSINESS_ONE/68a2e87fb29941b5bf959a184d9c6727/ac8d58a730724fefb7d26fa1f79da34a.html)
(la cuenta de asignación es solo para inventario perpetuo y «posting a landed costs document for
these companies automatically creates a journal entry»).

### 2.3 Buenas prácticas (NIC 2 / IAS 2)

El coste de adquisición de los inventarios incluye el precio de compra, los aranceles y otros
impuestos no recuperables, el transporte, la manipulación y los seguros, y **otros costos
directamente atribuibles a la adquisición** (fletes, despacho, comisiones del broker). Ese costo se
**capitaliza** en el inventario y se reconoce en resultado (**COGS**) cuando la mercadería se vende.
No se duplica el gasto; la trazabilidad y la reversa son parte de una buena práctica contable.

Nuestro PDE sigue ese criterio: **Dr Inventario** por la parte que sigue en stock, **Dr COGS** por la
ya vendida, **Cr la cuenta de gasto** que la FCP ya había debitado; el asiento cuadra en documento y
en base, y la anulación deja rastro (reversa + reclasificación D8). No es un «asiento de tránsito»
como el de la captura, sino una **capitalización directa contra el gasto ya reconocido**.

### 2.4 Qué falta (no implementado) y qué agrega T1208

| Pieza | Estado |
|---|---|
| Asiento automático del PDE al aplicar | **Implementado desde T1204** (Dr Inventario + Dr COGS / Cr gasto; reversa D8). |
| **Visibilidad** del asiento en el PDE | **Implementado en T1208**: `accountingEntries` + panel «Asiento contable» + «Ver asiento». |
| Cuenta de **tránsito/clearing** («Almacén Transitorio» / *Landed Costs Allocation*) por tipo | **No implementado.** Es una decisión de mapeo/circuito contable (siguiente mejora); no se promete. |
| **Provisión estimada** de aduana/landed costs y ajuste posterior | **No implementado.** El PDE capitaliza importes de gastos ya contabilizados (FCP) o manuales. |
| Limpieza automática de la cuenta de tránsito con la factura del broker | **No aplica hoy**: no hay cuenta de tránsito; la FCP del gasto se acredita directamente. |
| Origen **Factura de Compra** (F3.2) y **lote/serie** (F3.3) | **Pendientes** (§7). |

**Cómo verlo en pantalla:** en el PDE guardado, sección **«Asiento contable»** (§4.1). Borrador →
aviso de lo que se generará; aplicado → entradas con líneas, totales y notas; anulado → original
**Anulado** + reversa/reclasificación; **«Ver asiento»** abre `/journal-entries/:id` si el usuario
tiene `journal-entries:view` (sin permiso, el código se muestra sin enlace).

---

## 3. Backend

### 3.1 `GET /landed-costs/:id` — `accountingEntries[]`

El detalle del PDE agrega `accountingEntries` (además de `distribution` y el documento). Solo lee
asientos del `tenantId` de la sesión.

- **Qué devuelve:** la **aplicación** (`sourceDocumentType = LANDED_COST`, `sourceDocumentId = id`),
  la **reclasificación D8** (misma fuente) y las **reversas espejo** enlazadas por
  `reversalJournalEntryId` de las entradas anteriores. La reversa **no** lleva
  `sourceDocumentId` del PDE (su fuente es el asiento original); por eso se busca por el enlace.
  Se deduplica por `id` y se ordena por `id` ascendente; consulta primaria con `take: 10`.
- **Cabecera de cada entrada (`LandedCostAccountingEntry`):** `id`, `code`, `status`, `date`
  (ISO o `null`), `postingDate` (ISO o `null`), `currency`, `exchangeRate` (number o `null`),
  `notes`, `reversalJournalEntryId` (number o `null`), `lines[]`.
- **Línea (`LandedCostAccountingEntryLine`):** `id`, `lineNum`, `accountId`, `accountCode`,
  `accountName`, `description`, `debit`, `credit`, `debitLocal`, `creditLocal`, `currency`,
  `projectCode`, `dimension1..5`, `partnerCode`. Los **importes van siempre como `number`** (`0` en
  la pata sin importe: nunca `null`); `date`/`postingDate` como ISO; líneas ordenadas por
  `lineNum` asc.
- **Estados:** `POSTED` (contabilizado: la aplicación vigente, la reversa espejo y la
  reclasificación), `CANCELLED` (el original revertido tras anular). En **borrador**:
  `accountingEntries: []` (el borrador no contabiliza).
- **Degradación:** un PDE antiguo sin asiento (p. ej. contabilidad inactiva) devuelve `[]`; el FE
  muestra el aviso de «sin detalle de entradas» y, si existe, `transactionId`.
- **Sin asientos nuevos ni cambios al motor contable:** la exposición es de solo lectura.

### 3.2 Dimensiones contables por línea de gasto

- `GET /landed-costs/project-expenses`: cada línea candidata publica **`projectCode`** y
  **`dimension1..5`** de la línea de factura (`PurchaseInvoiceItem`) para que el formulario las
  precargue (auto-carga y selector manual) y el backend las herede si el gasto no las trae.
- **Regla de borrado/herencia** (`explicitOrInheritedText`, `landed-costs.service.ts`):
  - Si la clave viene en el payload (`!== undefined`), **manda tal cual**: `null` o `''` (tras
    `trim`) → `null`; así el usuario **borra** una dimensión heredada de la factura.
  - Solo si viene `undefined` se **hereda** de la línea trazada (`PurchaseInvoiceItem`); para
    `projectCode`, si no hay trazada, del proyecto por defecto del documento.
  - **Antes** se usaba `??`, de modo que un `null` explícito re-heredaba y desde la UI no se podía
    borrar la dimensión heredada. Ahora el FE envía **siempre** `projectCode, dimension1..5` con
    valor o `null` explícito.
- **En el asiento:** las dims del gasto van a la pata de **crédito a la cuenta de gasto**; el
  **Dr COGS** lleva las de la línea de recepción; **Dr Inventario** conserva el proyecto y no lleva
  dims (se sanean por diseño). El `projectCode` del gasto, si queda vacío, cae al de la cabecera al
  construir el asiento (`apply`). Detalle T1204 en `ACCOUNTING_ENTRIES_GUIDE.md` §7.b.

### 3.3 `GET /landed-cost-types/export`

- **Permiso:** `landed-costs:view`. **Respuesta:** texto CSV con `Content-Type: text/csv;
  charset=utf-8` y `Content-Disposition: attachment; filename="tipos-gasto-importacion.csv"`.
- **Formato:** BOM UTF-8 (`\uFEFF`), separador `;`, cabecera fija
  `codigo;nombre;descripcion;cuentaCodigo;metodoReparto;estado`, saltos **CRLF**, CRLF final.
- **Filas:** todos los estados, ordenadas por estado y código (`status asc, code asc`); la cuenta se
  exporta por su **código**; `descripcion` nula → celda vacía; celdas con `"`, `;`, CR o LF se
  entrecomillan con comillas dobles escapadas (`""`). Maestro vacío → BOM + cabecera + CRLF.
- **Cota:** `take: 5000` (cota del catálogo maestro del tenant para `collection-caps`).

### 3.4 `POST /landed-cost-types/import`

- **Permiso:** `landed-costs:create` (un lector con solo `view` exporta 200 pero importa 403).
  **Body:** `ImportLandedCostTypesDto` `{ csv: string }` — `@IsString`, `@MinLength(1)`,
  `@MaxLength(200000)`.
- **Parser:** BOM opcional; autodetecta `;` o `,` contando fuera de comillas en la cabecera;
  CRLF/LF (también dentro de comillas, normalizado a `\n`); comillas dobles con `""` como comilla
  literal; campos con separador/salto dentro de comillas; conserva la **línea física** de cada
  registro para el error. Cabeceras normalizadas (minúsculas, sin tildes ni espacios) con alias:
  `codigo`/`code`, `nombre`/`name`, `descripcion`/`description`,
  `cuentaCodigo`/`cuenta`/`accountCode`, `metodoReparto`/`allocationMethod`, `estado`/`status`.
  Columnas obligatorias: `codigo`, `nombre`, `cuentaCodigo`; opcionales: `descripcion`,
  `metodoReparto`, `estado`; una columna desconocida se ignora; columnas repetidas → 400; una fila
  con más columnas que la cabecera → error de esa fila.
- **Valores y límites:** código `trim`+`MAYÚSCULAS` (≤ 20), nombre (≤ 120), descripción (≤ 500),
  método `ROW_TOTAL` por defecto (`ALLOCATION_METHODS`), estado `ACTIVE` por defecto o `INACTIVE`;
  código repetido dentro del archivo (comparado tras `trim`+mayúsculas) → error con la fila
  anterior; **máximo 1000 filas de datos**; al menos una fila; CSV vacío / sin datos → 400 con la
  cabecera esperada. La **cuenta** (`cuentaCodigo`) debe existir en el tenant y no estar
  **bloqueada o inactiva** (misma regla que el alta).
- **Validación total y atomicidad:** se valida **todo** antes de escribir; si hay un solo error no
  se persiste nada. Los errores se agrupan en un **400**:
  `No se importó ningún tipo de gasto: el CSV tiene N error(es). Fila X: … | Fila Y: … | y N más`
  (máximo **8** filas listadas + «y N más»).
- **Escritura:** una única sentencia `INSERT … ON CONFLICT ("tenantId", "code") DO UPDATE SET …` en
  lote (`Prisma.join`), dentro de una transacción. **Upsert por `(tenantId, code)`**: conserva
  `id` e `isSystem` del existente; un código nuevo nace con `isSystem = false`; `tenantId` viaja en
  el INSERT y en la clave del conflicto (aislamiento explícito). No borra tipos ausentes del CSV.
- **Respuesta:** `{ created, updated, total }` (conteo por códigos existentes antes del upsert).
  La importación **no** toca `LandedCost` ni asientos.

### 3.5 Archivos y permisos

- Nuevos: `backend-erp/src/landed-costs/dto/import-landed-cost-types.dto.ts`,
  `src/landed-costs/landed-cost-types.service.spec.ts`,
  `test/landed-cost-types-csv.e2e-spec.ts`.
- Modificados: `src/landed-costs/landed-costs.service.ts` (`accountingEntries`,
  `explicitOrInheritedText`, dims en `project-expenses`), `src/landed-costs/landed-costs.service.spec.ts`,
  `test/landed-costs.e2e-spec.ts`, `src/landed-costs/landed-cost-types.controller.ts`,
  `src/landed-costs/landed-cost-types.service.ts`,
  `scripts/derived-invariants.declarations.json` (re-anclaje 1101→1294 y 1103→1296).
- **Sin permisos nuevos:** export usa `landed-costs:view`; import usa `landed-costs:create`. La
  visibilidad del asiento depende de `journal-entries:view` solo para el enlace.
- **Sin migración, sin schema, sin cuentas ni mapeos nuevos** (`LandedCost`, `JournalEntry` y
  `LandedCostType` ya existían).

---

## 4. Frontend

### 4.1 Panel «Asiento contable» (`landed-costs-form.component.{ts,html,scss}`)

En el formulario del PDE, **todo documento guardado** (`!isLoading && docId && doc`) muestra la
sección **«Asiento contable»** (hint: «Generado automáticamente al aplicar el costeo; el borrador no
contabiliza.»):

- **Borrador** (`isDraft`): aviso `pde-accounting-draft-notice` con «Al aplicar se generará el
  asiento contable: **Dr Inventario** (lo que queda en stock) + **Dr COGS** (lo ya vendido) / **Cr
  cuentas de gasto**. El borrador no contabiliza.» Sin tabla ni enlace.
- **Con entradas** (`hasAccountingEntries`): nota «Generado automáticamente al aplicar…»; por cada
  entrada una tarjeta `pde-accounting-entry-<id>` con **código** (`pde-accounting-entry-code`),
  **estado** (`pde-accounting-entry-status`: `POSTED` → «Contabilizado», `CANCELLED` → «Anulado»,
  `DRAFT` → «Borrador»), fecha contable (`postingDate ?? date`, `dd/MM/yyyy` sin correr el día por
  zona), moneda y TC, y «Reversa de #id» si `reversalJournalEntryId`; notas si las hay; tabla
  (`pde-accounting-lines`) con **Cuenta** (`código — nombre`), **Descripción**, **Proyecto /
  dimensiones** (etiquetas reales del tenant + `Partner` si hay `partnerCode`), **Debe (Bs)** y
  **Haber (Bs)** en moneda base (`debitLocal`/`creditLocal`, fallback a `debit`/`credit`); fila
  `pde-accounting-totals` con los totales por `Money.sumMoney`. Cada fila `pde-accounting-line-<id>`.
- **«Ver asiento»** (`pde-accounting-link`, `data-journal-entry-id`) → `router.navigate(['/journal-entries', id])`
  **solo si** el usuario tiene `journal-entries:view` (`hasPermission` del `auth`). Sin permiso, el
  código del asiento se muestra **sin enlace**.
- **Anulado:** el detalle trae el original `CANCELLED` (con su `reversalJournalEntryId`) y la
  reversa `POSTED` / la reclasificación D8 si la hubo; cada uno con su estado y sus líneas.
- **Degradación:** si `accountingEntries` no viene o está vacío (mock/versión antigua/contabilidad
  inactiva), aviso `pde-accounting-empty-notice` y, si existe, `Transacción contable #<transactionId>`;
  no rompe el formulario.
- **Pantalla del asiento (`journal-entries-form`).** `pw-f3a` detectó que la pantalla del asiento no
  mostraba el código `ASI-…` en la cabecera; el **root** lo corrigió (cambio FE pequeño, **fuera de
  los write scopes de fe-f3a**): `journal-entries-form.component.html` pasa `[docNumber]="entryCode"`
  a `app-document-form-header` y `.ts` agrega `entryCode` y lo llena en `loadEntry()` con
  `entry.code`. Con eso el enlace «Ver asiento» del PDE lleva a una pantalla que identifica el
  asiento con su código.

### 4.2 Dimensiones contables en la línea de gasto

- La grilla de gastos agrega la columna **Dimensiones** con botón
  `pde-expense-dimensions-toggle` (`data-dim-row`); despliega un bloque
  `pde-expense-dimensions-panel` con una fila por gasto (`pde-expense-dimensions-row-<index>`).
- Campos por fila: **Proyecto (código)** (`pde-expense-project-code-<index>`) y **Dim 1..5**
  (`pde-expense-dim-<n>` con `data-dim-row`) con las **etiquetas del tenant**
  (`dimensionLabel`; fallback `DimN`). Si la dimensión está habilitada y tiene **centros de costo
  cargados** se usa `app-cost-center-selector`; si no, `luna-input` de texto libre. En modo ver o
  con el documento aplicado los campos quedan `readonly`/deshabilitados.
- **Carga:** datos de dimensiones del tenant (`DimensionsService.getConfig` +
  `getCostCenters`) una vez por componente; si falla, etiquetas `DimN` y texto libre sin romper.
- **Herencia:** las filas auto-cargadas desde `project-expenses` y las agregadas desde el picker
  copian `projectCode`/`dimension1..5` de la línea de factura; las **manuales** arrancan vacías.
- **Payload:** `buildPayload()` envía **siempre** las seis claves normalizadas con
  `_textOrNull`: texto recortado o **`null` explícito** (nunca `undefined`). Así el backend borra la
  herencia cuando el usuario deja el campo vacío.
- Al quitar una fila se ajustan los índices desplegados (`adjustExpandedRowsAfterRemove`); al
  recargar el documento se limpia `expandedExpenseRows`.

### 4.3 Exportar / Importar CSV en Tipos de Gasto (`landed-cost-types.component.{ts,html}`)

- En la cabecera del listado: **Exportar CSV** (`landed-cost-types-export`, siempre disponible en
  el módulo) e **Importar CSV** (`landed-cost-types-import`, **solo** con `landed-costs:create`);
  input de archivo `sr-only` (`landed-cost-types-import-input`, `.csv,text/csv`, `aria-label`).
- **Exportar:** `GET /landed-cost-types/export` (texto) → `downloadCsv` con `Blob`
  (`text/csv;charset=utf-8`) y ancla → archivo **`tipos-gasto-importacion.csv`**; toast de éxito o
  error; `exporting` durante la petición.
- **Importar:** el botón dispara el input; `File.text()` lee el CSV; si está vacío avisa localmente
  (`El archivo CSV está vacío`, sin llamar al backend); si no, `POST /landed-cost-types/import` con
  `{ csv }`. Éxito → banner `landed-cost-types-import-summary` con
  `Importación CSV: X creado(s), Y actualizado(s), Z en total.` + toast, vuelve a página 1 y
  recarga el listado. Error → banner `landed-cost-types-import-error` («No se importó el CSV: …»
  con el mensaje del backend) + toast; no recarga. El input se limpia para poder re-elegir el mismo
  archivo tras corregirlo.
- **Permisos:** exportar exige `landed-costs:view` (el del módulo); importar exige
  `landed-costs:create`; sin `create` el botón de importar no se muestra.

### 4.4 Archivos

- Modificados: `src/app/models/landed-cost.model.ts` (tipos `accountingEntries`, `AccountingLine`,
  dims en `LandedCostExpensePayload`/`ProjectExpenseLine`), `landed-costs.service.ts` (+`exportTypesCsv`,
  `importTypesCsv`, `LandedCostTypesImportResult`), `landed-costs-form.component.{ts,html,scss,spec.ts}`,
  `landed-cost-types.component.{ts,html,spec.ts}`, `landed-costs.service.spec.ts`.
- **Fix del root (fuera de los write scopes de fe-f3a):** `src/app/pages/journal-entries/journal-entries-form.component.{ts,html}`
  (`[docNumber]="entryCode"` + `entryCode` cargado con `entry.code`), para que la pantalla del asiento
  muestre el código `ASI-…`.
- **Sin cambios de rutas, menú ni permisos nuevos.**

---

## 5. Pruebas y mediciones

### 5.1 Backend (focales, árbol de trabajo)

| Suite | Resultado | Log (`%TEMP%\purchase-audit-fase2\`) |
|---|---|---|
| unit `src/landed-costs/landed-costs.service.spec.ts` | **37/37** (+6) | `be-f3a-unit-focal.log` |
| unit `src/landed-costs/landed-cost-types.service.spec.ts` (CSV) | **13/13** (nuevo) | `be-f3a-unit-focal.log` |
| **Total unit focal** | **2 suites / 50/50 PASS** (6,25 s) | `be-f3a-unit-focal.log` |
| E2E `test/landed-costs.e2e-spec.ts` | **11/11 PASS** (+1 caso: dims + `null` explícito; asiento visible/borrador/anulado/reversa) | `be-f3a-e2e-landed.log` |
| E2E `test/landed-cost-types-csv.e2e-spec.ts` | **5/5 PASS** (export BOM/cabecera/Content-Disposition/orden/escapado; import upsert conservando id/isSystem; round-trip; CSV inválido 400 atómico; permisos view exporta 200 / create importa 403) | `be-f3a-e2e-types.log` |

Unit focal de `landed-costs` (T1208): herencia/borrado explícito (`null`/`''` borra; omitido hereda);
`findOne` sin asientos → `[]` y consulta por tenant/documento; con aplicación → `POSTED` con cuentas,
importes numéricos y dims; con reversa + reclasificación → todas ordenadas por id; no duplica la
reversa si la consulta principal ya la trajo. Unit de CSV: 13 casos (export vacío/escapado; import con
BOM/CRLF/alias/comillas/saltos/defaults/upsert; separador coma; cuenta inexistente/bloqueada/inactiva;
método/estado inválidos; código repetido; longitudes; obligatorios; máximo 8 errores + «y N más»;
cabecera sin columnas obligatorias; CSV vacío/solo cabecera/>1000 filas).

**Estáticos y auditorías (backend):** `tsc` de spec 0 (`be-f3a-tsc-spec.log`), `eslint` 0
(`be-f3a-eslint.log`), `prettier --check` verde (`be-f3a-prettier-check.log`); auditorías verdes:
money (R1/R2a/R2b/R2c=0), non-null (1095), branch-required, fixtures (277/505), spec-clock (0),
explicit-any (1), derived-invariants (diana 82, sin declarar 0, con re-anclaje
`scripts/derived-invariants.declarations.json` **1101→1294** y **1103→1296**), census:inmemory
(movibles 0; sitios 107→109), census:bulk (sitios 283, movibles 0), collection-caps (0), single-engine
(5 conceptos / 0 hallazgos), suppressions (tsIgnore 0, sinRegla 0). **`audit:date-class`**: 0
hallazgos, **1733** apariciones y **1491** ambiguos — subió de 1731/1489 por los `date`/`postingDate`
del contrato de `accountingEntries`; actualizado en `AGENTS.md` y en
`scripts/audit-agents-figures.declarations.json` (`date-class-apariciones` 1731→1733).

### 5.2 Frontend (focales, árbol de trabajo)

| Suite | Resultado | Log (`%TEMP%\`) |
|---|---|---|
| `landed-costs-form.component.spec.ts` | **58/58** (+13) | `fe-f3a-karma3.log` |
| `landed-costs.service.spec.ts` | **9/9** (+2) | `fe-f3a-karma3.log` |
| `landed-cost-types.component.spec.ts` | **14/14** (+6) | `fe-f3a-karma3.log` |
| **Karma focal (workspace `landed-costs*`)** | **81/81 SUCCESS** (3,07 s) | `fe-f3a-karma3.log` |

Karma de formulario (13 casos nuevos): APPLIED muestra entrada, líneas con dims, totales y «Ver
asiento»; sin `journal-entries:view` muestra código sin enlace; CANCELLED muestra original anulado y
reversa con su estado; DRAFT avisa sin tabla/enlace; APPLIED sin `accountingEntries` degrada con
aviso; hidrata proyecto/dims del gasto guardado y los envía; auto-carga precarga dims de la línea;
picker manual copia proyecto/dims; gasto manual arranca vacío y manda `null` explícito; editar/borrar
dims manda valor o `null` (no `undefined`); toggle «Dimensiones» con etiquetas del tenant y selector
vs texto; modo ver y aplicado de solo lectura. Karma de tipos (6): botones según permiso; export
descarga `tipos-gasto-importacion.csv`; import lee archivo, envía `{ csv }`, resume y recarga; error
del backend se muestra y no recarga; CSV vacío no llama al backend. Servicio (2): `exportTypesCsv`
(GET texto) e `importTypesCsv` (`{ csv }` → resumen).

**Estáticos y gates (frontend):** `tsc` app/spec 0, `ng lint` sin hallazgos
(`fe-f3a-lint.log`), `prettier --check` verde, `ng build` AOT OK (73,6 s; `fe-f3a-build3.log`),
`npm run audit:ci` verde (`fe-f3a-audit-ci.log`). **Sin cambios de bundle budget.**

### 5.3 Playwright y cierre del root

- **Playwright T1208 — 3 passed (11,6 min; exit 0; `pw-f3a-20261220-run4.log`).**
  `e2e/landed-cost-f3-ui.spec.ts` + `auth.setup`, con `erp_test` restaurada y verificada (huella
  idéntica `8ca072b01bc3` en 227 tablas):
  - **Caso 1 — asiento visible y enlace:** PDE-1 (id 214) `IMP-F3-627737` con REC-1, FCP-1 y gasto
    neto 261,00 (`dim1` «Dim1»); la UI capturó `projectCode=IMP-F3-CC-627737` y
    `dimension1=CC-F3-627737` (PATCH 200; `accountingEntries=[]` en borrador); al aplicar →
    **`ASI-000019`** `POSTED` (transactionId 1336), capitalizado 261 / COGS 0, 2 líneas: Debe
    Inventario `1.1.3.01.001` 261,00 / Haber gasto `6.1.2.01.011` 261,00; enlace
    `/journal-entries/1336` con chip **ASI-000019** visible (fix del root verificado), «Posteado»,
    2 filas y «Cuadrado».
  - **Caso 2 — CSV de tipos:** export `tipos-gasto-importacion.csv` (cabecera exacta, 4 filas);
    import `TIPO-F3-638598` → banner «Importación CSV: 1 creado(s), 0 actualizado(s), 1 en total.»;
    CSV con cuenta `9.9.9.999` → 400 / banner / sin alta; tipo borrado.
- **Cierre verificado (root):** pre-push backend **419 suites / 5.710 tests** verde (228,7 s;
  `root-be-push-t1208.log`); `2e1c0776` empujado a **origin y deploy**; pre-push FE **Karma 5.613
  SUCCESS**, bundle **2.330,4 kB ≤ 2.335 kB** (arranque 158,6/163; `root-fe-push-t1208.log`),
  `25a9d850` empujado a origin; UAT API `:3000` (pid 27152, health 200) con smoke de solo lectura:
  `GET /landed-costs/1` → `accountingEntries` 1 = `ASI-000010` POSTED, 3 líneas (Inv 318,98 + COGS
  29,02 / gasto 348,00), `GET /landed-cost-types/export` 200 `text/csv; charset=utf-8`, cabecera
  correcta; FE dev `:4200` (pid 14496, 200); sin migración/schema ni datos UAT modificados; on-prem
  demo **b.26** (:4300) y TLS **b.27** (:8443) sanos con conteos idénticos; raíz **`PENDIENTE_HASH_ROOT`**
  (docs) y cierre siguiente.
- **Hashes:** backend **`2e1c0776`** y frontend **`25a9d850`** ya commiteados (cada uno con su
  CHANGELOG #117/#132); raíz **`PENDIENTE_HASH_ROOT`** (commit de documentación; el cierre va en el
  commit siguiente). Los CHANGELOGs anidados citan su propio commit y remiten a `AUDIT.md` T1208.

---

## 6. Criterios de aceptación (verificables)

1. **Asiento visible:** `GET /landed-costs/:id` devuelve `accountingEntries` con la aplicación
   `POSTED` y sus líneas (cuentas, importes numéricos, dims) tras `apply`; `[]` en borrador; tras
   `cancel`, el original `CANCELLED` con `reversalJournalEntryId`, el espejo `REVERSAL` `POSTED` y
   la reclasificación D8 si corresponde — todo ordenado por id y del tenant. (Unit + E2E.)
2. **Panel:** un PDE aplicado muestra código, estado, fecha, líneas, totales y «Ver asiento» con
   `journal-entries:view`; sin permiso, código sin enlace; un borrador solo muestra el aviso; un
   documento sin `accountingEntries` degrada sin romper. (Karma focal.)
3. **Dimensiones por línea:** la línea trazada publica proyecto/dims; el formulario las precarga y
   permite editarlas/borrarlas; el payload lleva valor o `null` explícito; el backend borra con
   `null`/`''` y solo hereda con `undefined`; el asiento refleja el valor final. (Unit + E2E + Karma.)
4. **CSV ida y vuelta:** exportar → importar sin cambios conserva los tipos (mismo id/isSystem en
   los existentes; nuevos con `isSystem=false`); un CSV con cualquier error responde 400 con fila y
   motivo y **no** escribe nada; el round-trip y la atomicidad están cubiertos por E2E.
5. **Permisos:** `view` exporta (200) y no importa (403); `create` importa; la UI oculta «Importar
   CSV» sin `create`.
6. **Sin regresiones:** suite focal backend y Karma focal en verde; `audit:ci` FE verde; auditorías
   backend verdes; `audit:encoding:check` y `audit:agents-figures` de la raíz verdes; `git diff
   --check` limpio en los tres repos.
7. **Sin schema:** cadena de migraciones intacta; ningún cambio en `prisma/schema.prisma`.

---

## 7. Límites honestos y lo que sigue

### 7.1 F3.2 — origen Factura de Compra (PENDIENTE)

El PDE sigue naciendo de una **recepción** (`purchaseReceiptId`); no se implementó el origen
**Factura de Compra** (costear sobre una FCP directa sin recepción). Queda fuera de T1208, sin
diseño cerrado ni fecha; no se promete. Cualquier cambio de este tipo tocará el modelo/validaciones
de `LandedCost` y el flujo de costos, no solo la UI.

### 7.2 F3.3 — costeo por lote/serie (PENDIENTE)

El PDE sigue aplicando el costo al par **artículo + almacén** (`Stock.avgCost` y kardex); no hay
reparto del capitalizado por **lote** ni por **serie**. La anulación D8 sincroniza costos de lote
cuando `batchCostingEnabled` (`syncBatchCostsOnRevaluation`), pero eso es una consecuencia del
mecanismo existente, no un costeo por lote del PDE. No implementado en T1208.

### 7.3 Límites de F3.1

- **No hay cuenta de tránsito/clearing por tipo ni provisión estimada** (ver §2.4): el PDE acredita
  la cuenta del gasto ya contabilizado. Un circuito con «Almacén Transitorio» o *landed costs
  allocation* requiere decisión de mapeo/cuenta y no está implementado.
- **Visibilidad de solo lectura:** T1208 no permite editar el asiento del PDE ni crear asientos
  manuales desde el PDE; el enlace lleva al módulo de asientos si hay `journal-entries:view`.
- **`accountingEntries`** expone la aplicación, la reclasificación D8 y las reversas enlazadas; no
  es un histórico paginado ni incluye asientos de otros documentos. La reversa se encuentra por
  `reversalJournalEntryId` (no lleva `sourceDocumentId` del PDE). `accountingEntries` es `[]` en
  borrador y en PDE sin contabilidad.
- **CSV del maestro:** upsert por código; **no borra** los tipos que no vienen en el archivo.
  Máximo 1000 filas por importación y 5000 en la exportación; archivo `{csv}` ≤ 200000 caracteres.
  No importa cuentas ni crea cuentas; las cuentas deben existir, activas y no bloqueadas. No toca
  documentos ni asientos. `estado` admite `ACTIVE`/`INACTIVE`; el método por defecto es `ROW_TOTAL`.
- **Dims por línea:** se capturan por gasto; el `projectCode` del gasto vacío cae al proyecto de la
  cabecera al construir el asiento (el `LandedCostExpense.projectCode` guardado puede quedar
  `null`). Las dims heredadas solo se borran con `null`/`''` explícito (el FE lo envía siempre); un
  cliente API que omita la clave hereda.
- **Heredados de Fases 1–4 (siguen vigentes):** UOM en multi; kardex con 2 líneas del mismo artículo
  (`unitCostAfter` de la última); legacy fallback de cuenta sin backfill; D8 con otras recepciones
  del mismo artículo tras el `apply` (H6); D7 en documentos aplicados antes del fix; la FRC no
  aplica IVA no computable; sin recálculo automático de devoluciones/NC ni migración de legados;
  el **enganche con G2** de F4 sigue pendiente.
- **Pruebas:** Playwright T1208 **3 passed** (§5.3); **suite completa/pre-push y push/UAT/on-premise
  los cierra el root** (§5.3); no se reportan totales no medidos.

---

## 8. Operación (cómo se usa)

1. **PDE aplicado → ver el asiento:** abra el Precio de Entrega; en **«Asiento contable»** vea la
   entrada generada (código, estado, fecha, líneas, totales, notas). Con permiso
   `journal-entries:view`, **«Ver asiento»** abre el asiento en `/journal-entries/:id`. Es un
   borrador → solo el aviso de lo que se generará al aplicar. Está anulado → original **Anulado** +
   reversa/reclasificación.
2. **Dimensiones por gasto:** en la grilla de gastos pulse **Dimensiones** en la fila; capture
   Proyecto (código) y Dim 1..5 (selector de centro de costo si el tenant los tiene; si no, texto).
   Deje un campo vacío para **borrar** la dimensión heredada; guarde. Al aplicar, el asiento las
   lleva en la pata de gasto (COGS con las de la línea de recepción; Inventario con proyecto y sin
   dims).
3. **Tipos de gasto → CSV:** **Compras → Precios de Entrega → Tipos de Gasto**. **Exportar CSV**
   descarga `tipos-gasto-importacion.csv`; edítelo (mismas columnas; `;` o `,`; comillas si hay
   separadores) y **Importar CSV** lo sube. El resultado muestra creados/actualizados/total; si hay
   errores, el banner/ toast indica las filas y el motivo y **no se importa nada**. Para importar
   hace falta `landed-costs:create`.

---

## 9. Referencias

- Pregunta contable y comparación: [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md)
  §7.b (T1208) y § «Resumen de Documentos y sus Asientos».
- Manual de usuario: [`07-compras.md`](../user-manual/07-compras.md) §9 (panel, dimensiones, CSV).
- Plan G1: [`plan-g1-precio-entrega.md`](plan-g1-precio-entrega.md) §7, §13.3, §13.8.
- Fases previas: [`plan-compras-importacion-fase1.md`](plan-compras-importacion-fase1.md),
  [`plan-compras-importacion-fase2.md`](plan-compras-importacion-fase2.md),
  [`plan-compras-importacion-fase3.md`](plan-compras-importacion-fase3.md),
  [`plan-compras-importacion-fase4.md`](plan-compras-importacion-fase4.md).
- Matriz de flujos: [`matriz-flujos.md`](matriz-flujos.md) §4.1 y §7.5.
- Flujos: [`FLUJOS_DOCUMENTOS.md`](../guides/FLUJOS_DOCUMENTOS.md) §3 C4 y §4.
- Código: `backend-erp/src/landed-costs/landed-costs.service.ts`,
  `backend-erp/src/landed-costs/landed-cost-types.service.ts`,
  `backend-erp/src/landed-costs/landed-cost-types.controller.ts`,
  `backend-erp/src/landed-costs/dto/import-landed-cost-types.dto.ts`,
  `backend-erp/src/landed-costs/landed-cost-types.service.spec.ts`,
  `backend-erp/test/landed-cost-types-csv.e2e-spec.ts`,
  `backend-erp/test/landed-costs.e2e-spec.ts`,
  `erp-frontend/src/app/pages/landed-costs/landed-costs-form.component.{ts,html,scss}`,
  `erp-frontend/src/app/pages/landed-cost-types/landed-cost-types.component.{ts,html}`,
  `erp-frontend/src/app/pages/journal-entries/journal-entries-form.component.{ts,html}` (fix del root),
  `erp-frontend/src/app/models/landed-cost.model.ts`,
  `erp-frontend/src/app/pages/landed-costs/landed-costs.service.ts`,
  `erp-frontend/e2e/landed-cost-f3-ui.spec.ts`.
- Ledger: `AUDIT.md` **T1208**; CHANGELOG backend **#117**; CHANGELOG frontend **#132**.
- Logs: `%TEMP%\purchase-audit-fase2\be-f3a-*`, `%TEMP%\purchase-audit-fase2\pw-f3a-20261220-run4.log`;
  `%TEMP%\fe-f3a-*`.
