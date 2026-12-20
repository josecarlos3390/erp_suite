# Plan — Dimensiones automáticas (proyecto y dimensiones 1..5)

> **Estado: IMPLEMENTADO (v1) el 2026-12-19 en el árbol de trabajo** — motor de reglas por tenant,
> API, pestaña **Automatización** en Configuración de Dimensiones, hooks en POS / factura de venta /
> factura de compra, herencia en la NC de venta y corrección del asiento de compra y de NC. El root
> cierra commits, ledger y figuras (el SHA de cada repo se registra en el ledger, no aquí).
> **Base:** root `7a2e993`, backend `3be28e04`, frontend `f48ff2da` (2026-12-19, árboles limpios).
> **Relacionado:** [`plan-centros-costo-y-reparto.md`](plan-centros-costo-y-reparto.md) (ejes,
> centros de costo, normas de reparto), [`plan-pos-fase2.md`](plan-pos-fase2.md),
> [`guia-dimensiones-automaticas.md`](../guides/guia-dimensiones-automaticas.md) (guía de usuario y
> parametrización), [`REGLAS_Y_RELLENO.md`](../reference/REGLAS_Y_RELLENO.md) (convivencia con
> «Relleno automático»), [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md)
> (qué llega al mayor).
>
> **Origen — petición del usuario (2026-12-19):** «automatizar la asignación de proyecto y
> dimensiones (1..5) en los documentos, en especial en el POS, para no depender de que el cajero o
> el usuario las capture a mano», con objetivos configurables (no obligatoriamente todos),
> alternativas configurables en el POS (ítem, grupo/categoría, canal, terminal y combinaciones),
> obligatoriedad configurable por tipo de documento y objetivo, y una UI de administración para
> admin/contador con reglas, prioridad, vigencias, activar/desactivar, simulador y auditoría.
> Decisión final: «Hay que hacerlo».

---

## 0. Decisión del usuario (2026-12-19)

| Pregunta | Decisión cerrada |
|---|---|
| **Qué objetivos entran** | **Todos**: **Proyecto** (`PROJECT`) + las **5 dimensiones** (`DIMENSION_1..5`). Configurable: solo se usan los que el tenant defina/habilite; no es obligatorio definir los seis. |
| **Alternativas en el POS** | Configurables y combinables: **ítem**, **grupo/categoría** del ítem, **canal** (`POS`/`APP`), **terminal POS** y **app externa**; además sucursal, almacén, socio y proyecto como condiciones. Todas las condiciones de una regla se combinan con **Y**. |
| **Obligatoriedad** | **Configurable** por **tipo de documento × objetivo** (`DimensionPolicy.required`), con **fallback** por regla general (*catch-all*) o por un centro de costo «por asignar». Si falta un objetivo obligatorio, el alta/confirmación se rechaza con **400** y no deja documento ni asiento. |
| **UI de administración** | Para **admin/contador** (permiso `dimensions`): reglas, prioridad, vigencias, activar/desactivar, eliminar, **matriz de obligatoriedad**, **simulador** y **auditoría** de cambios. Alinear ruta, sidebar, migas y ayuda a `dimensions`. |
| **Cómo se hace** | Motor de reglas por tenant + integración en los documentos de v1. **No** se reutiliza ni se modifica `FieldAutomation` («Relleno automático»): conviven. |

---

## 1. Punto de partida (lo que existía el 2026-12-19)

| Pieza | Estado antes de este plan |
|---|---|
| **Ejes** (`DimensionConfig`) | 5 ejes por tenant con nombre visible y `enabled`; se administran en **Configuración de Dimensiones** (`/settings/dimensions`), pestaña **Dimensiones**. |
| **Centros de costo** (`CostCenter`) | Maestro por eje (`code`, `name`, `status`, `dimensionNumber`). Si el eje tiene centros activos, el valor capturado debe ser del maestro (C1 de `plan-centros-costo-y-reparto.md`). |
| **Normas de reparto** (`DistributionRule`) | Reparto por porcentaje que expande la línea al contabilizar; es otra pieza (no asigna el valor de la dimensión). |
| **Proyecto en documentos** | `projectId` en cabecera y `projectCode` en líneas; los formularios y la API ya los aceptan en ventas y compras. |
| **Dimensiones en documentos** | `dimension1..5` por línea en los formularios y en el API (`BaseLineItemDto`). Se capturaban **a mano** en cada documento; el POS no las pedía. |
| **Relleno automático** (`FieldAutomation`) | Puede escribir proyecto/dimensiones al seleccionar un campo o al guardar, con sus propias reglas y políticas. No se toca. |
| **Huecos medidos** | (a) El POS no asignaba proyecto ni dimensiones por sí solo; (b) la **factura de compra** no llevaba `projectId`/`projectCode`/`dimension1..5` al asiento; (c) la **NC de venta** armada desde la factura no heredaba `projectCode` ni `dimension1..5` de la línea origen y su asiento no los mapeaba; (d) `sale-invoices.update` perdía `dimension3..5` y `distributionRuleId`; (e) `purchase-invoices.update` ignoraba `projectId`; (f) no existía una política de obligatoriedad por documento y objetivo. |

El alcance cierra esos huecos **solo** para los documentos de §2; el resto queda declarado en
§2.2 y §7.

---

## 2. Alcance

### 2.1 v1 — lo que entra (y quedó implementado)

| Bloque | Contenido |
|---|---|
| **Motor** | Módulo backend `backend-erp/src/dimension-automation/`: resolución pura (`dimension-automation.util.ts`), catálogo, CRUD de reglas y políticas, simulador, validaciones y auditoría. Modelos `DimensionRule` + `DimensionPolicy` (migración aditiva). `DimensionAutomationModule` es **`@Global()`** (se registra una vez en `AppModule` y exporta el servicio; los módulos de documentos no se tocan). |
| **Objetivos** | `PROJECT` (cabecera `projectId` + `projectCode` en líneas) y `DIMENSION_1..5` (solo ejes `DimensionConfig.enabled`). |
| **Condiciones** | `itemId`, `itemGroupId` (grupo del ítem), `warehouseId`, `branchId`, `partnerId`, `posTerminalId`, `salesChannel` (`POS`/`APP`), `externalApp` (texto), `projectId` (solo como condición de reglas de **dimensión**). Todas **Y**; primera regla que casa gana. |
| **Documentos cableados** | `POS_SALE` (venta POS, todas sus rutas), `SALE_INVOICE` (factura de venta de `sale-invoices`: todas las altas que confirman), `PURCHASE_INVOICE` (factura de compra: todas las altas/confirmación). |
| **POS** | Resolución en `createInvoice` (ruta estándar) y `createForeignInvoice` (divisa); incluye regalos, `deliveryFee` y ventas offline (mismo camino). Canal **APP/POS** pasado explícitamente desde `pos-delivery.service` (PREPAGO y COD); mostrador y offline → `POS`. `backfillAccounting` pasa `projectId`. El asiento lleva `projectId` de cabecera y dims por línea. |
| **Ventas** | Hook en `_executeConfirmLogic` (cubre las altas que confirman; la excepción `createFromMultiDelivery` con `isReserve='N'` queda declarada) → resuelve, actualiza líneas + `projectId` de cabecera y usa las líneas enriquecidas para el asiento. |
| **Compras** | Hook en `_executeConfirmLogic` (altas al confirmar + FRC manual) y **corrección del mapeo del asiento**: `projectId`, `projectCode` y `dimension1..5` llegan al mayor. Antes la compra contabilizaba sin dims ni proyecto. |
| **NC de venta (incl. NC POS)** | `sales-credit-notes.createFromInvoice` **hereda** `projectCode` y `dimension1..5` de la línea de la factura origen, y el asiento de la NC mapea esos campos. `projectId` de cabecera ya se copiaba. |
| **Fixes menores** | `sale-invoices.update` deja de perder `dimension3..5` y `distributionRuleId`; `sale-invoices.update` y `purchase-invoices.update` actualizan `projectId` de cabecera si viene en el DTO/payload. |
| **UI** | 4.ª pestaña **Automatización** en Configuración de Dimensiones → panel con subvistas **Reglas / Obligatoriedad / Simulador** + modal de regla; permisos alineados a `dimensions`; ayuda; tests Karma y E2E Playwright de la administración. |
| **Auditoría** | `AuditLog` para CREATE/UPDATE/DELETE de reglas y para cambios de políticas (`DIMENSION_RULE` / `DIMENSION_POLICY`). |

### 2.2 v1.1 — diferido (declarado, NO está en v1)

- Reglas en **pedidos, cotizaciones, entregas, recepciones, devoluciones, NC de compra,
  documentos de stock, producción, pagos, activos fijos, landed costs, guías y ensamblaje**;
  **facturas de reserva** (servicio separado) y la **consolidada de ventas menores** (no tiene
  líneas).
- **Reparto automático** (asignar `DistributionRule` desde una regla) y **derivación entre ejes**
  (p. ej. de proyecto a dimensión o de una dimensión a otra).
- **Cobertura histórica / backfill** de documentos ya emitidos.
- **Trazabilidad fina del `ruleId` aplicado por línea** (hoy el rastro es la auditoría de cambios
  y la fuente que muestra el simulador; no hay columna por línea).
- **Automatización en `update` y en borradores**: las reglas corren en el alta/confirmación; una
  edición posterior no reevalúa reglas y un borrador de compra no se autodimensiona hasta
  confirmar.
- **Deuda preexistente de propagación al asiento** en entregas, recepciones, NC de compra,
  devoluciones y pagos: **no** forma parte de v1 y no se toca (salvo lo listado en §2.1).

No se listan como documentos del catálogo v1: el catálogo (`GET /catalog`) publica únicamente
`POS_SALE`, `SALE_INVOICE` y `PURCHASE_INVOICE`; una regla con otro `documentType` es rechazada por
validación.

---

## 3. Diseño

### 3.1 Modelo de datos

Migración **aditiva** nueva de backend (`prisma/migrations/20261219200000_dimension_automation/`),
sin tocar migraciones previas. Añade `Tenant.dimensionRules` y `Tenant.dimensionPolicies`.

**`DimensionRule`** — una regla por tenant:

| Campo | Tipo | Notas |
|---|---|---|
| `id` | `Int @id @default(autoincrement())` | Desempate de prioridad (`id` asc). |
| `tenantId` | `Int` | FK a `Tenant` (onDelete Cascade); toda query lo filtra. |
| `name` | `String` | Único por tenant (`@@unique([tenantId, name])`); 1..120, recortado. |
| `description` | `String?` | ≤ 300. |
| `documentTypes` | `String[]` | Subconjunto no vacío del catálogo de documentos; sin duplicados. |
| `target` | `String` | `PROJECT` \| `DIMENSION_1..DIMENSION_5`. |
| `conditions` | `Json` | Objeto `{ itemId?, itemGroupId?, warehouseId?, branchId?, partnerId?, posTerminalId?, salesChannel?, externalApp?, projectId? }`. |
| `value` | `String` | Código del centro de costo (para `DIMENSION_n`) o código de proyecto (para `PROJECT`); 1..60. |
| `priority` | `Int @default(100)` | 0..9999; **menor gana**. |
| `isActive` | `Boolean @default(true)` | Una regla inactiva no se evalúa. |
| `validFrom` / `validTo` | `DateTime? @db.Date` | Fechas `YYYY-MM-DD` inclusivas; se guardan como medianoche UTC y se comparan contra la fecha local del tenant. |
| `createdById` / `updatedById` | `Int?` | Trazabilidad del usuario. |
| `createdAt` / `updatedAt` | `DateTime` | — |

Índices: `@@unique([tenantId, id])`, `@@index([tenantId, isActive, priority])`,
`@@index([tenantId, target])`.

**`DimensionPolicy`** — la obligatoriedad por **tipo de documento × objetivo**:

| Campo | Tipo | Notas |
|---|---|---|
| `id` | `Int @id @default(autoincrement())` | — |
| `tenantId` | `Int` | FK a `Tenant` (onDelete Cascade). |
| `documentType` | `String` | `POS_SALE` \| `SALE_INVOICE` \| `PURCHASE_INVOICE`. |
| `target` | `String` | `PROJECT` \| `DIMENSION_1..5` (solo ejes habilitados). |
| `required` | `Boolean @default(false)` | Si `true`, el valor efectivo no puede quedar vacío. |
| `createdById` / `updatedById` | `Int?` | — |
| `createdAt` / `updatedAt` | `DateTime` | — |

Índices: `@@unique([tenantId, documentType, target])`, `@@unique([tenantId, id])`,
`@@index([tenantId, documentType])`. La matriz **efectiva** de `GET /policies` publica todas las
combinaciones documento × (`PROJECT` + dimensiones habilitadas); si una dimensión se deshabilita,
su política queda ignorada.

### 3.2 Objetivos (`target`)

| `target` | `kind` | Etiqueta | Dónde escribe | Disponible |
|---|---|---|---|---|
| `PROJECT` | `PROJECT` | **Proyecto** | `projectId` en cabecera (y `projectCode` en líneas) | Siempre |
| `DIMENSION_1..5` | `DIMENSION` | **Dimensión N** (el front añade el nombre del eje) | `dimensionN` en cada línea | Solo si `DimensionConfig.enabled` del eje N es `true` |

`GET /catalog` devuelve **las 5 dimensiones**, incluidas las deshabilitadas (`enabled: false`); no
crea filas de configuración. Si no hay configs, todas salen `enabled: false`. `PROJECT` lleva
`isCostCenterAxis: false`; cada dimensión publica su `name` y `isCostCenterAxis` según su config.

### 3.3 Condiciones (todas **Y**)

| `field` | Etiqueta | Tipo | Ámbito | Restricción de documento |
|---|---|---|---|---|
| `itemId` | Ítem | número entero > 0 | Línea | — |
| `itemGroupId` | Grupo / categoría del ítem | número entero > 0 | Línea | — |
| `warehouseId` | Almacén | número entero > 0 | Cabecera o línea (`BOTH`) | — |
| `branchId` | Sucursal | número entero > 0 | `BOTH` | — |
| `partnerId` | Socio de negocio | número entero > 0 | `BOTH` | — |
| `posTerminalId` | Terminal POS | número entero > 0 | `BOTH` | Solo si **todos** los `documentTypes` de la regla son `POS_SALE` |
| `salesChannel` | Canal de venta | `ENUM`: `POS` (POS / mostrador), `APP` (App de delivery) | `BOTH` | Solo `POS_SALE` |
| `externalApp` | App externa | texto 1..60 | `BOTH` | Solo `POS_SALE` |
| `projectId` | Proyecto | número entero > 0 | Cabecera | `BOTH`; **prohibida** en reglas `target = PROJECT` |

Reglas de validación de condiciones:

- `conditions` es un objeto con claves del catálogo; los ids son enteros > 0; `externalApp` es
  texto 1..60; `salesChannel` ∈ `POS`\|`APP`.
- Para `target = PROJECT` están **prohibidas** `itemId`, `itemGroupId` y `projectId` (el proyecto
  no puede depender de sí mismo ni de una línea).
- Si una condición tiene `documentTypes` restrictiva (las POS), **todos** los `documentTypes` de
  la regla deben estar contenidos en ella: una regla que mezcla `POS_SALE` y `SALE_INVOICE` no
  puede llevar condiciones exclusivas de POS.
- En la evaluación, la línea **hereda de la cabecera** los campos compartidos (`warehouseId`,
  `branchId`, `partnerId`, `posTerminalId`, `salesChannel`, `externalApp`, `projectId`) cuando la
  línea no los trae; `itemId`/`itemGroupId` son de línea. El servidor **deriva `itemGroupId`**
  desde `itemId` si no viene (una consulta por los ítems que lo necesitan, no por línea).
- Todos los campos presentes se comparan por igualdad y se combinan con **AND**; un campo ausente
  en la regla no restringe.

### 3.4 Orden de resolución y precedencia

1. Se toman las reglas **activas** del tenant, ordenadas por **`priority` asc, `id` asc**.
2. Para cada objetivo y cada línea se recorre ese orden; la **primera regla que casa gana**.
3. Una regla casa si: está activa, `documentType` está en `documentTypes`, la **fecha del
   documento** está dentro de la vigencia (inclusiva) y **todas** sus condiciones casan con el
   contexto (si el contexto es nulo, no casa).
4. **Lo existente no se pisa.** El valor que ya trae el documento (capturado a mano o por
   «Relleno automático») es **`EXISTING`** y prevalece; la regla solo completa lo que está vacío
   (`null`/vacío). Una regla nunca sobrescribe un valor existente.
5. **Sin cadenas**: el valor puesto por una regla no dispara otra regla. Cada objetivo se resuelve
   por separado con sus propias reglas; no hay derivación entre ejes.
6. **Proyecto efectivo**: si la cabecera ya trae `projectId`, ese es el proyecto; si no, se
   resuelve por regla `PROJECT`. Las líneas con `projectCode` vacío reciben el `projectCode` del
   proyecto efectivo; los `projectCode` existentes se respetan. La condición `projectId` de una
   regla de dimensión usa el proyecto efectivo (el de cabecera o el resuelto por regla `PROJECT`).
   La fuente del `projectCode` de línea es `RULE` si salió de una regla `PROJECT`, `EXISTING` si
   venía en la línea o del proyecto de cabecera, y `NONE` si no hay proyecto. La regla `PROJECT`
   se evalúa contra el contexto de **cabecera** (sin `itemId`/`itemGroupId`).
7. **Prioridad**: menor número gana; empate → menor `id`. No hay endpoint de reordenamiento: la
   prioridad se edita en el formulario. `PUT /rules/:id` usa el **mismo cuerpo** que el alta
   (reemplazo completo): los campos omitidos toman los valores por defecto de creación
   (`priority` 100, `isActive` true).

### 3.5 Vigencias y fecha del documento

- `validFrom`/`validTo` se reciben y devuelven como `YYYY-MM-DD`; se persisten como
  `DateTime @db.Date` a medianoche UTC (`new Date(s + 'T00:00:00.000Z')`).
- La comparación es **inclusiva**: `from ≤ fecha ≤ to`, y se hace contra la **fecha local del
  tenant** del documento (no contra la fecha/hora del proceso).
- Si ambos vienen, `from ≤ to`; una fecha inválida o al revés responde **400**.
- En el simulador, `date` es opcional; si no viene, se usa el **hoy del tenant**. En POS offline
  la fecha es la del documento **al sincronizar** (limitación declarada).

### 3.6 Obligatoriedad, faltantes y fallback

- La política `required` se aplica **solo a objetivos habilitados** (`PROJECT` siempre; una
  dimensión deshabilitada queda fuera).
- Tras resolver, si un objetivo obligatorio queda **vacío** en alguna línea (o el proyecto en
  cabecera), el alta/confirmación responde **400** con un mensaje accionable que nombra el objetivo
  y las líneas; **no** se crea el documento ni el asiento (la validación ocurre dentro de la
  transacción).
- El **simulador no lanza 400 por faltantes**: devuelve `missing` y `valid: false`.
- **Fallback**: una regla general (*catch-all*, sin condiciones) que apunte a un centro de costo
  «por asignar» o a un proyecto paraguas cubre lo que no casa con ninguna regla específica; para
  quitar la exigencia de un documento concreto se apaga su política en la matriz. Una regla que
  apunta a un valor que ya no existe/está inactivo **no** es un fallback: responde **400**
  nombrando la regla y el valor para que se corrija.

### 3.7 Simulador

- `POST /dimensions/automation/simulate` es **solo lectura**: no escribe reglas, documentos ni
  asientos (y se declara en `READ_ONLY_POSTS` de la cobertura de permisos).
- Recibe `documentType`, `date` opcional, `header` y `lines` (todos los campos opcionales; `lines`
  puede ser `[]`; máx. 50 líneas) y devuelve, por línea, los valores propuestos y su **fuente**:
  - `EXISTING`: el valor venía en el cuerpo (capturado o heredado);
  - `RULE`: lo puso una regla (en `rules[dimensionN]` = `{ id, name }`; el proyecto va en
    `project.ruleId`/`project.ruleName`, no en `rules`);
  - `NONE`: quedó vacío.
- `project` en la respuesta: `projectId`, `projectCode`, `source`, `ruleId`, `ruleName`, `required`
  y `missing`.
- `missing`: objetivos `required` que quedan vacíos (por línea; `lineIndex: null` para `PROJECT`);
  `valid` = `missing` vacío.
- `salesChannel` **no se inventa** en el simulador: si no viene, es `null` (el POS real pasa
  `POS`/`APP`). `itemGroupId` se deriva de `itemId` si no viene.
- El simulador usa las reglas **activas y guardadas**, no el borrador del modal; no evalúa
  `FieldAutomation`.

### 3.8 Convivencia con «Relleno automático» (`FieldAutomation`)

Decisión de no tocar `field-automations` ni `field-registry`. El «Relleno automático» puede
escribir dimensiones/proyecto (al seleccionar un campo o al guardar); el nuevo motor corre después
(en el alta/confirmación) y **no pisa valores existentes**: los toma como explícitos/heredados
(`EXISTING`). Si el relleno ya puso un valor, **prevalece**; el simulador de dimensiones **no**
evalúa reglas de `FieldAutomation` y, por tanto, puede mostrar `NONE` donde el relleno sí
escribiría. La convivencia está desarrollada en
[`REGLAS_Y_RELLENO.md`](../reference/REGLAS_Y_RELLENO.md) §2.7.

### 3.9 Auditoría

- `AuditLog` con `entityType` **`DIMENSION_RULE`** (entityId = id de la regla) y
  **`DIMENSION_POLICY`** (entityId = id de la fila de política); constantes
  `DIMENSION_AUDIT_ENTITY_RULE`/`DIMENSION_AUDIT_ENTITY_POLICY`.
- Reglas: `CREATE` y `UPDATE` vía `recordDocumentAudit` (CREATE guarda el retrato completo en
  `changes.after`; UPDATE guarda el diff `before`/`after`/`fields`). La baja física (`DELETE`) lee
  la regla antes, la borra y escribe **`AuditLog` directo** con `action: 'DELETE'` y
  `changes: { kind: 'document-change', before: {retrato}, after: null, fields: [...] }`, porque
  `recordDocumentAudit` no escribe sin `after` y `DocumentAuditAction` no incluye `DELETE`.
- Políticas: `CREATE` vía `recordDocumentAudit` con `after: { documentType, target, required }`;
  `UPDATE` guarda **solo el campo cambiado** (`fields: ['required']`,
  `before: { required: false }`, `after: { required: true }`) por la convención de diff de
  `recordDocumentAudit`. Un `PUT` sin cambios no escribe ni audita.
- La auditoría no es un asiento ni toca la caja; expone una traza de la parametrización para el
  administrador/contador. La trazabilidad fina del `ruleId` aplicado por línea queda para v1.1.

### 3.10 Permisos y navegación

- Permiso **`dimensions`** (el mismo de Configuración de Dimensiones):
  - `dimensions:view` → `GET /catalog`, `GET /rules`, `GET /policies`, `POST /simulate`.
  - `dimensions:create` → `POST /rules`.
  - `dimensions:edit` → `PUT /rules/:id`, `DELETE /rules/:id`, `PUT /policies`.
- La ruta sigue siendo `/settings/dimensions` (sin ruta nueva); sidebar, migas de pan y ayuda se
  alinean a `dimensions`. En la UI, `canCreate = auth.can('dimensions:create')` habilita **Nueva
  regla** y `canEdit = auth.can('dimensions:edit')` habilita editar, activar/desactivar, eliminar y
  la matriz de obligatoriedad guardable. Con solo `dimensions:view` el panel queda en **solo
  lectura** (aviso `Modo solo lectura`); con `create` sin `edit` se puede crear pero no editar ni
  guardar la matriz (aviso del permiso `dimensions:edit`).
- `simulate` es un `POST` de lectura y se añade a `READ_ONLY_POSTS` en
  `src/auth/permissions-coverage.spec.ts`.

### 3.11 Integración en documentos

| Documento | Punto de integración | Qué aplica |
|---|---|---|
| **POS — venta estándar** | `pos.service.ts` → `createInvoice`, antes de crear la factura (misma transacción) | Resuelve con `POS_SALE`, fecha del documento, `branchId`, `warehouseId`, `partnerId`, `posTerminalId` de la sesión, `salesChannel` (por defecto `POS`), `externalApp`. Aplica a `invoiceItems[i]` (`projectCode`, `dimension1..5`) y `projectId` a la cabecera; usa las líneas enriquecidas para el asiento. Cubre regalos, `deliveryFee` y offline. |
| **POS — factura en divisa** | `pos.service.ts` → `createForeignInvoice` | Mismo resolvedor y mismas asignaciones antes de crear la factura en divisa y el asiento. |
| **POS — delivery** | `pos-delivery.service.ts` (prepago y COD) → `createInvoice` | Pasa explícitamente `salesChannel` (`APP`/`POS`) y `externalApp` del reparto. El canal **no se lee del payload público**: `CreatePosOrderDto` es una interfaz sin esos campos, así que un `salesChannel`/`externalApp` en el cuerpo se **ignora** y la venta se resuelve como mostrador (`POS`); solo lo pasa el contexto interno. |
| **POS — offline** | `pos-offline.service.ts` → `createInvoice` al sincronizar | Mismo camino; canal `POS`, fecha del documento al sincronizar. |
| **POS — backfill contable** | `pos.service.ts` → `backfillAccounting` | Pasa `projectId` de la factura al asiento. |
| **Factura de venta** | `sale-invoices.service.ts` → `_executeConfirmLogic`, antes de las reglas de confirmación/stock/asiento | Resuelve con `SALE_INVOICE`, fecha del documento, `branchId`, `warehouseId`, `partnerId` y `projectId` de cabecera; aplica a las líneas (`projectCode`, `dimension1..5`) y `projectId`; el asiento usa las líneas enriquecidas. Lo llaman las **7 altas** que confirman: `createFromQuotation`, `createFromOrder`, `createFromDelivery`, `createManual`, `createFromMultiDelivery` (rama reserva), `createFromMultiQuotation` y `createFromMultiOrder`, más `_autoConfirmReserve`; `confirm` público sigue no-op. **Excepción declarada:** `createFromMultiDelivery` con `isReserve='N'` no confirma y no pasa por el hook. |
| **Factura de compra** | `purchase-invoices.service.ts` → `_executeConfirmLogic`, antes de `assertReglas(CONFIRM)`/asiento | Resuelve con `PURCHASE_INVOICE`, fecha, `branchId`, `warehouseId`, `partnerId` del proveedor y `projectId`; aplica a líneas/cabecera y **el asiento ahora mapea** `projectCode` y `dimension1..5` de cada línea más `projectId` de cabecera. Cubre las **7 altas** que confirman (la FRC manual confirma dentro del alta) y `confirm()`; el borrador no se autodimensiona. |
| **Asiento de compra** | `accounting-engine.service.ts` → `createPurchaseInvoiceJournalEntry` | Acepta `projectId` en la factura y lo hereda a las líneas del asiento (con `projectCode` resuelto del proyecto, como en venta). Sin `projectId` el comportamiento no cambia. |
| **NC de venta** | `sales-credit-notes.service.ts` → `createFromInvoice` y mapeo del asiento | Copia de la línea origen `projectCode` y `dimension1..5` (si la línea del DTO trae un valor, **prevalece** sobre el de la línea origen) y el asiento mapea `projectCode` y `dimension1..5` (además de `distributionRuleId`). `projectId` de cabecera ya se copiaba y **ahora también viaja al motor**: se hereda a todas las líneas del asiento de la NC. |

**Fixes de edición:** `sale-invoices.update` actualiza `dimension3`, `dimension4`, `dimension5` y
`distributionRuleId` (antes solo `projectCode`/`dimension1`/`dimension2`) y `projectId` si viene;
`purchase-invoices.update` actualiza `projectId` si viene. Las reglas **no** se reevalúan en un
`update`.

### 3.12 Contabilidad: qué llega al mayor

- Las **dimensiones** (`dimension1..5`) se escriben solo en las **cuentas de resultado**
  (ingreso, costo, gasto): el motor ya limpia las analíticas en las cuentas que no son de
  resultado. No cambia esa regla.
- El **proyecto** (`projectId`/`projectCode`) va en **todas** las líneas del asiento.
- **Compra:** antes el asiento de factura de compra no recibía dims ni proyecto; ahora las líneas
  de resultado llevan `dimension1..5` y todas llevan `projectCode`/`projectId`. **Matiz medido:** en
  una compra de **artículo inventariable** la línea va a **INVENTARIO** (activo) y las dimensiones
  se sanitizan por diseño: al asiento solo viaja el **proyecto**; se ven `dimension1..5` en el
  asiento en compras de **servicio/gasto** (cuentas de resultado). El E2E mide la compra con un
  ítem no inventariable por esa razón.
- **NC de venta:** el asiento conserva las dims que heredó de la factura origen; su `projectId`
  de cabecera viaja al motor y se hereda a todas las líneas (como en la factura de venta).
- **POS:** el asiento de venta POS ya reenviaba las dims/proyecto de las líneas; ahora las líneas
  llegan autodimensionadas y la cabecera lleva `projectId`.
- Sin cuentas, `EntryType`, mapeos, migraciones contables nuevas ni cambios en libros/IVA.

---

## 4. API

Prefijo de las rutas: **`/dimensions/automation`** (controlador
`@Controller('dimensions/automation')`). **No hay prefijo global `api` en `main.ts`**: Swagger se
monta en `/api`, pero las rutas del API no lo llevan; el frontend llama a
`${environment.apiUrl}/dimensions/automation/...` (sin `/api`). El arnés E2E añade
`app.setGlobalPrefix('api')` en `test/test-utils.ts`, por eso sus llamadas se ven como
`/api/dimensions/automation/...`. Todas las llamadas son tenant-scoped.

| Método y ruta | Permiso | Qué hace |
|---|---|---|
| `GET /catalog` | `dimensions:view` | Catálogo de `documentTypes`, `targets` (con `enabled`, `name`, `isCostCenterAxis`) y `conditionFields`. |
| `GET /rules` | `dimensions:view` | Lista ordenada `priority asc, id asc`; filtros opcionales `?documentType=` y `?target=`. |
| `POST /rules` | `dimensions:create` | Crea una regla; devuelve la regla creada. |
| `PUT /rules/:id` | `dimensions:edit` | Actualiza todos los campos editables; `404` si no existe del tenant. |
| `DELETE /rules/:id` | `dimensions:edit` | Borra y audita; devuelve `{ "id": n, "deleted": true }`. |
| `GET /policies` | `dimensions:view` | Matriz efectiva: documento × (`PROJECT` + dimensiones habilitadas). |
| `PUT /policies` | `dimensions:edit` | Upsert parcial de políticas; devuelve la matriz efectiva. |
| `POST /simulate` | `dimensions:view` | Simulación solo lectura; no lanza 400 por faltantes. |

**Regla (forma):**

```json
{
  "id": 1,
  "name": "Ventas POS → CC Ventas",
  "description": null,
  "documentTypes": ["POS_SALE"],
  "target": "DIMENSION_1",
  "conditions": { "itemGroupId": 3, "salesChannel": "APP" },
  "value": "CC-VENTAS",
  "priority": 10,
  "isActive": true,
  "validFrom": "2026-01-01",
  "validTo": null,
  "createdAt": "2026-12-19T…",
  "updatedAt": "2026-12-19T…"
}
```

**Validaciones de regla (400 con mensaje claro):** `name` 1..120 y único por tenant;
`description` ≤ 300; `priority` entero 0..9999 (default 100); `isActive` booleano (default true);
`documentTypes` no vacío, sin duplicados y del catálogo; `target` del catálogo (dimensión
habilitada; `PROJECT` siempre); `conditions` y `value` según §3.3 y §3.4; para `DIMENSION_n`, si el
eje tiene `CostCenter` activos del tenant, `value` debe ser el código de uno activo; si no hay
maestro activo, texto libre; para `PROJECT`, debe existir un `Project` del tenant con
`code = value` y `status = ACTIVE`; `validFrom`/`validTo` `YYYY-MM-DD` válidos y `from ≤ to`.
`PUT /rules/:id` usa el mismo `CreateDimensionRuleDto` (reemplazo completo con defaults de
creación para lo omitido; `404` `Regla de automatización no encontrada.` si no es del tenant).
`GET /rules?documentType=&target=` rechaza un filtro fuera del catálogo con
`El tipo de documento «X» no existe en el catálogo.` / `El objetivo «X» no existe en el catálogo.`

**Literales de validación del servicio** (se muestran al usuario tal cual; todos 400):

| Situación | Mensaje |
|---|---|
| Nombre vacío / largo | `El nombre de la regla es obligatorio.` · `El nombre de la regla no puede superar 120 caracteres.` |
| Nombre repetido | `Ya existe una regla con el nombre «X».` |
| Descripción larga | `La descripción no puede superar 300 caracteres.` |
| Prioridad fuera de rango | `La prioridad debe ser un entero entre 0 y 9999.` |
| Sin documentos o repetido | `La regla debe indicar al menos un tipo de documento.` · `El tipo de documento «Venta POS» está repetido en la regla.` |
| Documento/target fuera del catálogo | `El tipo de documento «X» no existe en el catálogo.` · `El objetivo «X» no existe en el catálogo.` |
| Eje deshabilitado | `La dimensión 2 no está habilitada. Habilítela en Configuración de Dimensiones antes de crear reglas para ese objetivo.` |
| Valor vacío / largo | `El valor de la regla es obligatorio.` · `El valor de la regla no puede superar 60 caracteres.` |
| Proyecto inexistente/inactivo | `El proyecto «PRY-X» no existe o no está activo.` |
| Centro inexistente/inactivo (eje con maestro) | `El centro de costo «CC-X» no existe o no está activo en «Dimensión 1».` |
| Fechas inválidas / invertidas | `La fecha de inicio de vigencia «2026-13-01» no es un día válido; se espera AAAA-MM-DD.` · `La fecha de inicio de vigencia no puede ser posterior a la fecha de fin de vigencia.` |
| Condición desconocida | `La condición «foo» no existe en el catálogo.` |
| Condición numérica inválida | `La condición «Ítem» debe ser un entero mayor que 0.` |
| Canal inválido | `La condición «Canal de venta» debe ser «POS» o «APP».` |
| App externa inválida | `La condición «App externa» debe ser un texto de 1 a 60 caracteres.` |
| Condición prohibida para `PROJECT` | `La regla de proyecto no admite la condición «Ítem».` (o «Grupo / categoría del ítem» / «Proyecto») |
| Condición POS en regla mixta | `La condición «Terminal POS» solo aplica a Venta POS; la regla incluye Factura de venta.` |
| Condiciones no objeto | `Las condiciones de la regla deben ser un objeto JSON.` |
| Regla ajena / id inexistente | `404` `Regla de automatización no encontrada.` |

**`PUT /policies` (cuerpo):**

```json
{ "policies": [ { "documentType": "POS_SALE", "target": "DIMENSION_1", "required": true } ] }
```

Parcial permitido: se hace upsert por combinación; `required: false` se persiste o se borra la
fila (la efectiva es `false`). Valida `documentType` y `target` (dimensión habilitada; `PROJECT`).
Audita altas/cambios. La respuesta es la misma matriz efectiva de `GET /policies`: una entrada por
**tipo de documento (en orden del catálogo) × (`PROJECT`, `DIMENSION_1..5` habilitadas)**; las
dimensiones deshabilitadas se omiten. Máximo 100 políticas por petición. Rechaza una combinación
repetida (`La política de «POS_SALE» / «Dimensión 1» está repetida.`), una dimensión deshabilitada
(`La dimensión 2 no está habilitada; no se puede configurar su obligatoriedad.`) o un `required`
no booleano (`La obligatoriedad de «Proyecto» debe ser booleana.`).

**`POST /simulate` (cuerpo):**

```json
{
  "documentType": "POS_SALE",
  "date": "2026-12-19",
  "header": { "branchId": 1, "warehouseId": 1, "partnerId": 8, "posTerminalId": null, "salesChannel": "POS", "externalApp": null, "projectId": null },
  "lines": [ { "itemId": 132, "itemGroupId": null, "warehouseId": null, "branchId": null, "partnerId": null, "posTerminalId": null, "salesChannel": null, "externalApp": null, "projectCode": null, "dimension1": null, "dimension2": null, "dimension3": null, "dimension4": null, "dimension5": null } ]
}
```

Todos los campos de `header`/`lines` son opcionales; `lines` puede ser `[]` (máx. **50**); `date`
opcional → hoy del tenant (un `date` inválido responde
`La fecha «X» no es un día válido; se espera AAAA-MM-DD.`). Respuesta: `documentType`, `date`,
`project` (`projectId`, `projectCode`, `source`, `ruleId`, `ruleName`, `required`, `missing`),
`lines[]` (`index`, `projectCode`, `dimension1..5`, `sources`, `rules`), `missing[]` (`target`,
`targetLabel`, `lineIndex`) y `valid`. `rules` solo trae las **dimensiones** puestas por regla
(`{ id, name }`); el proyecto se informa en `project`. `missing` ordena primero `PROJECT`
(`lineIndex: null`) y luego las dimensiones por número y por línea. `simulate` no exige
`dimensions:edit` (solo `view`) y está en `READ_ONLY_POSTS`.

**Errores de resolución (400):**

- Regla ganadora que apunta a un **proyecto** inexistente/inactivo:
  `La regla «X» apunta al proyecto «PRY-X», que ya no está activo; corríjala en Configuración de Dimensiones → Automatización.`
- Regla ganadora que apunta a un **centro de costo** inexistente/inactivo (cuando el eje tiene
  maestro activo):
  `La regla «X» apunta al centro de costo «CC-X» de «Dimensión 1», que ya no está activo; corríjala en Configuración de Dimensiones → Automatización.`
- Objetivo obligatorio vacío (**dimensión**):
  `El documento requiere «Dimensión 1 — Centro de costo» (líneas 1, 2). Configure una regla en Configuración de Dimensiones → Automatización o complete el valor.`
  (si es una sola línea dice `(línea 2)`; si el eje no tiene nombre de config, dice solo
  `Dimensión 1`; el nombre del eje se toma de `DimensionConfig.name`).
- Objetivo obligatorio vacío (**proyecto**):
  `El documento requiere «Proyecto». Configure una regla en Configuración de Dimensiones → Automatización o complete el valor.`
- Si faltan varios objetivos, los mensajes se concatenan separados por un espacio (primero
  `Proyecto`, luego las dimensiones en orden). El documento **no** se crea/confirma y no queda
  asiento (la validación corre dentro de la transacción).

---

## 5. UI — pestaña Automatización

En **Configuración de Dimensiones** (`/settings/dimensions`) la pantalla pasa de tres a **cuatro
pestañas**: **Dimensiones**, **Centros de Costo**, **Normas de Reparto** y **Automatización**
(se abre directo con `?tab=automatizacion` o `?tab=automation`). La cuarta vista vive en un panel
hijo (`dimension-automation-panel`) y un modal de regla (`dimension-automation-rule-modal`); no
crea ruta nueva. El panel se titula **Automatización de dimensiones** y tiene las subvistas
**Reglas**, **Obligatoriedad** y **Simulador**.

- **Reglas** (`Reglas de automatización`): lista ordenada por prioridad ascendente (empate `id`);
  columnas **Prioridad, Regla, Documentos, Condiciones, Objetivo, Valor, Vigencia, Estado,
  Acciones**; botón **Nueva regla**; filtros de texto (`Buscar por nombre, valor o condición...`),
  **Documento** y **Estado** (`Todos los estados`/`Activas`/`Inactivas`); **Editar**,
  **Activar**/**Desactivar** con confirmación y **Eliminar** con confirmación. El modal se titula
  **Nueva regla**/**Editar regla** y sus bloques son **General**, **Documentos**, **Objetivo y
  valor**, **Condiciones (se evalúan con Y)** y **Vigencia y prioridad**; botones **Cancelar** y
  **Guardar regla**/**Guardar cambios**. Los errores del backend se muestran en un *toast* del
  panel y el modal permanece abierto.
  - **T1200 (fix post-entrega, 2026-12-19) — ventanas bajas:** con 1366×768 al 125 % (~1117×808
    CSS) el formulario no cabía y el bloque **Vigencia y prioridad** quedaba cortado bajo el pie;
    la barra de scroll del modal (6 px, color de borde) era casi invisible. Se compactó el modal
    (**General** en 2 columnas, **Agregar condición** y **Activa** en la cabecera de su bloque,
    huecos `space-2`, `h2` sin margen: cabecera 91→55 px) y el `.luna-modal-body` ganó barra de
    **10 px** con `scrollbar-gutter: stable` y `overscroll-behavior: contain`. Medido a 1117×808:
    sin condiciones `scrollHeight 548 = clientHeight 548` (todo visible, sin scroll); con 6
    condiciones `780 > 658`, wheel `scrollTop 122` y **Prioridad** visible/configurable. Caso
    Playwright de regresión en `e2e/dimension-automation-ui.spec.ts` (3/3). Detalle en ledger
    **T1200**.
- **Obligatoriedad** (`Obligatoriedad por tipo de documento`): matriz tipo documento ×
  (`Proyecto` + dimensiones habilitadas) con casillas; botón **Guardar obligatoriedad** que envía
  la matriz visible completa con `PUT /policies`; aviso `Obligatoriedad guardada`.
- **Simulador** (`Simulador de reglas`): bloques **Documento** (tipo y fecha opcional), **Cabecera**
  (sucursal, almacén, socio, terminal, canal, app, proyecto) y **Líneas** (`Agregar línea`;
  **Ítem**, contexto y valores `projectCode`/`dimension1..5`); botón **Simular**; bloque
  **Resultado** con **Documento**, **Fecha**, **Proyecto** (fuente, regla, `Obligatorio`), banner
  `Simulación válida` / `Simulación inválida`, leyenda de fuentes y tabla **Línea, Proyecto,
  Dimensión N — nombre** con valor, insignia `EXISTING`/`RULE`/`NONE` y `Regla: <nombre>`. No
  escribe. La pantalla no pide `itemGroupId`: el servidor deriva el grupo del **Ítem**.
- **Permisos**: la ruta (`dimensions:view`), el sidebar (`dimensions`), las migas (`Dimensiones`) y
  la ayuda (tema `dimensions-automation`, `help-content.data.ts`) usan `dimensions`; la ruta
  y el sidebar ya no usan `settings`. `dimensions:create` habilita **Nueva regla**;
  `dimensions:edit` habilita editar, activar/desactivar, eliminar y guardar la obligatoriedad. Sin
  `dimensions:edit` (y si solo hay `view`) el panel queda en **solo lectura** con un aviso; con
  `create` sin `edit` se puede crear pero no editar/políticas. `canEdit`/`canCreate` se leen de
  `AuthService.can('dimensions:edit'/'dimensions:create')`.
- Los ejemplos paso a paso, los literales exactos de la pantalla y los errores típicos están en
  [`guia-dimensiones-automaticas.md`](../guides/guia-dimensiones-automaticas.md).

---

## 6. Pruebas y evidencia

| Ámbito | Qué mide | Evidencia |
|---|---|---|
| **Util puro** (`dimension-automation.util.spec.ts`) | Matriz de prioridad y empate por `id`; condiciones AND; vigencia inclusiva; canal/terminal; proyecto como condición; existente no se pisa; `required` de proyecto y de dimensión; eje deshabilitado; `missing` del simulador; `applied` solo lo puesto por regla. | Jest unitario (backend). |
| **Servicio** (`dimension-automation.service.spec.ts`) | CRUD y validaciones (nombre único, rango de prioridad, `value` contra maestro/proyecto activo, fechas); auditoría CREATE/UPDATE/DELETE y de políticas; `GET /policies`; `POST /simulate`; `resolveForCreate`; permisos. | Jest unitario (backend). |
| **E2E backend** (`test/dimension-automation.e2e-spec.ts`, **11 casos**) | POS mostrador (grupo/terminal/canal/proyecto, prioridad/vigencia); POS canal APP vía contexto interno; POS en divisa USD; factura de venta manual; factura de compra + confirmación (el borrador no, y el asiento con dims/proyecto medido con un ítem de **servicio**); obligatoriedad venta/POS/proyecto compra con rollback; explícito no se pisa; NC desde factura manual y desde POS. | **11/11 verde** (`integracion-e2e.log`, reportado por `dim-integrate`); `npm run test:e2e -- test/dimension-automation.e2e-spec.ts`. |
| **Frontend** | Servicio, opciones, panel y modal; los 8 Karma de `dimensions-config.component.spec.ts`; E2E Playwright de administración y simulador con limpieza al final. | Karma focalizada **51/51 verde** (servicio, opciones, modal y panel; confirmado por `dim-fe`) + `typecheck:e2e` + build/`audit:ci`; E2E lo corre el root. |
| **Docs** | Literales/endpoints/mensajes contra el código final; `git diff --check -- docs/` 0; `audit:encoding:check` verde; enlaces nuevos válidos; `audit:agents-figures` sin cambios (no se tocan `AGENTS.md` ni declaraciones). | Evidencia en `%TEMP%\dim-automation-docs\`. |

> **Medición de cierre (lo medido al redactar, 2026-12-19).** Backend unitario:
> `npm test -- src/dimension-automation` → **2 suites / 76 tests** verdes
> (`%TEMP%\dim-automation-backend\core-jest-2.log`); las **5 suites** afectadas de integración
> (POS, ventas, compras, motor contable, NC) → **357 tests** verdes (`integracion-unit-1.log`).
> Frontend: Karma focalizada **51/51** verde (`%TEMP%\dim-automation-frontend\karma-focused-3.log`,
> confirmado por `dim-fe`). **E2E backend** (`test/dimension-automation.e2e-spec.ts`) → **11/11**
> verde, reportado por `dim-integrate` junto con `lint:ci` 0/0, `typecheck:all`, `gate:rapido` 7/7 y
> `audit:derived-invariants:check` verde. El **E2E Playwright** de administración lo ejecuta y
> consolida el root; su resultado va al ledger. Este plan no adelanta cifras que no haya medido el
> instrumento.

---

## 7. Límites declarados (v1)

- **Topes de carga** (declarados en `dimension-automation.constants.ts` para que ninguna consulta
  materialice una colección sin cota): `GET /rules` devuelve hasta **500** reglas; el resolvedor
  carga hasta **2 000** reglas activas; la matriz de políticas admite hasta **100** filas; la
  simulación admite hasta **50** líneas; los maestros que lee el resolvedor (proyectos y centros de
  costo activos) se acotan a **5 000** filas. Un tenant con más reglas que el tope de resolución
  debe depurarlas: las reglas que queden fuera del orden no se evalúan.
- **Documentos cubiertos**: solo `POS_SALE`, `SALE_INVOICE` y `PURCHASE_INVOICE`. El resto
  (pedidos, cotizaciones, entregas, recepciones, devoluciones, NC de compra, stock, producción,
  pagos, activos, landed costs, guías, ensamblaje, facturas de reserva, consolidada de ventas
  menores) queda para v1.1.
- **Borradores**: la factura de compra no se autodimensiona hasta confirmar; la venta resuelve al
  confirmar. No hay automatización en `update` ni reevaluación al editar un documento.
- **Excepción ventas**: `createFromMultiDelivery` con `isReserve='N'` no confirma y no pasa por el
  hook.
- **POS offline**: las dimensiones se resuelven al **sincronizar** (fecha y contexto del momento
  de la sincronización), no mientras se vende sin red. El POS **no pide dimensiones al cajero**.
- **Sin reparto automático ni derivación entre ejes**; sin cobertura histórica/backfill; sin
  `ruleId` por línea.
- **Sin cadenas**: una regla no dispara otra; el relleno automático no se modifica.
- **Valores**: un centro de costo debe existir y estar activo si el eje tiene maestro activo; si
  no hay maestro activo, el valor es texto libre. Para proyecto siempre se exige un `Project`
  activo del tenant. Un valor que queda inactivo/inactivo después de guardar la regla hace que el
  documento responda **400** hasta corregir la regla.
- **Condiciones POS** (terminal, canal, app externa): solo en reglas cuyos documentos son todos
  `POS_SALE`. `salesChannel` no se inventa en el simulador.
- **La obligatoriedad no crea el valor**: si no hay regla ni captura/existente que lo cubra, el
  documento se rechaza; el fallback es una decisión de parametrización (regla catch-all o centro
  «por asignar»).
- **Contabilidad**: las dimensiones siguen aplicándose **solo a cuentas de resultado**; el
  proyecto va en todas. No cambia el tratamiento de IVA/IT, libros, caja ni asientos por
  diferencia de caja.
- **Trazabilidad de auditoría** de reglas/políticas: `AuditLog` con `DIMENSION_RULE` /
  `DIMENSION_POLICY`; no hay historial de versiones de reglas ni diff visual.

---

## 8. Fases

| Fase | Contenido | Estado |
|---|---|---|
| **F0 — Contrato y decisiones** | Decisiones del usuario (§0), alcance v1/v1.1, modelo, catálogo y reglas de precedencia. | ✅ 2026-12-19 |
| **F1 — Motor y API** | Módulo `dimension-automation`, migración aditiva, util puro, CRUD, catálogo, políticas, simulador, auditoría, permisos y specs. | ✅ 2026-12-19 |
| **F2 — Integración backend** | POS (`createInvoice`/`createForeignInvoice`/delivery/offline/backfill), ventas y compras (`_executeConfirmLogic`), asiento de compra y de NC, herencia en NC, fixes de `update`. | ✅ 2026-12-19 |
| **F3 — Frontend** | 4.ª pestaña **Automatización**, panel Reglas/Obligatoriedad/Simulador, modal, permisos `dimensions`, ayuda, Karma y E2E UI. | ✅ 2026-12-19 |
| **F4 — Documentación y cierre** | Plan (este documento), guía de usuario, manual y guías enlazadas, verificación de literales, gates de docs y evidencia. | ✅ 2026-12-19 |
| **v1.1 — Diferido** | Documentos restantes, reparto automático, derivación entre ejes, backfill, `ruleId` por línea, automatización en `update`/borradores. | ⏳ Pendiente |

---

## 9. Documentación relacionada

- Guía de usuario y parametrización: [`guia-dimensiones-automaticas.md`](../guides/guia-dimensiones-automaticas.md).
- Manual: [cap. 04 — Maestros §5](../user-manual/04-maestros.md), [cap. 06 — Ventas](../user-manual/06-ventas.md),
  [cap. 07 — Compras](../user-manual/07-compras.md), [cap. 10 — Tesorería](../user-manual/10-tesoreria.md),
  [cap. 11 — Contabilidad y reportes](../user-manual/11-contabilidad-y-reportes.md),
  [cap. 13 — POS](../user-manual/13-pos.md).
- Guías: [`guia-implementacion-configuracion.md`](../guides/guia-implementacion-configuracion.md),
  [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md),
  [`FLUJOS_DOCUMENTOS.md`](../guides/FLUJOS_DOCUMENTOS.md),
  [`guia-offline-pos.md`](../guides/guia-offline-pos.md),
  [`guia-delivery-pos.md`](../guides/guia-delivery-pos.md).
- Referencia: [`REGLAS_Y_RELLENO.md`](../reference/REGLAS_Y_RELLENO.md).
