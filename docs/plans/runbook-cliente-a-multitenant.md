# Runbook — Alta y operación de un cliente real en modo multi-tenant (caso «Cliente A»)

> **Fecha de ejecución:** 2026-12-14 (America/La_Paz, UTC−4).
> **Entorno:** UAT `http://localhost:4200` · API `http://localhost:3000` · BD `erp_uat2` (PostgreSQL 18.3).
> **Alcance:** validar de punta a punta el alta y la operación de un cliente nuevo (`Cliente A S.R.L.`, tenant 2) conviviendo con el tenant de UAT2 (`Comercial UAT2 S.R.L.`, slug `default`, tenant 1), sin tocar `erp_db`, `storefront`, `deploy/` ni `Dockerfile`.
> **Resultado:** alta, configuración mínima, operación, aislamiento y backup/restore **verificados**. Se documentan **7 defectos/rozaduras** (§8); ninguno impide el alta ni la operación. **No se aplicó ningún cambio de código** (ver §8.0: árbol de `erp-frontend` ocupado por el lote paralelo Docker/on-premise sin commitear y `main` despliega a producción).
> **Evidencia:** `%TEMP%\cliente-a\` y copia gitignored en `erp-frontend\test-results\cliente-a\` (§10).
> **Tenant creado:** id **2**, slug `cliente-a`, admin `admin` (user id 4), sucursal `PRIN` (id 3), almacén `ALM-01` (id 5).
>
> **Nota de vigencia (2026-12-16).** El flujo «factura final desde reserva» que documenta §4.1 (paso 4)
> y §4.2 (paso 5) —y del que hablan los defectos D2/D3— **se retiró**: la FRV/FRC es la factura final
> del circuito con entrega/recepción. Los documentos legados que creó ese flujo (`FVE-1`/`FCP-1` de
> Cliente A y los equivalentes de `default` en UAT2) siguen siendo **legibles y cancelables** y no
> duplican stock/asiento/libros. El runbook se conserva como registro de la ejecución del 2026-12-14;
> no describe un flujo disponible y producción nace limpia.

---

## 0. Resumen ejecutivo

| # | Tarea | Resultado | Evidencia |
|---|-------|-----------|-----------|
| 1 | Alta desde consola super-admin (UI) | **OK** — `POST /tenants` 201; tenant 2 activo, plan `SHARED`, admin `admin` (id 4) | `json/01-superadmin-alta.json`, capturas 01–10 |
| 2 | Login Cliente A + checklist + permisos + no ver UAT2 | **OK** — login por selector; `/setup` arranca en su estado; `permissions: ["*:*"]`; búsquedas y listados solo de A | `json/02-login-config.json`, `json/05-ui-aislamiento.json`, capturas 11–23, 30–41 |
| 3 | Operación de ejemplo (compra + venta) | **OK** — 2 cadenas completas, 6 asientos D=H, stock 8 @ 100, AR/AP de socio en 0; **2 defectos de derivados** (dashboard duplica; finales de reserva quedan «abiertas») | `json/04-operacion.json`, `json/04b-verificacion.json`, capturas 30–41 |
| 4 | Aislamiento A ↔ UAT2 | **OK** — 0 ids en común en 10 listados; 14 GET cruzados por id → **404**; UAT2 con la misma huella que al inicio | `json/05-ui-aislamiento.json`, `json/08-estado-final.json` |
| 5 | Backup/restore | **OK** — backup por UI 201 (1,52 MB, sha256 `cac6926d…`), `pg_restore -l` 3 481 líneas/208 tablas con datos; restore en `erp_restore_cliente_a` 21,0 s; 29/29 conteos iguales; tenant A y UAT2 presentes | `json/06-backup-ui.json`, `json/07-backup-restore.json`, `logs/pg_restore-list.txt`, `logs/restore-verificacion.txt` |
| 6 | Defectos con repro | **7 documentados** (§8); 1 con parche de una línea identificado y no aplicado | §8 |
| 7 | Estado final | **OK** — `:3000` y `:4200` vivos; 2 tenants activos; UAT2 intacto; `erp_restore_cliente_a` disponible para inspección | `json/08-estado-final.json` |

**Huella de UAT2 (tenant 1) antes y después (idéntica):** 4 socios, 9 artículos, 7 facturas de venta, 3 cotizaciones, 2 pedidos, 1 entrega, 14 facturas de compra, 80 asientos, 3 usuarios, 33 series, 3 monedas, 5 tasas.

---

## 1. Prerrequisitos y entorno

### 1.1 Servicios

| Servicio | URL | Verificación |
|----------|-----|--------------|
| Frontend (Angular dev server) | `http://localhost:4200` | `GET /login` 200 (HTML con `ERP Suite`) |
| API (NestJS, build `dist/main.js`) | `http://localhost:3000` | `GET /health` 200, `info.prisma.status=up` |
| PostgreSQL | `localhost:5432` | `erp_uat2` (47 MB), `erp_db` (43 MB, **no se tocó**), `erp_restore_cliente_a` (35 MB, desechable) |

Si `:3000`/`:4200` están caídos, se levantan con `%TEMP%\start-backend-uat2.cmd` y `%TEMP%\start-frontend.cmd`. **En esta corrida no hizo falta reiniciar nada** (PIDs de `:3000` y `:4200` sin cambios). `:3100` no se usó.

> Importante: el backend de UAT corre con `DATABASE_URL=…/erp_uat2` fijado por el lanzador, **aunque `backend-erp/.env` apunta a `erp_db`**. El backup hereda el `DATABASE_URL` del proceso, por eso el dump es de `erp_uat2` (confirmado en la cabecera del TOC: `dbname: erp_uat2`). En producción hay que verificar el destino antes de dar por bueno un backup (§6.5).

### 1.2 Accesos usados (solo UAT)

| Rol | Dónde | Usuario / contraseña |
|-----|-------|----------------------|
| Super-admin | `http://localhost:4200/super-admin/login` | `superadmin` / `superadmin123` |
| Admin Cliente A | selector de empresa → «Cliente A S.R.L.» (`cliente-a`) | `admin` / `ClienteA123` |
| Admin UAT2 | selector de empresa → «Comercial UAT2 S.R.L.» (`default`) | `admin` / `admin123` |

> Credenciales **solo de UAT**; no se reutilizan en producción. El login tiene límite **5 intentos/min por IP**: los scripts reutilizan token Bearer y `storageState` en lugar de reloguear. El super-admin usa `POST /super-admin/auth/login` (throttle propio de 5/min).

### 1.3 Herramientas

- Node.js v24.14.0 (scripts de evidencia; `playwright` ya instalado en `erp-frontend/node_modules`).
- `psql`, `pg_dump`, `pg_restore`, `dropdb`, `createdb` 18.3 (PostgreSQL 18.3 local).
- **Windows PowerShell 5.1** (no hay `pwsh` en `PATH`). Advertencias de esta consola que afectan la evidencia:
  - `psql -c "<SQL con comillas dobles>"` pierde las comillas al pasar el argumento → tablas PascalCase quedan en minúsculas. **Pasar el SQL por archivo con `psql -f`** (los scripts Node lo hacen).
  - `$ErrorActionPreference='Stop'` convierte el `stderr` de un `.exe` (p. ej. el `NOTICE` de `dropdb --if-exists`) en error terminante.
  - `Invoke-WebRequest` de PS 5.1 no entrega el cuerpo de una respuesta de error; para leer errores usar `curl.exe` o `fetch` de Node.
- Playwright: selectores usados en esta UI: `luna-input[formcontrolname="…"] input`, `luna-switch[formcontrolname="…"] input[type=checkbox]`, `luna-button:has-text("…")`, `getByRole('dialog')`, `getByRole('button', { name })`, `.tenant-card`, `.les-open-btn`/`.les-item` (entity select), `app-filter-bar luna-input input` (búsqueda de listados).

### 1.4 Reglas de seguridad respetadas

- **No** se ejecutó reset/seed/`--apply` contra `erp_db` ni `erp_uat2`. Los únicos datos nuevos son los del tenant A y su operación en `erp_uat2` (objetivo del encargo).
- **Restore solo** en `erp_restore_cliente_a`; el script aborta si el nombre es `erp_db`, `erp_uat2`, `erp_test` o `postgres`.
- No se tocaron `erp-frontend/Dockerfile`, `deploy/`, `onprem/`, `storefront/`, `erp_db`.
- No se reiniciaron servicios.
- No se usó `--force`, `--no-verify`, `@ts-ignore` ni `eslint-disable`.
- Raíz: solo se agregó este runbook (sin commitear). `deploy/` y los cambios de `erp-frontend`/`backend-erp` que aparecen en `git status` son del lote paralelo, no de este encargo (§10.4).

---

## 2. Alta del tenant desde la consola super-admin (UI)

### 2.1 Procedimiento (como lo hace un operador)

1. Abrir `http://localhost:4200/super-admin/login` y entrar con `superadmin` / `superadmin123`. La consola muestra **Salud del sistema**, **Métricas de tenants**, **Tenants** y **Backup**.
2. Pulsar **+ Nuevo Tenant**.
3. Completar el modal (los defaults ya son los pedidos; solo se tocaron 4 campos):

| Campo | Valor | Origen |
|-------|-------|--------|
| Slug | `cliente-a` | escrito |
| Nombre | `Cliente A S.R.L.` | escrito |
| Plan | `SHARED` | default del modal (`Compartido`) |
| Código de país | `BO` | default (`Bolivia`) |
| Zona horaria | `America/La_Paz` | default (`GMT−4`) |
| Contabilización (`accountingEnabled`) | `true` (ON) | default |
| Cargar datos de arranque (`seedData`) | `true` (ON) | default |
| Usuario admin inicial | `admin` | escrito |
| Contraseña admin inicial | `ClienteA123` | escrita (mín. 6) |

4. Pulsar **Crear tenant**. Toast: «Tenant creado · usuario admin: admin». La fila aparece en la tabla.

**Payload real enviado por la UI** (`admin.component.ts:285-302` → `POST /tenants`):

```json
{
  "slug": "cliente-a",
  "name": "Cliente A S.R.L.",
  "plan": "SHARED",
  "countryCode": "BO",
  "timeZone": "America/La_Paz",
  "accountingEnabled": true,
  "seedData": true,
  "adminUser": { "username": "admin", "password": "ClienteA123" }
}
```

**Respuesta:** `201 Created` — `{"id":2,"slug":"cliente-a","name":"Cliente A S.R.L.","plan":"SHARED","isActive":true,"countryCode":"BO","timeZone":"America/La_Paz","createdAt":"2026-12-14T14:58:10.983Z"}` (10:58:10 hora local).

> Fallback API (si la UI fallara): `POST http://localhost:3000/tenants` con `Authorization: Bearer <token-superadmin>` y el mismo JSON. La UI no falló; el fallback no se usó. El alta crea tenant → seed (`seedTenantData`) → usuario admin con rol `ADMIN` y sucursal/almacén del seed (`tenant.service.ts:56-131`).

### 2.2 Verificación en la consola

- **Lista de tenants** (captura `07-tenant-en-lista.png`, `10-consola-final.png`, `53-consola-tenants-final.png`): dos filas.
  - `Comercial UAT2 S.R.L.` · `default` · `SHARED` · `BO` · **Activo** · 12/12/2026.
  - `Cliente A S.R.L.` · `cliente-a` · `SHARED` · `BO` · **Activo** · 14/12/2026.
- **Métricas de tenants:** `Cliente A S.R.L. 0 0 0 HEALTHY` y `Comercial UAT2 S.R.L. 0 60 0 HEALTHY` (ver §8.7: son una foto diaria, no un vivo).
- **Usuarios del tenant** (menú ⋮ → Usuarios): modal «Usuarios de "Cliente A S.R.L."» con `admin` / `admin` / `ADMIN` / `Activo` y botón «Resetear contraseña» (captura `09-usuarios-del-tenant.png`).
- **API** con el token del super-admin: `GET /tenants` → 2 filas; `GET /tenants/2/users` → `[{"id":4,"name":"admin","username":"admin","role":"ADMIN","status":"ACTIVE"}]`; `GET /admin/setup-overview` → incluye el tenant 2.
- Consola/página: el único error observado fue `401 POST /auth/refresh-token` al abrir el login sin sesión (esperado, §8.8).

---

## 3. Qué crea el seed y qué falta configurar

### 3.1 Lo que crea `seedTenantData` (`backend-erp/src/common/tenant-seed.util.ts`)

| Maestro / configuración | Valores del tenant 2 | Evidencia |
|---|---|---|
| Flag contabilidad | `SystemSettings.accountingEnabled=true` | BD |
| Moneda base | `BOB` (id 4), **sin** `isLocalCurrency` | BD/JSON |
| Unidades de medida | 5: `UNIDAD`, `CAJA`, `KG`, `LT`, `MTR` | BD |
| Sucursal | `PRIN` «Sucursal Principal» (id 3), `defaultWarehouseId=5` | BD |
| Almacén | `ALM-01` «Almacén Principal» (id 5), `isDefault=true`, `branchId=3` | BD |
| Grupo de artículos | `GEN` «General» (id 2) | BD |
| Impuestos (BO) | `IVA-13` 13 % (id 5, default; cuentas 814/789) e `IVA-0` (id 6) | BD |
| Condiciones de pago | Contado (default), Crédito 15 días, Crédito 30 días | BD |
| Lista de precios | `LP-01` «Lista General» (id 3), moneda BOB, default | BD |
| Socio cliente | `CLI-0001` «Cliente de Prueba» (id 5), NIT 123456789, IVA-13 por defecto | BD |
| Socio proveedor | `SUP-0001` «Proveedor de Prueba» (id 6), NIT 987654321, IVA-13 por defecto | BD |
| Artículo | `ART-00001` «Artículo de Prueba» (id 10), precio 100, costo 60, vendible/comprable/inventariable, IVA-13, `AVERAGE` | BD |
| Stock inicial | **0** (el seed lo omite expresamente: «Stock inicial (omitido)») | BD; `tenant-seed.util.ts:280` |
| Plan de cuentas + mappings | **318 cuentas**, **85 mappings**; cuentas de mayor por artículo/socio/impuesto y de diferencia de cambio | `GET /setup/checklist`; BD |
| Gestión y períodos | Gestión `2026` (id 3) + **12 períodos** mensuales | BD; `ensureStartupConfiguration` (`tenant-seed.util.ts:336`) |
| Series de numeración | **33 series** (ids 34–66), p. ej. `COT-2026`, `PED-2026`, `DEL-2026`, `FRV-2026`, `FVE-2026`, `COB-2026`, `PO-2026`, `REC-2026`, `FRC-2026`, `FCP-2026`, `PAG-2026` | BD |
| Usuario admin | `admin` (id 4), rol `ADMIN`, `defaultBranchId=3`, `defaultWarehouseId=5` | BD; `tenant.service.ts` |

### 3.2 Lo que el seed **no** crea / deja pendiente

1. **Moneda secundaria `USD`**: el seed solo crea la base (`BOB`). `SystemSettings` usa `foreignCurrency=USD` por defecto, así que el checklist nace con `foreignCurrency` **WARN** («La moneda secundaria USD no existe en el catálogo»).
2. **Tasa USD→BOB del día**: no se crea. Al hacer login, `exchangeRateRequired=true` y la app redirige a `/exchange-rates?rateRequired=true&msg=…` (captura `13-cliente-a-post-login.png`). El *placeholder* del formulario dice «0.0000» y la lista está vacía.
3. **Perfil de la empresa** (`businessName` y `taxId`): `companyProfile` **MISSING**; no se imprimen razón social/NIT en PDFs hasta completarlo.
4. **Stock inicial**: `initialStock` **MISSING** («Cárguelas ANTES de emitir el primer documento»). En esta corrida el stock entró por la recepción de compra (válido operativamente; ver §4).
5. **Gestión 2027**: `nextFiscalYear` **WARN** («no se crea sola»).
6. **`BOB` no marcada como moneda local** (`isLocalCurrency=false` frente a `true` en UAT2). Sin efecto observado en la operación; se anota como brecha del seed (§8.4).
7. Series **sin `branchId`** (globales); no impidió emitir. La sucursal del documento sale del usuario/`branchId` del payload.

### 3.3 Configuración mínima aplicada (por UI, como cliente real)

| Paso | Dónde | Resultado |
|---|---|---|
| Crear moneda `USD` | `/currencies` → **+ Nueva Moneda**: código `USD`, nombre `Dólar Americano`, símbolo `$`, decimales 2, **Moneda del sistema = ON** | `POST /currencies` **201** → id **5** |
| Crear tasa del día | `/exchange-rates/new`: fecha `2026-12-14` (precargada), moneda `USD` (selector), tasa **6.96** | `POST /exchange-rates` **201** → id **7**, `2026-12-14 USD→BOB 6.960000` |
| Revisar checklist | `/setup` | `exchangeRateToday` **OK**, `foreignCurrency` **OK** |

**El formulario de tasa no se puede completar antes de crear USD**: el selector de moneda extranjera se alimenta de las monedas activas distintas de la base y solo existía `BOB` (captura `16-monedas-solo-bob.png`). Con USD creado, el selector ofreció `USD Dólar Americano` y la tasa se guardó (capturas `19-tasa-form.png`, `20-tasa-creada.png`).

**Checklist (`GET /setup/checklist`) — antes y después:**

| Momento | total | OK | Revisar (WARN) | Falta (MISSING) | Bloqueantes pendientes |
|---|---|---|---|---|---|
| Recién creado (sin USD ni tasa) | 31 | 22 | 2 | 7 | 3 |
| Con USD + tasa | 32 | 24 | 1 | 7 | 3 |
| Tras la operación de ejemplo | 32 | 29 | 1 | 2 | 1 |

- Tras la operación, los únicos pendientes son `companyProfile` (**MISSING**, bloqueante) y `flowInventory` (**MISSING**, §8.5); `nextFiscalYear` (**WARN**). `flowSales`, `flowPurchases`, `flowTreasury`, `initialStock`, `openingEntry` pasaron a **OK**.
- La sesión quedó destrabada tras crear la tasa: `/dashboard` respondió normal y también tras recargar (capturas `21`, `22`); un login nuevo por API devolvió `exchangeRateRequired=false`. No se necesitó re-login.

---

## 4. Operación de ejemplo

> **Cómo se hizo:** por **API con Bearer** (mismos endpoints y DTOs que consume la UI; `CsrfMiddleware` exime Bearer, `csrf.middleware.ts`). Se eligió así por **importes exactos y reproducibilidad**; la UI se usó para el alta, la configuración (moneda/tasa), el login, el backup y la **verificación** de listados, asiento, dashboard y checklist. No se dieron de alta documentos por formulario (**declarado**).
> **Fecha de documentos:** `2026-12-14` (tenant `America/La_Paz`).
> **Maestros resueltos por código/nombre, no por posición** (regla E2E): `CLI-0001` (id 5), `SUP-0001` (id 6), `ART-00001` (id 10), `ALM-01` (id 5), sucursal id 3.

### 4.1 Compra: pedido → recepción → FRC → factura final → pago

| Paso | Endpoint | Documento | Estado | Importe | Notas |
|---|---|---|---|---|---|
| 1 | `POST /purchase-orders/manual` | **PO-1** (id 5) | OPEN → CLOSED | **1 130,00** | 10 × 100,00 + IVA 13 % (130,00) |
| 2 | `POST /purchase-receipts/from-order/5` | **REC-1** (id 7) | CLOSED | 1 130,00 | Mueve stock **+10**; asiento Inventario/GRIR |
| 3 | `POST /purchase-reserve-invoices/from-receipt/7` | **FRC-1** (id 15, `isReserve=Y`) | DRAFT | 1 130,00 | Nace DRAFT |
| 3b | `POST /purchase-invoices/15/confirm` | FRC-1 | **CLOSED** | 1 130,00 | Contabiliza CxP + IVA crédito y cierra GRIR |
| 4 | `POST /purchase-invoices/from-reserve-invoice/15` | **FCP-1** (id 16, `isReserve=N`) | DRAFT | 1 130,00 | Documental (copia de la FRC) |
| 4b | `POST /purchase-invoices/16/confirm` | FCP-1 | **OPEN** | 1 130,00 | **Sin asiento ni stock** (contrato F2) |
| 5 | `POST /outgoing-payments` (`lines:[{purchaseReserveInvoiceId:15, amount:1130}]`) | **PAG-1** (id 6) | **POSTED** | **1 130,00** | Se paga la **FRC** (allí vive el CxP); se normaliza a `purchaseInvoiceId=15` |

### 4.2 Venta: cotización → pedido → entrega → F. Reserva → factura final → cobro

| Paso | Endpoint | Documento | Estado | Importe | Notas |
|---|---|---|---|---|---|
| 1 | `POST /sales-quotations` | **COT-1** (id 4) | OPEN → CLOSED | **200,00** | 2 × 100,00; **sin IVA** (ver §4.5) |
| 2 | `POST /sales-orders` | **PED-1** (id 3) | OPEN → CLOSED (entrega FULL / facturación FULL) | 200,00 | Hereda `invoiced=false` |
| 3 | `POST /delivery-orders/from-order/3` | **DEL-1** (id 2) | CLOSED | — | Mueve stock **−2**; asiento Costo/Inventario |
| 4 | `POST /sale-reserve-invoices/from-delivery/2` | **FRV-1** (id 10, `isReserve=Y`) | **OPEN** | **226,00** | 200,00 + IVA 26,00; reconoce CxC/ingreso/IVA/IT |
| 5 | `POST /sale-invoices/from-reserve-invoice/10` | **FVE-1** (id 11, `isReserve=N`) | **OPEN** | 226,00 | Auto-confirmada; **sin asiento ni stock** (contrato F2) |
| 6 | `POST /incoming-payments` (`lines:[{saleReserveInvoiceId:10, amount:226}]`) | **COB-1** (id 6) | **POSTED** | **226,00** | Se cobra la **FRV**; se normaliza a `saleInvoiceId=10` |

### 4.3 Asientos contables (D = H en los 6)

| Asiento | Origen | Líneas (cuenta · D · C) | D | C |
|---|---|---|---|---|
| **ASI-000001** | `PURCHASE_RECEIPT` 7 | `1.1.3.01.001` Inventario General **1000,00** · `2.1.4.02.001` GRIR **1000,00** | 1 000,00 | 1 000,00 |
| **ASI-000002** | `PURCHASE_RESERVE_INVOICE` 15 | `1.1.6.01.001` IVA Crédito Fiscal **130,00** · `2.1.4.02.001` GRIR **1000,00** · `2.1.1.01.001` CxP Proveedores M/N **1130,00** | 1 130,00 | 1 130,00 |
| **ASI-000003** | `OUTGOING_PAYMENT` 6 | `2.1.1.01.001` CxP Proveedores M/N **1130,00** · `1.1.1.01.001` Caja M/N **1130,00** | 1 130,00 | 1 130,00 |
| **ASI-000004** | `DELIVERY_ORDER` 2 | `5.1.1.01.001` Costos de Mercaderías Vendidas **200,00** · `1.1.3.01.001` Inventario General **200,00** | 200,00 | 200,00 |
| **ASI-000005** | `SALE_RESERVE_INVOICE` 10 | `1.1.2.01.001` CxC Clientes M/N **226,00** · `6.1.4.01.001` Impuesto a las Transacciones **6,78** · `4.1.1.01.001` Ventas de Mercaderías **200,00** · `2.1.2.01.001` IVA Débito Fiscal **26,00** · `2.1.2.01.003` IT por Pagar **6,78** | 232,78 | 232,78 |
| **ASI-000006** | `INCOMING_PAYMENT` 6 | `1.1.1.01.001` Caja M/N **226,00** · `1.1.2.01.001` CxC Clientes M/N **226,00** | 226,00 | 226,00 |

- **6 asientos / 16 líneas**, todos `POSTED`; sumas D y C verificadas por asiento en BD (`sum(debit)=sum(credit)`).
- **La FCP-1 y la FVE-1 no generan asiento** (documentales): es el contrato fijado en `test/f2-reserva-factura-final.e2e-spec.ts` (D1/D2/OBS-2). La venta la reconoce la FRV y la compra la FRC + recepción.
- IT de la venta: 6,78 = 3 % de 226,00, como gasto (`6.1.4.01.001`) contra pasivo (`2.1.2.01.003`); no altera la CxC (226,00).
- Evidencia en UI: `/journal-entries` muestra los 6 asientos con D = C (captura `40-asientos-cliente-a.png`).

### 4.4 Stock y kardex

| Momento | Físico | Disponible | Costo prom. | Movimientos |
|---|---|---|---|---|
| Antes | — (sin fila `Stock`) | — | — | — |
| Tras REC-1 | 10 | 10 | 100,00 | `PURCHASE_RECEIPT` +10 @ 100,00 (origen REC-1) |
| Tras DEL-1 | **8** | **8** | **100,00** | `SALE_DELIVERY` −2 @ 100,00 (origen DEL-1) |

- Kardex (`GET /items/10/kardex?warehouseId=5&limit=100`): 2 movimientos; **entradas 10**, **salidas 2**, **saldo 8**, **valorizado 800,00**; `avgCost=100`. Fila `Stock` id 29.
- El stock no se movió dos veces por la factura final (FRC/FCP y FRV/FVE documentales): tras la compra 10 y tras la venta 8.

### 4.5 Saldos y derivados publicados

| Derivado | Valor | Juicio |
|---|---|---|
| Saldo socio cliente 5 (`GET /partners/5/balance`) | `balanceAR=0` (facturado 226, cobrado 226) | Correcto |
| Saldo socio proveedor 6 | `balanceAP=0` (facturado 1 130, pagado 1 130) | Correcto |
| Aging cliente / proveedor (`/reports/aging`) | `total=0` en ambos | Correcto |
| FRV-1 / FRC-1 | `CLOSED`, `paidAmount=total`, `balanceDue=0` | Correcto |
| **FVE-1 / FCP-1** | **`OPEN`, `paidAmount=0`, `balanceDue=226,00 / 1 130,00`** | **Defecto D3**: la final documental queda «abierta» aunque la reserva esté cobrada/pagada |
| **Dashboard** | `salesThisMonth=452,00` · `purchasesThisMonth=2 260,00` · `pendingInvoicesCount=1` · `topItems: Artículo de Prueba qty 4 / monto 400,00` | **Defecto D2**: duplica FRV+FVE y FRC+FCP; `pendingInvoicesCount` cuenta la FVE-1 |
| `pendingReceivables` / `pendingPayables` | 0 / 0 | Correcto |

**Saldos de cuentas (libro mayor del tenant A — `logs/saldos-cuentas.txt`):**

| Cuenta | Nombre | Debe | Haber | Saldo (D−C) |
|---|---|---:|---:|---:|
| `1.1.1.01.001` | Caja M/N | 226,00 | 1 130,00 | −904,00 |
| `1.1.2.01.001` | CxC Clientes M/N | 226,00 | 226,00 | 0,00 |
| `1.1.3.01.001` | Inventario General | 1 000,00 | 200,00 | **800,00** (8 u. × 100) |
| `1.1.6.01.001` | IVA — Crédito Fiscal | 130,00 | 0,00 | 130,00 |
| `2.1.1.01.001` | CxP Proveedores M/N | 1 130,00 | 1 130,00 | 0,00 |
| `2.1.2.01.001` | IVA — Débito Fiscal | 0,00 | 26,00 | −26,00 |
| `2.1.2.01.003` | IT por Pagar | 0,00 | 6,78 | −6,78 |
| `2.1.4.02.001` | GRIR — Mercancías Recibidas | 1 000,00 | 1 000,00 | 0,00 |
| `4.1.1.01.001` | Ventas de Mercaderías | 0,00 | 200,00 | −200,00 |
| `5.1.1.01.001` | Costos de Mercaderías Vendidas | 200,00 | 0,00 | 200,00 |
| `6.1.4.01.001` | Impuesto a las Transacciones | 6,78 | 0,00 | 6,78 |
| **TOTAL** | | **3 918,78** | **3 918,78** | **0,00** |

- La suma del mayor cuadra al centavo; el inventario contable (800,00) coincide con el kardex valorizado (8 × 100) y el costo de ventas (200,00) con la salida de 2 u. @ 100.
- **COT-1 y PED-1 muestran 200,00 (sin IVA)** y la FRV-1/FVE-1 **226,00** (con IVA): el motor de precios aplica «sin factura (`invoiced=false`) ⇒ IVA=0» (`pricing.util.ts:13-14`); la cotización y el pedido de venta heredan `invoiced=false`. En compra, el **pedido manual** fija `invoiced=true` (`purchase-orders.service.ts:1814`), por eso PO-1 muestra 1 130,00. Es una asimetría a documentar/decidir (§8.6); no rompe la cadena.
- **Qué documento se cobra/paga:** la **FRV/FRC** (allí viven CxC/CxP). La final desde reserva es documental; el pago contra la reserva deja el saldo del socio en 0. Los listados de la UI de facturas ocultan las reservas por defecto: A muestra 1 factura de venta (FVE-1) y 1 de compra (FCP-1) (capturas 31–32); la API devuelve las 2 de cada tipo.
- El listado de la UI de FVE-1 se ve «Abierta» pero sin importe de saldo; la API sí publica `balanceDue=226` (D3). El listado de UAT2 sí muestra «Saldo: …» cuando hay cuotas; en A no hay cuotas.

---

## 5. Aislamiento real A ↔ UAT2

### 5.1 Listados (UI y API)

| Recurso | Cliente A (UI filas) | Cliente A (API) | UAT2 (UI filas) | UAT2 (API) | Ids en común |
|---|---|---|---|---|---|
| Facturas de venta | 1 (`FVE-1`) | 2 (`ids 10,11`) | 6 (`FVE-1..6`) | 7 (`ids 1..7`) | **0** |
| Facturas de compra | 1 (`FCP-1`) | 2 (`ids 15,16`) | — | 14 | **0** |
| Socios | 2 | 2 (`ids 5,6`) | 4 | 4 (`ids 1..4`) | **0** |
| Artículos | 1 | 1 (`id 10`) | 9 | 9 (`ids 1..9`) | **0** |
| Usuarios | 1 (`admin`) | 1 (`id 4`) | 3 | 3 (`ids 1..3`) | **0** |
| Series | 33 | 33 (`ids 34..66`) | — | 33 (`ids 1..33`) | **0** |
| Cotizaciones / Pedidos / Entregas | — | 1 / 1 / 1 | — | 3 / 2 / 1 | **0** |
| Asientos | 6 | 6 (`ids 81..86`) | — | 80 | **0** |

- **Búsquedas como A** (UI y API): socios `UAT2` → **0**; artículos `ART-LOTE` → **0**; `GET /partners?search=UAT2`, `/items?search=ART-LOTE`, `/sale-invoices?search=FVE-6`, `/sale-invoices?search=UAT2`, `/users?search=comprador` → **total 0** en todos.
- **Ojo con los códigos:** la numeración es **por tenant**; `FVE-1`, `FRV-1`, `COT-1`, `PED-1`, `CLI-0001`, `ART-00001` existen en **ambos** tenants. El aislamiento se prueba por `tenantId`/ids y por los datos (socios, importes, filas), no por el código. En UI: A tiene 1 factura de venta y UAT2 6 (la `FVE-1` de cada uno es distinta: 226,00 de «Cliente de Prueba» vs 387,93 de «Cliente UAT2 Dolares»).

### 5.2 Acceso cruzado por id (API, Bearer del otro tenant)

| Desde Cliente A hacia UAT2 | HTTP | Desde UAT2 hacia Cliente A | HTTP |
|---|---|---|---|
| `GET /sale-invoices/7` (FVE-6 UAT2) | **404** | `GET /sale-invoices/11` (FVE-1 A) | **404** |
| `GET /sale-invoices/1` (FRV-1 UAT2) | **404** | `GET /sale-invoices/10` (FRV-1 A) | **404** |
| `GET /purchase-invoices/14` (UAT2) | **404** | `GET /purchase-invoices/15` y `/16` (A) | **404** |
| `GET /partners/1` (UAT2) | **404** | `GET /partners/5` (A) | **404** |
| `GET /items/1` (UAT2) | **404** | `GET /items/10` (A) | **404** |
| `GET /users/1` (UAT2) | **404** | `GET /users/4` (A) | **404** |
| `GET /sales-quotations/1` (UAT2) | **404** | — | — |

Accesos propios (control): A `GET /sale-invoices/11` **200**, `/partners/5` **200**, `/items/10` **200**; UAT2 `/sale-invoices/7` **200**, `/partners/1` **200**, `/items/1` **200**.

### 5.3 UAT2 intacto

- Huella antes/después idéntica (§0). El dashboard de UAT2 sigue mostrando sus datos (captura `43-dashboard-uat2.png`), sus listados son los suyos (capturas 44–47) y el login de `admin` de UAT2 sigue entrando a «Comercial UAT2 S.R.L.» (`tenantId=1`).
- No se ejecutó ninguna acción sobre datos de UAT2; el único cruce es el mismo servidor y la misma BD (multi-tenant compartido).

---

## 6. Backup y restore

### 6.1 Ejecución desde la consola super-admin

1. Super-admin → consola → tarjeta **Backup de base de datos** → **Generar backup ahora** (captura `50-consola-antes-backup.png`).
2. La UI llama `POST /admin/backup`; `AdminBackupService` ejecuta `node scripts/backup-db.js` con el entorno del backend (`admin-backup.service.ts:24-78`); el script corre `pg_dump --format=c --dbname=<DATABASE_URL>` (`scripts/backup-db.js:52-83`).
3. Resultado en pantalla (captura `52-backup-resultado.png`) y en la respuesta:

| Campo | Valor |
|---|---|
| Archivo | `erp-backup-2026-12-14_11-09-44.dump` |
| Ruta | `D:\ProyectosPython\erp_suite\backend-erp\backups\erp-backup-2026-12-14_11-09-44.dump` |
| Tamaño | **1 596 425 B** (1,52 MB) |
| Duración del clic → respuesta | **4 521 ms** (201) |
| SHA-256 | `cac6926d219c1cb62d8e294acb8acdea7c36fa8edc93b00f3a812e486f94c85c` |
| Retención | 7 diarios + 4 semanales (`BACKUP_KEEP_DAILY/WEEKLY`; `backup-db.js:25-26,86-121`) |

> El nombre del archivo usa la hora **local** del servidor (`11-09-44` local = `15:09:44Z`); el `createdAt` del dump en el TOC es 2026-12-14 11:09:44.
> El backup se hizo **después** de la operación: el dump contiene los documentos de A y los de UAT2.

### 6.2 Verificación del dump

- `pg_restore -l` → exit 0, **3 481 líneas**, **208 entradas `TABLE DATA`** (208 tablas con datos). Cabecera: `dbname: erp_uat2`, `Format: CUSTOM`, `Compression: gzip`, `Dump Version: 1.16-0`, `TOC Entries: 3470`. Presentes `Tenant`, `User`, `SaleInvoice`, `PurchaseInvoice`, `JournalEntry`, `Stock`, etc. (`logs/pg_restore-list.txt`).
- Copia del dump + `.sha256` en `%TEMP%\cliente-a\backups\` (y en `erp-frontend\test-results\cliente-a\backups\`).
- **Alcance:** `pg_dump` de la **base completa** (`erp_uat2`), sin filtro por tenant. Incluye **los dos tenants** y todas las tablas (incluidos `Account`, `JournalEntry`, `Stock`, `User`, `TenantMetrics`, etc.).

### 6.3 Ensayo de restore en base desechable

Base **`erp_restore_cliente_a`** (nunca `erp_db`/`erp_uat2`). Script: `scripts/07b-restore-node.cjs` (pasa el SQL por archivo; ver §1.3).

| Paso | Medición |
|---|---|
| `dropdb --if-exists erp_restore_cliente_a` | exit 0 |
| `createdb erp_restore_cliente_a` | **2 040 ms** |
| `pg_restore -d erp_restore_cliente_a --no-owner --no-privileges <dump>` | exit 0, **20 999 ms** (≈21,0 s; en una corrida previa 14,1 s) |
| Total (create + restore) | **26 571 ms** |
| Tamaño de la base restaurada | 35 MB |

**Verificación en la restaurada (`logs/restore-verificacion.txt`):**

- Tenants: `1:default:Comercial UAT2 S.R.L.:SHARED | 2:cliente-a:Cliente A S.R.L.:SHARED`.
- Usuarios de A: `4:admin:ADMIN`.
- Facturas de venta de A: `10:FRV-1:Y:CLOSED:226.00:226.00:0.00 | 11:FVE-1:N:OPEN:226.00:0.00:226.00`.
- Facturas de compra de A: `15:FRC-1:Y:CLOSED:1130.00:1130.00:0.00 | 16:FCP-1:N:OPEN:1130.00:0.00:1130.00`.
- Asientos de A: **6 asientos / 16 líneas**; stock: `10:5:8.000000:100.000000`; pagos: **1 cobro / 1 pago**; series de A: **33**.
- UAT2 intacto en la restaurada: `1 tenant / 7 facturas venta / 14 facturas compra / 80 asientos / 4 socios / 9 artículos`.
- **Conteos de 29 tablas origen vs restaurada: 29/29 iguales** (`logs/counts-origen.txt` vs `logs/counts-restaurada.txt`, `json/07-backup-restore.json`: `countsAllEqual=true`).

### 6.4 Implicancia del backup «de base completa» para 2 clientes

- **Restaurar es todo-o-nada a nivel instancia:** recuperar un documento de «Cliente A» obliga a restaurar también el estado de UAT2 al instante del dump (se pierde lo que UAT2 haya hecho después). No existe hoy un restore por tenant.
- **Alternativas:**
  1. **Instancia/BD dedicada por cliente** (dos despliegues: backend + PostgreSQL propios): backups y restores independientes, RPO/RTO y ventana de mantenimiento por cliente. Es la opción recomendable si cada cliente exige restauración aislada.
  2. **Plan `DEDICATED` con `Tenant.dbUrl`:** el campo y la promesa existen (`Tenant.dbUrl`, `plan-capabilities.ts:16-17,229`), pero el enrutamiento a un Prisma por tenant **no está implementado** (`tenant.service.ts:38`: «En el futuro: resolver el cliente Prisma dedicado para plan DEDICATED»). Hoy `dbUrl` se guarda pero todo el backend usa una única `DATABASE_URL`. No sirve como mecanismo de backup/restore aislado sin trabajo de backend.
  3. **Export/restore lógico por tenant** (script que filtre por `tenantId` las tablas con la FK transitiva, con orden de dependencias): no existe; sería un desarrollo aparte y delicado (cientos de tablas).
  4. **Restaurar a una base sombra y extraer el tenant** (lo que se hizo aquí para verificar): válido para auditoría/recuperación puntual, no como procedimiento operativo de RPO.
- **Recomendación para el caso de 2 clientes:** si el requisito es «cada cliente exige su propio restore» → **dos instancias/BD**; si se acepta un único RPO/RTO compartido → mantener la BD compartida, documentar que un restore revierte ambos y coordinar ventana; mientras tanto, el backup diario de la consola es la única red de seguridad.
- **Verificación operativa del backup:** el dump hereda el `DATABASE_URL` del **proceso** del backend, no el `.env` de `backend-erp`. Si el backend de producción apunta a otra BD que la que se cree, el backup sería de la BD equivocada. Comprobar `dbname` en `pg_restore -l` (o el log del backup) tras cada cambio de entorno.

### 6.5 Restore — no se tocó `erp_uat2` ni `erp_db`

`erp_restore_cliente_a` queda como base desechable para inspección; se puede eliminar con `dropdb erp_restore_cliente_a` cuando no haga falta. No hay conexiones abiertas del backend a esa base.

---

## 7. Errores típicos y cómo resolverlos

| Síntoma | Causa | Solución |
|---|---|---|
| Tras login, la app cae en `/exchange-rates?rateRequired=true…` | El tenant no tiene tasa USD→BOB de **hoy** (`auth.service.ts:55-61,94`; `exchange-rate.guard.ts`) | Crear la tasa del día. Si el selector no ofrece moneda extranjera → crear primero `USD` en `/currencies` (§3.3) |
| «La moneda secundaria USD no existe en el catálogo» (checklist WARN) | El seed solo crea la moneda base | Crear `USD` en `/currencies` (marcar «Moneda del sistema») |
| Al crear una moneda aparece «Moneda creada correctamente» y a la vez el modal «Cambios sin guardar» + badge «Sin guardar» | **D1** (§8.1): `hasChanges` no se limpia al guardar | Pulsar **Salir** (el alta ya se guardó, 201); queda el defecto. Parche de una línea en §8.1 |
| Checklist: «Flujo de inventario: falta» aunque ya hubo recepción de compra y entrega | **D5**: `flowInventory` solo cuenta `StockEntry` | Cargar stock inicial/entrada de inventario (`/stock-entries`), o corregir el checklist |
| Checklist: «Perfil de la empresa: falta» | Faltan `businessName`/`taxId` | Completar `/company-profile` antes de emitir PDFs/facturas reales |
| Checklist: «Gestión 2027: revisar» | El seed crea solo el año en curso | Crear la gestión siguiente antes del 1 de enero |
| El dashboard muestra el doble de ventas/compras y `pendingInvoicesCount=1` | **D2/D3**: suma reserva + final; la final documental queda OPEN | No usar el dashboard como conciliación mientras no se corrija; el saldo de socios y el aging sí están correctos |
| `FVE-1`/`FVE-2`… aparecen «Abierta» con saldo en la API aunque se cobró la reserva | **D3** | Cobrar/pagar siempre contra la **FRV/FRC**; la final es documental |
| `FVE-1` de A y `FVE-1` de UAT2: mismo código | Numeración **por tenant** | Identificar por tenant + id/socio/importe, nunca solo por código |
| Consola: «Cliente A 0 docs» aunque ya operó | **D7**: métrica diaria cacheada en `TenantMetrics` (se calculó al crear el tenant) | No es un dato vivo; esperar el cron 00:05 o no usarlo como control de operación |
| `POST /tenants` con slug repetido | Slug único | Usar otro slug o reutilizar el tenant existente |
| Login falla con «Límite de solicitudes excedido» | 5 intentos/min por IP | Esperar ~1 min; reutilizar token/storageState |
| Scripts Playwright: entran a `/login` aunque se restauró `storageState` | `sessionStorage` (`auth_user`, `auth_token`) no se guarda en `storageState` | Inyectar `auth_user`/`auth_token` con `addInitScript` + `addCookies` (como `lib.cjs`/scripts 02 y 05) |
| `psql -c` dice «no existe la relación `tenant`» | PS 5.1 se come las comillas dobles del argumento; `Tenant` queda en minúsculas | Pasar SQL por archivo con `psql -f` |
| `Invoke-WebRequest` devuelve cuerpo vacío en un 400/404 | PS 5.1 no entrega el cuerpo de error | Usar `curl.exe` o `fetch`/Node |
| Backup generado desde una BD que no es la esperada | El script hereda `DATABASE_URL` del proceso del backend | Verificar `dbname` en `pg_restore -l`; el `.env` de `backend-erp` no manda si el proceso trae la variable |

---

## 8. Defectos y rozaduras encontrados

> **8.0 — Estado de fixes:** **no se aplicó ningún cambio de código.** `erp-frontend` tiene cambios sin commitear del lote paralelo Docker/on-premise (`angular.json`, `package.json` modificados; `.dockerignore`, `Dockerfile`, `onprem/`, `environment.onprem.ts` sin trackear) y está en `main`, que **despliega a producción** (Vercel/Railway) y cuyo `pre-push` corre la suite completa. `backend-erp` también tiene cambios del lote paralelo (`.env.example`, `CHANGELOG.md`, `src/main.ts`). Editar/commitear/pushear aquí pisaría o mezclaría ese trabajo y, además, el backend en `:3000` no se puede reconstruir/reiniciar sin interrumpir la UAT. Se dejan repro, causa y parche propuesto; el root decide.

### D1 — (Frontend, leve) El formulario de Monedas muestra «Cambios sin guardar» después de guardar

- **Repro:** `/currencies` → + Nueva Moneda → completar `USD` → **Crear Moneda** → `POST /currencies` **201** + toast «Moneda creada correctamente»; a continuación el badge sigue en «Sin guardar» y el router dispara el modal «Cambios sin guardar» con «Cancelar / Salir» (captura `18-monedas-con-usd.png`). La URL queda en `/currencies/new` (no navega a la lista).
- **Causa:** `currency-form.component.ts:164-165` hace `dirtyTracker.reset(this.form)` y `router.navigate(['/currencies'])`, pero **no** pone `hasChanges=false`; `dirtyCheckGuard` (`core/guards/dirty-check.guard.ts:22-33`) lee `component.hasChanges`. El hermano `exchange-rate-form.component.ts:186-187` sí lo hace (`this.hasChanges = false`) y por eso Tasas navega sin modal.
- **Impacto:** confusión tras un alta exitosa; el registro **sí** quedó guardado (201). El botón «Crear Moneda» puede reenviar y chocar con código duplicado si el usuario no sale.
- **Parche propuesto (1 línea, seguro):** en `save()` de `currency-form.component.ts`, después de `this.dirtyTracker.reset(this.form)`, agregar `this.hasChanges = false;` (mismo orden que `exchange-rate-form`). Test rojo→verde: en `currency-form.component.spec.ts`, guardar con éxito y assertar `component.hasChanges === false` (y/o que el guard deja pasar); el test actual no cubre el estado posterior al guardado.
- **No aplicado** por §8.0. Workaround: pulsar «Salir».

### D2 — (Backend, medio-alto) El dashboard duplica ventas, compras y top-ítems cuando la factura final nace de una F. Reserva

- **Repro:** con la operación de §4 (una venta de 226,00 y una compra de 1 130,00), `GET /dashboard` devuelve `salesThisMonth=452` (FRV 226 + FVE 226), `purchasesThisMonth=2260` (FRC 1 130 + FCP 1 130), `topItems=[{Artículo de Prueba, totalQty:4, totalAmount:400}]` (2 de FRV + 2 de FVE). La UI lo muestra: «Ventas del mes BOB 452,00», «Compras del mes BOB 2 260,00», top 4/400 (captura `30-dashboard-cliente-a.png`; `json/04b-verificacion.json`).
- **Causa:** `dashboard.service.ts:54-61` (ventas), `107-117` (compras) y `202-217` (top ítems) agregan **todos** los `SaleInvoice`/`PurchaseInvoice` con `status != CANCELLED`, sin excluir `isReserve='Y'`; el flujo FRV→FVE y FRC→FCP deja **dos filas por operación** (la final es documental, `f2-reserva-factura-final.e2e-spec.ts`).
- **Impacto:** indicadores gerenciales al doble en cuanto se use el flujo con reserva (que es el recomendado por la propia UI). No afecta saldos de socios ni aging.
- **Fix (no aplicado):** decidir el contrato de agregación (contar la final `isReserve='N'` y no la reserva cuando ambas existen, o solo la reserva, o deduplicar por cadena) y aplicar el mismo criterio a `salesThisMonth`, `purchasesThisMonth`, `topItems` y `pendingInvoicesCount`; añadir test de dashboard con cadena reserva→final. Es un cambio de backend con decisión de producto, no un parche cosmético.

### D3 — (Backend, medio) La factura final desde F. Reserva queda `OPEN` con `balanceDue=total` aunque la reserva esté cobrada/pagada

- **Repro:** tras `COB-1` (226,00 aplicado a FRV-1) y `PAG-1` (1 130,00 aplicado a FRC-1): FRV-1 y FRC-1 quedan `CLOSED` con `paidAmount=total` y `balanceDue=0`; **FVE-1 y FCP-1 siguen `OPEN`, `paidAmount=0`, `balanceDue=226/1 130`**. `GET /sale-invoices?limit=100` devuelve ambos; `GET /dashboard` publica `pendingInvoicesCount=1`; `GET /sale-invoices/11` publica `balanceDue=226`. El saldo del socio (0) y el aging (0) sí son correctos.
- **Causa:** la final se crea documental con `balanceDue=subtotal+tax` y el pago se aplica solo a la reserva; no hay propagación a la final (`incoming-payments`/`outgoing-payments` actualizan la factura referenciada, que es la FRV/FRC). `pendingInvoicesAgg` (`dashboard.service.ts:147-150`) cuenta todo `SaleInvoice` `OPEN`, incluida la final documental.
- **Impacto:** listados/API muestran una factura «abierta» con saldo que ya se cobró; `pendingInvoicesCount` miente. El contrato F2 dice que la final **no** vuelve a reconocer CxC/ingreso, así que el saldo de la final es un derivado contradictorio.
- **Fix (no aplicado):** opciones a decidir: (a) al crear la final desde una reserva ya cobrada/pagada, nacer con `paidAmount=total`/`balanceDue=0` y `CLOSED`; (b) si la reserva se cobra después, espejar el estado en la final; (c) excluir la final documental de `pendingInvoicesCount` y de los listados de saldo. Requiere definición de producto y tests de la cadena.

### D4 — (Seed/onboarding, medio) Un tenant con `seedData=true` nace sin moneda secundaria `USD` y sin tasa; el formulario de tasa no se puede completar hasta crear USD

- **Repro:** `POST /tenants` con seed → `GET /currencies` solo `BOB`; `GET /setup/checklist` → `foreignCurrency: WARN`; login → `/exchange-rates?rateRequired=true`; `/exchange-rates/new` → selector de moneda **vacío** (capturas `13`, `15`, `16`). Tras crear `USD` en `/currencies` → el selector ofrece `USD`; la tasa 6,96 se crea sin problema.
- **Causa:** `tenant-seed.util.ts:62-84` solo hace upsert de la moneda base (`BOB`), sin `isLocalCurrency=true`; no crea `USD` ni tasa. `settings.foreignCurrency` por defecto es `USD`.
- **Impacto:** fricción real de alta (dos pantallas y conceptos distintos: «Monedas» y «Tipos de cambio»); el checklist lo avisa pero no enlaza la acción. No bloquea (se resolvió por UI).
- **Fix sugerido (no aplicado; cambio de seed):** sembrar `USD` (y opcionalmente `UFV`) con `isSystemCurrency=true` y marcar `BOB` como `isLocalCurrency=true`; **no** sembrar la tasa del día (es dato operativo diario, no de seed). Alternativa mínima: enlazar el WARN `foreignCurrency` del checklist a «Crear moneda».

### D5 — (Checklist, bajo) `flowInventory` solo cuenta `StockEntry`, no los movimientos de compra/venta

- **Repro:** tras REC-1 (recepción de compra, +10) y DEL-1 (entrega, −2), `GET /setup/checklist` sigue con `flowInventory: MISSING` («Registre una entrada de mercadería…») mientras `flowPurchases`, `flowSales`, `flowTreasury`, `initialStock` y `openingEntry` están **OK**. Evidencia: `json/04b-verificacion.json`.
- **Causa:** `setup.service.ts:1669-1675`: `table: 'StockEntry'` con `excluded: ['CANCELLED']`; el detalle OK dice «Existen movimientos de stock registrados», pero no consulta `StockMovement`/recepciones.
- **Impacto:** un cliente que opera compras por recepción nunca ve el checklist de inventario en verde; el mensaje lo manda a una «entrada de mercadería» que ya hizo por otra vía.
- **Workaround:** cargar stock inicial/entrada por Inventario (`/stock-entries`). Fix sugerido: contar `StockMovement` (o incluir `PurchaseReceipt`/`StockEntry`) y alinear el texto.

### D6 — (Observación, bajo) Cotización/pedido de venta sin IVA vs. pedido de compra con IVA

- **Repro:** COT-1 y PED-1 `subtotal=200, tax=0, total=200`; FRV-1/FVE-1 `200 + 26 = 226`; PO-1 `1 000 + 130 = 1 130` (mismo artículo, misma tasa IVA-13).
- **Causa:** regla declarada del motor: «Sin factura (`invoiced=false`): IVA=0» (`pricing.util.ts:13-14`); la cotización/pedido de venta heredan `invoiced=false` (`sales-quotations.service.ts:350`, `sales-orders.service.ts:626,2171`), mientras el pedido **manual** de compra fija `invoiced=true` (`purchase-orders.service.ts:1814`).
- **Impacto:** el cliente ve un pedido de venta por 200 y una factura por 226; en compra el pedido ya muestra 1 130. No rompe asientos ni stock. **Decidir** si es intencional y documentarlo en la UI, o alinear `invoiced` en ventas/compras.

### D7 — (Observación, bajo) «Métricas de tenants» de la consola es una foto diaria: «Cliente A 0 docs» tras operar

- **Repro:** la consola muestra `Cliente A S.R.L. 0 0 0 HEALTHY` y `Comercial UAT2 0 60 0 HEALTHY` aun después de la operación (captura `53`). En BD, `TenantMetrics` del tenant 2 tiene una fila de `2026-12-14` creada a las `14:58:27Z` (primera carga de la consola, justo tras el alta) con `totalDocCount=0`, `totalDocumentCount=0`; UAT2 tiene la suya del cron de las 00:05 local con 60.
- **Causa:** `tenant-metrics.service.ts:248-270`: si no hay fila de hoy la calcula al vuelo; si ya existe, no la recalcula. El cron diario es a las 00:05 (`:58`).
- **Impacto:** el indicador de la consola no sirve como control de operación del día; no afecta al tenant. Anotado como rozadura (no se corrige).

### D8 — Otras observaciones (no defectos)

- **401 `POST /auth/refresh-token`** al abrir `/login` o `/super-admin/login` sin sesión: esperado; no afecta el login. Único error de consola en las páginas públicas.
- **Códigos repetidos entre tenants** (`FVE-1`, `FRV-1`, `COT-1`, `CLI-0001`, `ART-00001`…): numeración por tenant; no es fuga. No usar el código como identificador global.
- **Listados de facturas ocultan reservas por defecto:** A muestra 1 FVE y 1 FCP; la API devuelve 2 y 2. Es consistente con que la final es el documento visible; documentar cuál se cobra/paga.
- **`DeliveryOrder.invoiceStatus` en BD quedó `PENDING`** tras la FRV, mientras `GET /delivery-orders/2` publica `invoiceStatus: FULL` (derivado). La UI consume el derivado (correcto); la columna denormalizada queda atrás (regla AGENTS: no publicar derivados desde columnas). No se observó impacto.
- **`BOB` sin `isLocalCurrency`** en el tenant nuevo (§3.2); sin efecto medido.
- **Timestamp del backup** en hora local del servidor; documentar al cruzar zonas.
- **`TenantMetrics`/`setup-overview`:** `GET /admin/setup-overview` respondió; no se auditó su contenido en detalle.

### Límites de esta validación (no medido)

- No se dieron de alta documentos por formulario (la operación fue por API; la UI se verificó leyendo); no se probaron PDFs, libros fiscales, ni impresión.
- No se probó el tenant **vacío** (`seedData=false`, T527) ni el Centro de Configuración completo desde cero; el caso validado es `seedData=true` (datos de ejemplo).
- No se probó concurrencia, validaciones negativas, anulaciones, ni el plan `DEDICATED`/`dbUrl`.
- No se probó el restore sobre `erp_uat2`/`erp_db` (prohibido); solo en `erp_restore_cliente_a`.
- No se probó la retención de backups (solo se generó uno) ni el cron de métricas.
- El aislamiento se verificó en la superficie del producto (API/UI); no se auditó SQL crudo de cada endpoint (fuera de alcance).

---

## 9. Checklist de puesta en marcha para un cliente real

### Antes del alta

- [ ] Definir `slug` (inmutable), nombre legal, país, zona horaria y plan (`SHARED`/`DEDICATED`).
- [ ] Decidir `accountingEnabled` (contabilidad completa vs. solo comercial/inventario) y `seedData` (**`false` para una implantación real**, el tenant nace vacío y se configura desde el Centro; **`true`** solo para demo/UAT).
- [ ] Definir usuario admin inicial y contraseña robusta; cambiar la contraseña tras el primer ingreso.
- [ ] Datos legales: razón social, NIT/identificación, dirección, actividad, representante (perfil de empresa) — se imprimen en PDFs.
- [ ] Plan de backup: destino, retención, ventana, y **decidir si cada cliente necesita restore independiente** (entonces instancia/BD dedicada, §6.4).
- [ ] Verificar que el backend apunta a la BD que se quiere respaldar.

### Alta y configuración mínima

- [ ] Alta desde la consola super-admin; verificar en la lista: tenant activo, plan, país, zona, admin.
- [ ] Login con el admin del cliente por el selector; confirmar que entra a **su** empresa.
- [ ] Revisar `/setup` (Centro de Configuración) y resolver los bloqueantes en orden.
- [ ] Monedas: base correcta + **moneda secundaria** (`USD`) si se opera en moneda extranjera; revisar `isLocalCurrency`/`isSystemCurrency`.
- [ ] **Tasa del día** de la moneda secundaria → base (y las de la ventana que se vaya a operar); sin ella el login redirige a Tasas y no se opera.
- [ ] Perfil de la empresa (razón social + NIT).
- [ ] Sucursal(es) y almacén(es); verificar `branchId`/`warehouseId` del admin y la sucursal del documento.
- [ ] Plan de cuentas + mappings + cuentas de mayor (el seed lo trae si `accountingEnabled=true`; revisar `chartOfAccounts`, `partnerAccounts`, `determinationAccounts`).
- [ ] Gestión en curso + **gestión del año siguiente**; períodos abiertos; series por tipo de documento.
- [ ] Impuestos, condiciones de pago, listas de precios, grupos, UoM, socios, artículos (por código; no por posición).
- [ ] **Stock inicial** (entrada de inventario/plantilla) **antes** del primer documento, o primera compra por recepción; revisar `initialStock`/`openingEntry`.
- [ ] Usuarios y permisos (mínimo privilegio); al menos un admin y los operadores necesarios; verificar que un admin tiene `*:*` y que un usuario común no ve lo que no debe.
- [ ] Definir si se usará el flujo con **F. Reserva** (recomendado) y capacitar que se cobra/paga la reserva, no la final.

### Operación de prueba (antes de go-live)

- [ ] Una **compra** completa: pedido → recepción → FRC (confirmar) → factura final → pago; verificar asiento, stock/kardex y CxP.
- [ ] Una **venta** completa: cotización → pedido → entrega → FRV → factura final → cobro; verificar asiento, stock/kardex, CxC.
- [ ] Cuadre: D=H por asiento, saldo de socios 0 tras cobrar/pagar, aging 0, kardex = stock físico.
- [ ] Revisar los derivados (dashboard/listados) contra la operación real; si aparecen duplicados, registrar el defecto (D2/D3) antes de usar esos números para decidir.
- [ ] Verificar aislamiento con un segundo tenant: listados, búsquedas y GET cruzados 404.
- [ ] **Backup + restore de ensayo** en una base desechable; medir tiempos y validar datos.

### Go-live

- [ ] Backup pre-go-live y verificación del dump (`pg_restore -l`, tamaño, sha256).
- [ ] Documentar credenciales/roles, ventana de mantenimiento y contacto; no reutilizar credenciales de UAT.
- [ ] Monitoreo: `/health`, salud del tenant, errores 4xx/5xx, colas/cron, espacio de backups.
- [ ] Plan de rollback: restore completo (coordinar con todos los tenants) o corrección puntual; **no** hay restore por tenant.
- [ ] Repetir el checklist para el **segundo cliente** y confirmar que el aislamiento sigue en pie.

---

## 10. Evidencia y reproducción

### 10.1 Estructura

```
%TEMP%\cliente-a\                       (original de la corrida)
erp-frontend\test-results\cliente-a\    (copia gitignored; .gitignore:44 `test-results/`)
  ├─ screenshots\  43 PNG
  ├─ json\         01, 02, 04, 04b, 05, 06, 07, 08 + storage-*.json + token-*.txt
  ├─ logs\         pg_restore-list.txt, counts-*, restore-verificacion.txt, final-*.txt, *.log
  ├─ backups\      erp-backup-2026-12-14_11-09-44.dump + .sha256
  └─ scripts\      01-superadmin-alta.cjs, 02-login-config.cjs, 04-operacion-api.cjs,
                    04b-verificar-operacion.cjs, 05-ui-aislamiento.cjs, 06-backup-ui.cjs,
                    07b-restore-node.cjs, 08-estado-final.cjs, lib.cjs
```

El dump original queda además en `backend-erp\backups\erp-backup-2026-12-14_11-09-44.dump` (directorio de backups del backend).

### 10.2 Qué prueba cada JSON

| Archivo | Contenido |
|---|---|
| `json/01-superadmin-alta.json` | login super-admin; modal y valores enviados; `POST /tenants` 201; lista/API; modal de usuarios; errores de consola/red |
| `json/02-login-config.json` | login A y claims JWT; checklist antes/después; monedas; `POST /currencies` 201; `POST /exchange-rates` 201; sesión tras tasa |
| `json/04-operacion.json` | pasos, payloads y respuestas de compra y venta; ids; totales; maestros por código |
| `json/04b-verificacion.json` | documentos releídos; stock/kardex; saldos; asientos; dashboard; aging; listados; checklist; checks |
| `json/05-ui-aislamiento.json` | filas UI y conteos API de A y UAT2; búsquedas; GET cruzados (404); intersección de ids (vacía); UAT2 |
| `json/06-backup-ui.json` | login super-admin; clic de backup; respuesta (`fileName`, `filePath`, `sizeBytes`, `sizeFormatted`); tenants/usuarios; filas finales |
| `json/07-backup-restore.json` | sha256; TOC; tiempos; conteos origen/restaurada; verificación funcional; checks |
| `json/08-estado-final.json` | health/frontend; tenants; huella UAT2; estado de A; bases; backups; git; checks |

### 10.3 Capturas clave

| Captura | Prueba |
|---|---|
| `02-consola-superadmin.png`, `03/04-modal-nuevo-tenant*.png` | consola y modal de alta |
| `07-tenant-en-lista.png`, `09-usuarios-del-tenant.png`, `53-consola-tenants-final.png` | tenant en lista, usuarios, estado final |
| `11-login-selector-empresa.png`, `13-cliente-a-post-login.png` | selector con A y redirección a tasa |
| `14-setup-checklist-antes.png`, `16-monedas-solo-bob.png`, `18-monedas-con-usd.png` | checklist inicial, gap USD, defecto D1 |
| `20-tasa-creada.png`, `23-setup-checklist-despues.png` | tasa creada y checklist con `exchangeRateToday` OK |
| `30-dashboard-cliente-a.png`, `31/32-facturas-*-cliente-a.png`, `40-asientos-cliente-a.png` | operación y defectos D2/D3 |
| `33/36/38/39-*cliente-a.png`, `34/37-*busqueda*.png` | listados de A y búsquedas de UAT2 en 0 |
| `41-setup-tras-operacion.png` | checklist tras operar |
| `43-dashboard-uat2.png`, `44/45/46/47-*uat2.png` | UAT2 intacto |
| `50-consola-antes-backup.png`, `52-backup-resultado.png` | backup desde consola y resultado |

### 10.4 Cómo reproducir

```powershell
# Todo desde erp-frontend\test-results\cliente-a\scripts (Playwright resuelve desde erp-frontend\node_modules)
cd erp-frontend\test-results\cliente-a\scripts
node 01-superadmin-alta.cjs        # ALTA: crea tenant 2 (no idempotente: slug único)
node 02-login-config.cjs           # login A + USD + tasa (no idempotente: tasa única por día/moneda)
node 04-operacion-api.cjs          # compra + venta (crea documentos)
node 04b-verificar-operacion.cjs   # relee documentos y derivados
node 05-ui-aislamiento.cjs         # aislamiento A↔UAT2 (no crea datos; 1 login UAT2)
node 06-backup-ui.cjs              # backup por la consola (crea un dump nuevo)
node 07b-restore-node.cjs          # verifica dump + restore en erp_restore_cliente_a
node 08-estado-final.cjs           # estado final
```

- Los scripts **01, 02, 04 y 06 no son idempotentes** (slug/tasa únicos, documentos y dump nuevos): documentan la corrida; para repetir desde cero usar una BD nueva o limpiar el tenant/artefactos. Las credenciales están en los scripts (`lib.cjs`) y son **solo de UAT**.
- La sesión de A se reutiliza inyectando `auth_user`/`auth_token` en `sessionStorage` + cookies de `storage-cliente-a.json`; no se reloguea (límite 5/min).
- Para la verificación de restore se pasó el SQL por archivo (`psql -f`) y se usó Node (`execFileSync`) en lugar de PowerShell para evitar el recorte de comillas de PS 5.1; el primer intento en PS 5.1 se descartó (quedó como incidente de instrumento, no de producto).
- `erp_restore_cliente_a` queda creada; para liberar espacio: `dropdb -h localhost -U postgres erp_restore_cliente_a` (verificar que sea esa base).

### 10.5 Estado final observado (2026-12-14 ~11:19 local)

- `:3000` `/health` 200 (`prisma: up`); `:4200` 200.
- Tenants: `1 default «Comercial UAT2 S.R.L.» SHARED Activo`, `2 cliente-a «Cliente A S.R.L.» SHARED Activo`.
- Cliente A: admin `admin` (id 4); 2 socios, 1 artículo, 2 facturas de venta (FRV-1, FVE-1), 2 de compra (FRC-1, FCP-1), 6 asientos, stock 8 @ 100, 1 cobro/1 pago, USD+BOB, tasa 6,96 del 2026-12-14.
- UAT2: misma huella que al inicio (§0).
- Bases: `erp_db` 43 MB (intacta), `erp_uat2` 47 MB, `erp_restore_cliente_a` 35 MB.
- Git: raíz en `master`, solo `deploy/` (lote paralelo) + este runbook nuevo; `backend-erp` y `erp-frontend` con cambios del lote paralelo (no tocados por este encargo); `erp-frontend\test-results\cliente-a\` ignorado por git.
