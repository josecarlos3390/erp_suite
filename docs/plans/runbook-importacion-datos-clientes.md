# Runbook — Importación de datos reales de clientes

> **Fecha:** 2026-12-16 (America/La_Paz). **Estado:** guía operativa vigente para cargar datos reales de Cliente A (multi-tenant) y Cliente B (on-premise) en el corte.
>
> **Alcance:** qué se puede cargar por Excel, en qué orden, cómo descargar/subir las plantillas, qué validaciones aplican, cómo reconciliar y qué no cubre el producto. **No** modifica código ni infraestructura; los comandos se ejecutan por el operador en staging o producción según el plan.
>
> **Complementa:** [`plan-go-live-clientes-2026-12.md`](plan-go-live-clientes-2026-12.md) (§5), [`plan-carga-datos-plantillas.md`](plan-carga-datos-plantillas.md) (diseño original de las plantillas y sus fases) y [`guia-implementacion-configuracion.md`](../guides/guia-implementacion-configuracion.md) (orden de configuración por perfil).
>
> **Verificación:** plantillas, columnas, rutas UI y endpoints se verificaron en el código de `backend-erp/src/` y `erp-frontend/src/app/` en los commits del 2026-12-16 (`backend-erp` `6b6bb002`, `erp-frontend` `6aa7e277`). Los datos citados (`erp_uat2`, `localhost:4200/3000`) son de UAT; no son reales.

---

## 0. Antes de empezar (reglas que no se negocian)

1. **Probar primero en staging** con una copia de los archivos reales; nunca estrenar una plantilla en producción.
2. **Backup previo** (`bash backup.sh --label pre-carga` en B; consola super-admin en A) y verificar el dump. Si una carga sale mal y hay que retroceder, se restaura la base completa (§5.7); **no hay rollback por fila**.
3. **Un archivo a la vez.** No lanzar importaciones en paralelo ni con usuarios operando documentos. El paquete trae `BULK_IMPORT_SAFE_MODE=true` (modo seguro, sin desactivar triggers); no cambiarlo a `false` en producción. La importación de stock de ~200 filas mide **13–19 s** y compite por locks de stock.
4. **No re-subir el archivo de stock inicial** sin revisar: **no es idempotente**; cada subida crea una nueva entrada por almacén y suma existencias. Los maestros con upsert (UoM, cuentas, impuestos, grupos, socios, artículos, precios) sí se pueden re-importar.
5. **Cargar importes y cantidades como celdas numéricas**, no como texto con coma. Los importadores de catálogos aceptan coma decimal (`parseImportNumber`), pero artículos, socios y stock usan `Number()` y una celda de texto `"12,50"` puede dar `NaN`.
6. **Fechas:** `AAAA-MM-DD` en artículos y socios; `AAAA-MM-DD` o `dd/mm/aaaa` en indicadores de impuesto; en stock inicial, celda de fecha de Excel o `AAAA-MM-DD`. No usar `dd/mm/aaaa` en artículos/socios/stock.
7. **Una sola hoja de datos por archivo.** El importador lee **la primera hoja** del libro; las hojas `Instrucciones` y `Catálogos` son de consulta y no se procesan.
8. **Filas `EJEMPLO:`** se omiten en silencio (se pueden dejar en la plantilla). Las filas vacías también.
9. **Errores por fila:** el resultado trae `errors: [{ row, message }]`. Las filas válidas **sí se escriben** aunque otras tengan error; corregir y re-subir (salvo stock, ver regla 4). El número `row` es la fila del Excel, con **fila 1 = encabezados**.
10. **No hay importación de credenciales ni de secretos**; no incluir datos sensibles innecesarios (bancos, sueldos, etc.) en los archivos de maestros.

---

## 1. Plantillas disponibles (verificado en código)

### 1.1 Mapa de plantillas

| Entidad | Ruta UI | Plantilla (`GET`) | Subida (`POST`) | Permiso del endpoint | Identidad / upsert | Columnas | Ensayo (`dryRun`) |
|---|---|---|---|---|---|---|---|
| **Unidades de medida** | `/bulk-upload/uoms` | `/uoms/bulk-import/template` | `/uoms/bulk-import` | `uoms:create` | Código | 4 | No |
| **Plan de cuentas** | `/bulk-upload/accounts` | `/accounts/bulk-import/template` | `/accounts/bulk-import` | `accounts:create` | Código | 16 | No |
| **Indicadores de impuesto** | `/bulk-upload/tax-indicators` | `/tax-indicators/bulk-import/template` | `/tax-indicators/bulk-import` | `tax-indicators:create` | Código | 12 | No |
| **Grupos de artículos** | `/bulk-upload/item-groups` | `/item-groups/bulk-import/template` | `/item-groups/bulk-import` | `item-groups:create` | Código | 24 (4 + 20 cuentas) | No |
| **Socios** | `/bulk-upload/partners` | `/partners/bulk-import/template` | `/partners/bulk-import` (`?dryRun=true`) | `partners:create` | `tenantId + code` | 46 (36 + 10 cuentas) | **Sí** |
| **Artículos** | `/bulk-upload/items` | `/items/bulk-import/template` | `/items/bulk-import` | `items:create` | `code` → `sapItemCode` → `barcode` | 61 (46 + 15 cuentas) | No |
| **Precios de lista** | `/bulk-upload/price-lists` | `/price-lists/bulk-import/template` | `/price-lists/bulk-import` | `price-lists:create` | (lista, artículo) | 11 | No |
| **Stock inicial** | `/bulk-upload/stock-initial` | `/items/bulk-import-stock/template` | `/items/bulk-import-stock` | `items:create` | Sin upsert: crea entrada(s) | 8 | No |

**Rutas UI — corrección verificada:** la ruta real es **`/bulk-upload/<entidad>`**, no `/settings/bulk-upload/...`. `app.routes.ts:87` monta `settingsAdminRoutes` en la raíz y `settings-admin.routes.ts:157` declara `path: 'bulk-upload'`; el menú lateral (`sidebar.config.ts:639-677`) usa `/bulk-upload/...`. El nombre del archivo de rutas es histórico; la URL no lleva `/settings`.

**Menú:** **Carga Masiva** (Artículos, Partners, Stock inicial, Unidades de medida, Grupos de artículos, Indicadores de impuesto, Plan de cuentas, Precios de lista). El Centro de Configuración (`/setup`) enlaza la plantilla de los pasos que la tienen: cuentas, impuestos, listas de precios, grupos, UoMs, socios y artículos.

**Columnas de cada plantilla:** la hoja **Instrucciones** de cada `.xlsx` lista, columna por columna, si es obligatoria, tipo, ejemplo y explicación; la hoja **Catálogos** trae los códigos válidos del tenant. Usar siempre la plantilla descargada del tenant destino (los catálogos cambian por tenant).

### 1.2 Qué NO tiene carga masiva (declarado)

- **Mapeos contables** (`/account-mappings`): se generan con «Generar Plan de Cuentas» o se editan por pantalla. **Las cuentas contables sí tienen plantilla** (`/accounts/bulk-import`); los mapeos, no.
- **Apertura de CxC/CxP, bancos, caja, patrimonio y resultados**: no hay plantilla ni cargador. `/opening-balances` solo abre **inventario** (pares artículo/almacén con existencia y costo, sin kardex previo) y su asiento Inventario / Saldos Iniciales.
- **Saldos iniciales de socios** y de cuentas contables distintas de inventario: no soportados (decisión en [`plan-go-live-clientes-2026-12.md`](plan-go-live-clientes-2026-12.md) §5.4).
- **Grupos de socios**, **condiciones de pago**, **monedas**, **cabeceras de listas de precios**, **sucursales**, **almacenes**, **gestiones/períodos**, **series**, **usuarios/roles**, **empleados**, **proyectos/dimensiones/centros de costo**, **cuentas bancarias**, **activos fijos**, **planes de comisión**, **reglas de aprobación/alertas**: sin plantilla; se crean por UI o por seed/base.
- **Carga de documentos** (facturas, pedidos, asientos, pagos): no hay importación documental; los documentos se crean por UI/API o, si aplica, se inicia con la operación real.
- **Restore/limpieza de una carga parcial:** no hay rollback por fila; se restaura la base completa desde el backup previo.

---

## 2. Orden de carga y dependencias

Cada paso desbloquea el siguiente. El orden detallado de configuración está en [`guia-implementacion-configuracion.md`](../guides/guia-implementacion-configuracion.md); abajo se resume el orden de **carga**.

### Fase 0 — Configuración previa (UI, no masiva)

- [ ] Perfil de la empresa (razón social, NIT, dirección, logo) → se imprime en PDFs.
- [ ] País, zona horaria, moneda base y **moneda secundaria `USD`** (si se opera en moneda extranjera).
- [ ] **Tasa del día** USD→BOB (el seed no la crea; sin ella el login redirige a `/exchange-rates`). Cargarla antes del corte y cada mañana.
- [ ] Gestión (año fiscal) + períodos; **gestión del año siguiente** si el corte cae cerca de fin de año.
- [ ] Sucursal(es) con almacén por defecto; almacén(es).
- [ ] Condiciones de pago; **cabeceras de listas de precios**; grupos de socios.
- [ ] Usuarios/roles; vendedor(es) si se usan comisiones o `Vendedor por defecto`; empleados si se usan.
- [ ] Con contabilidad: **Generar Plan de Cuentas** (crea cuentas + mapeos + cuentas de mayor) o cargar el plan por Excel y configurar mapeos por UI.

### Fase 1 — Catálogos base (Excel)

1. **UoMs** → 2. **Indicadores de impuesto** → 3. **Plan de cuentas** (solo si no se generó; cargar padres primero o confiar en las 5 pasadas) → 4. **Grupos de artículos**.

### Fase 2 — Socios (Excel)

- Requiere: grupos de socios, impuestos, listas de precios (cabecera), condiciones de pago, usuarios/vendedores, almacenes, cuentas, monedas.
- **Dry-run recomendado** (única plantilla con «Validar sin guardar»): descargar, cargar, revisar errores y luego importar.

### Fase 3 — Artículos (Excel)

- Requiere: grupos, impuestos, UoMs, **proveedores** (si se informa `Proveedor por defecto`), almacenes, cuentas.
- Si el archivo referencia códigos que no existen, la fila se reporta con error; no se inventan catálogos.

### Fase 4 — Precios de lista (Excel)

- Requiere: lista de precios (cabecera) y artículos. Cargar **después** de artículos.

### Fase 5 — Stock inicial (Excel)

- Requiere: artículos inventariables, almacenes, cuentas de inventario/costo y, para artículos de venta, precio > 0 (el checklist `/setup` marca `itemsReadyForStock` antes del paso 25).
- Crea una **Entrada de Mercadería confirmada por almacén**: kardex + asiento (Dr Inventario / Cr contrapartida de inventario). No re-subir.
- Alternativa para existencias ya presentes sin kardex: `/opening-balances` (solo inventario). **No usar ambas vías para el mismo par artículo/almacén**: el template ya deja kardex; `/opening-balances` solo toma pares con existencia y **sin** kardex.

### Fase 6 — Verificación y cierre

- Reconciliaciones §5; revisar `/setup` (`requiredPending = 0`); acta de datos §8; firmar.

### Dependencias que más fallan

| Si falta… | Falla en… | Mensaje típico |
|---|---|---|
| UoM / grupo / impuesto / proveedor / almacén / cuenta | Artículos | «El código de X "…" no existe en el catálogo del tenant» |
| Grupo de socio / impuesto / lista / condición de pago / vendedor / almacén / cuenta | Socios | «El código de … no existe en el catálogo del tenant»; «El condición de pago "…" no existe…» |
| Lista o artículo | Precios de lista | «La lista de precios "…" no existe» / «El artículo "…" no existe» |
| Artículo inventariable / almacén | Stock inicial | «Artículo … no encontrado» / «El artículo … no maneja inventario» / «Almacén … no encontrado» |
| Cuenta de inventario o precio de venta | Stock inicial / factura | 400 de determinación de cuentas; `itemsReadyForStock` en `/setup` |
| Tasa del día | Login / cualquier documento | Redirección a `/exchange-rates`; 400 «No existe el tipo de cambio del día…» |
| Gestión/período | Documentos con asiento | 409 «No existe un período contable activo que cubra la fecha…» |
| Serie | Cualquier documento | 400 «Defina primero una serie de numeración para [TIPO]» |

---

## 3. Cómo descargar y subir

### 3.1 Por UI (recomendado para el operador)

1. Menú **Carga Masiva** → elegir la entidad (p. ej. *Artículos*).
2. **Descargar plantilla**: el backend genera el `.xlsx` con las 3 hojas (Datos + Instrucciones + Catálogos del tenant). En el Centro de Configuración, el botón de plantilla de cada paso descarga la misma.
3. Completar la hoja de datos (respetar encabezados; **no** renombrar columnas). Dejar o borrar las filas `EJEMPLO:`.
4. Arrastrar el `.xlsx` a la zona de carga o seleccionarlo. La UI solo acepta `.xlsx`/`.xls` (el backend valida MIME de Excel).
5. **Socios:** opcionalmente pulsar **«Validar sin guardar»** (`?dryRun=true`), revisar el resumen y errores; luego **«Importar socios»**.
6. Leer el resultado: tarjetas de creados/actualizados y errores, tabla de errores por fila. Corregir el archivo y re-subir.

> En las pantallas de artículos/stock/socios la columna de ayuda muestra los encabezados en español y la clave técnica; el importador acepta ambas.

### 3.2 Por API (para cargas grandes o automatización)

El login devuelve `access_token`; con Bearer el `CsrfMiddleware` exime el doble envío de cookie (verificado en `csrf.middleware.ts`). El token de la UI vive en `sessionStorage` (frontends cross-site como Vercel→API usan Bearer). **No** pegar tokens en la documentación ni en archivos compartidos.

```bash
# Descargar plantilla
curl -sS -H "Authorization: Bearer $TOKEN" \
  -o plantilla-articulos.xlsx \
  http://localhost:3000/items/bulk-import/template

# Subir (multipart, campo `file`)
curl -sS -H "Authorization: Bearer $TOKEN" \
  -F "file=@articulos.xlsx;type=application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" \
  http://localhost:3000/items/bulk-import

# Ensayo de socios (no escribe)
curl -sS -H "Authorization: Bearer $TOKEN" \
  -F "file=@socios.xlsx;type=application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" \
  "http://localhost:3000/partners/bulk-import?dryRun=true"
```

En producción cambiar el host por el del API (`https://api.<dominio-a>` o el dominio público de B) y no usar `http://`.

### 3.3 Límites y formatos (verificados)

| Límite | Valor | Fuente |
|---|---|---|
| Tamaño del archivo | **5 MB** | `excelBulkImportMulterOptions` (`multer-options.ts:4,28`) |
| Archivos por petición | 1 | mismo |
| Tipo MIME | `.xlsx` / `.xls` (Excel) | `multer-options.ts:6-9,36-48` |
| Filas máximas | **10.000** por import | controladores y `BULK_IMPORT_MAX_ROWS` (`bulk-import-http.util.ts:38`) |
| Hoja leída | la **primera** | `parseExcelUpload` / controladores |
| Filas de plantilla | rango hasta 1.000 filas para escribir | `IMPORT_TEMPLATE_ROWS` (`import-workbook.util.ts:50`) |
| Filas `EJEMPLO:` / vacías | se omiten | cada importador |
| Encabezados | etiqueta en español (normalizada) en todas; **clave técnica también** en artículos, socios y stock. En UoM, cuentas, impuestos, grupos y precios el normalizador genérico **solo** reconoce la etiqueta en español (la clave técnica se descarta) | `normalizeImportRow` / normalizadores propios |
| Booleanos | `SÍ`/`NO` (también `SI`, `1`/`0`, `true`/`false`, `s`, `n`, `yes`) | `parseImportBoolean`, `_parseBool`, `parseBool` de socios |
| Números | celda numérica; los catálogos también aceptan coma decimal | `parseImportNumber` vs `Number()` |
| Fechas | ver §3.3.1 | por importador |

#### 3.3.1 Fechas por plantilla

| Plantilla | Formato aceptado |
|---|---|
| Artículos (`Vigencia desde/hasta`) | `AAAA-MM-DD` estricto; una fecha inválida se ignora (queda vacía) |
| Socios (`Vigencia desde/hasta`) | `AAAA-MM-DD` estricto; una fecha inválida se ignora |
| Indicadores de impuesto (`Vigente desde/hasta`) | ISO, `dd/mm/aaaa` o celda Date |
| Stock inicial (`Fabricación`/`Vencimiento del lote`) | celda de fecha de Excel o `AAAA-MM-DD`; fecha inválida ⇒ error de fila |

#### 3.3.2 Resumen de la respuesta

| Importador | Forma de la respuesta |
|---|---|
| UoM, cuentas, impuestos, grupos, precios | `{ created, updated, errors, total }` |
| Artículos, socios | `{ created, updated, errors }` (sin `total`) |
| Stock inicial | `{ created, errors }`; `created` cuenta **líneas** movidas (no entradas) |
| Socios con `?dryRun=true` | `{ created: 0, updated: 0, errors, dryRun: true, wouldCreate, wouldUpdate }` |

`errors[].row` = fila del Excel (1 = encabezado). En artículos, socios y stock el número se cuenta sobre las filas **no vacías** (las vacías se filtran antes); si el Excel tiene filas en blanco intermedias, verificar la fila real antes de corregir. En cuentas, impuestos, UoMs, grupos y precios el número corresponde a la fila física del Excel.

---

## 4. Validaciones por plantilla y qué hacer con errores

### 4.1 Reglas comunes

- Catálogos por **código** (no por ID); los IDs numéricos se aceptan como compatibilidad en artículos/socios/stock, pero no usarlos.
- **Encabezados:** usar los de la plantilla oficial. En artículos, socios y stock se acepta también la clave técnica; en UoM, cuentas, impuestos, grupos y precios solo la etiqueta en español (una clave técnica se descarta y la fila puede fallar por «código obligatorio»).
- Si una fila referencia un código inexistente, se reporta el error y la fila se descarta; el resto del archivo se procesa. En artículos y socios se reportan **todas** las referencias inválidas de la fila; en el resto, el primer error que corta la fila.
- Re-importar una plantilla con upsert actualiza los registros existentes (`updated`). **Ojo con las celdas vacías:** en artículos, socios, precios de lista y UoM la actualización se hace con la **fila completa**, así que una celda vacía puede sobrescribir/limpiar el valor anterior (p. ej. `barcode`, descripción o estado). En cuentas, impuestos y grupos la mayoría de los opcionales vacíos se omiten, salvo la descripción (se limpia) y el tipo de impuesto (vacío = `IVA`). Para actualizar un dato sin arrastrar otros, **llevar la fila completa con los valores actuales**; para limpiar un campo, hacerlo por pantalla.
- **Códigos duplicados dentro del archivo** se rechazan por fila (se conserva la primera) en artículos y socios; en los catálogos el upsert procesa la última aparición (evitar duplicados en el archivo).
- **No** editar la hoja `Catálogos` para "crear" catálogos: solo los importadores de catálogos crean registros. La hoja es de consulta.

### 4.2 Unidades de medida (`uoms`)

- Columnas: **Código\***, **Nombre\***, Descripción, Estado.
- Validaciones: código y nombre obligatorios; Estado `ACTIVE`/`INACTIVE` (vacío = `ACTIVE`).
- Upsert por código. Re-importar no duplica.

### 4.3 Plan de cuentas (`accounts`)

- Columnas (16): **Código\***, **Nombre\***, **Tipo\***, Código de cuenta padre, Naturaleza, ¿Es resumidora?, Modo de moneda, Moneda, ¿Exige socio?, ¿Exige proyecto?, ¿Exige dimensiones?, ¿Permite asiento manual?, ¿Permite asiento automático?, ¿Activa?, ¿Bloqueada?, Descripción.
- Validaciones: código, nombre y tipo obligatorios; `Tipo` ∈ `ASSET`, `LIABILITY`, `EQUITY`, `INCOME`, `COST`, `EXPENSE`, `MEMORANDUM_ASSET`, `MEMORANDUM_LIABILITY`; `Naturaleza` ∈ `DEBIT`/`CREDIT`; `Modo de moneda` ∈ `LOCAL`, `SYSTEM`, `MULTI`, `SPECIFIC`; `Moneda` solo para `SPECIFIC`.
- **Jerarquía por código de padre:** si el padre no existe todavía, la fila se difiere y se reintenta hasta **5 pasadas**; un padre inexistente al agotar las pasadas reporta error. Se puede listar la hija antes del padre.
- Upsert por código; re-importar actualiza nombre, tipo, flags y cuentas relacionadas.
- Consejo: si se usa «Generar Plan de Cuentas», no importar el plan completo encima; usar la plantilla solo para cuentas adicionales o ajustes.

### 4.4 Indicadores de impuesto (`tax-indicators`)

- Columnas (12): **Código\***, **Nombre\***, **Tasa (%)\***, ¿Incluido en el precio?, Tipo de impuesto, Método de cálculo, ¿Por defecto?, Cuenta IVA Ventas, Cuenta IVA Compras, Vigente desde, Vigente hasta, Descripción.
- Validaciones: código, nombre y tasa obligatorios; **tasa en porcentaje** (13 = 13 %; se guarda como 0,13); rango 0–100; `Método de cálculo` ∈ `STANDARD`, `BOLIVIA_SIN`; `Tipo de impuesto` ∈ `IVA`, `ICE`, `IT`, `OTHER`; cuentas por código opcionales (si se omiten no se envían: en creación quedan sin cuenta; en actualización conservan la existente).
- Upsert por código. Si el indicador es por defecto, revisar que solo haya uno por defecto en el tenant.

### 4.5 Grupos de artículos (`item-groups`)

- Columnas (24): **Código\***, **Nombre\***, Descripción, Estado + **20 cuentas contables** (inventario, costo de venta, diferencia de precio, devoluciones, asignación, WIP, variación PIP, desperdicio, diferencia de cambio, crédito ventas/compras, GRIR, revalorización y contrapartida, descuentos, contrapartida inventario/salida, ingresos, compras).
- Validaciones: código y nombre obligatorios; Estado `ACTIVE`/`INACTIVE`; cuentas por código; si la cuenta no existe, error de fila.
- Cuentas vacías: el servicio aplica sus defaults (las del alta manual) o el `AccountMapping`; no es obligatorio informar las 20.
- Upsert por código.

### 4.6 Socios (`partners`)

- Columnas (46): 36 propias + 10 cuentas. Obligatorias: **Razón social / Nombre\*** y **Tipo de socio\*** (`CLIENT`, `SUPPLIER`, `BOTH`).
- Identificación/fiscal: Código de socio, NIT, Tipo de persona (`LEGAL`/`NATURAL`), Tipo de documento (`NIT`/`CI`/`CEX`/`OTHER`), Matrícula de comercio, CardCode SAP B1, contacto, email, teléfonos, dirección, ciudad, país, ¿Impuesto obligatorio?, límite de crédito, moneda por defecto, descuento general, backorder, entrega parcial, bloqueado.
- Catálogos por código/nombre: grupo de socio (`Código de grupo de socio`), impuesto por defecto, lista de precios, lista especial, ¿usa precios especiales?, **condición de pago por nombre** (`Contado`, `Crédito 30 días`…), **vendedor por username**, almacén, monedas permitidas (`BOB,USD`), vigencia, y las 10 cuentas (CxC, CxP, anticipos, CxC/CxP M/N y M/E, cheques).
- **Upsert por `tenantId + code`:** si el código existe, actualiza; si no, crea. Si el código viene vacío, se genera automático (`CLI-`/`SUP-`/`PAR-`). Un código repetido dentro del archivo reporta error por fila (se conserva la primera).
- **Dry-run:** `?dryRun=true` o botón «Validar sin guardar»; valida y reporta `wouldCreate`/`wouldUpdate` sin escribir.
- No hay columna de empleado; el vendedor se referencia por **username** y debe existir. Las condiciones de pago se referencian por **nombre**; si se renombran, actualizar el archivo.
- Persona natural: revisar `Tipo de persona`/`Tipo de documento`; NIT es opcional en el archivo, pero el contador puede exigirlo para facturación.

### 4.7 Artículos (`items`)

- Columnas (61): 46 propias + 15 cuentas. Obligatoria: **Nombre\***.
- Operación: `¿Se vende?`, `¿Se compra?`, `¿Maneja inventario?`, `¿Es kit?`, `Trazabilidad` (`NONE`/`LOT`/`SERIAL`), `Nivel de cuentas`, `Método de costeo` (`AVERAGE`), `¿Costeo por lote?`, `¿Sujeto a impuestos?`, `Código de indicador de impuesto`.
- **Combinaciones válidas** (sold/purchased/inventoried): mercadería (S+P+I), materia prima (P+I), producto terminado (S+I), servicio (S), gasto/flete (P). Cualquier otra combinación es error de fila.
- Catálogos por código: grupo, UoM de venta/compra/inventario, proveedor por defecto (socio `SUPPLIER`), almacén por defecto, 15 cuentas.
- `taxable=false` exige un indicador **exento o de tasa cero**; con un indicador de tasa positiva la fila se rechaza («Un artículo no sujeto a IVA (taxable=false) debe usar un indicador exento o de tasa cero…»).
- **Identidad / idempotencia:** `Código` explícito → si existe actualiza, si no crea con ese código; sin código, identidad por `sapItemCode`, o por `barcode` **con el mismo nombre**; si no hay identidad, crea y genera código `ART-…`.
- **Duplicados:** barcode repetido en el archivo, `sapItemCode` repetido o `Código` repetido ⇒ error por fila; barcode/SAP ya usado por **otro** artículo ⇒ error por fila. Sin `Código` ni `sapItemCode`, un barcode existente solo actualiza si el nombre coincide; si pertenece a otro artículo, error.
- `Trazabilidad`: `NONE`/`LOT`/`SERIAL`; si se informa lote/serie en un artículo sin trazabilidad, error; el stock inicial valida lote/serie. Los artículos de trazabilidad `LOT`/`SERIAL` requieren que el stock inicial traiga lote/series.
- Fechas de vigencia: `AAAA-MM-DD`; una fecha inválida se ignora (no falla la fila).
- `Código` de la última columna es opcional; útil para re-importar actualizando sin duplicar.
- Re-importar un artículo existente **escribe la fila completa**: si se deja vacío un campo opcional (barcode, descripción, código SAP, cuentas, etc.), se limpia el valor anterior. Para actualizar solo un dato, exportar/copiar la fila actual y cambiar solo lo necesario.

### 4.8 Precios de lista (`price-lists`)

- Columnas (11): **Código de lista\***, **Código de artículo\***, **Precio neto\***, Precio bruto, Moneda, Hasta cantidad 1/2/3, Descuento % 1/2/3.
- Validaciones: lista y artículo deben existir; precio neto obligatorio; moneda vacía = la de la lista; precio bruto vacío = precio neto; descuentos 0–100; `Hasta cantidad` > 0; escalas en orden ascendente de cantidad; solo se consideran escalas que traen descuento.
- **Upsert por (lista, artículo):** crea o actualiza; **reemplaza las escalas** del artículo (si se re-importa con las columnas de escala vacías, las escalas anteriores se borran). `priceResult` se calcula sobre el precio bruto (`bruto × (1 − %/100)` redondeado a 2 decimales).
- Persistencia **por lista en una transacción**; si una lista falla completa, el error se reporta en la primera fila de esa lista. Al terminar dispara la cascada normal de precios (precios especiales/listas derivadas).
- No modifica el precio del maestro del artículo salvo que la lista sea la default (comportamiento normal de la cascada).

### 4.9 Stock inicial (`stock-initial`)

- Columnas (8): **Código de artículo\***, **Código de almacén\***, **Cantidad\***, Costo unitario, Código de lote, Fabricación del lote, Vencimiento del lote, Números de serie.
- Validaciones: artículo y almacén existen; artículo `canBeInventoried=true`; cantidad > 0; costo unitario vacío = costo del artículo; **la sucursal sale del almacén** (no del usuario).
- Trazabilidad (la manda el artículo):
  - `NONE`: dejar vacías las columnas de lote/serie; si vienen, error.
  - `LOT`: `Código de lote` obligatorio; fabricación ≤ vencimiento; lote existente se reutiliza (no es error).
  - `SERIAL`: `Código de lote` vacío; una serie por unidad separada por coma/punto y coma/salto de línea; cantidad entera y **igual al número de series**; serie repetida en el archivo o ya existente en la BD ⇒ error; las series son únicas por (tenant, artículo).
- **Efecto:** agrupa las líneas por almacén y crea **una Entrada de Mercadería confirmada por almacén** (`StockEntry` con `reason=OTHER`, notas «Stock inicial por import masivo»), que genera movimientos de kardex (`MANUAL_IN`) y el **asiento** Dr Inventario / Cr contrapartida de inventario. `created` = número de líneas movidas.
- **Fecha:** la plantilla no trae fecha; la entrada usa `_todayInput()` (`new Date().toISOString().slice(0, 10)`, día **UTC**) como fecha del documento y de contabilización, interpretada en la zona del tenant. Cargar en horario laboral; si se carga entre las 20:00 y las 24:00 de La Paz, el día UTC ya es el siguiente: verificar la fecha de la entrada en el kardex.
- **No es idempotente:** re-subir el archivo crea otra entrada y duplica existencias. Si hay que corregir, restaurar el backup previo o hacer un ajuste/nota por pantalla según corresponda; no "re-importar" a ciegas.
- **Requisitos contables:** cuenta de inventario/costo efectiva y, si el artículo se vende, precio > 0; el checklist `itemsReadyForStock` debe estar OK. Con contabilidad activa, el asiento de apertura queda contabilizado (`openingEntry` OK en `/setup`).
- La fecha de la entrada no se puede fijar desde la plantilla; si el cliente necesita una fecha de apertura concreta, coordinar la carga para esa fecha o usar `/opening-balances` (que usa la fecha del día del tenant).

### 4.10 Tabla de errores frecuentes y acción

| Mensaje (o síntoma) | Causa | Acción |
|---|---|---|
| «El código de X "…" no existe en el catálogo del tenant» | Catálogo no cargado o código mal escrito | Cargar el catálogo primero; comparar con la hoja Catálogos |
| «El campo "name" es obligatorio» | Fila sin nombre | Completar; borrar filas residuales |
| «Combinación inválida: sold=… purchased=… inventoried=…» | Flags de artículo fuera de las 5 combinaciones | Corregir flags según §4.7 |
| «El código de barras … está en uso por el artículo …» | Barcode duplicado con otro artículo | Corregir el barcode o el nombre; no forzar |
| «El ItemCode SAP … está repetido en el archivo» | Dos filas con el mismo `sapItemCode` | Unificar; conservar una fila |
| «El código … está repetido en el archivo» | Dos filas con el mismo código (socios/artículos) | Unificar; conservar una fila |
| «La cuenta padre "…" no existe (ni en el sistema ni en la plantilla)» | Cuenta padre faltante | Cargar la padre en el archivo o antes; revisar el código |
| «La tasa … está fuera de rango (0 a 100 en porcentaje)» | Tasa escrita como fracción (0,13) o > 100 | Escribir 13 para 13 % |
| «El artículo … no maneja inventario» | Stock inicial de un servicio/no inventariable | Corregir el artículo o quitar la fila |
| «El artículo … controla lote: complete la columna Código de lote» | Falta lote | Completar; o revisar la trazabilidad del artículo |
| «El artículo … declaró N número(s) de serie para una cantidad de M» | Series ≠ cantidad | Igualar; una serie por unidad |
| «El número de serie "…" ya existe para el artículo …» | Serie ya usada en otra entrada | No reutilizar; verificar si es una recarga |
| «El artículo … no controla lote ni número de serie: deje vacías…» | Columnas de trazabilidad en artículo NONE | Vaciar lote/series |
| «La fabricación del lote … es posterior a su vencimiento» | Fechas invertidas | Corregir fechas |
| «La lista de precios "…" no existe» / «El artículo "…" no existe» | Falta cabecera/artículo | Crear la lista/artículo; cargar precios después |
| «Las escalas deben ir de menor a mayor cantidad» | Escalas desordenadas | Reordenar |
| «No se pudieron importar los precios de la lista (fila N)» | Error transaccional de la lista | Revisar el detalle; corregir y re-importar esa lista |
| «Tipo de archivo no permitido» | No es Excel o MIME incorrecto | Guardar como `.xlsx`; usar la plantilla oficial |
| «El archivo Excel está vacío o no tiene datos» | Hoja 1 sin filas | Descargar plantilla; cargar en la primera hoja |
| «Máximo 10.000 … por import» | Archivo demasiado grande en filas | Partir en lotes; no superar 10.000 filas ni 5 MB |
| «No se pudo importar "…": …» | Error de validación del servicio (p. ej. unicidad, regla del maestro) | Leer el detalle; corregir el dato en el archivo |
| El resumen no incluye `total` (artículos/socios) | Contrato del importador | Calcular las filas del archivo por separado |

**Procedimiento ante errores:** corregir el archivo (no una fila a mano en la BD), re-subir; para errores de catálogo, cargar primero el catálogo y luego re-subir el archivo. Si el resultado es parcial, las filas válidas ya quedaron escritas; no re-importar stock sin revisar.

---

## 5. Reconciliaciones y consultas de verificación

Sustituir `<tenant>` por el id del tenant (en B suele ser `1`; en A obtenerlo de `GET /tenants` con el superadmin o de la consola). Ejecutar en staging o con autorización; las consultas son de **solo lectura**.

### 5.1 Conteos contra el archivo

```sql
SELECT 'Item' AS tabla, count(*) AS filas FROM "Item" WHERE "tenantId" = <tenant>
UNION ALL SELECT 'Partner', count(*) FROM "Partner" WHERE "tenantId" = <tenant>
UNION ALL SELECT 'Account', count(*) FROM "Account" WHERE "tenantId" = <tenant>
UNION ALL SELECT 'UoM', count(*) FROM "UoM" WHERE "tenantId" = <tenant>
UNION ALL SELECT 'ItemGroup', count(*) FROM "ItemGroup" WHERE "tenantId" = <tenant>
UNION ALL SELECT 'TaxIndicator', count(*) FROM "TaxIndicator" WHERE "tenantId" = <tenant>
UNION ALL SELECT 'PriceList', count(*) FROM "PriceList" WHERE "tenantId" = <tenant>
UNION ALL SELECT 'PriceListItem', count(*) FROM "PriceListItem" WHERE "tenantId" = <tenant>;
```

Criterio: `creados + actualizados + filas con error = filas de datos del archivo` (los maestros con upsert); los conteos de la BD coinciden con lo esperado. En artículos/socios, `total` no viene en la respuesta: contar filas de datos del archivo aparte.

### 5.2 Kardex vs stock físico

```sql
WITH k AS (
  SELECT "itemId", "warehouseId",
         SUM(CASE WHEN "type" IN (
           'PURCHASE_RECEIPT','MANUAL_IN','INITIAL','PURCHASE_INVOICE',
           'STOCK_TRANSFER_IN','SALES_RETURN','SALES_CREDIT_NOTE',
           'SALE_INVOICE_CANCEL','ASSEMBLY_IN','PRODUCTION_RECEIPT',
           'PRODUCTION_BYPRODUCT','PRODUCTION_ISSUE_CANCEL'
         ) THEN quantity ELSE -quantity END) AS kardex
  FROM "StockMovement" WHERE "tenantId" = <tenant>
  GROUP BY 1, 2
)
SELECT s."itemId", s."warehouseId", s."stockPhysical",
       COALESCE(k.kardex, 0) AS kardex,
       s."stockPhysical" - COALESCE(k.kardex, 0) AS diferencia
FROM "Stock" s
LEFT JOIN k ON k."itemId" = s."itemId" AND k."warehouseId" = s."warehouseId"
WHERE s."tenantId" = <tenant>
  AND s."stockPhysical" <> COALESCE(k.kardex, 0);
```

Criterio: **0 filas**. La lista de tipos que entran es `KARDEX_IN_TYPES` (`backend-erp/src/items/items.service.ts:350-364`); `quantity` es positiva y la dirección la da el `type`. También se ve en `/items/:id/kardex` y `/reports/stock-valuation`; en staging, `npm run audit:reconcile -- --tenant=<id>` R2 (solo lectura) y `/tenant-health` (familia `RECONCILIACION`) usan la misma regla.

### 5.3 Verificar la carga de stock inicial

```sql
SELECT se.id, se.code, se.status, se."totalCost", se.notes,
       je.code AS asiento, je.status AS asiento_estado
FROM "StockEntry" se
LEFT JOIN "JournalEntry" je ON je.id = se."transactionId"
WHERE se."tenantId" = <tenant>
  AND se.notes = 'Stock inicial por import masivo'
ORDER BY se.id DESC
LIMIT 20;
```

Criterio: una entrada por almacén con líneas; `status` confirmado; asiento contabilizado; importe = Σ(cantidad × costo); luego el asiento D=H (§5.4). Ver también `/stock-entries` y `/journal-entries`.

### 5.4 Asiento cuadrado (D = H)

```sql
SELECT je."tenantId",
       SUM(jl.debit) AS debe,
       SUM(jl.credit) AS haber,
       SUM(jl.debit - jl.credit) AS diferencia
FROM "JournalEntry" je
JOIN "JournalEntryLine" jl ON jl."journalEntryId" = je.id
WHERE je."tenantId" = <tenant>
  AND je.status = 'POSTED'
  AND (je."sourceDocumentType" IS NULL
       OR je."sourceDocumentType" NOT IN ('REVERSAL','SALE_CANCELLATION','PURCHASE_CANCELLATION'))
GROUP BY je."tenantId";
```

Criterio: `diferencia = 0.00`. Regla canónica de reportes en `backend-erp/src/common/journal-entry-scope.ts` (espejos `REVERSAL`/cancelaciones fuera). Complementar con `/reports/trial-balance`, `/reports/journal` y `audit:reconcile` R1.

### 5.5 Reportes contables y fiscales

| Verificación | Pantalla / API | Criterio |
|---|---|---|
| Balance de comprobación | `/reports/trial-balance` (`GET /reports/trial-balance`) | Sin diferencias; Σ debe = Σ haber |
| Balance general | `/reports/balance-sheet` (`GET /reports/balance-sheet`) | Activo = Pasivo + Patrimonio |
| Estado de resultados | `/reports/income-statement` (`GET /reports/income-statement`) | Coherente con el mayor del rango |
| Libro mayor / diario | `/reports/general-ledger`, `/reports/ledger`, `/reports/journal` | Movimientos y saldos coinciden con asientos |
| Inventario valorizado | `/reports/stock-valuation` | vs cuenta de inventario del mayor; en operación nueva 0,00; históricos explicados |
| CxC / CxP / aging | `/reports/aging`, `/reports/partner-balance`; `GET /partners/:id/balance` | Saldos por socio/moneda; aging; sin diferencias |
| IVA compras/ventas | `/reports/iva-books` | Débito/crédito fiscal = mayor; `cuadraGl` cuando aplique |
| Declaración / IUE / RC-IVA | `/reports/tax-declaration`, `/reports/iue`, `/reports/rc-iva-dependientes`, `/reports/rc-iva-terceros` | Revisión del contador; declarativos sin arrastres |
| Retenciones | `/reports/withholding-practiced`, `/reports/withholding-suffered` (`GET /withholding-reports/practiced`, `/suffered`) | Cuadran con el mayor (`cuadraGl`) |
| Checklist | `/setup` (`GET /setup/checklist`) | `requiredPending = 0`; `initialStock` y `openingEntry` OK |
| Salud del tenant | `/tenant-health` (`GET /tenant-health`) | Familia `RECONCILIACION` sin errores |

### 5.6 CxC/CxP contra documentos

```sql
SELECT p.code, p.name, COALESCE(SUM(si."balanceDue"), 0) AS cxc
FROM "Partner" p
LEFT JOIN "SaleInvoice" si
  ON si."partnerId" = p.id AND si."tenantId" = p."tenantId" AND si.status <> 'CANCELLED'
WHERE p."tenantId" = <tenant>
GROUP BY p.id, p.code, p.name
HAVING COALESCE(SUM(si."balanceDue"), 0) <> 0
ORDER BY p.code;

SELECT p.code, p.name, COALESCE(SUM(pi."balanceDue"), 0) AS cxp
FROM "Partner" p
LEFT JOIN "PurchaseInvoice" pi
  ON pi."supplierId" = p.id AND pi."tenantId" = p."tenantId" AND pi.status <> 'CANCELLED'
WHERE p."tenantId" = <tenant>
GROUP BY p.id, p.code, p.name
HAVING COALESCE(SUM(pi."balanceDue"), 0) <> 0
ORDER BY p.code;
```

Criterio: coincide con `/reports/aging` y con el mayor de CxC/CxP; `audit:reconcile` R4 (aproximación declarada: el mayor puede incluir anticipos/ajustes). Recordar que en el circuito con reserva el saldo vive en `FRV`/`FRC` (`isReserve`), que **es la factura final**: no hay una `FVE`/`FCP` posterior (flujo «final desde reserva» retirado el 2026-12-16; los legados de UAT2 quedan como históricos y producción nace limpia).

### 5.7 Verificación integrada y manejo de una carga fallida

- **Staging:** `cd backend-erp && npm run audit:reconcile -- --tenant=<id>` (R1–R6; solo lectura; requiere dependencias y BD accesible). En producción, ejecutarlo solo con autorización y ventana.
- **`/tenant-health`** muestra la misma familia de reconciliación sin correr scripts.
- **Si una carga queda mal y hay que retroceder:** parar escrituras; restaurar el backup **pre-carga** (B: `bash restore.sh --file backups/<pre-carga>.dump --yes`; A: `pg_restore` en la base de la instancia con la ventana coordinada); verificar conteos y login; corregir el archivo y repetir. No hay rollback por fila ni "deshacer importación".
- **No** ejecutar `db:recreate`, `prisma db seed` ni `--force` contra una base con datos reales: son destructivos. El seed de ejemplo de B corre una sola vez y se protege con `_onprem_state`.

---

## 6. Limitaciones declaradas

1. **Saldos iniciales solo stock:** no hay carga masiva ni pantalla para apertura de CxC/CxP, banco/caja, patrimonio o resultados; `/opening-balances` solo inventario. Decisión y alternativas en [`plan-go-live-clientes-2026-12.md`](plan-go-live-clientes-2026-12.md) §5.4.
2. **Sin plantillas** para mapeos contables, grupos de socios, condiciones de pago, monedas, cabeceras de listas, sucursales, almacenes, gestiones/períodos, series, usuarios/roles, empleados, bancos, activos fijos, comisiones, aprobaciones/alertas, documentos.
3. **Ensayo (`dryRun`) solo en socios**; el resto escribe directamente. Por eso: backup previo, staging y un archivo a la vez.
4. **Stock inicial no idempotente**; repetir la carga duplica existencias. Los upsert sí son idempotentes.
5. **Máximo 10.000 filas y 5 MB por archivo**; solo la primera hoja; solo Excel.
6. **Errores por fila con escritura parcial:** las filas válidas se escriben; no hay transacción de archivo completo (salvo la persistencia por lista en precios).
7. **Números de fila:** en artículos/socios/stock se cuentan sobre filas no vacías; con filas en blanco intermedias puede haber corrimiento. Revisar la fila real en el Excel.
8. **Fecha de la entrada de stock:** la fija el servidor (fecha UTC), no la plantilla; cargar en horario laboral y verificar el kardex si es cerca de medianoche.
9. **Campos vacíos en upsert:** en artículos, socios, precios y UoM la fila completa pisa el registro (una celda vacía puede limpiar el valor anterior); en cuentas, impuestos y grupos la mayoría de los opcionales vacíos se omiten (salvo descripción y tipo de impuesto). Re-importar con la fila completa; para limpiar, editar por pantalla.
10. **Rendimiento:** la importación de stock de ~200 filas mide **13–19 s** por archivo; no lanzar cargas en paralelo. El modo seguro (`BULK_IMPORT_SAFE_MODE=true`) no desactiva triggers; el modo rápido (`false`) usa un lock global y rebuild de UDF — **no usar en producción**.
11. **Sin e-facturación, sin e-commerce/SAP, IUE/RC-IVA declarativos** (fuera de alcance; ver plan).
12. **Códigos por tenant:** la numeración y los códigos son por tenant; `FVE-1`/`CLI-0001` pueden existir en dos empresas. Identificar por tenant + id/socio/importe.
13. **No hay importación de datos históricos transaccionales** (facturas, asientos, pagos). La cartera histórica se trata según §5.4 del plan.
14. **Dependencias de catálogos:** un catálogo faltante hace fallar la fila; no se autocrea. Los grupos de socios, condiciones de pago, listas y almacenes deben existir antes.

---

## 7. Cronograma de carga

Alineado con la semana 1 del [`plan-go-live-clientes-2026-12.md`](plan-go-live-clientes-2026-12.md) §11; fechas tentativas.

| Día | Actividad | Entregable / criterio |
|---|---|---|
| D1 | Backup pre-carga; crear/confirmar configuración de Fase 0; descargar plantillas del tenant destino | Backup verificado; checklist `/setup` inicial; plantillas con catálogos |
| D2 | Cargar catálogos (Fase 1): UoM, impuestos, plan de cuentas/generación, grupos; revisar errores | Conteos de catálogos; `/setup` avanzando |
| D3 | Cargar socios (dry-run → import) y artículos; corregir errores | Conteos; sin errores abiertos; catálogos referenciados OK |
| D4 | Cargar precios de lista y stock inicial (un archivo a la vez); verificar entrada/kardex/asiento | Stock y kardex; asiento D=H; `/setup` `initialStock`/`openingEntry` |
| D5 | Reconciliaciones §5; decidir y documentar saldos no-stock; corregir diferencias | Conteos y reportes al centavo; acta de datos |
| D6 | Revisión con el contador; acta y firmas; preparar la carga final/delta de producción | Acta §8 firmada; plan de cutover |

> La carga de **producción** se hace en la ventana de cutover (o se replica la carga validada en staging); no cargar sobre producción antes de tener el checkpoint GO y el backup pre-cutover.

---

## 8. Checklist de aceptación y firmas

**Cliente:** ☐ A  ☐ B  **Entorno:** ☐ staging  ☐ producción  **Fecha:** ____________

### 8.1 Aceptación

- [ ] Backup pre-carga ejecutado y verificado (SHA, `pg_restore -l`, `dbname`).
- [ ] Configuración de Fase 0 completa; tasa del día cargada; perfil de empresa y gestión/períodos/series listos.
- [ ] Catálogos cargados: UoMs, impuestos, plan de cuentas, grupos; errores = 0.
- [ ] Socios cargados (dry-run revisado); duplicados y referencias resueltos; errores = 0.
- [ ] Artículos cargados; combos de flags, impuestos, UoMs, cuentas y trazabilidad correctos; errores = 0.
- [ ] Precios de lista cargados; escalas verificadas; errores = 0.
- [ ] Stock inicial cargado **una sola vez**; entrada(s) confirmada(s); kardex = stock físico (0 diferencias); asiento de apertura contabilizado.
- [ ] Reconciliaciones §5 al centavo (D=H, TB/BG/ER, CxC/CxP, IVA/retenciones) o diferencias explicadas y firmadas.
- [ ] `/setup` con `requiredPending = 0`; `itemsReadyForStock`, `initialStock`, `openingEntry` en OK.
- [ ] Decisión de saldos no-stock documentada (§5.4 del plan) y aceptada por el cliente.
- [ ] Usuarios/roles reales creados; permisos mínimos; capacitación de carga realizada.
- [ ] Archivos fuente, resúmenes de importación, conteos y capturas archivados.
- [ ] Sin datos de ejemplo en el tenant real (o aceptados por escrito).

### 8.2 Firmas

| Rol | Nombre | Fecha | Firma | Observaciones |
|---|---|---|---|---|
| Representante del cliente (PO) | | | | |
| Contador / responsable fiscal | | | | |
| Consultor ERP | | | | |

> La firma de aceptación de datos se adjunta al acta GO/NO-GO del plan de go-live (Anexo A). Cualquier diferencia no explicada bloquea el GO.

---

## 9. Anexos

### 9.1 Referencia rápida de plantillas y columnas

| Entidad | Columnas | Obligatorias | Clave | Dry-run | Plantilla |
|---|---|---|---|---|---|
| UoM | 4 | Código, Nombre | Código | No | `/uoms/bulk-import/template` |
| Plan de cuentas | 16 | Código, Nombre, Tipo | Código | No | `/accounts/bulk-import/template` |
| Indicadores de impuesto | 12 | Código, Nombre, Tasa (%) | Código | No | `/tax-indicators/bulk-import/template` |
| Grupos de artículos | 24 | Código, Nombre | Código | No | `/item-groups/bulk-import/template` |
| Socios | 46 | Razón social/Nombre, Tipo de socio | `tenantId+code` | **Sí** | `/partners/bulk-import/template` |
| Artículos | 61 | Nombre | `code`→`sapItemCode`→`barcode` | No | `/items/bulk-import/template` |
| Precios de lista | 11 | Código de lista, Código de artículo, Precio neto | (lista, artículo) | No | `/price-lists/bulk-import/template` |
| Stock inicial | 8 | Código de artículo, Código de almacén, Cantidad | — (crea entrada) | No | `/items/bulk-import-stock/template` |

### 9.2 Enlaces

- [`plan-go-live-clientes-2026-12.md`](plan-go-live-clientes-2026-12.md) — plan vigente, checklist GO/NO-GO, cutover.
- [`plan-carga-datos-plantillas.md`](plan-carga-datos-plantillas.md) — diseño de las plantillas (Fases 1–5) y decisiones de implementación.
- [`guia-implementacion-configuracion.md`](../guides/guia-implementacion-configuracion.md) — orden de configuración por perfil (contable vs comercial).
- [`guia-parametrizacion-cuentas.md`](../guides/guia-parametrizacion-cuentas.md) — qué cuenta va en cada campo y errores típicos.
- [`runbook-onpremise.md`](runbook-onpremise.md) — backup/restore/update del stack de B.
- [`runbook-cliente-a-multitenant.md`](runbook-cliente-a-multitenant.md) — alta y operación de A.
- [`docs/user-manual/README.md`](../user-manual/README.md) — manual de usuario (13 capítulos).
- [`EVIDENCIA-INSTALACION.md`](../../deploy/on-premise/EVIDENCIA-INSTALACION.md) — evidencia del paquete on-premise.
- Código de referencia: `backend-erp/src/items/item-import-template.ts`, `backend-erp/src/partners/partner-import-template.ts`, `backend-erp/src/accounts/account-import-template.ts`, `backend-erp/src/tax-indicators/tax-indicator-import-template.ts`, `backend-erp/src/item-groups/item-group-import-template.ts`, `backend-erp/src/uoms/uom-import-template.ts`, `backend-erp/src/price-lists/price-list-import-template.ts`, `backend-erp/src/common/import-workbook.util.ts`, `backend-erp/src/common/bulk-import.service.ts`, `backend-erp/src/common/multer-options.ts`; frontend `erp-frontend/src/app/pages/bulk-upload/` y `erp-frontend/src/app/shared/bulk-upload/`.

---

*Runbook redactado el 2026-12-16. No modifica código; las plantillas, rutas y endpoints se verificaron contra el árbol en los commits del encabezado. Toda decisión de negocio (saldos de apertura, datos de ejemplo, aceptación de diferencias) se firma en §8 y en el plan de go-live.*
