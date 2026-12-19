# Plan de go-live — Cliente A (multi-tenant) y Cliente B (on-premise)

> **Fecha:** 2026-12-16 (America/La_Paz). **Estado:** plan vigente para la puesta en producción de los dos clientes. Sustituye, para este alcance, al [`runbook-go-live.md`](runbook-go-live.md) histórico (2026-09-05); el contenido de aquel se conserva como registro.
>
> **Alcance de este documento:** coordinación, verificación y decisión. **No** modifica código de producto, `backend-erp/`, `erp-frontend/`, `storefront/`, `deploy/` ni bases de datos. Los comandos y rutas se verificaron contra el árbol del repo en los commits de §2 (2026-12-16).
>
> **Datos:** los importes, credenciales, dominios y tenants citados son de UAT/demostración (`erp_uat2`, tenants `default` y `cliente-a`; stacks on-premise `:4300` y `:8443`). **No son datos reales** y no se reutilizan en producción.
>
> **Decisiones del usuario que enmarcan este plan:** sin facturación electrónica; dos clientes, **A** en modo multi-tenant y **B** on-premise; los datos de arranque son de ejemplo. Lo que sigue marcado como **propuesta** o **decisión pendiente** requiere visto bueno antes del corte.

---

## 0. Resumen ejecutivo y decisión

**Hoy (2026-12-16) no hay GO.** El producto está en **GO técnico** (contable, fiscal, inventario, RBAC, seguridad y carga verificados en UAT), pero la puesta en producción depende de **cinco bloqueantes de implantación** que no son código:

| # | Bloqueante | Estado 2026-12-16 | Dueño |
|---|------------|-------------------|-------|
| 1 | **Infraestructura productiva** | B: falta servidor, dominio, DNS y ACME real. A: Railway responde **404** (medido hoy; bloqueo de facturación declarado el 2026-12-09) y no hay VM provisionada | TI Cliente B · TI Cliente A · Consultor |
| 2 | **Datos reales** | Plantillas listas; faltan maestros/aperturas reales. Los saldos iniciales **solo cubren stock**; no hay carga masiva de apertura de CxC/CxP/banco ni de mapeos | Cliente (contador + maestros) · Consultor |
| 3 | **Backup/DR** | Backup y restore probados en local con base demo; faltan copia **offsite**, cifrado del dump y **ensayo de restore con datos reales** y RTO/RPO acordados | TI Cliente B / A · Consultor |
| 4 | **Secretos y configuración** | Credenciales y TLS on-premise implementados; en producción hay que **rotar** JWT/BD/superadmin, no llevar `superadmin123`/`admin123`, fijar `SEED_EXAMPLE=false`, dominio/URL/CORS y TLS obligatorio | Consultor · TI Cliente |
| 5 | **Gate final + smoke productivo** | **Gate final T1177/T1178 CERRADO** (2026-12-16): E2E backend completa **154/154 suites, 937/937 tests**; funcional FE **921 passed / 0 failed / 60 skipped / 0 did not run**; visual **57/57**; ver §12. Falta el smoke productivo, que se corre en staging (§8) | QA · Root |

**Propuesta de secuencia:** staging con datos reales y DR (§8) → **marcha blanca primero con B on-premise**, luego **A** (§9 y §11). El corte no se fija hasta que la checklist §4 esté completa y firmada.

**Decisiones que se piden al usuario antes del corte** (detalle en §10):

1. Hosting de A: **Railway** (si se desbloquea la facturación) o **VM + BD gestionada** (recomendada mientras Railway siga en 404).
2. Tratamiento de saldos de apertura distintos del stock (CxC/CxP/banco/patrimonio): iniciar en cero, asiento manual de apertura o desarrollo aparte.
3. Estrategia de restore en multi-tenant: instancia/BD dedicada para A o aceptar restore de instancia completa.
4. Aceptación o corrección de los diferidos de producto listados en §10 (D-14, F1, «Reversar», R-04, etc.).
5. Provisionamiento de B con `SEED_EXAMPLE=false` (habilitar superadmin temporalmente o instalar con seed de ejemplo y limpiar): **no ejercitado**; se valida en staging.

---

## 1. Alcance y criterio de éxito

### 1.1 Alcance de la puesta en producción

**Módulos incluidos** (verificados en la batería funcional de 3 tenants y en la UAT2; ver §2):

- Configuración y maestros: empresa, sucursales, almacenes, monedas/tasas, impuestos y retenciones, condiciones de pago, listas de precios, UoMs, grupos de artículos, socios, artículos (lote/serie/servicio/kit), plan de cuentas y mapeos, gestión/períodos, series.
- Ventas: cotización → pedido → entrega → **factura de reserva (FRV, la factura final** del circuito con entrega) → cobro; venta directa sin entrega (**FV**); POS/caja; notas de crédito/anulaciones; comisiones; crédito y aging; precios/descuentos; guías de transporte.
- Compras: solicitud → cotización → pedido → recepción → **factura de reserva (FRC, la factura final** del circuito con recepción) → pago; compra directa sin recepción (**FCP**); retenciones; importaciones (landed cost).
- Inventario y producción: stock, kardex, lotes/series, traspasos, ajustes, revaluación, ensamblaje, órdenes de producción, activos fijos y depreciación/baja.
- Tesorería y contabilidad: caja/bancos, cobros/pagos, asientos, cierre de ejercicio, reportes (balance de comprobación, estado de resultados, balance general, mayor, libros de IVA, declaraciones, IUE/RC-IVA declarativos, retenciones).
- Administración: usuarios/roles/permisos, consola super-admin (para A), alertas, aprobaciones, reglas/UDF, automatización, para la UAT.
- Carga masiva por Excel de los 8 juegos de plantillas (§5 y [`runbook-importacion-datos-clientes.md`](runbook-importacion-datos-clientes.md)).

**Fuera de alcance (declarado):**

- **Facturación electrónica** (decisión del usuario; no se implementa ni se promete en el corte).
- E-commerce/tienda y **integración SAP B1**: fuera del alcance de estos dos clientes; `storefront/` no forma parte del paquete on-premise.
- Service requests por tienda (solo existe esa vía).
- IUE/RC-IVA **declarativos** sin arrastres; comisiones sin monto fijo/pago.
- Alta disponibilidad, multi-instancia, soak y pruebas de carga sobre el servidor real (medido solo en local; §2.4).
- Migración de histórico transaccional completo desde el sistema anterior: no hay cargador de apertura de CxC/CxP/banco/patrimonio (§5.4).
- Restore selectivo por documento o por tenant (§6.4).

### 1.2 Criterio de éxito

Un corte es **exitoso** cuando, durante la marcha blanca:

- Los dos clientes operan por UI sus flujos mínimos (compra, venta, stock, cobro/pago, asiento, PDF) con **0 errores de consola** y sin llamadas `http://`.
- La contabilidad cuadra: **Σ debe = Σ haber** por asiento y en el diario reportable; balance de comprobación sin diferencias; CxC/CxP y aging conciliados; libros de IVA/retenciones cuadrados con el mayor.
- **Kardex = stock físico** por artículo/almacén; inventario valorizado contra mayor dentro de la tolerancia documentada (+0,00 en la operación nueva; diferencias históricas explicadas).
- El **backup diario se ejecuta y su copia offsite se verifica**; el restore con datos reales se ensayó y el RTO/RPO acordados se cumplen.
- Los incidentes se clasifican y atienden en hypercare sin P0/P1 abiertos al cierre de la marcha blanca.
- La checklist §4 firmada, las actas de aceptación de datos (§5.6) y el acta GO/NO-GO (Anexo A) están archivadas.

---

## 2. Estado de preparación con evidencia

### 2.1 Commits, heads y artefactos (verificados 2026-12-16)

| Repo / artefacto | Head / versión | Hito | Evidencia |
|---|---|---|---|
| Raíz `erp_suite` (`master`) | `b7301b2` | T1176: cierre de los dos rojos de las re-corridas | `git log`; este plan y runbooks |
| `backend-erp` (`main`, `origin`=`deploy`) | `6b6bb002` | T1176: arnés de tasa de copia (solo spec; sin cambio de producto) | **381 suites / 4.716 tests**; pre-push 733,8 s |
| `erp-frontend` (`main`, `origin`) | `6aa7e277` | T1176: carrera de URL del filtro en `DocumentListBase` (21 listados) | Karma **4.097/4.097**; build y `audit:ci` verdes |
| Paquete on-premise (`deploy/on-premise/`) | `ERPNET_VERSION` `.b.4` (código final) y `.b.5` (misma fuente re-etiquetada para el ensayo de update) | Stack demo `:4300` y stack TLS `:8443` | [`EVIDENCIA-FINAL-ONPREM.md`](../../deploy/on-premise/EVIDENCIA-FINAL-ONPREM.md) |
| Railway (A) | **sin despliegue vivo** | `GET https://backend-erp-production-5c3b.up.railway.app/health` → **404**; `/` → **404** (medido 2026-12-16) | sonda `curl` de este plan |
| Vercel (A) | `https://erp-frontend-gules.vercel.app/` → **200** | Sirve el frontend, pero `environment.prod.ts` apunta al API de Railway que hoy da 404 | `environment.prod.ts:8` + sonda `curl` |
| UAT local | `http://localhost:4200` · `http://localhost:3000` · BD `erp_uat2` | Tenants `default` y `cliente-a`; stacks on-premise `:4300` / `:8443` arriba | runbooks y este plan |

> **Nota de honestidad:** el gate final T1177/T1178 está **cerrado y en verde** (resultados en §12). Las cifras de T1175 se conservan como la corrida previa con sus dos rojos ya corregidos; las cifras vigentes son las de T1178.

### 2.2 Suites y gates

| Gate | Último resultado registrado | Fecha / hito | Estado para GO |
|---|---|---|---|
| Backend unitario | **381 suites / 4.716 tests** | 2026-12-16, T1176 (pre-push 733,8 s) | Verde |
| Backend E2E completo | **154 suites: 154 pass / 0 fail; 937 tests: 937 pass / 0 fail** (`6.809 s` ≈ 1 h 53 min, exit 0) | **T1178** (2026-12-16) | Verde. La corrida previa (T1175: 153/154, 930/937) tenía un solo rojo, `document-copy-purchases` 7/14 = **arnés**, corregido en `6b6bb002` (14/14 + 6 suites/34) |
| Frontend funcional completo | **921 passed / 0 failed / 60 skipped / 0 did not run** (981 tests; 1 h 10 min 14 s, exit 0) | **T1178** (2026-12-16) | Verde. La corrida previa (T1175: 919/1/60/0) tenía un solo rojo = **carrera real de URL**, corregida en `6aa7e277` (4 unitarios; regresión E2E 4/4 rojo → ×15 verde; 41 relacionados); el +1 de tests es la regresión nueva |
| Karma | **4.097/4.097** | T1176 | Verde |
| Frontend visual | **57/57** | **T1178** (2026-12-16) | Verde re-corrido a `9c5f4cc6` (16 min 3 s; 0 diffs; seed `c20ba430-213`) |
| Frontend móvil | **91 passed / 0 failed / 6 skipped** | T1173 | Verde; no repetido tras los últimos fixes |
| `e2e:functional:all-browsers`, `e2e:ssr`, `e2e:perf` | No re-ejecutados en el lote final | — | **Pendiente declarado**; no bloqueante para el corte propuesto, sí para release amplio |
| Batería funcional 3 tenants | POS/caja, comisiones, crédito, precios, activos, apertura, FX, revaluación, IUE/RC-IVA, aprobaciones, alertas, reglas/UDF, compras, guías, importación, consola | T1169–T1174 | 2 P0 + 24 P1 + 21 P2 + 15 P3 detectados; P0/P1 corregidos en `5ad1207d`/`e2776374`; P2/P3 menores diferidos; re-verificación independiente y correcciones `1444f96b`/`c6c7ed60` |
| Re-verificación independiente | 3 tenants limpios (`reverif-*`); comercial/contable/procesos; sin regresiones imputables | T1171–T1174 | Verde, con P2/P3 diferidos |
| Release local | 12/12 API + 6/6 navegador; `/health` 200; contrato de error; login | T1152 (2026-12-13) | Última referencia; re-verificar en staging |
| `audit:reconcile` / UAT2 | 47/47 checks; D=H 45.720,06; ecuación 0,00; IVA/FRC `cuadraGl=true` | T1152 | Verde sobre UAT2; el ensayo con datos reales es del cliente |
| Dependencias producción | backend **0 critical / 0 high**; frontend **0 critical / 0 high** (`npm audit --omit=dev`) | T1168 (`5b3f883e`, `9f118429`) | Verde; dev backend 0C/0H; dev frontend 3 altas Storybook (declaradas) |
| Seguridad | P0 (`ceb9178f`) + P1 de sesiones/SSRF/SQL (`2151d1ac`, `922cdf55`, `485feda1`, `8bdb3f7d`) corregidos; credenciales (`ad9dd8be`, `c125d21a`); TLS on-premise (`474ec3a2`); fix bootstrap (`8ed3ba95`) | 2026-12-14 | P0 y P1 de seguridad cerrados; credenciales/TLS cerrados; P1-06 (rol USER) y P2/P3 declarados (ver §7 y §10) |
| Carga y concurrencia | Venta p95 **790 → 486 ms**; 10 VUs const. p95 **820 ms** / p99 **857 ms** / 0 errores / 14,24 req/s; 20 VUs p95 1,73 s / p99 1,90 s / 0 errores; 0 esperas de lock de serie | T1167 (`0a563928`) + [`informe-carga.md`](informe-carga.md) H.7 | **~10 usuarios concurrentes con holgura**; 20 con p95 ~1,7 s. No medido: WAN/TLS, multi-instancia, soak, `large` real |

### 2.3 Seguridad, credenciales y TLS (resumen)

- **P0 y P1 de seguridad corregidos y con A/B**: escalada USER→ADMIN por `PUT /permissions`; JWT por `?token=`; rol/sesiones al cambiar contraseña; SSRF por logo en PDF; SQL directo del Query Manager. Queda **P1-06** (el rol USER sigue sobre-privilegiado en el resto de la matriz) como decisión de producto, junto con `settings:view`/`users:view`.
- **Credenciales**: cambio obligatorio en el primer acceso (`403 PASSWORD_CHANGE_REQUIRED`), política (mín. 10, 3 de 4 clases, no común/igual a la anterior), bloqueo 10 fallos → `423 ACCOUNT_LOCKED` 15 min, login 5/min por IP real, `JWT_SECRET` fuerte obligatorio en producción, `SEED_MUST_CHANGE_PASSWORD`.
- **TLS on-premise**: Caddy `internal`/`acme`; redirect 301, HSTS, CSP, Permissions-Policy, `X-*`, `Referrer-Policy`, sin `Server`; cookies `Secure; HttpOnly; SameSite=None`; `/metrics`, `/api-docs`, `/api-json`, `/api-yaml` y **los alias bajo `/api/`** (`/api/metrics`, `/api/api-json`, `/api/api-yaml`, `/api/api-docs`, `/api/api`) → **404** en el vhost público (corregido `9c5f4cc6`; ver §7.1/§10.1 #18); backend no root; secretos generados por `install.sh`.
- **Evidencia on-premise final**: instalación limpia TLS 61 s; primer acceso 14/14 pasos; FVE-1 250,00 + PDF; 0 errores de consola; update TLS 79 s conservando Caddy/CA; backup/restore 77 s; rate limit por IP real y lockout 423.
- **Pendiente declarado**: ACME real no probado; CSP con `'unsafe-inline'` (sin nonce); `/metrics` y `/api-json` públicos en el backend de A salvo proxy; `superadmin` sin lockout; webhook de billing sin firma; logout no revoca JWT; CSV sin neutralizar; 23 `@Body` sin DTO; SSE con token en query; `settings:view`/`users:view` a decisión. **Alias de diagnóstico bajo `/api/` en on-prem: CERRADO** en `9c5f4cc6` — el bloqueo de `onprem/nginx.conf` pasó a `~*` y se añadió `^/api/(?:metrics|api-docs|api-json|api-yaml|api)(?:/|$)` antes de `location /api/`, y `/api-yaml` directo al bloqueo; 22 rutas y 47 variantes de bypass → 404 de nginx (sin `X-Request-Id`), loopback sigue 200, `/api/api-keys` y similares no se bloquean; verificado en demo y TLS.

### 2.4 Capacidad medida

La remedición de [`informe-carga.md`](informe-carga.md) H.7 fija el techo práctico: **10 VUs constantes** de venta pasan con holgura (p95 820 ms < 1,5 s; p99 857 ms; 0 errores); **20 VUs** sostienen p99 1,90 s y 0 errores pero p95 1,73 s cruza el umbral. El cuello ya no es `DocumentSeries` (0 esperas de lock) sino la **CPU de un solo proceso Node**. La importación de stock de ~200 filas mide **13–19 s** por archivo y 5 VUs compiten entre sí; sin deadlocks tras `9c6f8b4e`. No medido: WAN/TLS real, dos procesos backend, soak, `large` (25 VUs) y `enterprise`.

### 2.5 Defectos cerrados y diferidos (resumen)

| Categoría | Cerrados (con commit) | Diferidos / declarados |
|---|---|---|
| Integridad y concurrencia | Doble confirm de compra/salida y doble `apply-balance` (`1c749551`); `DocumentSeries` sin hot row (`0a563928`); orden de locks de stock (`9c6f8b4e`); deadlock de onboarding vacío (`c6c7ed60`) | `apply-balance` vs `createOne` (mismo socio, facturas distintas); `production-issues/receipts.create`; `commission-settlements` |
| Contabilidad y fiscal | Tasa 1 histórica; IUE en moneda base; `taxable=false` con indicador propio; `branchId` en asientos; reversa de asiento POSTED; `D-14` documentado | **D-14** (factura 100 % acreditada queda `OPEN`); IUE/RC-IVA declarativos; saldos de apertura no-stock; validación del contador |
| Frontend / UX | Carrera de URL en 21 listados (`6aa7e277`); navegación móvil; 13 commits UX/visual; baseline `transport-guides` | «Reversar» en UI (backend listo); R-04 en otras `createFrom*`; «El condición de pago» (`partners.service.ts:761`); `settings:view`/`users:view`; `ListUrlSync` fuera de `DocumentListBase` (patrón latente) |
| Importación | Idempotencia de importaciones; lotes/series en stock inicial (`UAT-F1`); plantillas y dry-run de socios | Saldos iniciales solo stock; **sin plantilla de mapeos**; sin empleados/bancos/series/usuarios; dry-run solo en socios; re-subida de stock no idempotente |
| Seguridad | P0/P1; credenciales; TLS; dependencias prod | P2/P3 de §7; 3 altas dev de Storybook; CSP sin nonce; dump sin cifrar; ACME real |
| Cobertura de pruebas | **Gate final verde (T1178)**: backend 154/154 suites y 937/937 tests; FE funcional 921 pass / 0 fail / 60 skip / 0 no ejecutados; visual 57/57; Karma 4.097; móvil 91/0/6 (T1173) | 60 skipped funcionales; `e2e:mobile` no repetido tras los últimos fixes; `all-browsers`/`ssr`/`perf` no corridos |

> **Flujo final-desde-reserva retirado (2026-12-16).** La factura final **es** la factura de reserva:
> con entrega, la **FRV**; con recepción, la **FRC**. No se emite una FVE/FCP posterior (se retiran
> `from-reserve-invoice` y la rama `?reserveInvoiceId=`). Los documentos legados de UAT2 creados por
> ese flujo (p. ej. `FVE-1` de `default`/`cliente-a`, `FCP-1`/`FCP-4`) quedan como **históricos**:
> legibles y cancelables, sin duplicar stock/asiento/libros. **Producción nace limpia.**
>
> **POS genérico estándar: Fase 0 e Incrementos 1.1 (Caja completa), 1.2-a (Post-venta financiera), 1.2-b (Post-venta física y reembolsos), 1.3-a (Cobro: pago parcial, crédito/fiado con cupo y override, y QR), 1.3-b (Cliente y descuentos: alta rápida, tope de descuento manual y precio manual autorizado) e 1.4 (Terminal con almacén/serie/formato, filtros del reporte de caja y catálogo/backfill de roles) implementados; Fase 1 cerrada (acta §8.4)** (ver [`plan-pos-estandar.md`](plan-pos-estandar.md)).
> La **Fase 0** quedó implementada el 2026-12-16 (backend `98ac2f91`, frontend `8645214c`). El **Incremento 1.1 — Caja completa** el 2026-12-16 (backend `a42c7106`, frontend `b75eb3ca`; §8.2.2, T1181). El **Incremento 1.2-a — Post-venta financiera** el 2026-12-16 (backend `b1d76420`, frontend `7ef6a696`; §8.2.3, T1182). El **Incremento 1.2-b — Post-venta física y reembolsos** el 2026-12-17 (backend `722f5d74`, frontend `41f486f9`; §8.2.4, T1183). El **Incremento 1.3-a — Cobro** el 2026-12-17 (backend `d696b93f`, frontend `735cbc31`; §8.2.5, T1184). El **Incremento 1.3-b — Cliente y descuentos** el 2026-12-17 (backend `2f0ec803`, frontend `ba43ed67`; §8.2.6, T1185). El **Incremento 1.4 — Terminal, roles y reportes** el 2026-12-17 (backend `931ea153`, frontend `88071c96`; §8.2.7, T1186): terminal con almacén/serie/formato y precedencia, filtros del reporte y catálogo/backfill de roles. **Límites declarados del 1.4**: sin filtro `method`; sin drill-down/reimpresión desde el reporte; con `itemId` el esperado es de la sesión completa; `discounts:authorize` en la pantalla legacy `Permisos`; backfill 0 filas en UAT2 (sin roles POS) y `POS_SUPERVISOR` actualizado en on-premise.
> **Fase 2** (offline, ESC/POS + cajón, venta en espera, lealtad/cupones, multi-moneda, QR bancario, verticales) está **en ejecución** (2.0–2.7 y 2.9 implementados; 2.8 y 2.10 planificados; 2.8 QR pendiente de proveedor): plan y orden aprobados en [`plan-pos-fase2.md`](plan-pos-fase2.md) (2026-12-17), habilitadores 2.0 (T1188), Incremento 2.1 «Venta en espera» (T1189) e Incremento 2.2 «Pedido y cotización desde el POS» (T1190) e Incremento 2.3 «Propinas» (T1191) e Incremento 2.4 «Impresión y cajón» (T1192) e Incremento 2.5 «Lealtad, cupones y regalos» (T1193) e Incremento 2.6 «Delivery» (T1194) e Incremento 2.7 «Cobro multi-moneda y caja por moneda» (T1195) e Incremento 2.9 «Offline / contingencia» (T1196) e Incremento 2.7-b «Facturación en moneda extranjera» (T1197) e Incremento 2.6-b «Delivery avanzado» (T1198) implementados; los límites de 1.2-b/1.3 (FRV física desde POS, reembolso tarjeta, cambio asistido, cobro de saldo a crédito desde POS, etc.) siguen declarados.

---

## 3. Topología de producción

### 3.1 Cliente B — on-premise (servidor del cliente)

Arquitectura del paquete `deploy/on-premise/` (detalle en [`deploy/on-premise/README.md`](../../deploy/on-premise/README.md)):

```
navegador (LAN / Internet)
          │  https://erp.<dominio-cliente-b>   (http:// → 301)
          ▼
   Caddy (TLS_MODE=acme | internal)        443 HTTPS · 80 redirect
          │  red Docker erp-net
          ▼
   frontend nginx:1.27-alpine              80 interno (host 127.0.0.1:4300)
          │  / → Angular CSR (index.csr.html)
          │  /api/... → backend:3000
          │  /health → health del backend · /healthz → nginx
          │  /metrics · /api-docs · /api-json → 404
          │  HSTS · CSP · Permissions-Policy · X-* · Referrer-Policy
          ▼
   backend NestJS (usuario node, no root)  127.0.0.1:3200
          │  entrypoint: migrate deploy → SQL manuales → seed (1.ª vez) → main.js
          ▼
   PostgreSQL 16                            127.0.0.1:55432 · volumen erp-onprem_pgdata
```

**Servidor (checklist de provisión):**

- [ ] Linux x86_64/arm64; **Ubuntu 22.04/24.04 LTS** o **Debian 12** recomendado. Docker Engine 24+ y plugin Compose v2 (`docker compose version`).
- [ ] **2 vCPU / 4 GB RAM / 20 GB libres** mínimo; recomendado **4 vCPU / 8 GB / 40 GB** (el build de Angular y el seed son los pasos lentos; el runtime medido arranca en segundos).
- [ ] Paquete completo con la disposición del monorepo: `deploy/on-premise/`, `backend-erp/`, `erp-frontend/` (o `BACKEND_CONTEXT`/`FRONTEND_CONTEXT` en `.env`).
- [ ] **DNS** `erp.<dominio-cliente-b>` (A/AAAA) → IP del servidor; **puertos 80 y 443** accesibles desde Internet; NAT externo 80→80/443→443 si aplica.
- [ ] **Firewall:** abrir **solo 80/443** (o `TLS_HTTP_PORT`/`TLS_HTTPS_PORT`); **no** abrir 4300/3200/55432.
- [ ] Confirmar 80/443 libres (`ss -ltnp | grep -E ':(80|443)\b'`) y 4300/3200/55432 libres.
- [ ] Acceso a Internet para build (Docker Hub + npm) o imágenes preconstruidas cargadas (empaquetado offline **no automatizado**).
- [ ] Hora/zona del servidor (`America/La_Paz` en `.env`), SSH endurecido, SO actualizado, destino offsite de backups y responsable.
- [ ] Decisión de datos antes de instalar: `SEED_EXAMPLE=true` (demo/arranque) o `SEED_EXAMPLE=false` (base vacía, provisión propia; ver §3.1.1).

**Instalación productiva (B):**

```bash
sudo mkdir -p /opt/erp_suite && sudo chown "$USER" /opt/erp_suite
# copiar deploy/on-premise + backend-erp + erp-frontend (rsync/scp/git)
cd /opt/erp_suite/deploy/on-premise

bash install.sh --tls=acme --domain erp.miempresa.com --email ops@miempresa.com
```

`install.sh` (verificado en el código y en la evidencia): crea/repara `.env` con `chmod 600`; genera `POSTGRES_PASSWORD` (64 hex) y `JWT_SECRET` (96 hex) si faltan o son de ejemplo y **nunca pisa secretos reales**; con TLS fija `PUBLIC_DOMAIN`, `TLS_EMAIL`, puertos, calcula **`FRONTEND_URL`** (`https://<dominio>` o con puerto) y fuerza `FRONTEND_BIND=127.0.0.1`; levanta con `docker-compose.tls.yml`; espera `/health`, `/healthz`, HTTPS, redirect y cabeceras; verifica la empresa `default` solo si `SEED_EXAMPLE=true`.

**Variables críticas (`.env` de B):**

| Variable | Valor de producción | Nota |
|---|---|---|
| `ERPNET_VERSION` | Etiqueta versionada, p. ej. `2026.12.16-cliente-b` | Conservar la imagen anterior para rollback |
| `TLS_MODE` / `PUBLIC_DOMAIN` / `TLS_EMAIL` | `acme` · dominio real · correo válido | `internal` solo para LAN/pruebas; `off` solo con proxy TLS externo |
| `TLS_HTTPS_PORT` / `TLS_HTTP_PORT` | `443` / `80` | `validate_env` lo exige en `acme` |
| `FRONTEND_URL` | Origen exacto del navegador, sin barra final | Lo calcula `install.sh`; debe coincidir con CORS |
| `POSTGRES_PASSWORD`, `JWT_SECRET` | Generados por `install.sh`; rotados si se reutilizó un `.env` | Copia en gestor de contraseñas del cliente |
| `SUPERADMIN_PASSWORD_HASH` | **Vacío** en B (consola deshabilitada) | Solo si se habilita temporalmente para provisión (§3.1.1) |
| `SEED_EXAMPLE` | **`false`** para datos reales | Decidir antes de instalar; no cambiar a `true` con datos |
| `FRONTEND_BIND` | `127.0.0.1` (lo fija `install.sh` con TLS) | `validate_env` lo exige |
| `TRUST_PROXY` | `true` (lo fija el compose) | 1 salto; IP real por `realip` + `ONPREM_TRUSTED_PROXY_CIDR` |
| `THROTTLE_LIMIT_SHARED` | `600` por defecto; dimensionar si hay más concurrencia | 10 VUs medidas con holgura |
| `BACKUP_KEEP` | `14` por defecto | Retención local; offsite aparte |

**Verificación post-instalación (obligatoria):**

```bash
curl -ksS https://erp.miempresa.com/health                # 200, {"status":"ok",...,"prisma":"up"}
curl -ksS https://erp.miempresa.com/api/tenants/active    # [{"slug":"default",...}] (si seed)
curl -sS -i http://erp.miempresa.com/ | head -5           # 301 → https://…
curl -ksS -D - -o /dev/null https://erp.miempresa.com/ | grep -Ei 'strict-transport|content-security|permissions-policy|x-frame|x-content|referrer-policy|^server:'
curl -ksS -o /dev/null -w '%{http_code}\n' https://erp.miempresa.com/metrics   # 404 (cerrado)
curl -ksS -o /dev/null -w '%{http_code}\n' https://erp.miempresa.com/api-json  # 404
curl -ksS -o /dev/null -w '%{http_code}\n' http://127.0.0.1:3200/metrics        # 200 (solo loopback)
DC="docker compose -f docker-compose.yml -f docker-compose.tls.yml"
$DC ps                                                    # 4 servicios healthy
$DC logs --tail=80 caddy | grep -i -E 'certificate|acme|error'
```

**CA, ACME y renovación:**

- `acme`: Caddy obtiene/renueva solo (Let's Encrypt con respaldo ZeroSSL; HTTP-01/TLS-ALPN-01). Certificado y cuenta en el volumen `erp-onprem_caddy_data`; `update.sh` y `down` sin `-v` no lo pierden. **No hay certbot ni cron.** Verificar `logs caddy` hasta ver `certificate obtained successfully`. Para evitar cuotas en el ensayo, apuntar temporalmente `acme_ca` al endpoint **staging** de Let's Encrypt en `caddy/Caddyfile.acme` y volver a producción después.
- `internal`: CA raíz propia de Caddy; exportar `root.crt` y distribuirla a los clientes; hoja de 12 h, raíz de 10 años. No borrar `caddy_data`.
- `backup.sh` respalda **solo PostgreSQL**; `.env`, `caddy_data` y (en `internal`) la CA raíz se respaldan aparte en el gestor del cliente.

**Operación, actualización y backup:** comandos y tiempos medidos en [`runbook-onpremise.md`](runbook-onpremise.md) §4–§7 (no reinventar):

```bash
cd /opt/erp_suite/deploy/on-premise
bash backup.sh                         # dump + .sha256; retención BACKUP_KEEP=14
bash update.sh                         # backup pre-update + build + up -d + migraciones + health/TLS
bash restore.sh --latest --yes         # restore con backup de seguridad previo
bash restore.sh --file backups/<dump>  # restore de un dump concreto
```

**Rollback B:** solo app → volver `ERPNET_VERSION` a la etiqueta anterior y `docker compose ... up -d` **sin `--build`** (la imagen anterior sigue en el host); con esquema/datos → `restore.sh` del dump `pre-update` y código/imágenes anteriores. **No** hay down-migrations. **Nunca** `docker compose down -v`.

#### 3.1.1 Provisionamiento con datos reales (`SEED_EXAMPLE=false`) — decisión y ensayo

Hoy `SEED_EXAMPLE=false` **no se ejercitó en una instalación limpia** (declarado en `EVIDENCIA-INSTALACION.md` y en las limitaciones del README). Con la base vacía no hay empresa ni usuario, y el paquete on-premise **no trae asistente de provisión**. Propuesta a validar en staging antes del corte:

1. **Opción recomendada (a validar):** instalar con `SEED_EXAMPLE=false`; habilitar temporalmente la consola super-admin (`SUPERADMIN_USERNAME` + `SUPERADMIN_PASSWORD_HASH` bcrypt) y crear el tenant con `seedData=true` y `adminUser`, que siembra moneda, sucursal/almacén, impuestos, plan de cuentas/mapeos, gestión/períodos/series y admin con `mustChangePassword=true`; cambiar la contraseña en el primer acceso; **desactivar** el superadmin (`SUPERADMIN_PASSWORD_HASH=` vacío) y `bash update.sh`. Verificar que `/super-admin/login` deja de aceptar y que el login normal funciona.
2. **Alternativa (no recomendada):** instalar con `SEED_EXAMPLE=true` y limpiar/renombrar los datos de ejemplo. El seed on-premise es el **demo completo** (`prisma db seed`): en la evidencia final dejó `Tenant=1`, `User=3` (`admin`, `vendedor1`, `vendedor2`), `Item=137` y `Partner=14`, además de documentos/movimientos de demo; limpiarlo con documentos asociados es inviable o deja rastros. Solo tendría sentido si el cliente acepta renombrar/reutilizar un catálogo de demo, lo que no es el caso de datos reales.

Cualquiera de las dos rutas exige **ensayo en staging** y captura de evidencia (comandos, estado de `_onprem_state`, checklist `/setup`). El riesgo de no hacerlo es quedarse sin vía de provisión el día del corte.

#### 3.1.2 Responsabilidades de B

| Actividad | Cliente B (TI) | Consultor | Contador |
|---|---|---|---|
| Servidor, SO, Docker, firewall, DNS, backups del host | **R** | A | I |
| `install.sh`, TLS/ACME, `update.sh`, `restore.sh` | A/R (acompaña) | **R** | I |
| Decisión `SEED_EXAMPLE`, provisión del tenant | **R** | A | C |
| Copia offsite y custodia de `.env`/`caddy_data` | **R** | C | I |
| Validación contable/fiscal | I | C | **R** |
| Capacitación y soporte | A | **R** | C |

**R** = responsable; **A** = aprueba; **C** = consultado; **I** = informado.

### 3.2 Cliente A — multi-tenant (Railway o VM + BD gestionada + frontend)

**Estado actual:** el frontend de Vercel responde **200**, pero `environment.prod.ts` apunta a `https://backend-erp-production-5c3b.up.railway.app`, que **responde 404** (medido 2026-12-16). Según la decisión del 2026-12-09, Railway sigue bloqueado por facturación; no hay VM provisionada ni variables de producción verificadas. **La infraestructura de A es un bloqueante abierto.**

Dos variantes válidas; la decisión es del usuario:

| Criterio | A1 — Railway + Vercel | A2 — VM + BD gestionada (o embebida) + Vercel o frontend en la VM |
|---|---|---|
| Estado hoy | Servicio 404; facturación bloqueada | Sin provisionar; reutiliza arquitectura probada del paquete on-premise |
| TLS/ACME | Gestionado por Railway/Vercel | Caddy + ACME (misma pieza probada en B) o TLS del proveedor |
| `/metrics` y `/api-json` | **Públicos** en el backend (no hay proxy en el repo que los cierre) | Se cierran en nginx/Caddy (como B) |
| Backups | Consola super-admin (`pg_dump` de instancia) + retención 7+4; offsite a cargo del cliente | `backup.sh`/cron + offsite; misma disciplina que B |
| Restore | Instancia completa; sin restore por tenant | Igual; sin restore por tenant |
| Complejidad operativa | Baja si Railway está disponible | Media (servidor, TLS, actualizaciones) pero **ya probada** para B |
| Recomendación | Solo si la facturación de Railway se resuelve y se verifica **antes** del corte | **Recomendada mientras Railway siga en 404**: da control sobre TLS, diagnóstico cerrado y backups |

#### 3.2.1 Variante A1 — Railway (backend) + Vercel (frontend)

```text
navegador → https://erp.<dominio-cliente-a> (Vercel, build CSR con environment.prod.ts)
                 │  HTTPS + CORS (FRONTEND_URL) · Bearer en sessionStorage
                 ▼
          https://api.<dominio-cliente-a> (Railway, Dockerfile + start-prod.sh)
                 │  prisma migrate deploy → SQL manuales → node dist/main.js
                 ▼
          PostgreSQL gestionado de Railway (red privada; DATABASE_URL con TLS)
```

Pasos:

1. **Backend**: servicio Railway desde `josekilla3390/backend-erp` (repo espejo `deploy`), build por `Dockerfile` (CMD `scripts/start-prod.sh`: `migrate deploy` + SQL manuales `--best-effort` + `node dist/main.js`). Variables mínimas: `NODE_ENV=production`, `PORT` (lo inyecta Railway), `DATABASE_URL` (Postgres con TLS), `JWT_SECRET` (≥ 32 chars, generado con `openssl rand -hex 32`), `FRONTEND_URL` (origen exacto de Vercel), `SUPERADMIN_USERNAME` y `SUPERADMIN_PASSWORD_HASH` (bcrypt; nunca `superadmin123`), `THROTTLE_LIMIT_*`, `TRUST_PROXY` (ver nota), `BULK_IMPORT_SAFE_MODE=true`. **No** definir `SHADOW_DATABASE_URL` en runtime.
2. **Base de datos**: PostgreSQL de Railway (o gestionada) con `DATABASE_URL`; verificar `sslmode=require` y el `dbname` en `pg_restore -l` de cada backup.
3. **Frontend**: en Vercel, `environment.prod.ts` → `apiUrl` con el host final del API **sin barra final**; el build de Vercel **hornea** esa constante (Vercel no lee variables de entorno para `apiUrl`). Cambiar de backend = editar `environment.prod.ts`, commit en `erp-frontend` y redesplegar. Verificar en el bundle servido que el host nuevo aparece (como se hizo el 2026-09-29).
4. **CORS y auth**: `FRONTEND_URL` = origen exacto del frontend. En sitios distintos (Vercel ↔ Railway) el frontend usa `Authorization: Bearer` guardado en `sessionStorage`; el `CsrfMiddleware` exime Bearer y `credentialsInterceptor` envía `withCredentials`. Las cookies `HttpOnly`/`Secure`/`SameSite=None` se emiten, pero el navegador puede bloquear cookies de terceros: el Bearer es la vía principal. Consecuencia de seguridad: el token vive en `sessionStorage`; **la CSP y la ausencia de XSS importan** (ver §7: hoy Vercel no declara CSP/HSTS en `vercel.json`).
5. **Diagnóstico**: en Railway no hay nginx que cierre `/metrics`, `/api-docs` ni `/api-json`. Opciones: (a) colocar un proxy/WAF delante que los bloquee; (b) aceptar el riesgo como P2 declarado; (c) implementar un interruptor en la app (fuera de este plan). **No** dar GO a A con la opción (b) sin decisión explícita del usuario.
6. **Superadmin**: necesario para alta de tenants y soporte. Hash bcrypt fuerte, rotación al cambiar de responsable; idealmente restringir el acceso por proxy/IP. `POST /tenants` acepta `adminUser` (la consola lo envía); si se envía, la contraseña se valida con la política y el admin nace con `mustChangePassword=true`.
7. **Verificación**: `GET https://api.<dominio>/health` 200 con `prisma: up`; login 201; `GET /api/tenants/active`; consola super-admin; backup desde consola; restore en base desechable; smoke §8.

**Nota `TRUST_PROXY`:** en on-premise está verificado (`TRUST_PROXY=true` + `realip`); en Railway **no se pudo observar** (informe de seguridad lo declara). Si el backend queda detrás del borde de Railway, verificar si `req.ip` es la IP real del cliente o la del proxy; sin `TRUST_PROXY`, el límite de login 5/min puede ser global. **No activarlo a ciegas** si el backend está expuesto directamente (un cliente podría falsificar `X-Forwarded-For`). Medirlo en staging.

#### 3.2.2 Variante A2 — VM + BD gestionada + frontend (recomendada como respaldo)

```text
navegador → https://erp.<dominio-cliente-a>
     ├─ (opción i) Vercel con environment.prod.ts → https://api.<dominio-cliente-a>
     └─ (opción ii) mismo nginx/Caddy de la VM: build `npm run build:onprem` con apiUrl='/api'
                 │
                 ▼
   Caddy (TLS ACME) → nginx (CSP/HSTS, /api → backend, diagnóstico 404)
                 │
                 ▼
   backend NestJS (Dockerfile / start-prod.sh) → PostgreSQL gestionado (TLS) o contenedor
```

Pasos:

1. **Máquina**: VM Linux (misma recomendación de recursos que B: 2–4 vCPU, 4–8 GB, 20–40 GB), firewall 80/443, DNS `api.<dominio-cliente-a>` (y `erp.<dominio-cliente-a>` si el frontend va en la VM).
2. **Backend + DB**: reutilizar la arquitectura del paquete on-premise (Caddy + nginx + backend + Postgres) **o** `backend-erp/docker-compose.yml` (Postgres embebido) / `docker-compose.neon.yml` (Neon u otra BD gestionada) **con Caddy/nginx delante**. Mantener `migrate deploy` + SQL manuales por `start-prod.sh` / `backend-entrypoint.sh`.
3. **Variables**: las mismas de A1; `FRONTEND_URL`; `SEED_EXAMPLE=false` no aplica al backend de A (el paquete on-premise es de B); si se reutiliza su compose, cuidar no arrastrar `SEED_EXAMPLE`/seed de demo. **No** dejar el superadmin vacío si se requiere alta de tenants.
4. **Frontend**: opción (i) Vercel con `environment.prod.ts` → API; opción (ii) mismo origen con `build:onprem` (`apiUrl: '/api'`) servido por nginx/Caddy, sin CORS y con cookies de mismo origen. La opción (ii) es la que **cierra** `/metrics`, `/api-json` y da CSP/HSTS con la misma configuración probada en B.
5. **Backups**: backup del dump + copia offsite; si se usa la consola super-admin, retención 7 diarios + 4 semanales; si se usa el stack tipo on-premise, `backup.sh` con retención 14. Verificar `dbname` en el TOC.
6. **Restore**: ver §6.4; si A es la única empresa de su instancia, el restore de instancia completa solo afecta a A; si comparte instancia con otros tenants, coordinar ventana y aceptar que un restore revierte a todos.

#### 3.2.3 Alta y operación de A (multi-tenant)

- **Alta del tenant**: desde `/super-admin/login` → **+ Nuevo Tenant** (slug, nombre, plan `SHARED`/`DEDICATED`, país `BO`, zona `America/La_Paz`, `accountingEnabled`, `seedData`, `adminUser`). Para datos reales, decidir `seedData`:
  - `seedData=true` (recomendado para arrancar con plan de cuentas/series/impuestos ya creados): nacen un artículo, dos socios y una lista de ejemplo; revisar/renombrar/reutilizar o desactivar.
  - `seedData=false` (tenant vacío): el Centro de Configuración es la única vía; el deadlock de onboarding se corrigió (`c6c7ed60`) y el recorrido `setup-center-from-scratch` está en el funcional. Es la opción "limpia" pero más larga; validar en staging con el cliente.
- **Configuración mínima** (orden canónico en [`guia-implementacion-configuracion.md`](../guides/guia-implementacion-configuracion.md)): perfil de empresa (razón social/NIT), moneda secundaria `USD` + **tasa del día** (el seed no la crea), sucursal/almacén, plan de cuentas/mapeos (se generan o se cargan; ver §5), gestión + períodos, series, impuestos, condiciones de pago, listas, UoM, grupos, socios, artículos, stock inicial, usuarios/roles.
- **Aislamiento**: validado A ↔ UAT2 (0 filas cruzadas, 14/14 GET cruzados 404). Repetir la prueba en staging con dos tenants reales.
- **Nota de operación**: la numeración es **por tenant**; `FVE-1` de dos tenants coexiste. Identificar por tenant + id/socio/importe, nunca solo por código.
- **Consola super-admin**: su token usa el mismo `JWT_SECRET` y expiración 24 h, sin `sessionVersion` ni revocación (P3-01). Rotar `JWT_SECRET` cierra todas las sesiones (incluido el superadmin). No compartir credenciales.

#### 3.2.4 Decisión de restore en multi-tenant (resumen; detalle §6.4)

Hoy el backup es **de base completa** y el restore es **todo-o-nada**; no existe restore por tenant ni `Tenant.dbUrl` operativo (el plan `DEDICATED` guarda `dbUrl` pero no enruta a un Prisma por tenant). Propuesta:

- **Aislamiento por cliente**: que la instancia/BD de A no comparta tenants con otro cliente. Si A tiene varias empresas/tenants internos, el restore sigue siendo de todas ellas.
- **Si el cliente exige restore independiente por empresa**: desplegar una instancia/BD por empresa (misma arquitectura, más costo operativo) o aceptar que es un desarrollo aparte. **No prometer restore por tenant en este corte.**
- Documentar en el contrato/SLA que una restauración revierte la instancia al instante del dump y pierde los documentos posteriores.

---

## 4. Checklist go/no-go

Cada bloque se firma en el Anexo A. Responsables por rol: **PO** (dueño de producto/cliente), **Consultor**, **TI-B**, **TI-A**, **Contador**, **QA**, **Soporte**. Cada fila tiene su casilla **☐**; marcar solo con evidencia adjunta. Un ítem solo puede quedar «no aplica» con justificación escrita del PO; los ítems que dependen de una decisión se resuelven en §10 y se reflejan en el acta (Anexo A).

### 4.1 Infraestructura

| Hecho | # | Ítem | Aplica | Responsable | Evidencia / comando |
|---|---|---|---|---|---|
| ☐ | 1.1 | Servidor B provisionado, SO/Docker/Compose, recursos, disco, hora | B | TI-B | `uname -a`, `docker compose version`, `df -h` |
| ☐ | 1.2 | DNS B resuelve al servidor; 80/443 accesibles; firewall solo 80/443 | B | TI-B | `dig +short erp.<dominio-b>`, `ss -ltnp` |
| ☐ | 1.3 | TLS B emitido y renovable (`acme`) o CA interna distribuida; redirect 301 | B | TI-B / Consultor | `$DC logs caddy`, `curl -I` |
| ☐ | 1.4 | A: backend desplegado y `GET /health` 200 (Railway o VM) | A | TI-A / Consultor | `curl -sS https://api.<dominio-a>/health` |
| ☐ | 1.5 | A: BD gestionada, `DATABASE_URL` con TLS, `dbname` verificado | A | TI-A | `pg_restore -l` / log de backup |
| ☐ | 1.6 | A: frontend Vercel/VM apunta al API correcto y CORS coincide | A | TI-A / Consultor | bundle + `environment.prod.ts`; login 201 |
| ☐ | 1.7 | Puertos internos (4300/3200/55432) no expuestos; diagnóstico cerrado (incl. alias bajo `/api/`) | B (y A si proxy) | TI-B / TI-A | `curl` 404 a `/metrics`, `/api-json`, `/api-docs`, `/api/metrics`, `/api/api-json`; 200 loopback |
| ☐ | 1.8 | `FRONTEND_URL` exacta, sin barra final, en backend y CORS | A / B | Consultor | `validate_env`; login |
| ☐ | 1.9 | `update.sh`/`install.sh`/`restore.sh` ensayados en staging | B | Consultor | logs y conteos |

### 4.2 Secretos y seguridad

| Hecho | # | Ítem | Aplica | Responsable | Evidencia / comando |
|---|---|---|---|---|---|
| ☐ | 2.1 | `JWT_SECRET` y `POSTGRES_PASSWORD` de producción generados/rotados (no los de UAT) | A / B | Consultor / TI | `.env` en 600; `openssl rand -hex 32`; no impresos |
| ☐ | 2.2 | Sin `superadmin123`/`admin123` ni credenciales demo en producción; superadmin B deshabilitado | A / B | Consultor | login 401 sin hash; `SUPERADMIN_PASSWORD_HASH=` en B |
| ☐ | 2.3 | Superadmin A con hash bcrypt fuerte; rotación; acceso restringido | A | Consultor / TI-A | `GET /super-admin` solo con credenciales; log |
| ☐ | 2.4 | Admin inicial con contraseña temporal y cambio obligatorio (403 en el resto) | A / B | Consultor | login 201 + `mustChangePassword=true`; `GET /items` 403 |
| ☐ | 2.5 | Política de contraseña y bloqueo: débil 400, 10 fallos 423, login 5/min 429 | A / B | QA / Consultor | curl en staging con cuenta de prueba |
| ☐ | 2.6 | TLS obligatorio + HSTS/CSP/Permissions-Policy/cabeceras; cookies `Secure; HttpOnly; SameSite=None` | B; A según variante | Consultor | `curl -D -` y DevTools |
| ☐ | 2.7 | `SEED_EXAMPLE=false` en B con datos reales; `_onprem_state` sin seed demo | B | Consultor | `docker compose exec db psql ... _onprem_state` |
| ☐ | 2.8 | Dependencias de producción 0 critical/0 high; dev conocidas | A / B | QA | `npm audit --omit=dev` |
| ☐ | 2.9 | `/metrics`, `/api-json`, `/api-docs` y alias bajo `/api/` (`/api/metrics`, `/api/api-json`, `/api/api-yaml`, `/api/api`) NO públicos (on-prem 404; A con proxy o decisión) | A / B | TI / PO | curl público; ver §7.1/§10.1 #18 |
| ☐ | 2.10 | `TRUST_PROXY` correcto (B verificado; A medido en staging) | A / B | TI-A / Consultor | pruebas de rate limit por IP |
| ☐ | 2.11 | P1-06 (rol USER sobre-privilegiado), webhook de billing, logout, CSV, `@Body` sin DTO, SSE con token: aceptados o mitigados | A / B | PO | decisión en §10 |

### 4.3 Datos reales

| Hecho | # | Ítem | Aplica | Responsable | Evidencia / comando |
|---|---|---|---|---|---|
| ☐ | 3.1 | Maestros reales cargados y conciliados con el archivo fuente | A / B | Contador / Consultor | acta de carga; conteos §5.5 |
| ☐ | 3.2 | Plan de cuentas y mapeos revisados; cuentas de mayor de artículos/socios/impuestos asignadas | A / B | Contador / Consultor | `/setup` `requiredPending=0` |
| ☐ | 3.3 | Stock inicial cargado; kardex = stock físico; asiento de apertura contabilizado | A / B | Consultor / Contador | SQL kardex vs stock §5.5; `/reports/stock-valuation` |
| ☐ | 3.4 | Saldos de apertura no-stock definidos (CxC/CxP/banco/patrimonio) y firmados | A / B | PO / Contador | decisión §5.4; acta |
| ☐ | 3.5 | Reconciliaciones: TB, BG, ER, CxC/CxP, IVA/retenciones al centavo | A / B | Contador | §5.5; `/reports/*` |
| ☐ | 3.6 | Usuarios/roles reales; permisos mínimos; sucursal/almacén por defecto | A / B | Consultor | `/users`, `/roles` |
| ☐ | 3.7 | Datos de ejemplo eliminados/desactivados o aceptados por el cliente | A / B | PO / Consultor | lista de maestros; acta |
| ☐ | 3.8 | Firmas de aceptación (cliente, contador, consultor) | A / B | PO / Contador / Consultor | §5.6 |

### 4.4 Backup y recuperación (DR)

| Hecho | # | Ítem | Aplica | Responsable | Evidencia / comando |
|---|---|---|---|---|---|
| ☐ | 4.1 | Backup pre-cutover ejecutado y verificado (SHA-256, `pg_restore -l`, `dbname`) | A / B | TI / Consultor | archivo + log |
| ☐ | 4.2 | Copia offsite configurada y verificada (fuera del servidor) | A / B | TI-B / TI-A | rsync/S3/NAS; listado remoto |
| ☐ | 4.3 | Dump cifrado (propuesta `age`/GPG) o volumen cifrado decidido e implementado | A / B | TI / PO | decisión §6.2; prueba de descifrado |
| ☐ | 4.4 | Cron diario de backup y monitoreo de fallos | A / B | TI | `crontab -l`; log del día siguiente |
| ☐ | 4.5 | Restore ensayado con datos reales (o copia anonimizada) en base desechable | A / B | Consultor / TI | acta §6.5; tiempos |
| ☐ | 4.6 | RPO/RTO acordados y medidos con la base real | A / B | PO / TI | §6.3; acta |
| ☐ | 4.7 | `.env`, `caddy_data` y CA raíz respaldados aparte | B | TI-B | gestor de contraseñas |
| ☐ | 4.8 | Rollback probado (imagen anterior / restore) | A / B | Consultor / TI | §9.4 |

### 4.5 Calidad y gate final

| Hecho | # | Ítem | Aplica | Responsable | Evidencia |
|---|---|---|---|---|---|
| ☑ | 5.1 | Gate final T1177/T1178: E2E backend y funcional FE sin rojos (154/154; 921/0/60/0; visual 57/57) | A / B | QA / Root | §12 |
| ☐ | 5.2 | Smoke staging de §8 verde (login, cambio obligatorio, FVE/FCP, asiento D=H, PDF, backup/restore, 404s, 429, consola) | A / B | QA / Consultor | evidencia de staging |
| ☐ | 5.3 | Asiento D=H y reportes cuadran en staging con datos de prueba | A / B | Contador | `/reports/trial-balance`; SQL §5.5 |
| ☐ | 5.4 | 0 errores de consola; 0 llamadas `http://`; red solo al API propio | A / B | QA | DevTools / Playwright |
| ☐ | 5.5 | Aislamiento entre tenants (A) y UAT2 intacto (no aplica prod) | A | QA | GET cruzados 404 |
| ☐ | 5.6 | Documentación integrada y `npm run audit:encoding:check` verde; `git status` revisado en la raíz | A / B | Consultor | salida del gate |
| ☐ | 5.7 | Riesgos y diferidos de §10 aceptados por el PO | A / B | PO | acta |

### 4.6 Capacitación y soporte

| Hecho | # | Ítem | Aplica | Responsable | Evidencia |
|---|---|---|---|---|---|
| ☐ | 6.1 | Manual de usuario entregado (`docs/user-manual/`, 13 capítulos, 186 capturas) | A / B | Consultor | [`docs/user-manual/README.md`](../user-manual/README.md) |
| ☐ | 6.2 | Capacitación por rol: administración, ventas, compras, inventario, contabilidad | A / B | Consultor | asistencia; grabación/acta |
| ☐ | 6.3 | Usuarios reales creados y probados; contraseña temporal cambiada | A / B | Consultor / TI | login de cada rol |
| ☐ | 6.4 | Canal de soporte, horario, escalamiento y SLA acordados | A / B | PO / Soporte | contrato/acta §9.6 |
| ☐ | 6.5 | Responsable del cliente para backups y para decisiones de datos | A / B | PO | acta |
| ☐ | 6.6 | Plan de comunicación del corte y de incidentes | A / B | PO / Consultor | §9.7 |

### 4.7 Cutover y rollback

| Hecho | # | Ítem | Aplica | Responsable | Evidencia |
|---|---|---|---|---|---|
| ☐ | 7.1 | Ventana de corte acordada; usuarios avisados; escrituras congeladas | A / B | PO / Consultor | §9.1; comunicación |
| ☐ | 7.2 | Backup pre-cutover y copia offsite verificados | A / B | TI / Consultor | §4.4 |
| ☐ | 7.3 | Migraciones aplicadas por el entrypoint (`migrate deploy` + SQL manuales) sin pendientes | A / B | Consultor | logs `[onprem]` o Railway |
| ☐ | 7.4 | Smoke post-cutover verde | A / B | QA / Consultor | §9.3 |
| ☐ | 7.5 | Rollback ensayado y documentado (imagen anterior / restore / Vercel rollback) | A / B | Consultor / TI | §9.4 |
| ☐ | 7.6 | Marcha blanca con criterios de salida y responsable | A / B | PO / Consultor | §9.5, §11 |
| ☐ | 7.7 | Hypercare y soporte activos; incidentes registrados | A / B | Soporte / Consultor | §9.5–9.6 |

### 4.8 Criterios GO / NO-GO

**GO** (todos deben cumplirse):

1. Bloques 4.1–4.7 con **todos los ítems obligatorios** marcados y con evidencia; los ítems marcados "decisión" tienen decisión escrita del PO.
2. Gate final T1177/T1178 en verde (§12): backend 154/154 y 937/937; FE funcional 921/0/60/0 y visual 57/57.
3. Staging con datos reales: smoke §8 verde, reconciliaciones §5.5 al centavo y **restore ensayado** con RTO/RPO aceptados.
4. Infraestructura de ambos clientes viva, con TLS válido y diagnóstico cerrado.
5. Secretos rotados y `SEED_EXAMPLE=false` verificado en B; sin credenciales de ejemplo en producción.
6. Copia offsite verificada y cifrado de dump decidido e implementado (o riesgo aceptado por escrito).
7. Acta de aceptación de datos y acta GO/NO-GO firmadas (Anexo A).

**NO-GO** (cualquiera de estas condiciones bloquea el corte):

- El backend de A sigue en 404 y no hay VM/instancia alternativa verificada; o TLS de B no se emite/valida.
- Se usan `admin123`, `superadmin123` o secretos de UAT en producción; o `JWT_SECRET` débil; el arranque de producción falla por `validate_env`.
- `SEED_EXAMPLE=true` sobre datos reales; o el seed de demo corrió después de cargar datos.
- No hay backup offsite verificado ni restore ensayado con datos reales; o el `dbname` del dump no corresponde.
- El gate final T1177/T1178 no está en verde o hay P0/P1 abiertos.
- Reconciliaciones con diferencias no explicadas (D=H, kardex vs stock, CxC/CxP, IVA/retenciones).
- `/metrics` o `/api-json` públicos en A sin decisión/aceptación del PO; o CSP/HSTS ausentes en A sin mitigación aceptada.
- Se exige facturación electrónica o restore por tenant como condición del corte (fuera de alcance; requeriría proyecto aparte).
- El contador no firmó la apertura/validación fiscal, o los usuarios no están capacitados.
- No hay rollback probado ni plan de comunicación.

---

## 5. Datos reales

El detalle operativo (plantillas, validaciones, consultas y actas) está en [`runbook-importacion-datos-clientes.md`](runbook-importacion-datos-clientes.md). Aquí se fija el **plan de datos** del corte.

### 5.1 Qué puede cargarse por Excel (verificado en código)

| Entidad | Plantilla (`GET …/bulk-import/template`) | Import (`POST …/bulk-import`) | Clave / notas |
|---|---|---|---|
| Unidades de medida | `/uoms/bulk-import/template` | `/uoms/bulk-import` | Upsert por código (4 columnas) |
| Plan de cuentas | `/accounts/bulk-import/template` | `/accounts/bulk-import` | Upsert por código; jerarquía por código de padre con hasta 5 pasadas (16 columnas) |
| Indicadores de impuesto | `/tax-indicators/bulk-import/template` | `/tax-indicators/bulk-import` | Upsert por código; tasa en % (13 = 13 %); cuentas por código (12 columnas) |
| Grupos de artículos | `/item-groups/bulk-import/template` | `/item-groups/bulk-import` | Upsert por código; 4 columnas + 20 cuentas opcionales (24) |
| Socios | `/partners/bulk-import/template` | `/partners/bulk-import` (`?dryRun=true`) | Upsert por `tenantId+code`; **único con ensayo**; 36 + 10 cuentas (46) |
| Artículos | `/items/bulk-import/template` | `/items/bulk-import` | Identidad: `code` → `sapItemCode` → `barcode`; 46 + 15 cuentas (61) |
| Precios de lista | `/price-lists/bulk-import/template` | `/price-lists/bulk-import` | Upsert por (lista, artículo); 11 columnas + 3 escalas |
| Stock inicial | `/items/bulk-import-stock/template` | `/items/bulk-import-stock` | 8 columnas; crea una entrada confirmada por almacén (kardex + asiento); **no idempotente** |

Rutas UI: `/bulk-upload/{uoms,accounts,tax-indicators,item-groups,partners,items,price-lists,stock-initial}` (menú **Carga Masiva**). El Centro de Configuración (`/setup`) enlaza la plantilla de los pasos que la tienen (cuentas, impuestos, listas, grupos, UoM, socios, artículos).

**Aclaración verificada:** las **cuentas contables sí tienen plantilla** (`Fase 4`, `accounts`), no así los **mapeos contables** (`account-mappings`), que se generan con «Generar Plan de Cuentas» o se editan por pantalla. La afirmación «cuentas/mapeos sin carga masiva» vale solo para los mapeos.

### 5.2 Qué NO tiene carga masiva

- **Mapeos contables** (`account-mappings`): se generan o se editan por UI.
- **Apertura de CxC/CxP, bancos, patrimonio y resultados**: no existe plantilla ni cargador; `/opening-balances` solo abre **inventario** (pares artículo/almacén con existencia y costo, sin kardex previo) y su asiento Inventario / Saldos Iniciales.
- **Grupos de socios**, **condiciones de pago**, **monedas**, **listas de precios (cabecera)**, **sucursales**, **almacenes**, **gestiones/períodos**, **series**, **usuarios/roles**, **empleados**, **proyectos/dimensiones/centros de costo**, **cuentas bancarias**, **activos fijos**, **planes de comisión**, **reglas de aprobación/alertas**: sin plantilla; se crean por UI o por seed/base.
- **Saldos iniciales de socios** y de cuentas contables distintas de inventario: no soportados.
- **Empleados** (si se usan para comisiones/vendedores): alta manual; el import de socios referencia `Vendedor por defecto` por **username** de usuario.
- **Restore/limpieza masiva**: no hay rollback de una carga parcial; se restaura la base completa desde el backup previo.

### 5.3 Secuencia de carga (con dependencias)

```text
Fase 0 (manual/UI): empresa y perfil fiscal · país/zona/monedas · tasa del día ·
        gestión + períodos · sucursal(es) + almacén(es) · condiciones de pago ·
        listas de precios (cabeceras) · grupos de socios · usuarios/roles ·
        (si contabilidad) plan de cuentas y mapeos

Fase 1 (Excel): UoMs → Indicadores de impuesto → Plan de cuentas → Grupos de artículos
Fase 2 (Excel): Socios  (necesita grupos de socios, impuestos, listas, condiciones,
                          usuarios/vendedores, almacenes, cuentas, monedas)
Fase 3 (Excel): Artículos (necesita grupos, impuestos, UoMs, proveedores, almacenes, cuentas)
Fase 4 (Excel): Precios de lista (necesita listas y artículos)
Fase 5 (Excel): Stock inicial (necesita artículos inventariables, almacenes, cuentas y,
                          si se vende, precio > 0) → deja kardex + asiento
Fase 6 (UI/API): Saldos iniciales de inventario (si no se usó la plantilla) y
        apertura contable no-stock (decisión §5.4)
Fase 7 (verificación): conteos, kardex vs stock, TB/BG/ER, CxC/CxP, IVA/retenciones
```

**Reglas de dependencia que hacen fallar la carga si se altera el orden:**

- Los artículos referencian **grupos, impuestos, UoMs, proveedor, almacén y cuentas por código**; si el código no existe, la fila se reporta con error.
- Los socios referencian **grupos de socios, impuesto por defecto, listas de precios, condición de pago (por nombre), vendedor (por username), almacén, cuentas y monedas**.
- Los precios de lista necesitan la lista y el artículo ya existentes.
- El stock inicial exige artículo inventariable, almacén y cuentas configuradas; el checklist `/setup` (`itemsReadyForStock`) exige cuenta de inventario/costo y precio > 0 para artículos de venta. El stock inicial añade **kardex + asiento**.
- El **plan de cuentas** puede generarse con «Generar Plan de Cuentas»; si se importa por Excel, cargar primero las cuentas padre (o confiar en las 5 pasadas) y luego los mapeos por UI.
- **Tasa del día**: sin tasa USD→BOB del día, el login redirige a `/exchange-rates` y no se opera; cargarla **antes** del corte y cada mañana (ingreso manual diario por diseño).

### 5.4 Brecha de apertura no-stock: decisión propuesta

El único saldo inicial soportado por el producto es **inventario** (plantilla de stock inicial o `/opening-balances`). Para CxC/CxP, banco/caja, patrimonio y resultados históricos no hay cargador masivo. Propuesta para decidir con el contador antes del corte:

- **Opción 1 — arranque limpio (recomendada si el cliente puede operar la cartera histórica fuera del ERP durante un tiempo):** cargar solo stock; iniciar CxC/CxP en cero; mantener las cobranzas/pagos de documentos anteriores en el sistema legado hasta extinguirlos. Menor riesgo contable y fiscal; no mezcla libros de IVA históricos con el ERP.
- **Opción 2 — apertura por asiento manual + conciliación externa:** registrar un asiento manual de apertura (con cuentas de CxC/CxP/banco/patrimonio) y un listado externo de saldos por socio que se concilia contra el mayor; los documentos históricos no se emiten en el ERP. Requiere que el asiento manual esté permitido, cuentas con `requiresPartner` con `partnerId`, y control del contador; el submayor por socio no queda alimentado por documentos, así que el aging del ERP no reflejará esos saldos.
- **Opción 3 — desarrollo de cargador de apertura de socios/cuentas:** fuera de este corte; estimar y planificar como proyecto aparte si el cliente lo exige.

**Recomendación:** Opción 1 para el corte; documentar en el acta qué saldos quedan fuera del ERP y cómo se concilian. No comprometer "migración completa" sin la Opción 3.

### 5.5 Validaciones y reconciliaciones

**a) Conteos contra el archivo** (SQL, sustituir `<tenant>`; en B el tenant suele ser `1`):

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

Criterio: `creados + actualizados + filas con error = filas de datos del archivo`; los conteos de la BD coinciden con lo esperado (altas netas + existentes actualizados). Las importaciones con upsert son idempotentes; el stock inicial **no**.

**b) Kardex vs stock físico** (la dirección se deduce del `type`; `quantity` es positiva; la lista de entradas es `KARDEX_IN_TYPES` de `items.service.ts:350-364`):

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

Criterio: **0 filas**. Equivalente canónico: `audit:reconcile` R2 en staging (solo lectura) y la pantalla `/tenant-health` (familia `RECONCILIACION`). Nota: en bases con stock escrito por el seed viejo sin kardex (T136), usar `--baseline`; en una carga nueva con plantilla no aplica.

**c) Asiento cuadrado (D = H)** con la regla canónica de reportes (`POSTED` y no espejos `REVERSAL`/`SALE_CANCELLATION`/`PURCHASE_CANCELLATION`, `journal-entry-scope.ts`):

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

Criterio: `diferencia = 0.00`. Complementar con `/reports/trial-balance`, `/reports/journal` y `audit:reconcile` R1 (misma regla).

**d) Reportes contables** (pantallas): `/reports/trial-balance` (balance de comprobación), `/reports/balance-sheet`, `/reports/income-statement`, `/reports/ledger` y `/reports/general-ledger`, `/reports/journal`. Criterios: TB sin diferencias; BG cuadrado (Activo = Pasivo + Patrimonio); ER coherente con el mayor; cuentas de inventario vs `/reports/stock-valuation` dentro de la tolerancia (diferencias históricas explicadas; en operación nueva 0,00).

**e) CxC/CxP y aging**: `/reports/aging` y `/reports/partner-balance`; el saldo del socio (`GET /partners/:id/balance`) contra la suma de `balanceDue` de documentos no anulados:

```sql
SELECT p.code, p.name,
       COALESCE(SUM(si."balanceDue"), 0) AS cxc
FROM "Partner" p
LEFT JOIN "SaleInvoice" si
  ON si."partnerId" = p.id AND si."tenantId" = p."tenantId" AND si.status <> 'CANCELLED'
WHERE p."tenantId" = <tenant>
GROUP BY p.id, p.code, p.name
HAVING COALESCE(SUM(si."balanceDue"), 0) <> 0
ORDER BY p.code;

SELECT p.code, p.name,
       COALESCE(SUM(pi."balanceDue"), 0) AS cxp
FROM "Partner" p
LEFT JOIN "PurchaseInvoice" pi
  ON pi."supplierId" = p.id AND pi."tenantId" = p."tenantId" AND pi.status <> 'CANCELLED'
WHERE p."tenantId" = <tenant>
GROUP BY p.id, p.code, p.name
HAVING COALESCE(SUM(pi."balanceDue"), 0) <> 0
ORDER BY p.code;
```

Criterio: coincide con `/reports/aging` y con el mayor de CxC/CxP; el `audit:reconcile` R4 (aproximación declarada: el mayor puede incluir anticipos/ajustes) debe estar en verde o con diferencias explicadas. Recordar que en el circuito con reserva el saldo vive en la **factura** (`FRV`/`FRC`, `isReserve`), que **es la factura final**; no hay una FVE/FCP posterior (flujo «final desde reserva» retirado el 2026-12-16).

**f) IVA y retenciones**: `/reports/iva-books` (libro de IVA compras/ventas), `/reports/tax-declaration`, `/reports/withholding-practiced` (`GET /withholding-reports/practiced`), `/reports/withholding-suffered` (`GET /withholding-reports/suffered`), `/reports/iue`, `/reports/rc-iva-dependientes`, `/reports/rc-iva-terceros`; control cruzado contra el mayor (`cuadraGl`) cuando el reporte lo expone (D12). Criterios: débito/crédito fiscal del período = cuentas del mayor; retenciones practicadas/sufridas cuadran; declaraciones revisadas por el contador.

**g) Coherencia de catálogos**: artículos con `canBeInventoried=true` y cuenta de inventario/costo efectiva; artículos de venta con precio > 0; socios con cuentas CxC/CxP o con mapeos por defecto; indicadores de impuesto con cuentas contables; lista de precios por defecto; `requiredPending = 0` en `/setup`.

**h) Verificación integrada (staging, solo lectura):** `cd backend-erp && npm run audit:reconcile -- --tenant=<id>` (R1–R6; requiere entrar al contenedor/servidor con dependencias; **no** ejecutar contra producción sin autorización). La misma medición se ve en `/tenant-health`.

### 5.6 Firmas de aceptación de datos

| Rol | Nombre | Fecha | Firma | Alcance |
|---|---|---|---|---|
| Representante del cliente (PO) | | | | Da por aceptados los datos y saldos cargados |
| Contador / responsable fiscal | | | | Valida cuentas, apertura, IVA/IT/IUE/RC-IVA y retenciones |
| Consultor ERP | | | | Ejecutó la carga y las reconciliaciones; adjunta evidencia |

Se firma por cliente (A y B) al cierre de la carga en staging y se reafirma con la carga final de producción. Anexar: archivos fuente, resumen de importación (creados/actualizados/errores), conteos, consultas de reconciliación y decisiones de §5.4.

---

## 6. Backup y recuperación (DR)

### 6.1 Mecanismos existentes (verificados)

| Cliente | Herramienta | Cobertura | Retención | Medición demo | Limitaciones |
|---|---|---|---|---|---|
| B | `deploy/on-premise/backup.sh` | `pg_dump --format=custom` de `erp_onprem` + `.sha256`; **no** incluye `.env`/`caddy_data` | `BACKUP_KEEP=14` (local) | 2–3 s, 1,6 MB | Sin cifrar; sin offsite; restore completo, sin selectivo |
| B restore | `restore.sh` | Verifica SHA → backup de seguridad → `DROP/CREATE DB` → `pg_restore` → `up -d` → migraciones → health/TLS → conteos | — | 50 s (directo) / 77 s (TLS) | Restaura la base completa; pierde documentos posteriores al dump |
| A | Consola super-admin `POST /admin/backup` (`scripts/backup-db.js`) | `pg_dump --format=c` de la base completa (todos los tenants) + retención | 7 diarios + 4 semanales `BACKUP_KEEP_DAILY/WEEKLY` | 4,5 s, 1,52 MB (demo) | Sin cifrar; sin offsite; **sin restore por tenant**; el dump hereda el `DATABASE_URL` del proceso |
| A restore | Manual en base desechable (verificado con `pg_restore` en `erp_restore_cliente_a`) | Restaura la instancia completa | — | 21 s (demo) | No hay endpoint/consola de restore; no hay restore selectivo |

### 6.2 Cifrado y offsite (propuesta)

- **Cifrado:** se propone **`age`** (clave pública del cliente/consultor; simple, sin dependencias pesadas) o **GPG** si el cliente ya usa esa infraestructura. Flujo propuesto: `backup.sh`/dump → cifrar (`age -r <clave-pública> -o <dump>.age`) → copiar `.age` + `.sha256` offsite → borrar el dump plano del disco (o moverlo a un volumen cifrado). La clave privada se custodia **fuera** del servidor (gestor de contraseñas/HSM del cliente). Alternativa: volumen/S3 cifrado en reposo. **No está implementado en el paquete**; requiere decisión y prueba de descifrado/restore.
- **Offsite:** obligatorio. Destino: NAS/S3/rsync del cliente, fuera del servidor. Un backup en el mismo disco no protege de fallo de disco ni ransomware. Verificar el día siguiente que el archivo remoto existe, tiene el tamaño/SHA esperado y que el log del cron no tiene errores.
- **Cron:** diario 02:00 hora del servidor (B); en A, programar el backup de la consola o un `pg_dump` programado con el mismo esquema. Además hay backup `pre-update` y `pre-restore` (B).
- **Retención propuesta:** B: 14 diarios + 4 semanales (offsite, 30 días); A: 7 diarios + 4 semanales + copia offsite 30 días. Ajustar al contrato. Conservar el dump `pre-cutover` y el `pre-update` hasta validar la versión nueva.

### 6.3 RPO / RTO propuestos

| Cliente | RPO propuesto | RTO propuesto | Base de la propuesta |
|---|---|---|---|
| B | **≤ 24 h** con backup diario 02:00; si el cliente exige ≤ 4 h, programar dumps cada 4 h (decisión/costo) | **≤ 4 h** (detección + decisión + restore + verificación) | Restore demo 50–77 s; con base real medir en ensayo. El RTO prometido = tiempo medido + detección/decisión |
| A | **≤ 24 h** | **≤ 4 h** | Restore demo 21 s; base real a medir; si hay varios tenants, coordinar ventana |

Los valores son **propuesta**; el PO y TI los fijan en el contrato/SLA tras el ensayo con la base real. El RTO de un restore crece con el tamaño de la base y con la verificación posterior.

### 6.4 Restore en multi-tenant (limitación y decisión)

- `restore.sh`/`pg_restore` reemplazan la **base completa**. Un restore de A revierte **todos** los tenants de la instancia al instante del dump y pierde los documentos posteriores.
- `Tenant.dbUrl` y el plan `DEDICATED` existen en el modelo, pero el backend usa una única `DATABASE_URL`; **no** hay enrutamiento por tenant implementado.
- No hay restore selectivo por documento ni por tenant.
- **Decisión:** para el corte, A corre en su propia instancia/BD (no comparte instancia con otro cliente) y se coordina la ventana de restore con el PO. Si se exige restore independiente por empresa, se requiere una instancia por empresa o un desarrollo aparte. Dejar la decisión en el acta.

### 6.5 Ensayo de restore con datos reales (obligatorio antes del GO)

1. Backupear la base de staging con datos reales (o copia anonimizada) y **verificar** `sha256sum -c`, `pg_restore -l` y `dbname`.
2. Copiar el dump a un entorno/base desechable (nunca a producción) y restaurar con `restore.sh` (B) o `pg_restore` (A).
3. Verificar: `Tenant`, `User`, `Item`, `Partner`, `SaleInvoice`, `PurchaseInvoice`, `JournalEntry`, `Stock`, `StockMovement`; login; un documento; un asiento D=H; un PDF; `/health`.
4. Medir **tiempo total** (incluye detección/decisión) y registrarlo. Repetir con la base del tamaño real; si el RTO prometido no se cumple, ajustar el plan (más frecuencia, más recursos, restore en caliente).
5. Registrar en el parte: dump, SHA, hora, duración, verificaciones y diferencias. Adjuntar evidencia.

### 6.6 Responsable

| Actividad | Responsable |
|---|---|
| Ejecutar backup diario y monitorear | TI Cliente B / TI Cliente A (con consultor de respaldo) |
| Copia offsite y cifrado | TI Cliente (custodia de clave el cliente/consultor) |
| Ensayo de restore y acta de RTO/RPO | Consultor + TI Cliente + Contador |
| Restore de emergencia (decisión) | PO + TI + Consultor (según matriz de escalamiento) |

---

## 7. Seguridad de producción

### 7.1 Controles y estado

| Control | Estado hoy | Acción para producción | Dueño |
|---|---|---|---|
| Escalada USER→ADMIN, sesiones, SSRF, SQL directo | Corregidos (`ceb9178f`, `2151d1ac`, `922cdf55`, `485feda1`, `8bdb3f7d`) | Mantener; regresión E2E de seguridad | Backend |
| JWT / contraseña / bloqueo | Implementados (`ad9dd8be`): cambio obligatorio, política, 10 fallos→423, JWT fuerte | Rotar secretos; verificar con smoke | Consultor |
| `JWT_SECRET` | `validateEnv` falla en producción si < 32 o débil | Generar con `openssl rand -hex 32`; no reutilizar el de UAT | Consultor |
| Superadmin | B lo deja deshabilitado; A lo requiere para alta/soporte | B vacío salvo provisión temporal (§3.1.1); A hash bcrypt fuerte, rotación, acceso restringido | Consultor |
| TLS/HSTS/CSP | B: Caddy + cabeceras; A: TLS de Vercel/Railway o VM; **Vercel no declara CSP/HSTS en `vercel.json`** | B: ACME real; A: añadir cabeceras en Vercel (`headers[]`) o servir por proxy; verificar con curl | TI-A / Consultor |
| Cookies | `Secure; HttpOnly; SameSite=None` (verificado on-prem) | HTTPS obligatorio; en cross-site el Bearer en `sessionStorage` es vía principal | Consultor |
| `/metrics`, `/api-json`, `/api-docs` | B: **404** en directos y en alias bajo `/api/` (corregido `9c5f4cc6`: `~*` + `^/api/(?:metrics|api-docs|api-json|api-yaml|api)(?:/|$)`; verificado en demo y TLS; loopback 200); **A: públicos en el backend** | B: mantener el bloqueo y re-verificar en staging; A: proxy que los bloquee o decisión del PO; nunca exponer `/metrics` a Internet sin control | TI-B / TI-A / PO |
| `SEED_EXAMPLE` | On-premise: decisión antes de instalar; `false` no ejercitado | `false` en datos reales; verificar `_onprem_state`; ensayar provisión | Consultor |
| Dependencias | Prod 0C/0H backend y frontend; dev Storybook 3 altas | Repetir `npm audit --omit=dev` en el release; no actualizar en el corte | QA |
| Rate limit / IP real | B verificado (`TRUST_PROXY` + `realip`): 401×5→429; A: `TRUST_PROXY` no verificado | Medir en staging; no activar `TRUST_PROXY` si el backend está expuesto directo | Consultor |
| `CORS` | `FRONTEND_URL` exacta; sin barra final | Verificar `Origin` del navegador contra la variable | Consultor |
| CSP sin nonce | B: `'unsafe-inline'` en script/style; A: sin CSP | Aceptar como riesgo declarado o migrar a nonce/hash (fuera del corte) | PO |
| Dump sin cifrar | No implementado | Cifrado `age`/GPG o volumen cifrado (decisión §6.2) | TI / PO |
| Webhook de billing sin firma | P2-02 abierto; sin partner configurado | Deshabilitar o firmar HMAC; aceptar por escrito | PO |
| Logout no revoca JWT | P2-03; `revoke-session` disponible | Llamar a `revoke-session` o aceptar el riesgo (expiración 24 h) | PO |
| CSV injection | P2-06 (2 exportaciones) | Neutralizar o aceptar (uso interno) | PO |
| `@Body` sin DTO (23) | P2-09 | Aceptar o convertir en un lote posterior | PO |
| SSE con token en query | P3-05 | Aceptar; logs de acceso protegidos | PO |
| Superadmin sin lockout | P3-01 | Rotación, acceso restringido, expiración 24 h; aceptar | PO |
| `settings:view`/`users:view` | Decisión de producto | Definir matriz mínima o aceptar | PO |

### 7.2 Rotación de secretos y credenciales (procedimiento)

1. **Antes del corte**, generar en el entorno de producción: `JWT_SECRET` (96 hex o `openssl rand -hex 32`), `POSTGRES_PASSWORD` (64 hex), `SUPERADMIN_PASSWORD_HASH` (bcrypt de una contraseña fuerte y única) y contraseña del admin inicial (temporal, con cambio obligatorio).
2. **No** copiar `.env` de UAT/desarrollo; no reutilizar en producción ninguna credencial de UAT ni de los stacks demo (`admin123`, `superadmin123` o las contraseñas de las pruebas TLS). Las credenciales de ejemplo son públicas y están en la documentación.
3. Guardar `.env` en `chmod 600` (Linux) y una copia en el gestor de contraseñas del cliente; no enviar secretos por canales abiertos ni commitearlos.
4. Si se rota `JWT_SECRET`, todas las sesiones se invalidan (los usuarios vuelven a entrar); los datos no se pierden. Rotar también si un responsable deja el proyecto.
5. **Superadmin**: B vacío por defecto; si se habilita para provisión, deshabilitarlo al terminar (`SUPERADMIN_PASSWORD_HASH=`) y `bash update.sh`. A: mantenerlo solo mientras se necesite; restringir por red; rotar la contraseña al cambiar de responsable.
6. **`SEED_EXAMPLE=false`** en B con datos reales; no volver a `true`. En A, decidir `seedData` (§3.2.3) y retirar/desactivar los maestros de ejemplo.

### 7.3 Checklist de verificación (comandos y resultados esperados)

**B on-premise (desde el servidor o con CA confiada):**

```bash
# Salud y diagnóstico cerrado
curl -ksS https://erp.miempresa.com/health | head -c 300        # 200, status ok, prisma up
curl -ksS -o /dev/null -w '%{http_code}\n' https://erp.miempresa.com/metrics   # 404
curl -ksS -o /dev/null -w '%{http_code}\n' https://erp.miempresa.com/api-json  # 404
curl -ksS -o /dev/null -w '%{http_code}\n' https://erp.miempresa.com/api-docs  # 404
curl -ksS -o /dev/null -w '%{http_code}\n' https://erp.miempresa.com/api/metrics # 404 (bloqueo nginx `9c5f4cc6`)
curl -ksS -o /dev/null -w '%{http_code}\n' https://erp.miempresa.com/api/api-json # 404 (bloqueo nginx `9c5f4cc6`)
curl -ksS -o /dev/null -w '%{http_code}\n' https://erp.miempresa.com/api/api-yaml # 404 (bloqueo nginx `9c5f4cc6`)
curl -ksS -o /dev/null -w '%{http_code}\n' https://erp.miempresa.com/api/api     # 404 (bloqueo nginx `9c5f4cc6`)
curl -sS -o /dev/null -w '%{http_code}\n' http://127.0.0.1:3200/metrics        # 200 (loopback)
# Cabeceras y redirect
curl -ksS -D - -o /dev/null https://erp.miempresa.com/ | grep -Ei 'strict-transport|content-security|permissions-policy|x-frame|x-content|referrer-policy|^server:'
curl -sS -i http://erp.miempresa.com/ | head -3                  # 301 → https://…
# Primer acceso (en staging o con la cuenta temporal): 403 PASSWORD_CHANGE_REQUIRED
curl -sS -i -X POST https://erp.miempresa.com/api/auth/login -H 'Content-Type: application/json' \
  -d '{"username":"admin","password":"<temporal>"}' | head -20   # 201 + mustChangePassword=true
# Con el token: GET /api/items → 403 PASSWORD_CHANGE_REQUIRED (hasta cambiar)
# Contraseña débil: PATCH /api/users/me/password → 400 PASSWORD_POLICY_VIOLATION
# Rate limit (usar IP/cuenta de prueba): 5 intentos → 429; 10 fallos de cuenta → 423 ACCOUNT_LOCKED
```

**A (Railway/VM):**

```bash
curl -sS https://api.<dominio-a>/health                          # 200, prisma up
curl -sS -o /dev/null -w '%{http_code}\n' https://api.<dominio-a>/metrics     # 404 si hay proxy; 200 = hallazgo P2-01
curl -sS -o /dev/null -w '%{http_code}\n' https://api.<dominio-a>/api-json    # 404 si hay proxy; 200 = hallazgo P2-01
curl -sS -D - -o /dev/null https://erp.<dominio-a>/ | grep -Ei 'strict-transport|content-security|x-frame|x-content|referrer-policy'
curl -sS https://api.<dominio-a>/api/tenants/active
# Login 201, cambio obligatorio, política, bloqueo, FVE/FCP y PDF (§8)
```

**General:**

- `curl` de error: para leer el cuerpo de un error usar `curl.exe`/`curl`, no `Invoke-WebRequest` de PS 5.1 (regla medida en `AGENTS.md`).
- Las pruebas de 429/423 **solo en staging** o con cuenta/IP de prueba coordinada; no bloquear cuentas reales en producción.
- `docker compose ps` (B): 4 healthy con TLS; `docker exec ... id` del backend: `uid=1000(node)`.
- `npm audit --omit=dev` en backend y frontend: 0 critical / 0 high.
- `npm run audit:encoding:check` en la raíz: 0 hallazgos (documentación).

---

## 8. Staging / preproducción

### 8.1 Principios

- Staging es un entorno **separado** de producción, con base desechable y datos de prueba o copia autorizada; **nunca** apuntar staging a la base de producción.
- El staging se usa para: ACME real, provisión `SEED_EXAMPLE=false`, carga de datos reales, restore con datos reales/RTO, smoke y ensayo de update/rollback.
- Las pruebas destructivas (429/423, restore, seed) se hacen **solo** en staging.
- Registrar evidencia (comandos, salidas, capturas, tiempos) en una carpeta del proyecto; no guardar secretos en la evidencia.

### 8.2 B — staging con ACME real

1. **Subdominio de staging** (p. ej. `staging.erp.miempresa.com` o `erp-staging.miempresa.com`) con DNS A/AAAA y 80/443 accesibles. Si no hay dominio público disponible, el ensayo ACME real no puede hacerse; usar `internal` para el resto de las pruebas y **declarar** que ACME real sigue pendiente (bloqueante de producción).
2. **Instalar** en un host/stack aislado (proyecto y volúmenes propios; no tocar el demo `:4300`):

   ```bash
   ONPREM_ENV_FILE=.env.staging bash install.sh --tls=acme \
     --domain erp-staging.miempresa.com --email ops@miempresa.com \
     --project-name erp-onprem-staging
   ```

   Para evitar cuotas de Let's Encrypt, apuntar temporalmente `acme_ca` al **staging** de Let's Encrypt en `caddy/Caddyfile.acme`; volver a producción después.
3. **Verificar**: `$DC logs caddy | grep -i -E 'certificate|acme|error'` → `certificate obtained successfully`; `curl -I https://erp-staging.miempresa.com/` sin `-k` (cadena pública) → 200 + HSTS; redirect 301; headers; `/metrics` 404; `/health` 200.
4. **Provisión y datos**: decidir `SEED_EXAMPLE=false` y ensayar la vía de §3.1.1; cargar datos reales (o copia anonimizada) con el runbook de importación; ejecutar reconciliaciones §5.5; firmar el acta.
5. **DR**: backup + copia offsite + cifrado (si se implementa) + restore en base desechable; medir RTO con el tamaño real.
6. **Smoke** de §8.4; **update** a una etiqueta nueva y verificar Caddy/CA intactos y datos; **rollback** a la etiqueta anterior.
7. **Seguridad**: rate limit por IP real (dos clientes/redes), lockout 423, contraseña débil 400, primer acceso 403, 404 de diagnóstico, cookies, 0 errores de consola.

### 8.3 A — staging en Railway o VM

1. **Backend de staging** en un servicio/VM separado, con BD de staging propia y `NODE_ENV=production`, `FRONTEND_URL` de staging, `JWT_SECRET` de staging, superadmin de staging.
2. **Frontend de staging**: como `apiUrl` es constante de build, elegir una de estas vías (hoy no existe variable de entorno para `apiUrl`):
   - (a) servir el frontend desde la **misma VM** con `npm run build:onprem` (`apiUrl: '/api'`) y nginx/Caddy: sin CORS, cookies de mismo origen, diagnóstico cerrado;
   - (b) publicar el frontend de staging desde una **rama/entorno de Vercel** cuyo `environment.prod.ts` apunte al API de staging; **no mergear** esa URL a `main` sin restaurar la de producción.
3. **Provisionar** un tenant de staging desde la consola super-admin (o dos, para probar aislamiento); configurar moneda/tasa, perfil, plan de cuentas, serie, impuesto, socio, artículo.
4. **Verificar**: `/health`, login 201, cambio obligatorio, `GET /api/tenants/active`, consola superadmin, backup desde consola, restore en base desechable, `audit:reconcile` (solo lectura), smoke §8.4, aislamiento entre tenants de A.
5. **Medir** `/metrics` y `/api-json` públicos; si A va por Railway sin proxy, registrar el hallazgo y la decisión del PO.

### 8.4 Smoke tests concretos (staging; ambos clientes)

| # | Prueba | Cómo | Resultado esperado |
|---|---|---|---|
| 1 | Salud | `GET /health` | **200**, `status: ok`, `prisma: up`; `GET /healthz` (nginx) `ok` |
| 2 | Login | `POST /auth/login` con admin/contraseña temporal | **201**, `mustChangePassword=true`; SPA a `/change-password` |
| 3 | Cambio obligatorio | `GET /items` (o `/api/settings`) con la sesión | **403 `PASSWORD_CHANGE_REQUIRED`** |
| 4 | Política | `PATCH /users/me/password` con débil (`corta123`, `abcdefghij`) | **400 `PASSWORD_POLICY_VIOLATION`** |
| 5 | Contraseña fuerte | `PATCH /users/me/password` con una fuerte; re-login | 200 → re-login **201** `mustChangePassword=false`; la anterior **401** |
| 6 | Factura de venta directa (FVE) por UI | `/sale-invoices/new` (sin entrega), confirmar; ver detalle y PDF | Documento creado; numeración; asiento D=H si corresponde; PDF `%PDF-` |
| 7 | Factura de compra directa (FCP) por UI | `/purchase-invoices/new` (sin recepción); confirmar | Documento creado; stock/kardex y asiento según flujo; sin errores |
| 8 | Asiento D=H | `/journal-entries` y `/reports/trial-balance` | ΣD=ΣH por asiento; TB sin diferencias; reporte R1 en verde |
| 9 | Stock/kardex | `/items/:id/kardex`, `/reports/stock-valuation`; SQL §5.5(b) | Kardex = stock físico; 0 diferencias |
| 10 | Backup/restore | backup → mutar un dato → restore en base desechable → verificar | Dato vuelve al estado del dump; tiempos registrados |
| 11 | Diagnóstico cerrado | `GET /metrics`, `/api-json`, `/api-docs` y alias `/api/metrics`, `/api/api-json`, `/api/api-yaml`, `/api/api` (público) | **404** (B verificado en demo y TLS tras `9c5f4cc6`; A solo con proxy) |
| 12 | Rate limit | 6 logins fallidos desde la misma IP (staging) | 5×401 → **429**; otra IP no afectada |
| 13 | Lockout | 10 fallos de una cuenta de prueba (2 IP) | **423 `ACCOUNT_LOCKED`**; contraseña correcta también 423; `retryAfterSeconds` 900 |
| 14 | Consola | Solo A: `/super-admin/login`, alta de tenant, lista, usuarios, backup | Operativa; B: `/super-admin` deshabilitado (401) |
| 15 | Aislamiento | A: dos tenants; GET por id del otro | **404**; listados sin filas cruzadas |
| 16 | Navegador | Login, listado, alta de factura, PDF | **0 errores de consola**, 0 `http://`, cookies `Secure; HttpOnly; SameSite=None` (B/same-origin) |
| 17 | Update/rollback | B: `update.sh` a etiqueta nueva; volver a la anterior; A: redeploy anterior | Datos intactos; Caddy/CA intactos; login y una operación OK |
| 18 | 404/500 | recurso inexistente y error de validación | 404; 400 con `code` + `requestId` (usar `curl`, no `Invoke-WebRequest`) |

### 8.5 Criterio de salida de staging

Staging está **GO** cuando: 18/18 smoke (o los aplicables) en verde; reconciliaciones al centavo; restore con datos reales medido; ACME real verificado en B; provisión `SEED_EXAMPLE=false` resuelta; T1177 sin rojos no explicados; riesgos de §10 aceptados; actas de datos y de staging firmadas.

---

## 9. Cutover y rollback

### 9.1 Ventana y comunicación

- **B primero**, luego **A** (marcha blanca secuencial; §11). La ventana de corte se acuerda con el PO y se evita inicio de mes/cierre fiscal, feriados y horario de facturación. Zona `America/La_Paz`.
- Comunicación previa (T-5 días y T-1): usuarios finales, alcance, qué se congela, qué deben hacer (cambiar contraseña, ingresar por URL nueva), contacto de soporte.
- Día del corte: congelar escrituras en el sistema anterior; no iniciar cargas nuevas; un solo responsable de ejecución (Consultor) y un único canal de decisión (PO).

### 9.2 Secuencia de cutover (B)

1. Confirmar checklist §4 y actas; verificar ventana y contactos.
2. **Backup final** (`bash backup.sh --label pre-cutover`), verificar SHA, copiar offsite y registrar `dbname`.
3. Si corresponde actualizar: `bash update.sh` (respeta backup pre-update); verificar migraciones (`No pending migrations`), health y TLS.
4. Si la carga de datos no se hizo antes sobre la base definitiva, cargar ahora la **delta** (maestros/aperturas) con el runbook; re-ejecutar reconciliaciones y firmar.
5. Verificar `/setup` con `requiredPending = 0`; usuarios reales creados; tasa del día; perfil de empresa.
6. **Smoke post-cutover** (§9.3); abrir acceso a usuarios; monitorear `/health`, logs y errores.
7. **Anunciar** el corte y el canal de soporte; registrar hora de inicio.

### 9.3 Smoke post-cutover (mínimo, en producción)

- `/health` 200 `prisma: up`; `/healthz`; HTTPS + headers + redirect; `/metrics`/`/api-json` 404 (B).
- Login real con admin; cambio obligatorio completado; login de un usuario operativo.
- Una venta y una compra reales mínimas (o los documentos que el cliente acuerde): ver estado, asiento D=H, stock/kardex, PDF.
- `/reports/trial-balance` sin diferencias; `/setup` sin bloqueantes; tarea programada de backup activa.
- **No** correr pruebas destructivas (429/423, restore) en producción.

### 9.4 Rollback

| Escenario | B on-premise | A multi-tenant |
|---|---|---|
| Solo aplicación, sin cambio incompatible de esquema | Volver `ERPNET_VERSION` a la etiqueta anterior y `$DC up -d` **sin `--build`**; verificar login y una operación | Redesplegar la versión anterior del backend y el deployment anterior de Vercel; volver `environment.prod.ts` si cambió |
| Cambio de esquema/datos | `bash restore.sh --file backups/<pre-update o pre-cutover>.dump --yes`; volver imágenes/etiqueta anteriores; verificar conteos y login | Restaurar el dump previo en la base de la instancia (coordinar con todos los tenants); redesplegar versión anterior |
| Datos cargados incorrectos | Restaurar el dump **pre-carga** y corregir el archivo; no hay rollback por fila | Ídem; re-ejecutar la carga con el archivo corregido |
| Fallo de TLS/ACME | `logs caddy`; el certificado/CA está en `caddy_data` (no borrar); rollback de Caddy (`CADDY_IMAGE`) | Revisar TLS del proveedor/proxy; volver deployment anterior |

**Punto de no retorno:** los documentos creados después del corte; un restore los pierde. Definir con el PO el criterio para declarar fracaso y restaurar (p. ej. imposibilidad de facturar/cobrar o descuadre material). No hacer `git revert`/`push --force` en producción; el rollback de código es redeploy de la versión anterior. Registrar todo en el parte de incidente.

### 9.5 Marcha blanca y hypercare

- **Duración:** 1–2 semanas por cliente. B comienza primero; A comienza cuando B cierre su primera semana sin P0/P1 (o cuando el PO lo decida).
- **Acompañamiento:** Consultor en línea el día del corte y los primeros 3 días; luego ventanas diarias de revisión (cuadratura, backups, errores, feedback).
- **Criterios de salida de la marcha blanca:** 5 días hábiles consecutivos sin P0/P1; backups diarios verificados; reconciliaciones estables; usuarios operando sin ayuda crítica; acta de cierre de marcha blanca.
- **Hypercare:** 2 semanas posteriores con SLA de respuesta acordado; luego soporte estándar.

### 9.6 Soporte y SLA (propuesta)

| Severidad | Ejemplo | Respuesta | Resolución objetivo |
|---|---|---|---|
| P0 | Caída del servicio, pérdida/corrupción de datos, facturación detenida | ≤ 30 min (horario acordado) | ≤ 4 h o mitigación/restore |
| P1 | Flujo crítico bloqueado sin alternativa (venta/compra/cobro/asiento) | ≤ 2 h | ≤ 1 día hábil |
| P2 | Defecto con workaround, error de reporte no crítico | ≤ 1 día hábil | ≤ 5 días hábiles |
| P3 | Cosmético/mejora | ≤ 5 días hábiles | Backlog |

Canales: correo/WhatsApp/telefonía definidos por el PO (no inventar herramientas); incidentes con `X-Request-Id`, hora, usuario, pasos y captura; no enviar `.env` ni secretos. Escalamiento: Soporte N1 → Consultor → Backend/Frontend → PO. Horario de cobertura y guardias se acuerdan en el contrato.

### 9.7 Capacitación

- Material: [`docs/user-manual/`](../user-manual/README.md), 2 tomos/13 capítulos/186 capturas; guías de configuración y parametrización de cuentas; runbooks operativos.
- Sesiones por rol: administración (usuarios/roles, configuración, backups), ventas (cotización→pedido→entrega→FRV→cobro, y venta directa FVE; POS), compras (solicitud→pedido→recepción→FRC→pago, y compra directa FCP), inventario/producción, contabilidad/reportes.
- Práctica obligatoria en staging: cada usuario crea/consulta un documento real de su rol; cambiar contraseña; conocer el canal de soporte.
- Registro de asistencia y acta; entregar el manual y los runbooks al cliente.

### 9.8 Roles / RACI (resumen)

| Actividad | PO (cliente) | Consultor | TI Cliente | Contador | QA |
|---|---|---|---|---|---|
| Definir alcance, saldos y aceptar riesgos | **R** | C | I | C | I |
| Infraestructura, TLS, backups del host | A | C | **R** | I | I |
| Carga de datos y reconciliaciones | A | **R** | I | **R** (valida) | C |
| Seguridad y secretos | A | **R** | C | I | C |
| Gate final y smoke | I | C | I | I | **R** |
| Cutover / rollback | **A/R** (decisión) | **R** (ejecuta) | C | I | C |
| Capacitación y soporte | A | **R** | I | C | I |
| Backup offsite y custodia | A | C | **R** | I | I |

---

## 10. Riesgos y decisiones abiertas

### 10.1 Bloqueantes y riesgos de implantación

| # | Riesgo / decisión | Impacto | Mitigación / plan | Dueño | Estado |
|---|---|---|---|---|---|
| 1 | **Infra B**: sin servidor/DNS/ACME real | No hay producción B | Provisionar; staging con ACME real; validar 80/443; firewall | TI-B / Consultor | **Abierto** |
| 2 | **Infra A**: Railway 404 y facturación bloqueada; VM sin provisionar | No hay producción A | Decidir A1/A2; provisionar; verificar `/health` y TLS; cerrar diagnóstico | PO / TI-A / Consultor | **Abierto** |
| 3 | **Datos reales**: maestros/aperturas sin cargar; saldos solo stock | No se puede operar/cuadrar | Carga con runbook; decisión de apertura no-stock; validación del contador; actas | Contador / Consultor | **Abierto** |
| 4 | **Backup/DR**: sin offsite, sin cifrado, restore solo con demo | Pérdida de datos; RTO/RPO no creíbles | Offsite + cifrado + ensayo con datos reales; medir RTO; acta | TI-B / TI-A / Consultor | **Abierto** |
| 5 | **Secretos/config**: riesgo de reutilizar credenciales UAT; `SEED_EXAMPLE`; CORS/TLS | Acceso no autorizado; arranque fallido | Rotar; checklist §4.2/§7; validar `validate_env` y login | Consultor / TI | **Abierto** |
| 6 | **Gate final T1177/T1178** y smoke productivo | Regresión no detectada | **Gate final CERRADO en verde** (`154/154`, `921/0/60/0`, visual `57/57`; §12); falta el smoke productivo en staging (§8/§9) | QA / Root | **Gate cerrado**; smoke de staging **Abierto** |
| 7 | **Provisión `SEED_EXAMPLE=false`** no ejercitada | No hay vía para crear empresa real en B | Ensayar §3.1.1 en staging; documentar; decidir | Consultor / PO | **Abierto** |
| 8 | **ACME real** no probado | TLS de B podría fallar el día del corte | Staging con dominio real; `logs caddy`; plan B `internal`/proxy | TI-B / Consultor | **Abierto** |
| 9 | **Restore por tenant** inexistente; backup de instancia completa | Un restore revierte a todos; no se puede recuperar un solo tenant | A en instancia propia; coordinar ventana; decisión escrita; no prometer restore por tenant | PO / TI-A | **Decisión** |
| 10 | **Rendimiento real/WAN** no medido (solo local; 10 VUs) | Latencia distinta en producción; techo ~10–20 concurrentes | Medir en staging con red real; dimensionar `THROTTLE_*`; horario de corte; monitoreo | QA / Consultor | **Abierto** |
| 11 | **10 usuarios concurrentes** como límite medido; cuello CPU de un proceso | Si el cliente espera más, se degrada p95 | Comunicar el límite; escalar a multi-instancia (fuera de alcance) si se exige más | PO / Backend | **Decisión** |
| 12 | **Fiscal/contador**: IVA/IT/IUE/RC-IVA, retenciones, apertura, libros | Declaraciones incorrectas; diferencias | Validación del contador en staging; actas; revisión de reportes | Contador / PO | **Abierto** |
| 13 | **Hosting Railway** sin verificar `TRUST_PROXY`/IP real | Rate limit global o falsificable | Medir en staging; proxy; no activar a ciegas | Consultor / TI-A | **Abierto** |
| 14 | **`/metrics` y `/api-json` públicos en A**; **Vercel sin CSP/HSTS** | Reconocimiento; XSS con token en `sessionStorage` | Proxy/headers; CSP con nonce; decisión del PO | PO / TI-A | **Decisión** |
| 15 | **HA/DR de host único** en B | Caída del servidor = indisponibilidad | Restore desde offsite; RTO aceptado; no prometer HA | PO / TI-B | **Declarado** |
| 16 | **Capacitación y adopción** | Uso incorrecto; resistencia | Sesiones por rol; manual; práctica en staging; hypercare | Consultor / PO | **Abierto** |
| 17 | **Datos de ejemplo** en A (si `seedData=true`) | Maestros demo mezclados con reales | Revisar/renombrar/desactivar; acta; o `seedData=false` | Consultor / PO | **Decisión** |
| 18 | **Alias de diagnóstico bajo `/api/` en on-prem** (`/api/metrics`, `/api/api-json`, `/api/api-yaml`, `/api/api`): el bloqueo de `onprem/nginx.conf` no los cubría y `location /api/` los reenviaba al backend sin auth | P2 de reconocimiento: métricas (tenant/rutas/memoria/CPU) y spec OpenAPI; sin PII ni tokens | **Corregido `9c5f4cc6`**: `~*` + `^/api/(?:metrics|api-docs|api-json|api-yaml|api)(?:/|$)` antes de `location /api/`, `/api-yaml` directo incluido; 22 rutas + 47 bypass → 404 nginx (sin `X-Request-Id`), anclas legítimas (`/api/api-keys`) no bloqueadas, loopback 200; demo y TLS actualizados; `e2e-tls.mjs` paso 0 con 22 rutas | TI-B / Consultor | **Cerrado** (`9c5f4cc6`) |

### 10.2 Diferidos de producto (declarados; aceptar o planificar)

| # | Diferido | Impacto | Mitigación / workaround | Dueño | Decisión |
|---|---|---|---|---|---|
| 1 | **D-14**: factura 100 % acreditada queda `OPEN` | Estado/aging de factura final | Documentado y diferido; no bloquea la operación estándar, pero no usar ese estado como «saldo pendiente» en conciliaciones; aceptar o corregir antes del corte | PO / Contador | Aceptar o corregir antes del corte |
| 2 | **F1**: fallback `pct=5` en consulta de comisiones | Cálculo de comisión si falta configuración | Revisar planes; no usar el fallback como regla; corregir si el cliente usa comisiones | PO | Definir |
| 3 | **«Reversar» en UI** (backend listo) | Operación de reversa sin pantalla | Usar endpoint/rol autorizado; documentar; implementar en UI si se requiere | PO / Frontend | Aceptar o planificar |
| 4 | **R-04** en otras conversiones `createFrom*` (reglas SAVE/avisos) | Reglas/avisos no propagados en copias | Revisar caso a caso; `purchase-orders` ya corregido; resto declarado | PO / Backend | Aceptar o planificar |
| 5 | **«El condición de pago»** (`partners.service.ts:761`) | Texto/UX en socios | Cosmético; no afecta datos | PO / Frontend | Aceptar |
| 6 | **Saldos iniciales contables/socios**: solo stock | No migrar CxC/CxP/banco/patrimonio | Decisión §5.4; Opción 1/2/3 | PO / Contador | **Decisión** |
| 7 | **Service requests solo por tienda** | Sin alta interna | Fuera de alcance; usar tienda o proceso manual | PO | Aceptar |
| 8 | **E-commerce/SAP fuera de alcance** | Sin integración | Fuera de alcance; no prometer | PO | Aceptar |
| 9 | **IUE/RC-IVA declarativos** sin arrastres | Declaración manual | Contador revisa; reportes disponibles; mejora futura | PO / Contador | Aceptar |
| 10 | **Comisiones sin monto fijo/pago** | Cálculo/liquidación limitados | Revisar planes; no usar como nómina; mejora futura | PO | Aceptar o planificar |
| 11 | **Restore por tenant** inexistente | Ver §6.4 | Instancia dedicada; coordinación; no prometer | PO / TI-A | **Decisión** |
| 12 | **P1-06** (rol USER sobre-privilegiado) y **`settings:view`/`users:view`** | Matriz de permisos a definir; un USER podría ver/operar más de lo debido | Definir matriz mínima y AccessRoles por defecto antes de dar acceso a operadores; o aceptar con control de usuarios | PO / Backend | **Decisión** |
| 13 | **60 skipped E2E** | Cobertura incompleta en esos casos | Declarados; no bloquean el corte; revisar antes de release amplio | QA | Aceptar |
| 14 | **Storybook 3 altas dev-only** | Solo desarrollo | No afecta producción; actualizar en lote posterior | QA / Frontend | Aceptar |
| 15 | **CSP sin nonce** (B con `'unsafe-inline'`; A sin CSP) | XSS con token en `sessionStorage` | Añadir CSP/HSTS en A; migrar a nonce/hash como mejora; no usar `http://` | PO / TI-A | Aceptar o planificar |
| 16 | **ACME real no probado** | TLS B en riesgo | Staging real; plan B proxy/internal | Consultor / TI-B | **Bloqueante de GO** |
| 17 | **Dump sin cifrar** | Exposición si se filtra el backup | Cifrado `age`/GPG o volumen cifrado (§6.2) | TI / PO | **Decisión** |
| 18 | **Webhook billing sin firma, logout sin revocación, CSV injection, `@Body` sin DTO, SSE token, superadmin sin lockout** | P2/P3 de seguridad | Ver §7.1; aceptar por escrito o corregir en lote posterior | PO | Aceptar o planificar |
| 19 | **`apply-balance` vs `createOne`, `production-issues/receipts.create`, `commission-settlements`** | Bordes de concurrencia/negocio | No bloquean la operación estándar; documentar; corregir si aparecen | Backend / PO | Aceptar o planificar |
| 20 | **`ListUrlSync`** en listados fuera de `DocumentListBase` | Patrón latente de carrera de URL | No bloquea; corregir en lote posterior | Frontend / PO | Aceptar |

> **POS genérico estándar (seguimiento):** Fase 0 e **Incrementos 1.1 (Caja completa)**, **1.2-a (Post-venta financiera)**, **1.2-b (Post-venta física y reembolsos)**, **1.3-a (Cobro: crédito/fiado, cupo, override y QR)**, **1.3-b (Cliente y descuentos: alta rápida, tope de descuento, precio manual)** e **1.4 (Terminal con almacén/serie/formato, filtros del reporte y catálogo/backfill de roles)** implementados (2026-12-16/17; ver [`plan-pos-estandar.md`](plan-pos-estandar.md) §4.4/§8.2.1–§8.2.7 y ledger T1180–T1186); Fase 1 cerrada (acta §8.4, T1187); Fase 2: plan y orden aprobados en [`plan-pos-fase2.md`](plan-pos-fase2.md); habilitadores 2.0 (T1188), Incremento 2.1 «Venta en espera» (T1189) e Incremento 2.2 «Pedido y cotización desde el POS» (T1190) e Incremento 2.3 «Propinas» (T1191) e Incremento 2.4 «Impresión y cajón» (T1192) e Incremento 2.5 «Lealtad, cupones y regalos» (T1193) e Incremento 2.6 «Delivery» (T1194) e Incremento 2.7 «Cobro multi-moneda y caja por moneda» (T1195) e Incremento 2.9 «Offline / contingencia» (T1196) e Incremento 2.7-b «Facturación en moneda extranjera» (T1197) e Incremento 2.6-b «Delivery avanzado» (T1198) implementados; 2.8 y 2.10 planificados (2.8 QR y apps de delivery integradas, pendientes de proveedor).

---

## 11. Cronograma propuesto

**Supuestos:** GO de infraestructura y datos; disponibilidad del cliente y del contador; fechas tentativas sujetas a la agenda del cliente y a los feriados de fin de año. La semana 1 prepara; la semana 2 abre la marcha blanca con B y luego A.

| Semana | Día | Hito | Contenido | Criterio de salida |
|---|---|---|---|---|
| **1** | D1 (2026-12-17) | **Kick-off y accesos** | Confirmar PO, responsables, ventana; accesos a servidor/DNS/BD/Railway/Vercel; abrir staging | Checklist §4 con dueños y fechas |
| 1 | D2–D3 | **Staging B + ACME real** | Servidor staging, DNS, `install.sh --tls=acme`, provisión `SEED_EXAMPLE=false`, verificación TLS | ACME emitido; smoke 1–5, 11–18 en verde |
| 1 | D2–D3 | **Staging A** | Backend+BD+frontend staging (A1/A2), tenant(s), variables, `FRONTEND_URL`, backup | `/health` 200; login; consola; aislamiento |
| 1 | D3–D4 | **Carga de datos** | Maestros y aperturas según §5; reconciliaciones; correcciones; acta | Conteos y reconciliaciones al centavo; acta de datos firmada |
| 1 | D4–D5 | **DR y seguridad** | Backup offsite + cifrado + restore con datos reales; rate limit/lockout; smoke de staging | RTO/RPO medidos; acta; smoke de staging en verde (gate final ya cerrado en T1178) |
| 1 | D5 | **GO/NO-GO** | Revisión de checklist; aceptación de riesgos; firmas; comunicación | Acta GO firmada; NO-GO documentado si falta algo |
| **2** | D6 (2026-12-28, tentativo) | **Cutover B** | Backup pre-cutover; `update.sh`/migraciones; carga final; smoke; apertura | Smoke post-cutover verde; usuarios operando |
| 2 | D6–D10 | **Marcha blanca B** | Acompañamiento; revisión diaria de cuadratura, backups y errores | 5 días sin P0/P1; backups verificados |
| 2 | D10–D11 | **Cutover A** (si B cerró OK) | Deploy/verificación; provisión; carga final; smoke; apertura | Smoke verde; consola; backup |
| 2 | D11–D15 | **Marcha blanca A + hypercare** | Acompañamiento; cierre de actas; hypercare 2 semanas | 5 días sin P0/P1; acta de cierre |

**Hitos y criterios de salida:**

| Hito | Criterio de salida |
|---|---|
| M0 — GO/NO-GO | Checklist §4 completa y firmada; bloqueantes 1–5 cerrados (el 5 ya tiene gate final en verde; falta el smoke de staging); acta |
| M1 — Staging B | ACME real emitido; provisión `SEED_EXAMPLE=false` resuelta; smoke y DR verdes |
| M2 — Staging A | Backend/BD/frontend vivos; login y consola; aislamiento; diagnóstico cerrado; backup/restore |
| M3 — Datos | Actas de datos firmadas; reconciliaciones §5.5; apertura no-stock decidida |
| M4 — DR | Restore con datos reales medido; RTO/RPO aceptados; offsite y cifrado operativos |
| M5 — Cutover B | Smoke post-cutover; backup pre-cutover y offsite; usuarios dentro |
| M6 — Cutover A | Ídem A; consola superadmin; tenant(s) reales |
| M7 — Cierre | Marcha blanca de ambos sin P0/P1; actas de cierre; hypercare activo |

> Si el GO no se alcanza en la semana 1, **no se corre el cutover**: se reprograma. La marcha blanca no se inicia "a medias" con datos o backups sin firmar.

---

## 12. Resultados del gate final (2026-12-16)

**Estado: CERRADO EN VERDE.** Commits del gate: backend `6b6bb002` (origin = deploy), frontend `9c5f4cc6` (origin; producto `6aa7e277` + nginx `e3280495`); raíz `b7301b2` + los documentos de este plan. Evidencia: `%TEMP%\regresion-e2e3\`, `%TEMP%\regresion-fe3\` y `erp-frontend/test-results/regresion-fe3/`.

| Corrida | Comando | Árbol | Resultado | Duración | Log |
|---|---|---|---|---|---|
| **E2E backend completa** | `npm run test:e2e` (`erp_test`) | `6b6bb002` | **154 suites: 154 passed / 0 failed · 937 tests: 937 passed / 0 failed** (exit 0; huella `erp_test` restaurada por spec) | **6.809 s ≈ 1 h 53 min** | `%TEMP%\regresion-e2e3\e2e-full.log` |
| **Funcional frontend completa** | `npm run e2e:functional` (`erp_test`, `chromium`, 1 worker) | `9c5f4cc6` | **981 tests: 921 passed / 0 failed / 60 skipped / 0 did not run** (exit 0; `erp_test` restaurada huella `ef2c9a542de4`, 209 tablas) | **4.214,5 s = 1 h 10 min 14,5 s** | `%TEMP%\regresion-fe3\funcional.log` |
| **Visual frontend** | `npm run e2e:visual` | `9c5f4cc6` | **57 passed / 0 failed** (56 baselines, 0 diffs, ninguno regenerado; seed `c20ba430-213`) | **963,2 s = 16 min 3,2 s** | `%TEMP%\regresion-fe3\visual.log` |

**Notas**:
- **Backend**: la corrida previa (T1175, `c6c7ed60`) fue 153/154 y 930/937; su único rojo (`document-copy-purchases` 7/14, tasa de copia) era del **arnés** y se corrigió en `6b6bb002` (solo spec; 14/14 y verde con `TZ=UTC`/La Paz; 6 suites/34 relacionadas). En la corrida final el caso pasó a la primera y no hubo ningún `FAIL`.
- **Frontend**: la corrida previa (T1175, `1ad2d18f`) fue 919/1/60/0; su único rojo (`anulacion-composicion-factura-ui:873`, nodo ANUV) resultó ser una **carrera real de producto** (el `replaceState` del filtro a los 350 ms cancelaba la navegación); se corrigió en `6aa7e277` (`DocumentListBase`: `canApplyDeferredSearch` exige `getCurrentNavigation() === null` y estar en `listPath`), con 4 unitarios y regresión E2E (4/4 rojo → ×15 verde). En la corrida final pasaron **tanto el caso previo como la regresión nueva**; el `+1` de tests (980→981) es la regresión nueva.
- **No se re-corrió**: `e2e:mobile` (último verde 91/0/6 en T1173; sin cambio visual después), `e2e:functional:all-browsers`, `e2e:ssr`, `e2e:perf`. Los **60 skipped** son los mismos de la referencia y no se auditaron uno a uno.
- **Servicios al cierre**: UAT `:3000` (health 200, login `admin/admin123` 201) y `:4200` (200) restaurados; on-premise demo `:4300` y TLS `:8443` healthy (7 contenedores; Caddy sin recrear); `erp_db`/`erp_uat2` con huellas idénticas; `erp_test` restaurada por el arnés; `:3100` sin uso; sin huérfanos.
- **Conclusión del gate**: el bloqueante 5 queda **cerrado en su parte de calidad/gate final**; el **smoke productivo en staging** (§8) sigue siendo requisito del GO y depende de los bloqueantes 1–4 (infraestructura, datos, DR, secretos).

---

## 13. Anexos

### Anexo A — Acta de GO/NO-GO y firmas

**Cliente:** ☐ A (multi-tenant)  ☐ B (on-premise)  **Fecha:** ____________  **Entorno:** ☐ staging  ☐ producción

| # | Verificación consolidada | Sí | No | Evidencia |
|---|---|---|---|---|
| 1 | Infraestructura viva: backend `/health` 200, frontend login, TLS válido, firewall 80/443 | ☐ | ☐ | |
| 2 | `/metrics`, `/api-json`, `/api-docs` y alias bajo `/api/` cerrados en público (o decisión escrita para A) | ☐ | ☐ | |
| 3 | Secretos rotados; sin `admin123`/`superadmin123`; superadmin B deshabilitado; A restringido | ☐ | ☐ | |
| 4 | Primer acceso obligatorio, política de contraseña, bloqueo 423 y rate limit 429 verificados | ☐ | ☐ | |
| 5 | `SEED_EXAMPLE=false` en B con datos reales; maestros de ejemplo retirados/aceptados | ☐ | ☐ | |
| 6 | Datos reales cargados; actas de datos firmadas (PO, contador, consultor) | ☐ | ☐ | |
| 7 | Reconciliaciones: D=H, TB/BG/ER, kardex vs stock, CxC/CxP, IVA/retenciones | ☐ | ☐ | |
| 8 | Apertura no-stock decidida y documentada (§5.4) | ☐ | ☐ | |
| 9 | Backup pre-cutover verificado; offsite + cifrado operativos | ☐ | ☐ | |
| 10 | Restore ensayado con datos reales; RTO/RPO medidos y aceptados | ☐ | ☐ | |
| 11 | T1177 completo sin rojos no explicados; smoke de staging y producción verde | ☐ | ☐ | |
| 12 | Usuarios reales creados y capacitados; manual entregado; canal de soporte activo | ☐ | ☐ | |
| 13 | Rollback probado (imagen anterior/restore/Vercel) y plan de comunicación listo | ☐ | ☐ | |
| 14 | Riesgos, diferidos y decisiones de §10 aceptados por el PO | ☐ | ☐ | |

**Decisión:** ☐ **GO** (iniciar cutover)  ☐ **NO-GO** (motivos: __________________________________________)

**Firmas:**

| Rol | Nombre | Firma | Fecha |
|---|---|---|---|
| PO / representante del cliente | | | |
| Contador / responsable fiscal | | | |
| TI del cliente | | | |
| Consultor ERP | | | |

### Anexo B — Comandos y URLs de referencia

| Recurso | Valor |
|---|---|
| UAT local | `http://localhost:4200` · API `http://localhost:3000` · BD `erp_uat2` |
| On-premise demo | `http://localhost:4300` (stack `erp-onprem`; admin/admin123 **solo demo**) |
| On-premise TLS local | `https://localhost:8443` (stack `erp-onprem-tls`; redirect `:8080`; credenciales **solo demo**) |
| On-premise loopback | frontend `127.0.0.1:4300` · backend `127.0.0.1:3200` · DB `127.0.0.1:55432` |
| On-premise backup/restore/update | [`runbook-onpremise.md`](runbook-onpremise.md) §5–§7 |
| On-premise TLS/ACME/operación | [`deploy/on-premise/README.md`](../../deploy/on-premise/README.md) §6, §9, §10 |
| Alta/operación de A | [`runbook-cliente-a-multitenant.md`](runbook-cliente-a-multitenant.md) |
| Carga de datos | [`runbook-importacion-datos-clientes.md`](runbook-importacion-datos-clientes.md) |
| Plantillas | [`plan-carga-datos-plantillas.md`](plan-carga-datos-plantillas.md) |
| Seguridad | [`informe-seguridad.md`](informe-seguridad.md) |
| Carga/concurrencia | [`informe-carga.md`](informe-carga.md) |
| Batería y re-verificación | [`plan-erp-confianza-cumplimiento-escala.md`](plan-erp-confianza-cumplimiento-escala.md) |
| Manual de usuario | [`docs/user-manual/README.md`](../user-manual/README.md) |
| Configuración y cuentas | [`guia-implementacion-configuracion.md`](../guides/guia-implementacion-configuracion.md) · [`guia-parametrizacion-cuentas.md`](../guides/guia-parametrizacion-cuentas.md) |
| Histórico de despliegue | [`runbook-go-live.md`](runbook-go-live.md) (histórico, 2026-09-05) |

### Anexo C — Documentos que este plan reemplaza o complementa

- **Reemplaza como guía vigente de go-live:** [`runbook-go-live.md`](runbook-go-live.md) (histórico). No se borra su contenido; se le agregó un banner al inicio.
- **Complementa:** [`runbook-onpremise.md`](runbook-onpremise.md) (comandos y operación de B), [`runbook-cliente-a-multitenant.md`](runbook-cliente-a-multitenant.md) (alta y operación de A), [`runbook-importacion-datos-clientes.md`](runbook-importacion-datos-clientes.md) (carga real), [`plan-carga-datos-plantillas.md`](plan-carga-datos-plantillas.md) (diseño de plantillas).
- **Evidencia de base:** `AUDIT.md` T1158–T1176, [`informe-seguridad.md`](informe-seguridad.md), [`informe-carga.md`](informe-carga.md), [`EVIDENCIA-FINAL-ONPREM.md`](../../deploy/on-premise/EVIDENCIA-FINAL-ONPREM.md), [`EVIDENCIA-TLS.md`](../../deploy/on-premise/EVIDENCIA-TLS.md), [`EVIDENCIA-INSTALACION.md`](../../deploy/on-premise/EVIDENCIA-INSTALACION.md).

### Anexo D — Verificación de fuentes (2026-12-16)

Lo afirmado en este plan y en el runbook de importación se contrastó con:

- **Código backend:** `items/item-import-template.ts` (46 columnas propias + 15 cuentas; stock inicial 8), `partners/partner-import-template.ts` (36 + 10), `accounts/account-import-template.ts` (16), `tax-indicators/tax-indicator-import-template.ts` (12), `item-groups/item-group-import-template.ts` (4 + 20), `uoms/uom-import-template.ts` (4), `price-lists/price-list-import-template.ts` (11); controladores y servicios de bulk-import (permisos `*:create`, upsert, jerarquía de cuentas, `dryRun` de socios); `common/bulk-import-http.util.ts` (10.000 filas), `common/multer-options.ts` (5 MB, MIME), `common/import-workbook.util.ts` (1.000 filas, `EJEMPLO:`), `common/bulk-import.service.ts`, `common/journal-entry-scope.ts`, `opening-balances/opening-balances.util.ts`, `items/items.service.ts` (`KARDEX_IN_TYPES`, `bulkImportStock`, `_todayInput`), `prisma/schema.prisma` (tablas/campos de los SQL), `tenants/dto/create-tenant.dto.ts`, `tenants/tenant.service.ts`, `common/env-validation.util.ts`, `main.ts`.
- **Código frontend:** `routes/settings-admin.routes.ts` (ruta `bulk-upload`), `app.routes.ts` (montaje en raíz), `core/layout/sidebar/sidebar.config.ts` (menú Carga Masiva), `pages/bulk-upload/*` y `shared/bulk-upload/*` (títulos, columnas, dry-run, límites), `environments/environment.prod.ts` (Railway), `environments/environment.onprem.ts` (`/api`), `vercel.json` (rewrites sin cabeceras), `onprem/nginx.conf` (bloqueo de diagnóstico y `location /api/`; hallazgo §10.1 #18).
- **Documentación y evidencia:** `runbook-onpremise.md`, `runbook-cliente-a-multitenant.md`, `plan-carga-datos-plantillas.md`, `informe-seguridad.md`, `informe-carga.md`, `plan-erp-confianza-cumplimiento-escala.md`, `AUDIT.md` T1158–T1176, `deploy/on-premise/README.md`, `EVIDENCIA-INSTALACION.md`, `EVIDENCIA-TLS.md`, `EVIDENCIA-FINAL-ONPREM.md`, `docs/user-manual/README.md`, `docs/guides/guia-implementacion-configuracion.md`, `guia-parametrizacion-cuentas.md`.
- **Sondas de solo lectura:** `GET https://backend-erp-production-5c3b.up.railway.app/health` → **404** y `/` → **404**; `GET https://erp-frontend-gules.vercel.app/` → **200**. Los puertos locales (`:3000`, `:4200`, `:4300`, `:8443`) no respondieron en la sesión de redacción (código `000`), así que no se usaron como evidencia viva; las cifras de UAT/on-premise provienen de los runbooks y de la evidencia citada.
- **Git:** `backend-erp` `6b6bb002` (`main`), `erp-frontend` `6aa7e277` (`main`), raíz `b7301b2` (`master`), árboles anidados limpios. No se tocaron bases, servicios ni código de producto.

---

*Plan redactado el 2026-12-16. No modifica código ni infraestructura; toda afirmación sobre producto se verificó contra el árbol en los commits de §2. Lo marcado como propuesta, estimación o decisión pendiente requiere aprobación del usuario antes del corte.*
