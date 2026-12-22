# T1218 — Certificación integral del ERP desde cero: matriz de cobertura, plan de corrida y resultados

> **Fecha:** 2026-12-21 (America/La_Paz) · **Dueño del plan:** `cert-coverage` (task-128) ·
> **Estado: plan ejecutado** — la corrida T1218 se hizo el 2026-12-21/22 y sus resultados medidos
> están en **§8** (escrita por `docs-t1218`, task-132). El diseño original (secciones 0–7) se conserva
> como histórico; donde decía «no ejecutado», «en curso» o «por publicar», el veredicto vigente es §8.
>
> **Qué es.** El diseño honesto y ejecutable para certificar el ERP como se implanta de verdad: un
> tenant **vacío**, configurado por el **Centro de Configuración**, y después operado en ventas,
> POS, compras locales, importación, inventario/costos/lotes/series, contabilidad, impuestos,
> reportes, cierre e inmutabilidad, **cuadrando contable e inventario**.
>
> **Insumos leídos (2026-12-21):** `docs/plans/recorrido-humano-desde-cero.md`,
> `docs/plans/plan-onboarding-centro.md`, `docs/user-manual/02-centro-de-configuracion.md`,
> `docs/guides/guia-implementacion-configuracion.md`, `docs/guides/guia-parametrizacion-cuentas.md`
> §2/§9/§10, manuales `03`, `07`, `11` (y estructura de `06`, `08`, `10`),
> `erp-frontend/e2e/recorrido-humano-desde-cero.spec.ts` (2.317 líneas) y las specs Playwright
> citadas en la matriz; los 194 `backend-erp/test/*.e2e-spec.ts`; `AUDIT.md` T1215–T1217;
> `docs/plans/plan-parametrizacion-contable.md` §10.10; el arnés
> (`playwright.config.ts`, `playwright.functional.config.ts`, `e2e/harness/*`) y los artefactos de
> análisis de los lanes hermanos en `%TEMP%\purchase-audit-fase2\t1218-*`.
>
> **No ejecuté suites ni toqué `erp_test` ni `erp_db`.** La única escritura en el repo es este
> archivo. Las cifras de abajo son **medidas** (con su comando/fuente) o **declaradas como
> proyección**; ninguna se presenta como resultado de una corrida que no ocurrió.
>
> **Nota de ejecución (2026-12-22).** El párrafo anterior describe la redacción original del plan
> (por `cert-coverage`, antes de correr nada). La ejecución T1218 sí corrió suites sobre `erp_test`
> y dejó la evidencia en `%TEMP%\purchase-audit-fase2\`; ver **§8**.

---

## 0. Resumen ejecutivo

> **Actualización T1218 (2026-12-22) — leer §8 como veredicto.** El resumen de abajo es la foto al
> abrir la corrida. Tras ejecutarla: from-zero intento 2 **14/14** y run retenido **14/14** (el
> intento 1 fue un 429 de entorno); bloque UI avanzado **15/15** tras corregir 3 specs; invariantes
> sobre el tenant from-zero 218 **17 PASS · 4 FAIL · 7 NA** = 1 defecto real corregido (T15, cobro
> POS con `branchId` NULL) + 2 falsos positivos del script (I04, T02) + 1 escenario (I02, seguimiento
> no configurado); Fase E: **Vercel sirve T1217**, **backend Railway no verificable** (404 fallback,
> CLI sin sesión); la unión E2E backend de 63 suites / 599 tests **cerró en verde: 63/63 suites
> PASS · 599/599 tests PASS** (3.222,1 s; F4 corregido y re-corrido 4/4 PASS).

1. **Lo que sí existe y es sólido.** Backend unitario T1217: **438 suites / 6.141 tests PASS**
   (pre-push, `root-be-push-t1217.log`, 174,43 s). Karma del frontend: **5.802 SUCCESS**. Hay **194**
   specs E2E de backend y **189** archivos spec de Playwright. La spec from-zero (`15` tests,
   `erp_test`, tenant `seedData:false`) recorre **por la interfaz** el alta vacía, maestros base,
   perfil, tasa, plan de cuentas, gestión/períodos, series, socios y artículos (M0–M7).
2. **Lo que NO existe todavía: la prueba que el usuario pidió.** En la propia spec from-zero,
   **a partir de M7b (línea 1050) no hay ninguna interacción `page.*`**: 18 escrituras por API
   (`apiSendTenant`) y verificaciones por API cubren M7b–M13 (niveles de cuenta, compra, salida/
   ajuste/traspaso, venta, lote/serie, comisión, POS y cierre). El plan from-zero dice «solo la
   interfaz; la API solo para verificar» (`recorrido-humano-desde-cero.md:24`): **eso ya no es lo
   que hace la spec** y hay que corregir el texto o la spec. Además el POS de M13 se crea y cierra
   por API, no por la pantalla del POS.
   **Actualización T1218:** la Fase A se ejecutó en verde (14/14 con `--no-deps`); el alcance real
   (UI M0–M7; M7b–M13 API; 18 `apiSendTenant`) quedó documentado en §8.2 y en la nota T1218 de
   `docs/plans/recorrido-humano-desde-cero.md`.
3. **El «desde cero» operativo no está cubierto.** Todo el resto de la operación (cotización→pedido→
   reserva→entrega→factura→cobro, NC/devolución, descuentos, multipago, multi-moneda, importación
   con FRC/FCP/PDE/clearing/provisión/variación, G2, producción, conteos, cierre/reoporte, bancos,
   retenciones, POS offline/lealtad/delivery/multimoneda/impresión) corre sobre el tenant
   **sembrado `default`** (seed + `opening:apply --slug default`), nunca sobre un tenant vacío.
4. **La última corrida completa del E2E backend es del 2026-12-16** (154 suites / 937 tests /
   6.768 s, verde). Hoy hay 194 specs y ~1.523 declaraciones `it/test` (estático): la proyección
   de `cert-flows` (`t1218-flows-map.md` §0/§2; `t1218-projection.txt`) es **132–192 min**
   (planificar 2 h 12 – 3 h 12; reservar 3 h 30). **No hay que prometer una corrida completa
   dentro de una ventana corta**: por flujos, sí (los 10 subconjuntos mínimos suman ≈47 min,
   `t1218-flows-map.md` §4.2). **T1218** corrió una unión de **63 suites / 599 tests** (los 10
   mínimos + 4 extras; `t1218-backend-min-list.json`), **cerrada en verde: 63/63 suites y 599/599
   tests PASS** (3.222,1 s de Jest = 53m42s; `t1218-backend-e2e-min-informe.md`); la suite completa
   (194 specs) sigue sin correrse (ver §8.4/§8.7).
5. **La corrida from-zero lanzada hoy (intento 1) falló por entorno, no por producto:**
   `%TEMP%\purchase-audit-fase2\t1218-humano-desde-cero-1.log` → `1 passed (7.2m)` / `13 did not
   run` (L2744–2745); el fallo es `429 TOO_MANY_REQUESTS` en `loginTemporal` del `beforeAll` de
   M0–M1 (L2704–2707) porque `auth.setup` (dependencia del proyecto `chromium`) consume el cupo de
   **5 logins/min por IP** (`auth.controller.ts:53`). El arnés restauró `erp_test` (huella
   `bb94aeafd2d2`, 230 tablas, L2740–2741). Mitigación: `--no-deps` y/o esperar ≥ 60 s (detalle en
   §2.4). **Resuelto:** intento 2 con `--no-deps` → **14 passed (9.9m)**
   (`t1218-humano-desde-cero-2.log`); tercer run retenido → **14 passed (9.3m)**
   (`t1218-fromzero-retain.log`); la causa fue entorno (429), no producto. Detalle en §8.2.
6. **Instrumentos independientes ya listos:** `audit:reconcile` (R1–R6), `audit:invariants`
   (INVENTARIO, CxC/CxP, CONTABILIDAD, CADENAS), `audit:independent` (6 frentes con SQL directo y
   solo lectura), `audit:tracking`, `audit:flows`, `audit:series-gaps`, y la pantalla
   `/tenant-health` (`GET /tenant-health`). **Pero** la identidad «GL de inventario = Σ stock ×
   avgCost», «GL COGS = Σ salidas valorizadas», «GL clearing/provisión = saldo del informe» y
   «libros de IVA/retenciones = mayor» **no** las comprueba ninguno hoy: son la propuesta nueva de
   la Fase D (coordinada con `cert-invariants`, task-129). Se implementaron como **borrador fuera
   del repo** (`t1218-invariants-check.mjs`, sólo lectura) y se corrieron en Fase D; resultado en
   §8.4. **No están versionadas**: el repo sigue sin el instrumento.
7. **La corrida T1218 tiene que ser por fases y con evidencia por archivo**: Fase 0 (preparar y
   arreglar el arranque), Fase A (from-zero M0–M13), Fase B (escenario profundo nuevo), Fase C
   (backend E2E por flujos), Fase D (invariantes independientes + inmutabilidad sobre un tenant
   persistente), Fase E (Railway/UAT solo lectura). Orden y presupuesto en §4.

---

## 1. Objetivo, alcance y qué significa «exhaustivo»

### 1.1 Objetivo

Producir evidencia **reproducible y verificable** de que un tenant que nace vacío puede:

1. configurarse y parametrizarse por el **Centro de Configuración** y las pantallas de maestros/
   contabilidad (sin escrituras manuales a la BD);
2. operar los flujos pedidos (ventas, POS, compras locales, importación, inventario/costos/lotes/
   series, contabilidad/impuestos/reportes) **por la interfaz** donde el humano los opera y por
   API/BD solo para verificar;
3. terminar con las **identidades de cuadre** cumpliéndose (partida doble, balance, stock=kardex,
   CxC/CxP, impuestos, clearing/provisión, etc.);
4. y comportarse **inmutable y segura** ante documento confirmado, anulación, período cerrado,
   numeración, idempotencia, concurrencia, multi-tenant/sucursal y auditoría.

### 1.2 Qué significa «exhaustivo» aquí (y qué no)

**«Exhaustivo» = matriz de riesgo con evidencia**, no «haber ejecutado todo». En concreto:

- Cada requisito del usuario aparece en la **matriz de §3** con su cobertura actual, su hueco, la
  prueba propuesta y la prioridad. **Un requisito sin prueba ejecutada se declara como no cubierto**
  (no se infiere de un test vecino).
- La cobertura se clasifica por **tipo de evidencia**: `UI` (Playwright por pantalla, con captura o
  aserción de UI), `API` (backend E2E o verificación HTTP), `BD` (SQL/script independiente de solo
  lectura), `Unidad` (Jest/Karma). Un `API` verde **no** cubre que la pantalla funcione; un `UI`
  verde **no** cubre el invariante contable.
- Se cubren los caminos felices de cada dominio pedido y los **bordes de riesgo** (período cerrado,
  documento confirmado, anulación, concurrencia, aislamiento, numeración, redondeo/centavo).
- **No es exhaustivo en sentido de prueba formal**: no hay demostración de ausencia de defectos, ni
  cobertura de combinaciones factoriales, ni de todos los datos posibles.

**Lo que NO se puede prometer** (declararlo en el reporte final):

- **Cobertura 100 %** del producto; ni que «todo esté probado». Se promete **esta matriz** con su
  estado real y los huecos declarados.
- **Aceptación fiscal/legal**: el ERP no sustituye la revisión del contador ni la normativa SIN/
  SIAT vigente; los importes de los escenarios son de prueba en BOB/USD con tasa cargada.
- **Integraciones reales**: pasarela de pago (QR solo con referencia manual), impresoras/cajón
  físicos (el agente se prueba en *dry-run*), bancos (conciliación por archivo/CSV, no *online*),
  tienda online (solo lo que cubran `storefront-channel`/`web-orders`), correo/SMS, backups.
- **Rendimiento/carga/seguridad ofensiva**: `perf:k6` y `pentest:ligero` son otra cosa; no se
  re-ejecutan como parte de esta certificación salvo que el lead lo pida.
- **Migración de datos reales** de un cliente: se certifica el ERP **desde cero**; la importación
  masiva existe por endpoints/plantillas, pero no es el objeto de esta corrida.
- **Regresión total**: 194 suites backend (132–192 min por proyección de `cert-flows`; reservar
  3 h 30) y la suite funcional Playwright completa (≈981 tests; 1–1,5 h más el arranque, según
  `t1218-flows-map.md` §5) pueden no caber; se corre un **subconjunto priorizado por flujos** y
  se dice exactamente qué quedó fuera.
- **Datos reales de UAT/on-prem/Railway**: solo lectura; **nada destructivo** sin decisión del
  usuario. Que UAT/on-prem estén desplegados y sanos (AUDIT T1217) no es «certificación de negocio».

### 1.3 Criterio de terminado (DoD) de T1218

> **Estado al cierre T1218 (2026-12-22 00:15):** `[x]` = cumplido con la evidencia de §8; `[ ]` =
> no cumplido o sólo parcial (se indica en la nota). La certificación es **parcial y con huecos
> declarados**: ver §8.7.

- [ ] **E1. From-zero UI M0–M13 en verde** sobre `erp_test` con `--no-deps` (o espera ≥ 60 s), log
      íntegro en `%TEMP%\purchase-audit-fase2\`, capturas persistidas, 0 errores de consola salvo
      `/alerts/evaluate`, y `Σdebe=Σhaber` del balance de comprobación verificado por API (M13).
      **T1218: parcial** — 14/14 con `--no-deps` (intento 2, 9.9 min; run retenido, 9.3 min); Σdebe=Σhaber =
      **1.258,48** en 16 cuentas. **No cumplido:** capturas no persistidas al cierre
      (`erp-frontend/test-results/recorrido-humano/` no existe); la aserción de consola sólo cubre
      M0–M1; la spec es UI sólo M0–M7 (M7b–M13 por API). Ver §8.2.
- [ ] **E2. Escenario profundo nuevo** (al menos: compra→pago y venta→cobro **por UI** en tenant
      from-zero, NC/devolución, POS por UI con lote/serie y cierre; y el circuito de importación
      T1216/T1217 por UI) ejecutado **o** declarado como hueco con su razón.
      **T1218:** NO ejecutado; Fase B no se implementó (declarado en §8.7).
- [x] **E3. Regresión backend por flujos**: subconjuntos C1–C4 (o los 10 mínimos de
      `t1218-flows-map.md` §4.2) ejecutados con
      `node …/jest.js --config ./test/jest-e2e.json --runTestsByPath …`; resultado por suite
      y por test, con log; cualquier fallo aislado y declarado (producto vs entorno).
      **T1218:** por flujos — unión de **63 suites / 599 tests** (10 mínimos + 4 extras):
      **63/63 suites PASS · 599/599 tests PASS** (3.222,1 s; bloque 62 PASS/1 FAIL + rerun F4 4/4
      PASS); la suite completa (194 specs) no se corrió. Ver §8.4.
- [ ] **E4. Invariantes independientes** sobre un tenant **persistente** (no efímero): `audit:invariants`,
      `audit:independent`, `audit:reconcile`, `audit:tracking`, `audit:series-gaps` con salida
      pegada; más las identidades nuevas de §5.2 con su SQL/script.
      **T1218: parcial** — hecho sobre el tenant retenido 218 con la batería nueva (17 PASS · 4 FAIL · 7 NA);
      `audit:invariants`/`independent`/`reconcile`/`tracking`/`series-gaps` NO se corrieron en ese
      tenant (el script nuevo los sustituye); el script es borrador fuera del repo. Ver §8.4.
- [ ] **E5. Inmutabilidad y bordes**: documento confirmado no editable (4xx + sin cambio en BD),
      anulación con motivo + reversa + auditoría, período cerrado → 409 `PERIOD_CLOSED`, numeración
      bajo concurrencia, aislamiento multi-tenant/sucursal, idempotencia.
      **T1218:** parcial — C07 (heurística `updatedAt≈createdAt`), snapshot-diff y T12–T14; no se
      hizo el `PATCH`/`DELETE` → 4xx con `SELECT` antes/después ni anulación de documento en el
      tenant from-zero. Ver §8.7.
- [ ] **E6. Railway/producción (solo lectura)**: `/health` 200 `prisma: up`, contrato de error
      (`code` + `requestId`), huella de versión del build desplegado y OpenAPI canónico contra el
      build local del mismo commit; sin reset ni mutaciones de negocio.
      **T1218:** NO cumplido — Vercel sirve T1217 (200); backend Railway `/health`, `/health/live`,
      `/api-json` → **404 con `x-railway-fallback: true`**; `railway whoami` → Unauthorized. Sin
      OpenAPI ni build productivo que comparar. Ver §8.5.
- [x] **E7. Reporte final** que cite solo logs existentes (ruta + hora + SHA + base + tenant) y
      liste en su propia sección **lo no cubierto**.
      **T1218:** §8 + fila T1218 de `AUDIT.md`; placeholders `PENDIENTE_*` se reemplazan al cierre.

---

## 2. Entornos, datos y reglas de evidencia

### 2.1 Mapa de entornos

| Entorno | Base / datos | Para qué sirve | Límite / riesgo |
|---|---|---|---|
| **From-zero vía arnés (`erp_test`)** | `erp_test` reseteada por el arnés; tenant creado con `seedData:false` por `POST /tenants` (`humano-…`); `prisma db seed` y `opening:apply --slug default` solo siembran el tenant `default` (no el from-zero) | Fase A/B: configuración y operación desde vacío | El `globalSetup` **vuelca** `erp_test` (post-seed) y `globalTeardown` **restaura** (huella verificada). **El tenant from-zero y todo lo creado desaparece al terminar**; la evidencia durable es log/capturas. El arnés **aborta** si la URL resuelta no es exactamente `erp_test` (`e2e/harness/test-database-url.cjs`). **T1218:** el tenant 218 se retuvo con `e2e-cert-retain.config.ts` (run 3 sin teardown) para auditarlo y luego se restauró `erp_test`; **las capturas no quedaron persistidas** (§8.2/§8.7) |
| **Tenant `default` sembrado (vía arnés)** | `prisma db seed` + `opening:apply --slug default`: maestros, plan, gestión, series, **apertura contabilizada** (en la corrida T1217: 192 pares / 3.085 u / importe 4.123.965 / ASI-000021) | La mayoría de las specs Playwright (`sales-full-journey-ui`, `pos-*`, `inventory-operations-ui`, etc.) y casi todos los E2E backend | No es «desde cero»: da por hecha la configuración y la apertura. Un verde aquí no prueba el camino de un cliente nuevo |
| **Tenant `E2E Comercial`** | Lo crea `e2e/helpers/ensure-commercial-tenant.ts` **con maestros sembrados** y `accountingEnabled=false` | `banking-reconciliation-commercial.spec.ts` | No es un comercial desde vacío: nace sembrado y sin contabilidad |
| **Base dedicada de certificación (propuesta `erp_cert`)** | Base propia (p. ej. `erp_cert`) migrada con `prisma migrate deploy`, tenant `seedData:false`; API en puerto alterno (p. ej. 3100) y FE en 4400 | Fase D: dejar el tenant from-zero **persistente**, correr auditorías independientes después del E2E y repetir la corrida sin restaurar | **No existe hoy**: el arnés exige `erp_test`. **T1218 no creó `erp_cert`**: retuvo el tenant 218 con `e2e-cert-retain.config.ts` (run sin teardown) sobre `erp_test`, lo auditó y lo restauró; `erp_certificacion` fue sólo un clon de diagnóstico de `erp_db` (no la base de la corrida). No usar 3000/4200/4300/8443 |
| **UAT `erp_uat2`** | 140 migraciones finalizadas + 1 `rolled_back` histórica (141 filas), 230 tablas; datos manuales | Smoke de lectura; no se limpia ni se resetea | Cualquier mutación de negocio o reset requiere decisión del usuario |
| **On-prem demo (`:4300`, b.42) y TLS (`:8443`, b.43)** | Migración 140/140 (T1217) | Evidencia de despliegue, no de negocio | Solo lectura; credenciales por defecto no válidas en TLS ⇒ sin smoke autenticado |
| **`erp_db`** | **120 migraciones aplicadas frente a 140 directorios ⇒ drift real; faltan 20** (POS/dimensiones, T1204–T1212 de clearing; el clon `erp_certificacion` confirma que faltan `LandedCostType.clearingAccountId` y `LandedCost.purchaseInvoiceId`). 248 tablas. *El plan decía «no está atrasada»: corregido en T1218 (ver §8.4).* | Base de desarrollo del usuario | **No tocar**; ni `db:recreate` ni `seed` destructivo. **No usar como base de certificación** (drift y datos legacy: ASI-000032 POSTED sin líneas, 190/212 pares kardex 0, 190 `avgCost` NULL; §8.4) |
| **Railway / producción** | Según `docs/plans/runbook-go-live.md` | Fase E: verificación de despliegue **sin** reset | Nunca reset/seed destructivo; credenciales fuera del repo |

**Medición read-only de estado (2026-12-21 ~22:47, `SELECT` sobre `_prisma_migrations`):**
`erp_test` 140/140 finalizadas; `erp_uat2` 140 finalizadas + 1 rolled (141 filas); `erp_db` 120
filas con última `20261221210000_t1217_estimate_completion`. Migraciones en
`backend-erp/prisma/migrations`: **140** directorios (última `20261221210000_t1217_estimate_completion`).

> **Corrección T1218:** la fila de `erp_db` con 120 filas **no** es «historial que difiere porque se
> recreó»: es **drift**. Faltan **20** migraciones de los 140 directorios (POS, dimensiones,
> T1204–T1212 de clearing); el clon de diagnóstico lo confirma (`t1218-invariants-clone-v3.log`,
> preflight `S00`: faltan `LandedCostType.clearingAccountId` y `LandedCost.purchaseInvoiceId`).

### 2.2 Cifras actuales (T1216/T1217 y estado al abrir T1218)

| Cifra | Valor | Fuente / fecha |
|---|---|---|
| Backend unitario (pre-push T1217) | **438 suites / 6.141 tests PASS**, 174,43 s | `%TEMP%\purchase-audit-fase2\root-be-push-t1217.log` L2017–2018; AUDIT T1217 |
| Backend E2E (última corrida completa registrada) | **154 suites / 937 tests PASS**, 6.768,7 s (2026-12-16) | `%TEMP%\purchase-audit-fase2\t1218-full-runs.txt`; `regresion-e2e3\e2e-full.log` |
| Backend E2E (inventario actual) | **194** `test/*.e2e-spec.ts`; **1.523** declaraciones estáticas `it/test`; proyección **132–192 min** (reservar 3 h 30); 10 subconjuntos mínimos ≈47 min | `t1218-flows-map.md` §0/§2/§4.2; `t1218-suite-table.json`; `t1218-projection.txt` |
| Backend E2E: specs nuevos desde run3 | +40 suites / +580 tests (de 154 suites / 937 tests a 194 / 1.523) | `t1218-flows-map.md` §0/§2; `t1218-projection.txt` L1; `t1218-full-analysis.txt` |
| Playwright: archivos spec | **189** (`chromium` 167, `ui-states` 1, visual 1, ignorados por el config funcional 21) | `t1218-functional-static.json` (análisis estático) |
| Karma frontend (pre-push T1217) | **5.802 SUCCESS**, 2m54 s | AUDIT T1217; `root-fe-push-t1217.log` |
| Bundle frontend (T1217) | **158,6 / 2.361,8 kB** (techos 163 / 2375; 453 JS) | AUDIT T1217; `root-fe-bundle-t1217.log` |
| Migraciones | **140** directorios; T1216=139, T1217=140 | `prisma/migrations`; AUDIT T1216/T1217 |
| Commits T1217 | BE `ab6ab8d8`, FE `027954c6`, raíz `7b5a8bc` (cierre `480b0d7`) | `git log` en los tres repos; AUDIT T1217 |
| T1216 (referencia) | BE 433 suites / 6.085 tests; Karma 5.725; bundle 158,6 / 2.350,5 kB (techos 163 / 2360) | AUDIT T1216 |
| UAT `erp_uat2` (T1217) | 140 finalizadas / 141 filas; smoke de lectura: provisiones 200 con `summary` en 0, `settled=[]`, 6 notas; `from` inválida 400; sin token 401; `apply-estimate` 404 con token, 403 sin token; F4 `varianceTotal=0` | AUDIT T1217; `uat-t1217-check.sql` |
| `ci:local` T1217 | 13 pasos en verde | `root-push-t1217.log` (AUDIT T1217) |
| Corrida from-zero T1218 intento 1 | **1 passed (7.2m) / 13 did not run**, 429 en `loginTemporal`; `erp_test` restaurada (huella `bb94aeafd2d2`, 230 tablas) | `t1218-humano-desde-cero-1.log` L2704–2707, L2740–2745 (2026-12-21 22:41) |
| Corrida from-zero T1218 intento 2 (`--no-deps`) | **14 passed (9.9m)**; tenant 215; `RECORRIDO_CONSISTENCIA` 16 cuentas · Σdebe=Σhaber **1.258,48** · cartera 3 filas; `erp_test` restaurada (huella `59c7dd74f76a`, 230 tablas) | `t1218-humano-desde-cero-2.log` (2026-12-21 22:53) |
| From-zero T1218 run retenido (3.º, tenant 218) | **14 passed (9.3m)**; tenant 218 `humano-828459`; auditado en Fase D y restaurado (`b5e3503d7f19`) | `t1218-fromzero-retain.log`, `t1218-invariants-fromzero.log`, `t1218-restore-after-fromzero.log` (2026-12-21 23:43–23:46) |
| Fase C UI avanzado (16 specs + setup, `default`) | **40 PASS / 7 skipped / 3 FAIL** (50 tests, 20m25s) → triage → 3 specs corregidos → **15 passed** (13.9m) | `t1218-ui-avanzado-1.log`/`-1-summary.json`, `t1218-ui-avanzado-informe.md`, `t1218-ui-avanzado-3.log`/`-3-summary.json` |
| Fase D invariantes (tenant 218) | **17 PASS · 4 FAIL · 7 NA** → 1 defecto real (T15, corregido), 2 falsos positivos del script (I04, T02), 1 escenario (I02) | `t1218-invariants-fromzero.log`; `t1218-investigate-1/2/3.out.txt` |
| Fase D clones de diagnóstico | `erp_certificacion` (copia de `erp_db`): **15 PASS · 7 FAIL · 7 NA** (drift 120/140); `erp_certificacion_demo` (on-prem demo): **19 PASS · 2 FAIL · 7 NA** | `t1218-invariants-clone-v3.log`, `t1218-invariants-onprem-demo-clone.log` |
| Fase E Railway/Vercel | Vercel gules **200 ERP Suite** + 453 chunks / **8 hits T1217**; backend Railway `/health`, `/health/live`, `/api-json` **404 `x-railway-fallback: true`**; `railway whoami` → Unauthorized | `t1218-fase-e-railway-vercel.log` (2026-12-22 00:06:51) |
| Unión E2E backend T1218 (63 suites / 599 tests) | **63/63 suites PASS · 599/599 tests PASS**; bloque 62 PASS/1 FAIL y rerun aislado del F4 corregido **4/4 PASS** (41,1 s); Jest 3.179,5 + 42,6 = **3.222,1 s** (53m42s); pared ≈54 min | `t1218-backend-e2e-min.log`/`-informe.md`/`.meta`, `t1218-backend-e2e-min-report-fix.log`/`.meta` |

> **No hay** una corrida completa del E2E backend posterior al 2026-12-16: el «102/102 suites y
> 631/631 tests» que cita `docs/plans/recorrido-humano-desde-cero.md:9,58` es del 2026-12-01 y está
> **desactualizado** respecto de los 194 archivos actuales. Cualquier afirmación de «E2E completo
> verde» hoy debe venir de una corrida nueva, no de esa cifra.
>
> **T1218 (2026-12-22):** se corrió una **unión de 63 suites / 599 tests** (los 10 mínimos de
> `t1218-flows-map.md` §4.2 + 4 extras), **no** la suite completa: **63/63 suites PASS · 599/599
> tests PASS** tras corregir el spec F4 y re-correrlo (4/4 PASS). Ver §8.4 y §8.9.

### 2.3 Reglas de evidencia (aplican a cada prueba de la corrida)

1. **Un claim = un log existente.** Cada resultado se cita con ruta del log, hora, base (`erp_test`,
   `erp_uat2`, `erp_cert`, Railway), tenant/slug, SHA del repo y comando exacto. Si el log no
   existe, no se cita. Prohibido extrapolar «debería pasar».
2. **Solo `erp_test` se toca** (Fase A–C). `erp_db`, `erp_uat2`, on-prem y Railway: **solo lectura**
   (GET/SELECT). Nada de `db:recreate`, `migrate reset`, `seed` ni `prisma db push` contra bases
   con datos del usuario sin decisión explícita (AGENTS, *Reglas de proceso*).
3. **El arnés restaura `erp_test`**: un resultado from-zero no deja filas para auditar después. Si
   la Fase D no corre sobre `erp_cert`, hay que ejecutarla **mientras el tenant existe** (dentro de
   la corrida o sobre un volcado restaurado a otra base). No se puede «auditar después» contra
   `erp_test` restaurada.
4. **Nunca dos consumidores de `erp_test` a la vez** (AGENTS *Reglas de entorno* 1): Playwright
   from-zero, otra spec Playwright y `npm run test:e2e` se excluyen en el tiempo. `prepare-test-db`
   sincroniza esquema; el `globalSetup/Teardown` de Playwright vuelca/restaura.
5. **Cupo de login**: 5 `POST /auth/login` por minuto por IP (`auth.controller.ts:53`). Entre
   corridas Playwright: ≥ 60 s; no encadenar `auth.setup` + from-zero sin necesidad (ver §2.4).
6. **Fallo = defecto o entorno, no se tapa.** Se aísla (spec sola, log, estado), se declara cuál de
   los dos es con evidencia y se registra. Un 429, un timeout del `webServer` o un puerto ocupado se
   declaran como entorno; un 4xx/5xx de producto con requestId se registra como defecto.
7. **No se escribe en la BD para «ayudar» al flujo** (salvo las mutaciones de negocio que el propio
   E2E hace por API, y que en from-zero deben estar declaradas); las comprobaciones SQL son
   `SELECT`/solo lectura (`audit:independent` fuerza `default_transaction_read_only = on`).
8. **La evidencia de UI es la pantalla** (captura o aserción de la UI); la de cuadre es API/BD/
   script independiente. No se sustituye una por otra.

### 2.4 La corrida from-zero del 2026-12-21 (intento 1): diagnóstico y repetición

Hecho, no hipótesis: `t1218-humano-desde-cero-1.log` (449.056 B, 22:41) muestra:

- `[1/15] [setup] › e2e\auth.setup.ts` pasa y crea el tenant comercial (`E2E Comercial`, id 214) y
  la terminal POS (`T-E2E-01`).
- `[2/15]` **M0–M1** falla en el `beforeAll` de la spec (L188–189: `expect(loginTemporal.ok())`)
  con `429 TOO_MANY_REQUESTS`, `path: /auth/login` (L2707). `13 did not run`; `1 passed (7.2m)`
  (L2744–2745).
- Causa: el throttle del login es fijo (`ttl: 60_000, limit: 5`, `backend-erp/src/auth/auth.controller.ts:53`).
  `auth.setup` es **dependencia del proyecto `chromium`** (`playwright.config.ts` L168–173) y gasta
  logins antes de que M0–M1 haga `loginTemporal`, el login por pantalla y el de `auth/me`; el cupo
  se agota. La spec from-zero **no usa** `e2e/.auth/user.json`: crea su propio `browser.newContext()`.
- El arnés dejó `erp_test` como estaba: huella `bb94aeafd2d2` en 230 tablas (L2740–2741).

**Estado al cierre de esta redacción (22:52; seguimiento 22:50):** el intento 2 estaba **en curso** —
`t1218-humano-desde-cero-2.log`, lanzado con `--no-deps` (14 tests, sin `auth.setup`); a las 22:50
iba por **M6** con M0–M5 en verde (`humano-778131`; huella previa `59c7dd74f76a`).

**Actualización T1218 (2026-12-22):** el intento 2 terminó **14 passed (9.9m)** y restauró `erp_test`
(huella `59c7dd74f76a`, 230 tablas). Un tercer run con `e2e-cert-retain.config.ts` (sin teardown,
para poder auditar) terminó **14 passed (9.3m)** en el tenant 218 (`humano-828459`, «Comercial
Recorrido S.R.L.»); sobre él corrió la Fase D y después `t1218-restore-after-fromzero.log` restauró
`erp_test` (huella `b5e3503d7f19`, 230 tablas). El intento 1 queda como evidencia del 429 de
entorno. Detalle y cifras en **§8.2**.

**Repetición recomendada (intento 2), sin tocar la spec:**

```powershell
cd D:\ProyectosPython\erp_suite\erp-frontend
# --no-deps evita auth.setup (y su gasto de logins); e2e/.auth/user.json ya existe de la corrida previa
npx playwright test e2e/recorrido-humano-desde-cero.spec.ts --project=chromium --no-deps --workers=1 `
  --reporter=line --output="$env:TEMP\purchase-audit-fase2\pw-t1218-fromzero" `
  2>&1 | Tee-Object -FilePath "$env:TEMP\purchase-audit-fase2\t1218-humano-desde-cero-2.log"
```

- Si se prefiere el camino normal (con `auth.setup`), **esperar ≥ 60 s** entre el setup y la spec,
  o correr `auth.setup` y la spec en invocaciones separadas con la pausa; no sirve reintentar en
  caliente.
- Fijar `--output` a una ruta durable: el intento 1 no dejó `test-results/recorrido-humano/` en el
  árbol (se revisó; no existe), aunque la spec escribe capturas y `tenant-auth.json` en
  `test-results/recorrido-humano/` (relativo al cwd). **T1218:** tampoco quedaron persistidas tras
  los runs 2 y 3 (el directorio no existe al cierre); no se citan capturas de la Fase A.
- **No** lanzar en paralelo el E2E backend ni otra spec Playwright; comprobar puertos 3000/4200
  libres y que el proceso `nest start`/`ng serve` anterior terminó (la L2704 arranca un webServer
  nuevo; si el puerto está ocupado, el fallo es de entorno).
- Mejora durable (fuera de T1218, para el lead): (a) en la spec, reintentar el login del `beforeAll`
  ante 429 con espera; (b) declarar la spec como no dependiente de `auth.setup` (config propia o
  `--no-deps` documentado en el plan from-zero); (c) corregir el texto «solo interfaz» del plan
  from-zero o completar M7b–M13 por UI (Fase B). **T1218:** (a) no se implementó; (b) se documentó
  `--no-deps` en la nota T1218 del plan from-zero; (c) se corrigió el texto «solo interfaz» con la
  nota T1218 (no se completó M7b–M13 por UI).

---

## 3. Matriz de cobertura por dominio

**Cómo leerla.** `Prio`: **P0** = bloquea la afirmación de certificación; **P1** = hueco relevante
del alcance pedido que debe cubrirse o declararse; **P2** = ampliación deseable. `Tipo` de la
prueba propuesta: `UI` (Playwright por pantalla), `API` (backend E2E/HTTP), `BD` (SQL/script
independiente), `U` (unidad). Las rutas de pantalla son relativas al frontend; los endpoints, al
API (`/api`). Las specs sin prefijo son Playwright (`erp-frontend/e2e/*.spec.ts`); las backend son
`backend-erp/test/*.e2e-spec.ts`.

> **Estado tras T1218 (2026-12-22).** La matriz de §3 es el **diseño original** y no se reescribe.
> El estado medido de cada hueco está en **§8.7** (tabla de los 20 huecos) y la evidencia en
> §8.1–§8.6. Lo que la matriz marcaba como «no ejecutado» o «en curso» (from-zero, bloque UI,
> invariantes, Fase E) tiene veredicto en §8; donde una fila habla del intento 1 o de proyecciones,
> prevalece §8.

### 3.1 (a) Configuración desde cero y parametrización contable

| Requisito | Cobertura existente | Hueco | Prueba propuesta | Prio |
|---|---|---|---|---|
| Alta de tenant **vacío** + login + cambio obligatorio de contraseña | `recorrido-humano-desde-cero.spec.ts` beforeAll/M0–M1 (API superadmin + UI login); `setup-center-from-scratch.spec.ts`; backend `onboarding-tenant-vacio.e2e-spec.ts` (5), `security-superadmin-auth`, `tenant-seed` | El alta la hace la API (`POST /tenants`), no el panel superadmin por UI; solo `countryCode=BO`; intento 1 falló por 429 antes de M1 | Re-ejecutar from-zero (§2.4) y capturar M0–M1; opcional: Playwright del panel superadmin | P0 (rerun) / P2 (panel) |
| Maestros base por país («Generar maestros base») | from-zero M1 por UI (pendientes 17→9); `setup-center-from-scratch.spec.ts`; backend `setup-base-masters.e2e-spec.ts`; `GET/PUT /setup/doc-types`, `GET /setup/checklist`, `GET /setup/status` | Solo BO. **Perfil comercial desde vacío no existe**: el tenant comercial del arnés nace sembrado (`ensure-commercial-tenant.ts`). País no-BO (plan universal) sin prueba | Variante `accountingEnabled=false` + `seedData:false`: checklist con ítems comerciales en OK y contables «No aplica» (UI); país no-BO si aplica | P1 / P2 |
| Perfil fiscal de la empresa (razón social, NIT, dirección) | from-zero M2 por UI (`/company-profile`) y checklist OK; `GET settings/company-profile` | No se verifica que el **PDF** salga con razón social/NIT; logo no se prueba | En Fase B: generar PDF de la factura del tenant from-zero y comprobar membrete; opcional logo | P2 |
| Tasa de cambio del día (bloqueante) | from-zero M3 por UI (`/exchange-rates`); backend `exchange-rate-adjustments` (3), `exchange-rate-remediation` (6), `foreign-currency` (5), `multi-currency-pricing` (8); UI `exchange-rate-window.spec.ts`, `exchange-revaluation-ui`, `document-date-exchange-rate-ui` | from-zero no opera en divisa; carga en lote (`POST /exchange-rates/bulk`, `/import`) sin E2E | Fase B: compra/venta en USD en el tenant from-zero (tasa congelada, doble expresión) | P1 |
| Plan de cuentas + mapeos (generar desde Parametrización) | from-zero M4 por UI; backend `opening-closing-parametric` (15), `account-master-validation` (11), `line-account-override` (14), `tax-indicator-resolution` (16); UI `account-mappings-ui`, `account-ledger`; pantalla `/account-mappings` con «Cobertura de parametrización» (T1213) | from-zero no abre `/account-mappings` ni valida cobertura (96 filas / 20 documentos); no cambia un mapeo; los E2E de mapeos corren sobre `default` | Fase B (UI): abrir cobertura, cambiar un mapeo (p. ej. `OPENING_BALANCE/INVENTORY_OPENING`) y ver el asiento; la parametricidad backend ya tiene E2E | P1 (UI) / P2 (API) |
| Cuentas por **artículo / grupo / almacén** y matriz artículo-almacén | from-zero M7b: por **API** (PATCH `accountDeterminationLevel`, PUT de grupo/almacén/matriz) y verifica que una entrada de stock debita la cuenta del nivel declarado; backend `item-warehouse-accounts` (2), `t816-cascade-hierarchy`, `line-account-override`, `account-master-validation`, `t816-adjustment-account-nature`; UI `master-data-ui` (sembrado) | La parametrización **no se hace por UI** en from-zero; no se prueba la pestaña «Almacenes y cuentas» de la ficha del artículo/grupo/almacén; los E2E de matriz usan fixture | Fase B (UI): fijar nivel y cuentas en ficha de artículo, grupo y almacén; matriz; entrada de stock; asiento | P1 |
| Clearing / provisión / variación de importación (cuentas por tipo de gasto) | backend `landed-cost-clearing` (8), `landed-cost-clearing-report` (6), `landed-cost-estimates` (7), `landed-cost-estimates-variance` (6), `purchase-receipt-estimated-costs` (8), `purchase-order-estimates` (10), `landed-cost-apply-estimate` (4), `landed-cost-types-csv`; Karma T1216/T1217; pantallas `/landed-cost-types`, `/reports/landed-cost-clearing` | **Sin Playwright nuevo de T1216/T1217** (declarado en `plan-parametrizacion-contable.md` §10.10 #13); no hay from-zero para nada de importación | Fase B (UI, nuevo spec): crear tipo con `accrualAccountId`/`varianceAccountId`/plantilla, recepción con estimado, PDE final, reporte clearing+provisiones, F4 `varianceTotal`; asiento por API | P1 |
| Plantillas de costo estimado por tipo (`NONE`/`FIXED`/`PERCENT_VALUE`) | backend `purchase-order-estimates` (10), `landed-cost-estimates-variance`; Karma; manual 07 §9.7 | Sin Playwright; no se prueba «Agregar costos sugeridos» en UI ni la copia PO→recepción por pantalla | Incluir en el spec de importación T1216/T1217 (UI); verificar que la plantilla solo precarga | P2 |
| Impuestos: IVA 13 %, IVA 0, exento, IVA sin, ICE, IT | `qa-tax-calculations` (5, `default`), `tax-indicator-resolution` (16), `sale-credit-note-iva` (2), `t270-enters-purchase-books`, `obs6-frc-fiscal-iva`, `f2-reserva-factura-final` (libro IVA); UI `account-mappings-ui`, maestro de indicadores | from-zero solo obtiene los indicadores del wizard; no crea un indicador propio ni prueba exento/ICE/IT; todo el detalle corre sobre `default` | Fase B: indicador propio (cuentas ventas/compras), factura gravada vs exenta, libro IVA cuadra GL | P1 |
| Retenciones IT / IUE / RC-IVA (practicadas y sufridas) | backend `withholding-reports` (7), `iue` (3), `rc-iva` (4), `uat2-p2-d12-retenciones-practicadas`, `incoming-payments`; UI `withholding-taxes-crud-ui`, `withholding-suffered-report-ui`, `withholding-suffered-report-ui`; `go-live-smoke` (compra con retención) | from-zero no crea `WithholdingTaxType` ni aplica retención; IUE/RC-IVA solo backend; no hay E2E de retención en el tenant from-zero | Fase B: tipo de retención IT 3 % + cuenta; FCP con retención; pago; informe practicadas vs GL; IUE/RC-IVA con datos propios | P1 |
| Series de numeración (solo tipos en uso; default; por sucursal; asignación a usuario) | from-zero M6 por UI (14 series); backend `document-series-numbering` (5: 20 altas concurrentes, hueco auditable, serie por sucursal), `audit:series-gaps`; UI `qa-document-series` (2) | from-zero no asigna serie a usuario ni crea serie de sucursal; concurrencia/numeración se prueban en `default` | Fase B: asignar serie a vendedor/sucursal ALM-02 y emitir; verificar correlativo | P2 |
| Sucursal / almacén; multi-sucursal y usuario restringido | from-zero M9 crea ALM-02 y traspasa (API); backend `sucursales-circuito-a/b`, `sucursales-equivalencia`, `branch-default-warehouse`, `branch-required`, `warehouse-restriction`, `list-branch-filter`, `payment-list-branch-filter`; UI `alta-sucursal-ui`, `circuito-sucursales-ui`, `qa-multitienda`, `permissions-denied` | from-zero solo una sucursal; no usuario con sucursal/almacén restringido; no documento de otra sucursal → 403 | Fase B (UI): asistente de sucursal + usuario; documento en SUC-02; intento cruzado → 403; serie por sucursal | P1 (según tiempo) |
| Gestiones / períodos: crear, cerrar, reabrir, período cerrado | from-zero M5 por UI (gestión + 12 períodos); backend `fiscal-years-reopen` (8), `posting-date-period-guard` (15), `opening-closing-parametric` (15), `annulment-posting-date`; UI `fiscal-year-close-reopen-ui`, `month-close-visual` | from-zero no cierra período/gestión ni prueba el rechazo 409; el cierre con UI se prueba sobre `default` con gestión aislada | Fase B (UI/API): cerrar período, documento nuevo → 409 `PERIOD_CLOSED`, reabrir con motivo; cierre de gestión con asiento `YEAR_CLOSING` | P1 |
| Socios (cliente/proveedor) con cuentas CxC/CxP/anticipos, límite de crédito, lista de precios | from-zero M7 por UI (cliente y proveedor); backend `partner-statement-circuit` (15), `partner-foreign-accounts`, `credit-policy` (7), `advance-application-foreign-currency`, `maestros-contrato`; UI `master-data-ui`, `partner-defaults-ui`, `credit-panel` | from-zero crea socios mínimos; no cuentas propias, ni límite/cupo, ni lista/descuento, ni M/E | Fase B: cliente con límite y lista propias por UI; venta a crédito; saldo/CxC; override con supervisor | P2 |
| Artículos: inventariable, lote, serie, servicio; flags y tracking | from-zero M7 por UI (4 artículos); M11/M13 API (lote/serie); backend `batch-serial-flow` (5), `service-lines`, `tracking-reversal`, `stock-initial-tracking`, `landed-cost-lot-serial`, `frc-tracking-inheritance`; UI `traceability-flow`, `service-line-*`, `master-data-ui`, `items` | Las operaciones con lote/serie del from-zero son **por API**; no se prueba la ficha de artículo ni la selección de lote/serie en venta por UI en tenant from-zero; vencimiento sin E2E propio | Fase B (UI): alta de artículo con lote/serie, entrada y venta por pantalla con selector de lote/serie; kardex por lote/serie | P1 |
| Vendedores y comisiones (plan, factura atribuida, reporte, devengo) | from-zero M12 por **API** (`/users`, `/partners`, `/employees`, `/commission-plans`, `/reports/commissions`, `/commission-plans/accrue`); unitarios `commission-plans.service.spec.ts`, `commission-settlements.service.spec.ts`, `commission-allocation.util.spec.ts`; pantallas `/commission-plans`, `/commission-settlements` | **Sin E2E backend de comisiones ni Playwright de comisiones**; from-zero no usa la pantalla; no hay liquidación (settlement) E2E | Fase B (UI) o spec nuevo: plan por UI, factura por UI con vendedor, reporte, devengo y liquidación; asiento cuadrado y cuenta de comisión parametrizada | P1 (UI) / P2 |
| Cajas / terminales POS (terminal por sucursal, almacén/serie, formatos, cajeros, roles) | from-zero M13 por **API** (terminal, sesión, venta, cierre); backend `pos-terminal-config`, `pos-terminal-users`, `pos-roles-backfill`, `pos-session-report`; UI `pos-*` (muchas), `pos-density` | from-zero no usa el POS por UI; no crea terminal/sesión por pantalla; no roles CAJERO/POS_SUPERVISOR en from-zero | Fase B (UI): alta de terminal, apertura de caja, venta con lote/serie, cierre por pantalla; verificar arqueo y asiento | P1 |
| Bancos y cuentas bancarias → cuenta contable | backend `bank-statements` (5), `bank-reconciliation` (3), `t289a-reconciliation-duplicada`; UI `banking-reconciliation-flow` (contable, `default`), `banking-reconciliation-commercial`; `account-mappings-ui` | from-zero no crea banco ni cuenta ni verifica el ítem `bankAccounts` del checklist; extracto/conciliación no se corren en from-zero | Fase B: banco + caja + cuenta contable por UI; cobro por banco; extracto CSV + conciliación + finalizar; cuadre GL del banco | P1 / P2 |
| Centros de costo / dimensiones / normas de reparto | backend `cost-centers` (8), `cost-center-reports` (7), `dimension-automation` (11), `line-distribution-rules` (7); UI `dimension-automation-ui`; manual `guia-implementacion-configuracion.md` A.4b/A.4c | No hay from-zero; no hay Playwright de centros de costo en la lista revisada (sí de dimensiones automáticas); reparto solo en resultados (límite declarado) | Declarar fuera del mínimo T1218 o incluir escenario P2 con eje + centro + norma y cuadre con balance | P2 |
| Carga masiva / plantillas (maestros, cuentas, tasas, tipos de gasto, extractos) | Endpoints: `/accounts/bulk-import`, `/items/bulk-import`, `/items/bulk-import-stock`, `/partners/bulk-import`, `/item-groups/bulk-import`, `/price-lists/bulk-import`, `/tax-indicators/bulk-import`, `/uoms/bulk-import`, `/exchange-rates/bulk` y `/import`, `/landed-cost-types/import`, `/bank-statements/:id/import(-file)`; UI `master-data-ui` toca `bulk-import`; plantillas descargables en `/setup` | No hay E2E por cada importador; `BULK_IMPORT_SAFE_MODE` (default `true`) no se prueba; CSV de tipos de gasto **no** transporta cuentas/plantilla (límite T1217) ni revalida ambigüedad (C6); no hay prueba de límites de filas/plantilla | Declarar fuera del mínimo; si se cubre: E2E de bulk-import de artículos/socios desde plantilla en tenant from-zero y verificación de cuentas; documentar límites | P2 |

### 3.2 (b) Ventas

| Requisito | Cobertura existente | Hueco | Prueba propuesta | Prio |
|---|---|---|---|---|
| Cotización → pedido → reserva → entrega → factura → cobro | backend `sales-flow` (13), `document-flow-chain`, `document-flow-graph`, `f2-reserva-factura-final`, `sale-invoice-from-delivery-default`, `sales-order-item-invoiced-qty`, `delivery-reserve-concurrency`; UI `sales-full-journey-ui` (5 pasos, `default`), `qa-sales-flow` (6 pasos), `sales-document-flow-ui`, `sale-reserve-invoice-from-order-ui`, `sale-delivery-from-reserve-invoice-ui`, `sale-invoice-from-delivery-ui`, `sales-order-from-quotation-ui`, `service-line-*` | **Nada de este circuito en el tenant from-zero**: M10 es una factura directa por API. Todo el flujo corre sobre `default` | Fase B (UI): en tenant from-zero, cotización→pedido→entrega→factura→cobro por pantalla; verificar stock, CxC, asientos. Reutilizar `sales-full-journey-ui` como regresión sobre `default` | P1 |
| Factura directa + cobro (CxC, stock, asiento) | from-zero M10 (API: `/sale-invoices/manual`, `/incoming-payments`, `/partners/:id/balance`, kardex); `go-live-smoke` venta completa; backend `sales-flow` | from-zero por API; no prueba UI de venta en tenant vacío; no prueba pago parcial/multipago en from-zero | Fase B: venta directa y cobro por UI; pago parcial + saldo; verificación de CxC y kardex | P1 |
| NC y devolución de venta (total/parcial, con/sin stock, motivo) | backend `returns-and-credit-notes` (12), `credit-note-partial-money`, `credit-note-return-pending`, `sale-credit-note-iva`, `credit-note-reason`, `sales-return-anchor`, `service-credit-note`; UI `sales-full-journey-ui` (pasos 3–4), `credit-note-return-pending-ui`, `sales-full-flow-credit-note`, `sales-multi-delivery-credit-note`, `credit-panel` | No hay NC/devolución en from-zero; no se prueba sobre tenant vacío; no se prueba parcial con reingreso selectivo (restock) en from-zero | Fase B (UI): NC parcial + devolución con motivo en tenant from-zero; verificar stock/CxC/IVA y asiento de reversa | P1 |
| Descuentos (línea, global, grupos, especiales, pronto pago) | backend `discount-propagation` (30; 142 s), `special-price-quantity-breaks`, `line-distribution-rules`; UI `discount-groups-ui`, `qa-special-price-discount`, `special-price-agreement-create`, `special-price-quantity-breaks`, `line-fields-propagation`; `go-live-smoke` con descuentos | Nada en from-zero; `discount-propagation` es la suite más lenta (histórico 65→142 s) | Fase B: descuento de línea y global en factura from-zero con asiento `SALES_DISCOUNT`; o declarar cobertura vía `default` + backend | P2 |
| Multipago / cobros parciales / anticipos / notas de crédito aplicadas | backend `incoming-payments` (9), `advance-application-foreign-currency` (4), `credit-note-partial-money`, `credit-note-return-pending`; UI `credit-panel`, `ux-cobros-pagos-mobile`; `go-live-smoke` pago parcial | from-zero paga en un solo medio; sin multipago/anticipo en tenant from-zero | Fase B: cobro en dos medios y anticipo aplicado; saldo cero; asientos por método | P2 |
| Vendedor / comisión | from-zero M12 por API; unitarios de comisiones; sin E2E backend ni Playwright | Ver §3.1 vendedores: sin E2E de backend/UI | Fase B/ spec nuevo; ver §3.1 | P1 / P2 |
| Multi-moneda (venta USD, tasa congelada, CxC M/E, revaluación) | backend `foreign-currency` (5), `multi-currency-pricing` (8), `document-exchange-rate`, `advance-application-foreign-currency` (4), `exchange-rate-adjustments` (3), `exchange-rate-remediation`, `partner-foreign-accounts`; UI `document-date-exchange-rate-ui`, `exchange-revaluation-ui`, `ux-stock-moneda` | from-zero solo registra la tasa; ninguna venta en divisa desde vacío | Fase B: factura USD + cobro; CxC M/E; revaluación; verificar doble expresión y cuentas M/E | P1 |
| Período contable / fecha de contabilización / cierre | backend `posting-date-period-guard` (15), `annulment-posting-date`, `fiscal-years-reopen` (8); UI `annulment-posting-date-ui` | from-zero no prueba rechazo por período cerrado ni fecha de contabilización distinta | Fase B: período cerrado → 409; postear en período abierto con fecha distinta; reabrir | P1 |
| Anulación de factura (motivo, reversa, plazo, fecha contable) | backend `annulment-posting-date`, `annulment-tracking` (8), `cancellation-reason`, `anulacion-recepcion-costo-promedio`, `t280-sweep-tracking-reversal`, `cancelled-reserve-invoice-notice`; UI `annulment-reversal`, `annulment-correction-rule-ui`, `anulacion-composicion-factura-ui` | No hay anulación en from-zero; inmutabilidad del documento confirmado no se ejercita en from-zero | Fase B/D: confirmar → PATCH → 4xx; cancelar con motivo → asiento de reversa + `AuditLog` + stock/kardex | P1 |
| PDF / impresión de factura | specs UI de impresión POS (`pos-printing-ui`), `sale-service-line-ui`; PDFs en backend; from-zero no genera PDF | from-zero no genera PDF de venta ni verifica membrete/importes | Fase B: `GET` PDF de la factura from-zero (HTTP 200 y contenido), o declarar | P2 |

### 3.3 (c) POS

| Requisito | Cobertura existente | Hueco | Prueba propuesta | Prio |
|---|---|---|---|---|
| Terminal + sesión de caja (apertura, movimientos, arqueo, cierre) | from-zero M13 (API: `/pos-terminals`, `/pos-sessions/open`, `/pos`, `/pos-sessions/:id/close`); backend `pos-terminal-config`, `pos-terminal-users`, `pos-cash-movements` (36), `pos-session-report` (17), `pos-close-concurrency`, `pos-refund-arqueo` (14); UI `pos-ui`, `pos-sessions`, `pos-cash-movements` | **Nada por UI en tenant from-zero**; la sesión/cierre del from-zero es API. No se prueba apertura con fondo/cierre por pantalla en vacío | Fase B (UI): terminal + apertura + venta + cierre en tenant from-zero; verificar esperado/diferencia y asiento | P1 |
| Venta POS: efectivo, tarjeta, transferencia, QR, crédito/fiado, pago parcial | backend `pos-credit-qr` (27), `pos-customers-discounts` (24), `pos-post-sale` (18), `pos-refund-arqueo`; UI `pos-ui`, `pos-parked-sales-ui` | from-zero solo venta en efectivo por API; sin crédito/QR/parcial en from-zero | Fase B: venta POS con multipago en from-zero; crédito con cupo/override | P2 |
| Lote / serie en POS y trazabilidad | from-zero M13 vende una serie por API; backend `pos-*` + `batch-serial-flow`; UI `pos-ui` y `pos-loyalty-ui` (selector de producto/lotes) | No hay venta POS con lote/serie por UI en from-zero | Fase B (UI): selector de serie/lote + «Asignar lotes/series» en carrito; serie `SOLD`; kardex | P1 |
| Propinas | backend `pos-tips` (17); UI `pos-tips-ui` (3 casos: efectivo, sin propina, tarjeta y prohibiciones); manual 13 | Solo `default`; nada en from-zero | Declarar cobertura por `default`; si alcanza, incluir propina en venta from-zero | P2 |
| Lealtad / cupones / regalos / puntos | backend `pos-loyalty` (30); UI `pos-loyalty-ui` (5 casos); manual 13 | Solo `default`; nada en from-zero | Reutilizar `pos-loyalty-ui` en Fase C2; no en from-zero | P2 |
| Delivery (zonas, repartidores, COD/prepago, propina real, reserva stock COD, comisión APP) | backend `pos-delivery` (21), `pos-delivery-advanced` (13); UI `pos-delivery-ui` (8), `pos-delivery-advanced-ui`; manual 13 | Solo `default`; nada en from-zero | Reutilizar `pos-delivery-ui` / `pos-delivery-advanced-ui` en Fase C2 | P2 |
| Multi-moneda POS y facturación en divisa | backend `pos-currency` (30), `pos-foreign-invoice` (23); UI `pos-currency-ui` (8), `pos-foreign-invoice-ui` (7) | Solo `default`; nada en from-zero | Reutilizar en Fase C2; el from-zero no carga config de divisa | P2 |
| Offline / contingencia | backend `pos-offline` (33); UI `pos-offline-ui` (8); manual 13 | Solo `default`; nada en from-zero | Reutilizar en Fase C2; declarar que no es from-zero | P2 |
| Impresión / cajón (agente, ESC/POS, PDF, media carta) | backend `pos-printing-drawer` (42); UI `pos-printing-ui` (3: agente dry-run, fallback, media carta); `pos-print-agent` tests | Hardware real **no** probado (solo dry-run/emulador); nada en from-zero | Declarar límite de hardware; reutilizar `pos-printing-ui` | P2 |
| Venta en espera; pedidos/cotizaciones desde POS | backend `pos-parked-sales` (26), `pos-sales-docs` (27); UI `pos-parked-sales-ui` (3), `pos-sales-docs-ui` (3) | Solo `default` | Reutilizar en Fase C2 | P2 |
| Devolución / NC parcial desde POS y reembolso en arqueo | backend `pos-post-sale`, `pos-refund-arqueo`, `pos-credit-qr`; UI `pos-ui`/`pos-loyalty-ui` (post-venta), `credit-note-return-pending-ui` | No hay NC parcial desde POS en from-zero; no se probó en UI hoy | Fase B/C2: NC parcial POS → abono; reembolso en efectivo ligado a sesión; arqueo baja | P2 |
| Reporte de caja y X/Z | backend `pos-session-report` (17), `pos-cash-report-filters` (16); UI en `pos-sessions`, `pos-cash-report-filters`; from-zero solo cierre por API | Nada en from-zero por UI; export CSV/PDF no en from-zero | Incluir en Fase B (UI) si da tiempo; si no, declarar cobertura por `default` | P2 |

### 3.4 (d) Compras locales

| Requisito | Cobertura existente | Hueco | Prueba propuesta | Prio |
|---|---|---|---|---|
| Solicitud → cotización → pedido → recepción → FCP → pago | backend `purchase-flow` (17), `document-flow-chain/graph`, `received-qty-drift`, `purchase-order-*`, `t276-purchase-invoice-link`, `t277a/b`, `f2-reserva-factura-final`, `dashboard-reserva-final`; UI `purchase-full-journey-ui` (5 pasos, `default`), `qa-purchase-flow`, `qa-purchase-receipt-invoice-payment` (6 pasos), `purchase-invoice-from-origin-ui`, `purchase-reserve-invoice-from-order-ui`, `purchase-order-to-receipt-copy` | **Nada de este circuito en from-zero**: M8 es recepción manual + FCP manual + pago, todo por **API** | Fase B (UI): solicitud→cotización→pedido→recepción→FCP→pago en tenant from-zero; verificar stock, CxP, asientos; reutilizar `purchase-full-journey-ui` sobre `default` | P1 |
| Recepción manual + FCP directa confirmada + pago (CxP, stock, asiento) | from-zero M8 (API: `/purchase-receipts/manual`, `/purchase-invoices/manual`, `/confirm`, `/outgoing-payments`); `go-live-smoke` compra; backend `purchase-flow` | from-zero por API; no prueba UI ni retenciones/descuentos | Fase B por UI; verificar CxP 100→0 | P1 |
| ND / NC / devolución de compra (con/sin stock, motivo) | backend `debit-notes`, `returns-and-credit-notes` (12), `credit-note-partial-money`, `purchase-credit-note-*` UI (`purchase-full-journey-ui` pasos 3–4, `purchase-full-flow-credit-note`, `purchase-credit-note-*` 5 specs), `purchase-service-line-ui` | Nada en from-zero | Fase B (UI): NC de compra parcial con motivo; CxP y stock; asiento | P1 |
| Retenciones practicadas / IT / IVA compras / libro | backend `withholding-reports` (7), `tax-indicator-resolution` (16), `sale-credit-note-iva` (compras), `t270-enters-purchase-books`, `obs6-frc-fiscal-iva`, `uat2-p2-d12-retenciones-practicadas`; UI `withholding-taxes-crud-ui`, `withholding-suffered-report-ui`; `go-live-smoke` (retención IT en compra) | from-zero no aplica retención ni libros; retención sufrida/practicada no en from-zero | Fase B: FCP con retención IT y pago; libro retenciones practicadas vs GL; IVA compras cuadra | P1 |
| Multi-moneda compras / anticipos proveedor | backend `purchase-foreign-currency` (5), `advance-application-foreign-currency` (4), `document-exchange-rate`, `foreign-currency` | Nada en from-zero | Fase B: FCP USD con tasa; anticipo y aplicación; diferencias de cambio | P2 |
| Descuentos de compra / precio de entrega | backend `discount-propagation`, `n07-compra-no-fiscal-descuento`, `landed-cost-*`; UI `purchase-service-line-ui`, `ux-*` | Nada en from-zero | Declarar cobertura por `default`/backend | P2 |
| Aprobaciones / segregación de funciones (quien crea no aprueba) | backend `approvals-wiring`, `usage-marathon`; UI `qa-purchase-flow` (D-12) | No en from-zero | Reutilizar `qa-purchase-flow` (Fase C2) | P2 |
| PDF / impresión de FCP, FRC | specs UI de compras; no en from-zero | from-zero no genera PDF | Declarar P2 | P2 |

### 3.5 (e) Importación (landed costs: FRC/FCP directa, PO, gastos, PDE, clearing, provisión, variación, tracking, D8, G2, F4)

| Requisito | Cobertura existente | Hueco | Prueba propuesta | Prio |
|---|---|---|---|---|
| FRC / FCP directa como origen del gasto y del costo; FRC confirmada; recepción desde FRC | backend `landed-costs`, `purchase-import-fase1` (13), `purchase-import-fase2` (4: project-expenses, cadena OC→FRC→Recepción→PDE, D7 moneda), `purchase-import-invoice-origin` (4), `purchase-import-lifecycle` (9); UI `purchase-import-frc-ui` (2), `purchase-import-fase2-ui` | Todo sobre `default`; **nada en from-zero**; el spec from-zero no toca importación | Fase B: circuito de importación por UI en tenant from-zero (o declarar cobertura `default`); backend Fase C3 | P1 |
| PO con costos estimados (planificación, copia a recepción) | backend `purchase-order-estimates` (10), `purchase-receipt-estimated-costs` (8); Karma; manual 07 §9.7 | Sin Playwright; nada en from-zero | Fase B (spec nuevo UI): PO con estimados → recepción los copia; editar/borrar; sin asiento en el PO | P1 |
| PDE estimado (`APPLIED`): Dr Inventario/COGS · Cr Provisión | backend `landed-cost-estimates` (7), `purchase-receipt-estimated-costs` (8), `landed-cost-apply-estimate` (4); Karma T1216 | Sin Playwright; nada en from-zero | Fase B (UI): recepción con 2 líneas estimadas → PDE estimado, asiento, stock a estimado; reporte provisiones | P1 |
| PDE final (modo estándar): reemplaza estimado, provisión 0, clearing 0, Inv/COGS reales | backend `landed-cost-estimates` (7), `landed-cost-clearing` (8), `purchase-import-fase2`; Karma | Sin Playwright; nada en from-zero | Fase B: FCP real + PDE final; verificar `estimateId`, estados `CANCELLED`, asientos y reporte | P1 |
| Modo variación P&L (`SETTLED`, asiento único, reversión, `varianceTotal`, F4) | backend `landed-cost-estimates-variance` (6: real 250→180, etc.), `landed-cost-apply-estimate` (4), `purchase-import-report` (4); Karma; F4 `varianceTotal`; `landed-cost-estimates-variance` sin Playwright | Sin Playwright T1217; nada en from-zero; sin G2 automática | Fase B (UI): modo variación con 2 tipos; estimado SETTLED; variación en F4; anular final → APPLIED; 400 al anular SETTLED; política mixta → 400 | P1 |
| Clearing: cuenta de tránsito por tipo; ruteo FCP/PDE/NC; espejo del débito POSTED | backend `landed-cost-clearing` (8), `landed-cost-clearing-report` (6), `landed-cost-types-csv` (5), `landed-cost-preview-tracking` (3); Karma; pantalla `/reports/landed-cost-clearing` | Sin Playwright del informe de clearing ni de la sección de provisiones; nada en from-zero; C6 (CSV no revalida ambigüedad) y C8 (preview NC) límites | Fase B (UI): tipo con clearing → FCP servicio → PDE → informe «Cuadrada»; saldo GL = informe | P1 |
| Tracking lote/serie en landed cost; almacén transitorio | backend `landed-cost-lot-serial` (7), `landed-cost-transit-warehouse` (1; 187 s), `landed-cost-preview-tracking` (3), `frc-tracking-inheritance` (4), `t1210`…; `tracking-reversal` | Nada en from-zero; `landed-cost-transit-warehouse` es la suite más lenta observada (187 s) | Fase C3; declarar que no es from-zero | P2 |
| D8 (cancelación de FCP/PDE con reclasificación INVENTORY↔COGS) y costos ya vendidos | backend `landed-costs`, `landed-cost-preview`, `landed-cost-clearing`, `anulacion-recepcion-costo-promedio`, `annulment-posting-date` | Sin Playwright; no from-zero | Fase C3 + declarar límite (G2 automática no existe) | P2 |
| G2 (revalorización) y F4 (importación por proyecto) | backend `stock-revaluations` (20), `purchase-import-report` (4), `purchase-import-report-g2` (2), `batch-cost-revaluation`; UI `stock-revaluation-ui` (4), `purchase-import-report-ui` | G2 automática desde PDE **no** implementada (manual); F4×G2 cubierto por `report-g2`; **sin Playwright de T1216/T1217** | Fase C3; F4 con `varianceTotal` por UI (purchase-import-report-ui ya existe, no cubre variación) → ampliar o declarar | P2 |
| Límites declarados del circuito | `plan-parametrizacion-contable.md` §10.10 (13 ítems: política mixta 400, sin IVA/tributos estimados, G2 no automática, un estimado por origen, sin Playwright T1217, etc.) | Deben repetirse en el reporte de certificación como **no cubierto por diseño**, no como fallo | Incluir en §6.2 y en el reporte final | P1 (declarar) |

### 3.6 (f) Inventario, costos y trazabilidad

| Requisito | Cobertura existente | Hueco | Prueba propuesta | Prio |
|---|---|---|---|---|
| Entrada / salida / ajuste / traspaso (stock, kardex, asiento) | from-zero M9 (API: salida −1, ajuste +2 borrador+confirm, traspaso 1 entre ALM-01/02; kardex `currentBalance`=stock); backend `stock-flow` (7), `stock-document-lines-patch`, `t816-adjustment-account-nature`, `item-operates-in-every-warehouse`; UI `qa-stock-flow` (4 pasos, `default`), `inventory-operations-ui` | from-zero **solo por API**; no UI de inventario en tenant vacío; `inventory-operations-ui` cubre tomas/guías/ensamblaje sobre `default` | Fase B (UI): entrada, salida, ajuste, traspaso por pantalla en from-zero; kardex y asiento; `qa-stock-flow` en `default` | P1 |
| Costo promedio ponderado (incluye apertura, compras, devoluciones, moneda) | backend `n04-salida-costo-promedio`, `inventory-exchange-rate` (14), `batch-cost-revaluation`, `landed-cost-*`, `anulacion-recepcion-costo-promedio`; `audit:reconcile` R3 (WARN); `go-live-smoke` | from-zero no verifica avgCost de forma independiente (M9 no lo afirma); R3 es WARN, excluye G2/PDE | Fase D: `audit:reconcile --tenant=<from-zero>` R3; comprobar `avgCost` tras compra/venta/devolución | P1 |
| Kardex = existencia = lotes (por artículo/almacén) | from-zero M9/M10/M11/M13 (kardex de un artículo; por lote/serie); `audit:invariants` 1.1/1.2/1.2b; `audit:reconcile` R2; UI `kardex`, `qa-stock-flow` | from-zero verifica **un** artículo y dos almacenes; la identidad global (todos los pares) solo se corre con `audit:invariants` sobre base persistente | Fase D: `audit:invariants` + `audit:independent` frente 1 (Σ kardex con signo = `Stock.stockPhysical`; Σ = ΣStock; `StockBatch`; sin negativos) sobre el tenant de certificación | **P0** |
| Conteos físicos (toma, contar, ajuste, anular; toma cancelada) | UI `inventory-operations-ui` (toma + anular ajuste; toma cancelada no deja ajuste huérfano; `stock-counts`); backend: ruta `stock-counts` solo incidental en `inventory-exchange-rate`, `tracking-reversal`, `uat-f3-document-audit` | **Sin suite backend dedicada de conteos**; nada en from-zero; no se prueba la toma sobre base vacía | Fase B (UI) en from-zero o `inventory-operations-ui` en `default`; declarar ausencia de backend dedicado | P2 |
| Revalorización G2 (aumento/disminución/mixto, anulación con motivo) | backend `stock-revaluations` (20), `batch-cost-revaluation`, `purchase-import-report-g2`; UI `stock-revaluation-ui` (4), `exchange-revaluation-ui`; manual 08 §7 | Nada en from-zero; sin Playwright en tenant vacío | Fase B/C3: G2 por UI en `default` (reutilizar) + si da tiempo en from-zero; verificar asiento y kardex cantidad 0 | P2 |
| Ensamblaje (kit) y manufactura/producción (WIP, emisión, recibo, partes, cierre, reapertura) | backend `production-orders/issues/receipts/resources/close/masters` (6 suites), `assembly-exchange-rate`; UI `production-full-journey-ui` (7 pasos, `default`), `inventory-operations-ui` (ensamblaje), `ux-produccion-*`; manual 09 | Nada en from-zero; sin prueba en tenant vacío; WIP=0 solo se verifica en `production-full-journey-ui`/`production-close` | Reutilizar `production-full-journey-ui` en Fase C2; declarar no-from-zero; Fase D: WIP 0 tras cierre si hay datos de producción | P2 |
| Lotes y series: estado, unicidad, trazabilidad, devolución/anulación | backend `batch-serial-flow` (5), `stock-initial-tracking` (2), `tracking-reversal`, `annulment-tracking` (8), `t280-sweep-tracking-reversal`, `frc-tracking-inheritance`, `t277b`; UI `traceability-flow` (2), `code`, `from-zero` M11/M13 | from-zero por API; no se prueba vencimiento de lotes (`batch-expiry` report) ni UI de lotes; devolución/anulación con lote en from-zero no | Fase B: venta por UI con lote/serie; kardex por lote/serie; Fase D `audit:tracking`; reporte vencimiento P2 | P1 |
| Existencias negativas / sobreventa / stock disponible | `audit:invariants` 1.3 (no negativos); backend `low-stock-zero`, `reports-derived-quantities`, `pos-offline` (stock conflict), `delivery-reserve-concurrency` | No forzado en from-zero | Fase D: `audit:invariants` (1.3) + consulta SQL de `stockPhysical < 0` y `StockBatch < 0`; P2 forzar sobreventa (400) | P2 |
| Valorización: GL inventario = Σ stock × avgCost; COGS = Σ salidas valorizadas | **No existe chequeo independiente** en `audit:reconcile`/`audit:invariants`/`audit:independent` (revisado: `reconcile` R3 es promedio, no GL; `independent` no tiene frente de inventario GL) | Hueco de identidad contable clave para «inventario GL = valorizado» | **Nuevo** script/consulta independiente (§5.2, coordinar con `cert-invariants`): por cuenta de inventario, Σ movimientos del mayor = Σ existencia × avgCost (y por almacén); COGS del mayor = Σ salidas valorizadas del kardex; reportar desvío ≤ 0,005 Bs | **P0** (nuevo) |

### 3.7 (g) Contabilidad, saldos, impuestos, reportes y cierres

| Requisito | Cobertura existente | Hueco | Prueba propuesta | Prio |
|---|---|---|---|---|
| Asientos: partida doble, mayor, balance de comprobación, libro diario | from-zero M8–M13 verifican asiento cuadrado de cada documento y el balance de comprobación (Σdebe=Σhaber); `audit:reconcile` R1; `audit:invariants` 3.1/3.2; UI `account-ledger`, `financial-statements`; `/reports/trial-balance`, `/reports/general-ledger`, `/reports/journal` | from-zero comprueba el total del balance pero no **cada asiento** ni el mayor; `account-ledger`/`financial-statements` sobre `default`; `reports/general-ledger` y `reports/journal` sin E2E backend propio | Fase D: `audit:reconcile` R1 + `audit:invariants` 3.x sobre tenant de certificación; SQL: todo asiento POSTED con Σdebe≠Σhaber; total balance = 0 | **P0** |
| Ecuación contable: Activo = Pasivo + Patrimonio + Resultado | UI `financial-statements.spec.ts` (1 test, `default`: Balance General + Resultado + Flujo); backend `reports-derived-quantities` (`/reports/balance-sheet`); manual 11 §5.5 | No se verifica en tenant from-zero; no hay chequeo independiente de la ecuación por SQL | Fase D: `/reports/balance-sheet` + `/reports/income-statement` sobre tenant de certificación y contraste con SQL (Σ saldos de cuentas ASSET vs LIABILITY+EQUITY+resultado); `financial-statements.spec.ts` en Fase C2 | P1 |
| CxC: factura = total − cobrado − NC; Σ = saldo de socios; CxP espejo | from-zero M8/M10 (balance por socio del documento); `audit:independent` frentes 2/3; `audit:invariants` 2.1/2.2/2.3; `partner-statement-circuit` (15); `go-live-smoke`; UI `partner-account-statement`, `credit-panel` | from-zero solo un cliente y un proveedor sin NC; la identidad global por socio y por factura se cubre con los scripts (no en from-zero) | Fase D: `audit:independent` + `audit:invariants` 2.x sobre tenant de certificación; from-zero Fase B con NC/devolución y saldos | **P0** |
| Bancos: extracto, conciliación, cierre RECONCILED | backend `bank-statements` (5), `bank-reconciliation` (3), `t289a-reconciliation-duplicada`; UI `banking-reconciliation-flow` (5 pasos, contable), `banking-reconciliation-commercial`; manual 10 §4 | No from-zero; no chequeo independiente de «saldo GL del banco = saldo del extracto/saldo del sistema»; no prueba de conciliación en from-zero | Fase C2 (reutilizar); Fase D: SQL saldo GL cuenta banco vs movimientos/saldo bancario; declarar | P1 / P2 |
| IVA: débito/crédito fiscal, libros de compras/ventas, NC | backend `sale-credit-note-iva` (2), `tax-indicator-resolution` (16), `t270-enters-purchase-books`, `obs6-frc-fiscal-iva`, `f2-reserva-factura-final` (`/reports/iva-books`), `go-live-smoke`; UI/route `/reports/iva-books`, `qa-tax-calculations` | from-zero no emite gravado/exento ni libro; no hay chequeo independiente IVA libros = mayor (web sí publica `cuadraGl`, no E2E from-zero) | Fase B: venta gravada + NC en from-zero; Fase D: SQL Σ IVA ventas/compras = saldo cuentas `TAX_OUTPUT`/`TAX_INPUT` + libros | P1 |
| IT, IUE, RC-IVA, retenciones (libros, cuadre GL, certificados) | backend `iue` (3), `rc-iva` (4), `withholding-reports` (7), `uat2-p2-d12-retenciones-practicadas`; UI `withholding-suffered-report-ui`, `withholding-taxes-crud-ui`; `go-live-smoke` IT en compra | from-zero no aplica; no chequeo independiente de cada libro vs GL | Fase D: SQL retenciones practicadas/sufridas por cuenta = GL (criterio del informe); Fase B aplica IT en from-zero | P1 |
| Clearing y provisiones: saldo del informe = saldo GL; provisión = pendiente | backend `landed-cost-clearing` (8), `landed-cost-clearing-report` (6), `landed-cost-estimates` (7), `landed-cost-estimates-variance` (6), `landed-cost-apply-estimate` (4); reporte `/reports/landed-cost-clearing` + `/reports/landed-cost-provisions`; manual 11 §5.7 | **No hay chequeo independiente GL↔informe**; sin Playwright T1216/T1217; no from-zero | Fase D (nuevo, P0/P1): por cuenta de clearing: saldo GL = `saldoFinal` del informe; por cuenta de provisión: saldo GL = `pendingAmountBase`; `varianceTotal` F4 = Σ asientos de variación | **P1** (nuevo) |
| Reportes operativos y fiscales (ventas, compras, stock valorizado, aging, rentabilidad, kardex, rotación, vencimiento, comisiones, retenciones, F4, clearing) | UI: `kardex`, `financial-statements`, `purchase-import-report-ui`, `withholding-suffered-report-ui`, `stock-revaluation-ui`, `credit-panel`; backend E2E: `/reports/sales`, `/reports/purchases`, `/reports/trial-balance`, `/reports/balance-sheet`, `/reports/income-statement`, `/reports/iva-books`, `/reports/cost-centers`, `/reports/purchase-imports-by-project`, `/reports/landed-cost-clearing`, `/reports/landed-cost-provisions`, `/reports/tax-declaration`, `/reports/sales-ledger`, `/reports/purchase-ledger`, `/reports/withholding-practiced`…; **sin E2E backend propio** para `/reports/cash-flow`, `/reports/aging`, `/reports/stock-valuation`, `/reports/stock-rotation`, `/reports/batch-expiry`, `/reports/item-profitability`, `/reports/commissions`, `/reports/sales-by-salesperson` (algunos los toca el from-zero por API o una UI) | From-zero solo ejercita `trial-balance`, `partner-balance`, `commissions`. Reportes sin E2E backend ni verificación de cuadre propio | Fase C2/C3 con specs UI; Fase D: para cada reporte que se cite, contrastar con SQL/mayor; declarar los que no se prueban | P2 |
| Cierres: cierre de período/gestión, asiento `YEAR_CLOSING`, apertura, reapertura con motivo/fecha | backend `fiscal-years-reopen` (8), `opening-closing-parametric` (15), `opening-balances`, `posting-date-period-guard` (15), `annulment-posting-date`; UI `fiscal-year-close-reopen-ui`, `month-close-visual`, `opening-balances-ui` | No en from-zero; `opening-closing-parametric` cubre parametricidad de apertura/cierre (E1/E2) sobre `default` | Fase B/C2: cierre y reapertura por UI; Fase D: tras cierre, resultado 0 y patrimonio con el neto; `YEAR_CLOSING` asiento cuadrado | P1 |
| Apertura de saldos (inventario/contable) | from-zero no configura apertura (su stock entra solo por compras/entradas); backend `opening-balances`, `opening-closing-parametric`, `stock-opening`; UI `opening-balances-ui` | No from-zero: un cliente real suele arrancar con saldos iniciales; no se prueba en el tenant vacío | Fase B/P2: aplicar saldos iniciales por UI en from-zero y verificar inventario GL y `OPENING_BALANCE/INVENTORY_OPENING`; declarar si no | P2 |
| Centros de costo / dimensiones en el mayor | backend `cost-centers` (8), `cost-center-reports` (7), `dimension-automation` (11), `line-distribution-rules` (7); UI `dimension-automation-ui` | Ver §3.1; no hay from-zero ni Playwright propio de centros de costo | Declarar fuera del mínimo o escenario P2: eje + centro + norma y cuadre con balance; reutilizar `dimension-automation-ui` | P2 |

### 3.8 (h) Integridad, inmutabilidad y seguridad

| Requisito | Cobertura existente | Hueco | Prueba propuesta | Prio |
|---|---|---|---|---|
| Documento confirmado es **inmutable** (no PATCH/DELETE; rechazo 4xx; sin cambio en BD) | `posted-document-guard.util.spec.ts` (unit); `annulment-posting-date`, `annulment-tracking`, `cancellation-reason`; UI `annulment-correction-rule-ui`, `anulacion-composicion-factura-ui`; `aq-*` (edit only drafts) | No hay prueba from-zero que intente mutar una factura confirmada; el guard unitario no es E2E de API; no hay aserción de que el `updatedAt`/importes no cambiaron en BD | Fase D (API/BD): tras confirmar FCP/FV en el tenant de certificación, `PATCH`/`DELETE` → 4xx y `SELECT` antes/después idéntico; mismo intento por UI en Fase B | **P0** |
| Anulación con motivo + asiento de reversa + auditoría + stock/kardex | backend `cancellation-reason`, `annulment-posting-date`, `annulment-tracking`, `t280-sweep-tracking-reversal`, `returns-and-credit-notes`, `anulacion-recepcion-costo-promedio`; UI `annulment-reversal`, `annulment-correction-rule-ui`, `anulacion-composicion-factura-ui`; `document-audit` | From-zero no anula; en `default` sí. No verificación independiente de que `Σ original + reversa = 0` por cuenta y de kardex tras anular | Fase D: SQL por documento anulado: asientos `REVERSAL` suman opuesto, kardex revierte, `AuditLog` con motivo; E2E `cancellation-reason`/`annulment-tracking` en Fase C1 | P1 |
| Período cerrado: bloqueo de contabilización, 409 `PERIOD_CLOSED`, atomicidad | backend `posting-date-period-guard` (15), `fiscal-years-reopen` (8), `fiscal-years-reopen` atomicidad; UI `fiscal-year-close-reopen-ui` (cierre + 409 en reapertura), `month-close-visual` | No from-zero; no SQL independiente de «ningún asiento POSTED con postingDate en período cerrado» | Fase D: SQL de asientos POSTED en períodos CLOSED (debe ser 0); Fase B: cerrar período y confirmar documento → 409 sin fila | P1 |
| Numeración: correlativos únicos/contiguos, huecos auditables, serie por sucursal, concurrencia | backend `document-series-numbering` (5: 20 concurrentes, hueco auditable, serie por sucursal), `from-multi-idempotency`, `audit:series-gaps`; UI `qa-document-series` | From-zero crea 14 series pero no emite en concurrencia ni valida huecos; `audit:series-gaps` no en from-zero | Fase D: `audit:series-gaps` sobre tenant; SQL `nextNumber - 1` = max emitido (o hueco listado); Fase C1 `document-series-numbering` | P1 |
| Idempotencia de documentos derivados (`from-multi-*`, pagos, cierres) | backend `from-multi-idempotency`, `payment-concurrency`, `concurrency-confirmations`, `pos-close-concurrency`, `t289a-reconciliation-duplicada`, `delivery-reserve-concurrency`; `usage-marathon` | No from-zero; no se prueba doble envío de la misma factura/cobro en el tenant vacío | Fase C1/C4 (reutilizar); Fase D: reenvío de `POST /pos` con mismo `clientUuid` (offline) o `from-multi` → una sola factura (SQL count=1) | P1 |
| Concurrencia: dos confirmaciones/entregas/anulaciones simultáneas | backend `concurrency-documents` (25), `concurrency-confirmations`, `payment-concurrency`, `pos-close-concurrency`, `delivery-reserve-concurrency` | No from-zero; la ventana de concurrencia real de la UI no se prueba | Fase C1: `concurrency-documents`, `concurrency-confirmations`; declarar que no se repite en from-zero | P1 |
| Multi-tenant: aislamiento de datos, listados, detalle, PATCH/cancel ajenos | backend `security-isolation-multitenant` (15), `tenant-isolation`, `tenant-isolation-api`, `audit:tenant-isolation`; from-zero crea un tenant que convive con `default` y `E2E Comercial`; `permissions-denied` | From-zero no hace intentos cruzados; los E2E de aislamiento crean sus propios tenants (no el from-zero) | Fase C1 `security-isolation-multitenant`; Fase B/D: con token del tenant from-zero pedir un id de `default` → 404/403; listados filtrados | P1 |
| Sucursal del documento (400/403), usuario sin sucursal, almacén restringido | backend `branch-required`, `branch-default-warehouse`, `warehouse-restriction`, `sucursales-circuito-a/b`, `list-branch-filter`, `payment-list-branch-filter`; `audit:branch-required:check`; UI `alta-sucursal-ui`, `circuito-sucursales-ui`, `permissions-denied` | No from-zero | Fase B (asistente de sucursal + usuario) y C1 (`branch-required`, `sucursales-circuito-*`); declarar | P1 |
| Permisos / roles / escalada / sesión / lockout / credenciales | backend `security-permissions-escalation`, `security-session-revocation`, `security-credentials-policy`, `security-lockout`, `auth-effective-permissions`, `auth-session`, `usage-marathon`; UI `permissions-denied`, `roles-catalog-ui`, `system-outputs-permissions-ui`; from-zero login con contraseña temporal y cambio | From-zero solo admin; no prueba rol limitado (CAJERO/POS_SUPERVISOR/VENDEDOR) en el tenant vacío | Fase C1 (reutilizar `security-*`); Fase B: usuario vendedor/login y permiso insuficiente → 403; declarar | P1 |
| Auditoría: `AuditLog` de CREATE/UPDATE/CANCEL con antes/después y motivo; no se edita/borra; bitácora | backend `document-audit` (8), `uat-f3-document-audit`, `uat2-p2-d5-bitacora`, `document-audit-history-ui` (UI), `annulment-tracking`; manual 12 | No from-zero; no SQL independiente de que un `AuditLog` existe por confirmación/anulación y que no hay `DELETE` | Fase D: SQL `AuditLog` por documento confirmado/anulado con `CANCEL` y motivo; Fase C1 `document-audit` | P1 |
| Contrato de error (`code` + `requestId`), 401/403/404/409 estables | from-zero tolera `/alerts/evaluate`; `invalid-ids`, `maestros-contrato`, `auth-*`; AGENTS §10 (leer cuerpo con `curl.exe`, no `Invoke-WebRequest` de PS 5.1) | No se audita el contrato de error en los rechazos del tenant from-zero | Fase B/D: capturar 409 `PERIOD_CLOSED`, 400, 403 y comprobar `code` + `requestId` == `x-request-id` (con `curl.exe`) | P2 |

### 3.9 Resumen de huecos priorizados (top 20)

| # | Hueco | Dominio | Prueba propuesta | Prio |
|---|---|---|---|---|
| 1 | La spec from-zero solo es UI hasta M7; M7b–M13 son API (18 escrituras) y el POS no se toca por pantalla | Config/from-zero | Corregir el plan from-zero o Fase B: compra, venta, POS y NC por UI en tenant vacío | **P0** |
| 2 | Corrida from-zero intento 1 caída por 429 de login (entorno) | Arnés | Re-ejecutar con `--no-deps` / espera ≥ 60 s; log y capturas (§2.4) | **P0** |
| 3 | No hay auditoría independiente del tenant from-zero porque el arnés restaura `erp_test` | Invariantes | Base dedicada `erp_cert` o auditoría dentro de la corrida; `audit:invariants`/`independent`/`reconcile`/`tracking` | **P0** |
| 4 | Identidades contables sin instrumento: GL inventario = Σ stock×avgCost; COGS = Σ salidas; clearing/provisión = informe; IVA/retenciones = libros | Contabilidad/inventario | Scripts/consultas independientes nuevas (§5.2, coordinar con `cert-invariants`) | **P0** (nuevo) |
| 5 | Ningún flujo de importación corre en from-zero; T1216/T1217 no tienen Playwright (Karma + E2E backend + build) | Importación | Spec Playwright nuevo de importación estimado/variación/clearing (Fase B) | **P1** |
| 6 | Ventas completas (cotización→…→cobro), NC/devolución, descuentos, multipago y multi-moneda solo sobre `default` | Ventas | Fase B from-zero por UI + reutilizar `sales-full-journey-ui`/`go-live-smoke` | P1 |
| 7 | Compras locales (solicitud→cotización→pedido→recepción→FCP→pago), retenciones y ND/NC solo sobre `default` | Compras | Fase B from-zero por UI + reutilizar `purchase-full-journey-ui`/`qa-purchase-receipt-invoice-payment` | P1 |
| 8 | Comisiones: sin E2E backend ni Playwright; from-zero M12 por API | Ventas/config | Spec UI de comisiones + E2E backend de plan/devengo/liquidación (o declarar) | P1 |
| 9 | Bancos/cuentas→GL y conciliación no se prueba en from-zero; sin identidad independiente saldo banco GL↔extracto | Tesorería | Fase B: banco+cuenta+extracto+conciliación; Fase D SQL de saldo | P1/P2 |
| 10 | Cierre de período/gestión, período cerrado y reapertura no se prueban en from-zero | Contabilidad | Fase B: cerrar→409→reabrir; Fase C2 `fiscal-year-close-reopen-ui` | P1 |
| 11 | Inmutabilidad del documento confirmado, período cerrado y anulación no se ejercitan en from-zero con aserción BD | Integridad | Fase D: PATCH/DELETE → 4xx + SELECT antes/después; reversa + `AuditLog` | **P0** |
| 12 | Sucursal múltiple/usuario restringido/multi-tenant no se prueban en from-zero | Seguridad | Fase B asistente sucursal + Fase C1 `security-isolation-multitenant`/`branch-required` | P1 |
| 13 | Quitar la deuda de cobertura: reportes sin E2E backend propio (`cash-flow`, `aging`, `stock-valuation`, `stock-rotation`, `batch-expiry`, `item-profitability`, `commissions`, `sales-by-salesperson`, `journal`, `general-ledger`), conteos sin suite backend | Reportes/inventario | Contraste con SQL en Fase D o declarar cada uno; no afirmar «todos los reportes probados» | P2 |
| 14 | Carga masiva/plantillas sin E2E por importador; límites CSV de tipos de gasto (sin cuentas/plantilla), C6, C8 | Config/importación | Declarar fuera del mínimo; si se cubre, E2E de bulk-import en from-zero | P2 |
| 15 | Centro de costo/dimensiones, apertura de saldos, producción, G2 y POS avanzado fuera del tenant vacío | Varios | Reutilizar specs `default` (Fase C2) y declarar no-from-zero; P2/P3 | P2 |
| 16 | **Sin E2E único** que combine estimado/variación + lote/serie (variación usa ítems sin lote; `landed-cost-lot-serial` usa PDE estándar) | Importación | Declarar el límite o crear caso combinado | P2 |
| 17 | Importación masiva de ítems/socios: `POST /items/import` y `POST /partners/import` sin E2E backend (solo UI `master-data-ui`) | Config | Declarar; E2E de import por API si se cubre | P2 |
| 18 | CRUD de grupos de descuento y de tipos de retención: UI (`discount-groups-ui`, `withholding-taxes-crud-ui`) sin suite E2E backend dedicada (solo efecto/validaciones) | Ventas/compras | Declarar; E2E de lifecycle si se cubre | P2 |
| 19 | Salidas del sistema / permisos por pantalla (`system-outputs-permissions-ui`) y SAP B1 (`sap-b1-ui-verification`) sin E2E backend dedicado | Seguridad/integraciones | Declarar; solo unitaria de SAP (`sap-integration.service.spec.ts`) | P2 |
| 20 | Estados financieros / ledger por cuenta: backend E2E solo indirecto (`reports-derived-quantities`, `sucursales-circuito-b`, `cost-center-reports`); sin suite dedicada de estado de resultados/ledger | Contabilidad | Fase D: contrastar `/reports/balance-sheet`, `/reports/income-statement` y mayor con SQL; `financial-statements.spec.ts` en Fase C2′ | P2 |

---

## 4. Diseño de la corrida T1218

### 4.1 Principios

1. **Primero lo que puede tumbar la afirmación**: arranque from-zero (429), from-zero M0–M13, invariantes
   independientes e inmutabilidad. Después la profundidad.
2. **Un solo consumidor de `erp_test` a la vez**. Playwright (from-zero y specs `default`) no se
   mezcla con `npm run test:e2e`. El orden recomendado dentro de la ventana es: Fase A → (Fase B
   nueva) → Playwright `default` (C2) → backend E2E (C1–C4) → Fase D/E. Si la Fase D necesita DB
   persistente, va sobre `erp_cert` (no sobre `erp_test` restaurada).
3. **Cada fase deja log propio** en `%TEMP%\purchase-audit-fase2\` (o el `--output` que fije el
   lead) con nombre `t1218-…`; no se sobrescribe el log del intento 1.
4. **Lo no ejecutado se declara**. El reporte final lleva una sección «no cubierto» copiada de §6.3.

### 4.2 Fase 0 — Preparación (≈10–15 min, sin suites)

- Confirmar que no hay `nest start`/`ng serve`/`playwright`/`jest` vivos ni los puertos 3000/4200
  ocupados; no hay otra corrida E2E en curso (AGENTS *Reglas de entorno*).
- Anotar SHAs y estado: `git rev-parse HEAD`; `git -C backend-erp rev-parse --short HEAD`;
  `git -C erp-frontend rev-parse --short HEAD` (al abrir T1218: raíz `480b0d7`, BE `ab6ab8d8`,
  FE `027954c6`; si cambia, registrar el nuevo).
- Anotar base y migraciones (solo lectura): `_prisma_migrations` en `erp_test`/`erp_uat2`/`erp_db`
  (140/140/141 filas/120 con T1217) y huella del arnés.
- Comprobar que `erp-frontend/e2e/.auth/user.json` existe si se usará `--no-deps`; si no, correr
  una vez `auth.setup` (o una spec normal) y esperar ≥ 60 s antes del from-zero.
- Limpiar/renombrar el log del intento 1 no: se conserva como evidencia del diagnóstico.

### 4.3 Fase A — From-zero UI M0–M13 (spec actual) — **P0**

- **Qué cubre**: M0–M1 (tenant vacío + Centro + maestros base), M2 perfil, M3 tasa, M4 plan de
  cuentas, M5 gestión+períodos, M6 series (14 tipos), M7 socios+artículos, M7b niveles de cuenta
  (API), M8 compra (API), M9 inventario (API), M10 venta (API), M11 lote/serie (API), M12 vendedor
  y comisión (API), M13 POS con serie + consistencia global (API).
- **Comando**: el de §2.4 (intento 2 con `--no-deps`). Presupuesto: el intento 1 consumió 7,2 min
  hasta el fallo (arranque del webServer + build/`ng serve` + `auth.setup`); con `--no-deps` el
  arranque del webServer sigue igual y los 15 tests deberían añadir la parte pesada de UI (M6/M7).
  Estimar **20–45 min**; medir. No hay medición reciente de duración total de la spec.
- **Evidencia**: log `t1218-humano-desde-cero-2.log`; capturas en el `--output`; resultado de los
  15 tests; `RECORRIDO_*` del log (checklist, asientos, balance, cartera).
- **Criterio**: 15/15 passed, 0 fallos, `1 passed` del setup no aplica con `--no-deps`; errores de
  consola solo `/alerts/evaluate`.
- **Riesgo**: 429 si se encadena con `auth.setup`; timeouts de UI en M6 (14 series) o M7; login
  lento; si un test falla, los siguientes no corren (serial) → aislar y repetir con la misma base
  restaurada (el teardown la restaura siempre).
- **Hallazgo honesto a dejar escrito**: la spec prueba UI solo hasta M7; M7b–M13 son API. No
  presentar la Fase A como «todo el recorrido por interfaz».

### 4.4 Fase B — Escenario profundo nuevo — **P1** (a automatizar; no existe hoy)

**B1. `erp-frontend/e2e/recorrido-humano-desde-cero-profundo.spec.ts`** (serial; tenant
`seedData:false` propio; no depende de `auth.setup`). Reutiliza el patrón de la spec from-zero
(`POST /tenants` superadmin, cambio de contraseña, login por pantalla). Recorre **por UI**:

1. **Compra local**: recepción (UI) → FCP confirmar (UI) → pago (UI); verifica stock, CxP y asientos
   (API); CxP 0 tras pagar.
2. **Venta**: factura (UI) → cobro (UI) → CxC 0; kardex = stock.
3. **NC / devolución** parcial con motivo (UI) → stock/CxC/IVA y asiento de reversa.
4. **POS**: terminal (UI) → abrir caja → venta con lote/serie (selector) → cierre de caja (UI) →
   esperado/diferencia y asiento; sesión cerrada.
5. **Inmutabilidad**: intentar editar la FCP/FV confirmada por UI (no disponible) y por API (4xx sin
   cambio); anular con motivo (UI) → reversa.
6. **Cierre**: cerrar período (UI/API) → documento nuevo → 409 `PERIOD_CLOSED`; reabrir con motivo.
7. Al final: `GET /reports/trial-balance` (Σdebe=Σhaber), `GET /partners/:id/balance`,
   `GET /items/:id/kardex`, y capturas.

Si el tiempo no permite todo B1, **orden mínimo**: compra→pago, venta→cobro y POS por UI en el
tenant from-zero (los tres que el usuario nombró explícitamente). El resto pasa a la lista de
«no cubierto».

**B2. `erp-frontend/e2e/importacion-estimado-variacion-ui.spec.ts`** (tenant `default`, datos
propios por proyecto; no from-zero): cierra el hueco T1216/T1217 declarado («no hay Playwright
nuevo»):
- crear tipo de gasto con `accrualAccountId`, `varianceAccountId` y plantilla (UI
  `/landed-cost-types`);
- PO con costos estimados → recepción que los copia;
- recepción con estimado → PDE estimado `APPLIED` → FCP real → PDE final: modo estándar y modo
  variación (`SETTLED`, `varianceTotal`), asientos por API;
- reportes `/reports/landed-cost-clearing` (clearing + sección provisiones + CSV) y F4
  `/reports/purchase-imports` con `varianceTotal`; anulaciones (final → APPLIED; estimado SETTLED
  → 400).

**B3. `erp-frontend/e2e/certificacion-impuestos-retenciones-ui.spec.ts`** (tenant `default` o
from-zero): indicador de impuesto propio + exento; `WithholdingTaxType` IT 3 % con cuenta;
FCP con retención y pago; libro de retenciones practicadas vs GL; IUE/RC-IVA por API (ya hay
backend E2E).

**B4. `erp-frontend/e2e/certificacion-cierre-inmutabilidad-ui.spec.ts`**: puede ser el bloque 5–6
de B1 si se implementa B1; si no, spec sobre `default` con gestión aislada.

**B5 (P2)**: `certificacion-comisiones-ui.spec.ts` (`/commission-plans`, `/commission-settlements`);
panel superadmin UI (alta de tenant `seedData:false`); comercial desde vacío.

> **Realismo**: B1 completo es un spec grande (la from-zero actual tiene 2.317 líneas y cubre menos
> operación por UI). Para la ventana de T1218 se propone **empezar por B1 mínimo** y B2; B3–B5 si
> hay tiempo o quedan declarados. La alternativa de bajo costo para «hoy» es **reutilizar** las
> specs `default` ya existentes (abajo) y declarar que no son from-zero.

### 4.5 Fase C — Regresión backend y Playwright por flujos (reutilizar)

> **Orden**: primero Playwright (Fase A y C2′; el arnés vuelca/restaura `erp_test`), después backend
> E2E (C1–C4). Datos del mapa de `cert-flows` (`t1218-flows-map.md` §§1, 4):
> - **`prepare-test-db`** (`npm run test:e2e:prepare`, una vez, con `erp_test` libre) hace
>   `prisma db push --accept-data-loss` + registra migraciones; **no siembra ni reinicia**:
>   `erp_test` conserva datos entre corridas. Por eso `db push` **no puede correr junto a Playwright**
>   y `prepare` se ejecuta una sola vez, antes de los subconjuntos; luego se invoca Jest directo.
> - **179 de 194 suites** usan `createTestData(prisma)` → crean su **propio tenant** (`test-tenant-…`)
>   y lo limpian; **no dependen del seed `default` ni del orden**. Las 14 excepciones:
>   `app`, `auth-effective-permissions`, `auth-session`, `cron-lock`, `migrations-history`,
>   `onboarding-tenant-vacio`, `pos-roles-backfill`, `security-credentials-policy`,
>   `security-lockout`, `security-permissions-escalation`, `security-session-revocation`,
>   `security-superadmin-auth`, `tenant-isolation`, `tenant-seed`.
> - `maxWorkers` ya es **1**; no hace falta `--runInBand` (no cambia). `migrations-history` exige
>   `prepare` previo. `security-superadmin-auth` afirma el **429 del 6.º login/min** del superadmin
>   (`super-admin-auth.controller.ts:42`): correrla **aislada** y no junto a `onboarding-tenant-vacio`
>   ni `tenant-seed` en el mismo minuto.
> - No alternar sin volver a ejecutar `prepare-test-db` y sin tener en cuenta que el baseline del
>   arnés cambia.

**C1 · Núcleo de integridad y configuración** (~15 suites, ~10–14 min):

```powershell
cd D:\ProyectosPython\erp_suite\backend-erp
npm run test:e2e:prepare
node --experimental-vm-modules --max-old-space-size=6144 node_modules/jest/bin/jest.js `
  --config ./test/jest-e2e.json --runTestsByPath `
  test/onboarding-tenant-vacio.e2e-spec.ts test/setup-base-masters.e2e-spec.ts `
  test/opening-closing-parametric.e2e-spec.ts test/fiscal-years-reopen.e2e-spec.ts `
  test/posting-date-period-guard.e2e-spec.ts test/document-series-numbering.e2e-spec.ts `
  test/document-audit.e2e-spec.ts test/security-isolation-multitenant.e2e-spec.ts `
  test/concurrency-documents.e2e-spec.ts test/cancellation-reason.e2e-spec.ts `
  test/annulment-tracking.e2e-spec.ts test/annulment-posting-date.e2e-spec.ts `
  test/sales-flow.e2e-spec.ts test/purchase-flow.e2e-spec.ts `
  test/returns-and-credit-notes.e2e-spec.ts 2>&1 | Tee-Object `
  -FilePath "$env:TEMP\purchase-audit-fase2\t1218-be-c1-nucleo.log"
```

> **Si el tiempo aprieta**, `cert-flows` ya calculó 10 **subconjuntos mínimos** por flujo
> (`t1218-flows-map.md` §4.2) que suman **≈47 min** (≈41 min únicos; 7 suites solapan):
> VEN-min 3,6 min (`sales-flow`, `returns-and-credit-notes`, `incoming-payments`,
> `partner-statement-circuit`, `credit-note-partial-money`, `sale-credit-note-iva`);
> POS-min 7,1 min (`pos-session-report`, `pos-cash-movements`, `pos-credit-qr`, `pos-post-sale`,
> `pos-refund-arqueo`, `pos-terminal-config`);
> COM-min 4,4 min (`purchase-flow`, `uat2-p2-d12-retenciones-practicadas`,
> `document-copy-purchases`, `purchase-foreign-currency`, `t276-purchase-invoice-link`,
> `obs6-frc-fiscal-iva`, `n07-compra-no-fiscal-descuento`);
> IMP-min 10,2 min (`purchase-order-estimates`, `purchase-receipt-estimated-costs`,
> `landed-cost-estimates`, `landed-cost-estimates-variance`, `landed-cost-apply-estimate`,
> `landed-cost-lot-serial`, `landed-costs`);
> INV-min 3,3 min; COST-min 4,8 min; CONT-min 3,5 min; INM-min 3,5 min; SEG-min 3,2 min;
> DOC-min 3,6 min. Es el plan B recomendado si la ventana es ≤ 1 h.
> El bloque **importación T1216/T1217** (7 suites) solo son ≈10,2 min; si solo hay ~15 min:
> `purchase-order-estimates`, `purchase-receipt-estimated-costs`, `landed-cost-estimates`,
> `landed-cost-estimates-variance`, `landed-cost-apply-estimate` (≈7,3 min).

**C2 · Impuestos, multi-moneda, bancos, reportes** (~12 suites, ~10–15 min):

`sale-credit-note-iva`, `tax-indicator-resolution`, `withholding-reports`, `iue`, `rc-iva`,
`foreign-currency`, `multi-currency-pricing`, `advance-application-foreign-currency`,
`exchange-rate-adjustments`, `bank-statements`, `bank-reconciliation`, `incoming-payments`,
`reports-derived-quantities`, `cost-center-reports`, `usage-marathon`.

**C3 · Importación, G2, costos, producción, lotes/series** (~16 suites, ~15–20 min por los tiempos
observados: `landed-cost-estimates-variance` 106 s, `landed-cost-apply-estimate` 77 s,
`purchase-order-estimates` 102 s, `landed-cost-clearing` 116–136 s, `landed-cost-lot-serial` 120 s,
`landed-cost-transit-warehouse` 187 s, `purchase-import-report` 128 s, `stock-revaluations` 85 s…):

`landed-costs`, `landed-cost-clearing`, `landed-cost-clearing-report`, `landed-cost-estimates`,
`landed-cost-estimates-variance`, `purchase-receipt-estimated-costs`, `purchase-order-estimates`,
`landed-cost-apply-estimate`, `landed-cost-lot-serial`, `landed-cost-types-csv`,
`purchase-import-fase2`, `purchase-import-report`, `stock-revaluations`, `batch-serial-flow`,
`tracking-reversal`, `n04-salida-costo-promedio`, `production-close`.

**C4 · POS** (~14 suites; estimado 15–20 min): `pos-cash-movements` (36 tests), `pos-currency` (30),
`pos-offline` (33), `pos-loyalty` (30), `pos-delivery` (21), `pos-delivery-advanced` (13),
`pos-foreign-invoice` (23), `pos-tips` (17), `pos-printing-drawer` (42), `pos-parked-sales` (26),
`pos-sales-docs` (27), `pos-refund-arqueo` (14), `pos-credit-qr` (27), `pos-post-sale` (18),
`pos-session-report` (17), `pos-cash-report-filters` (16).

**C2′ · Playwright `default` (reutilizar, no from-zero)** — una sola invocación agrupada (un
`webServer`, un `auth.setup`), esperando ≥ 60 s tras cualquier corrida previa:

```powershell
cd D:\ProyectosPython\erp_suite\erp-frontend
npx playwright test --project=chromium --workers=1 --reporter=line --output="$env:TEMP\purchase-audit-fase2\pw-t1218-default" `
  e2e/go-live-smoke.spec.ts e2e/sales-full-journey-ui.spec.ts e2e/purchase-full-journey-ui.spec.ts `
  e2e/financial-statements.spec.ts e2e/fiscal-year-close-reopen-ui.spec.ts `
  e2e/banking-reconciliation-flow.spec.ts e2e/inventory-operations-ui.spec.ts `
  e2e/stock-revaluation-ui.spec.ts e2e/production-full-journey-ui.spec.ts `
  e2e/purchase-import-fase2-ui.spec.ts e2e/purchase-import-frc-ui.spec.ts e2e/purchase-import-report-ui.spec.ts `
  2>&1 | Tee-Object -FilePath "$env:TEMP\purchase-audit-fase2\t1218-pw-default-1.log"
```

> Nota: `go-live-smoke` tiene 7 tests e incluye compra con retención, venta con lote/serie, NC,
> devolución, pago parcial, mult-moneda y el bloque «Cuadre: ecuación contable, saldos, inventario,
> impuestos, fechas UTC-4». Es la mejor pieza existente de «cuadre» sobre `default`; **no** es
> from-zero. `production-full-journey-ui` es largo (7 pasos) y `purchase-import-*` también: medir y
> si no cabe, priorizar `go-live-smoke`, `sales-full-journey-ui`, `purchase-full-journey-ui`,
> `financial-statements`, `fiscal-year-close-reopen-ui`, `inventory-operations-ui`.
> `pos-*` UI: si hay tiempo, agrupar `pos-ui`, `pos-tips-ui`, `pos-currency-ui`, `pos-offline-ui`,
> `pos-loyalty-ui`, `pos-delivery-ui`, `pos-printing-ui`, `pos-sales-docs-ui`, `pos-parked-sales-ui`,
> `pos-foreign-invoice-ui`; cada uno ya tiene sus casos y datos propios.

**Reglas**: `npx playwright test` sin `-c playlist.functional` corre el config normal (incluye
`auth.setup`); con `--project=chromium` solo Chromium. No usar `--no-deps` en C2′ (necesita
`auth.setup` para el storage state del tenant `default`). No correr C2′ a la vez que A/B/C.

### 4.6 Fase D — Invariantes independientes + inmutabilidad — **P0**

**Dónde**: sobre un tenant **persistente**. Dos caminos (elegir según decisión del lead):

- **D-a (recomendado, `erp_cert`)**: base dedicada migrada con `prisma migrate deploy`, API en
  puerto alterno y FE alterno; se corre el from-zero (o un escenario B1) sin `globalTeardown` que
  restaure; luego los scripts con `DATABASE_URL` apuntando a `erp_cert` y `--tenant=<id>` /
  `--slug=<slug>`. Requiere habilitar el arnés para base distinta de `erp_test` (hoy aborta a
  propósito): es una decisión de código del lead, no de este plan.
- **D-b (sin código nuevo)**: ejecutar las auditorías **durante** la corrida, dentro de la propia
  spec from-zero (un test final `M14` que invoque los endpoints de `/tenant-health` y/o un script
  por `child_process` con `DATABASE_URL=erp_test`), antes del `afterAll` y del teardown. Cualquier
  script que use `backend-erp/.env` apuntaría a `erp_db`: **hay que pasarle `DATABASE_URL` de
  `erp_test` explícitamente** (el arnés no lo exporta al proceso de la spec; verificar).
- **D-c**: volcar `erp_test` con el tenant from-zero antes del teardown y restaurarlo a otra base
  (`erp_cert`) — no hay flag en el arnés; sería manual.

**Comandos (con `DATABASE_URL` de la base de certificación en el entorno; nunca la de `.env` por
defecto):**

```powershell
cd D:\ProyectosPython\erp_suite\backend-erp
npm run audit:invariants -- --tenant=<ID> --samples=10
npm run audit:independent -- --tenant=<ID> --samples=10
npm run audit:reconcile -- --tenant=<ID> --max-samples=5
npm run audit:tracking
npm run audit:series-gaps
npm run audit:flows   # requiere API levantada; usa --tenant vía sub-baterías de reconcile
```

Salidas esperadas (criterio): `audit:invariants` sin `✗` en INVENTARIO, CxC/CxP, CONTABILIDAD,
CADENAS; `audit:independent` con los 6 frentes cuadrados (stock, CxC, CxP, balances, derivadas,
auditorías); `audit:reconcile` R1/R2/R5 en OK (R3 WARN informativo si hay G2/PDE, R4 aproximación
declarada); `audit:tracking`/`series-gaps`/`flows` sin errores. Las identidades **nuevas** de §5.2
se corren con el script/consultas que entregue `cert-invariants` (`%TEMP%\purchase-audit-fase2\t1218-invariants-plan.md`).

**Inmutabilidad y bordes (Fase D, sobre el mismo tenant)**:
- Tomar una factura de compra y una de venta confirmadas; `PATCH` y `DELETE` por API → 4xx; `SELECT`
  de importes/estado/`updatedAt` antes y después idénticos; `AuditLog` sin `UPDATE`/`DELETE` nuevo.
- Anular con motivo una factura del tenant; `SELECT` asientos `REVERSAL` = opuesto por cuenta,
  kardex revierte, `AuditLog` tiene `CANCEL` con motivo.
- Período cerrado: `SELECT` asientos POSTED con `postingDate` en período `CLOSED` = 0; intento de
  documento nuevo en ese período → 409 `PERIOD_CLOSED` y ninguna fila nueva.
- Idempotencia: reenviar la misma operación (si hay caso) → una sola factura/asiento (count SQL).
- Aislamiento: token del tenant de certificación sobre un id de `default` → 404/403 y sin cambios.

### 4.7 Fase E — Railway / UAT / on-prem (solo lectura) — **P1**

- **Railway**: `GET /health` 200 con `prisma: up`; contrato de error (`curl.exe` a una ruta inválida:
  `code` + `requestId` == `x-request-id`); cabecera `x-request-id`; huella de versión del build
  desplegado (commit/health extendido si existe; si no, declarar que la identidad se confirma en el
  panel); **OpenAPI canónico** contra el build local del mismo commit (`/api-json`; ordenar claves/
  enum antes de hashear — AGENTS *Disciplina de medición*); sin reset ni POST de negocio.
- **UAT `erp_uat2` y on-prem (b.42/b.43)**: no re-migrar; si se toca, solo smoke de lectura y
  registrar la versión. La evidencia T1217 (AUDIT) ya dice que están en 140; si hoy cambiaron,
  medir y declarar.
- **No** usar `Invoke-WebRequest` de PS 5.1 para leer cuerpos de error: `curl.exe` (AGENTS regla 10).

### 4.8 Presupuesto de tiempo y orden recomendado

| Orden | Fase | Contenido | Estimado | Estado / nota |
|---|---|---|---|---|
| 1 | 0 | preparación y verificación de estado | 10–15 min | — |
| 2 | A | from-zero M0–M13 (intento 2, `--no-deps`) | 20–45 min (sin medir; intento 1 gastó 7,2 min hasta el 429) | bloquea todo lo demás |
| 3 | B (mín.) | from-zero profundo por UI: compra, venta, POS, NC, cierre/inmutabilidad (nuevo spec) | implementación + 20–40 min de corrida | si no se alcanza a implementar, declarar |
| 4 | B2 | importación T1216/T1217 por UI (nuevo spec) | implementación + 10–20 min | cierra el «no Playwright T1217» |
| 5 | C2′ | Playwright `default` reutilizado (1 invocación agrupada) | 20–40 min | no from-zero |
| 6 | C1–C4 | backend E2E por flujos (≈55–70 suites) o los 10 mínimos (≈47 min) | 45–75 min | no la suite completa (132–192 min; reservar 3 h 30) |
| 7 | D | invariantes independientes + inmutabilidad | 15–30 min | requiere base persistente o M14 |
| 8 | E | Railway + UAT/on-prem solo lectura | 10–15 min | — |
| 9 | — | reporte final y «no cubierto» | 15 min | — |

**Si el tiempo es corto (corte mínimo defendible)**: 1 → 2 → 6 (solo C1) → 7 → 9, y declarar
B/B2/C2′/C3/C4/E como no ejecutados. **Nunca** sustituir la ejecución por la proyección: la
proyección de 132–192 min es una estimación de `cert-flows`, no una corrida.

**Resultado real de T1218 (2026-12-22):** Fase A **14/14** (intento 2, 9.9 min; run retenido,
9.3 min); Fase B **no implementada**; C2′ **15/15** tras corregir 3 specs (invocación 1: 40 PASS /
7 skipped / 3 FAIL); C1–C4: **unión de 63 suites / 599 tests → 63/63 suites PASS · 599/599 tests
PASS** (3.222,1 s; F4 corregido y re-corrido 4/4), no la suite completa; D **17 PASS · 4 FAIL · 7
NA** sobre el tenant 218 (1 defecto real corregido + 2 falsos positivos + 1 escenario); E **Vercel
OK / backend Railway no verificable**. Detalle en §8.

### 4.9 Plantilla de resultado (para el reporte final)

> La plantilla se llenó con los resultados medidos en **§8.1**; se conserva aquí como formato.

| Fase | Comando | Base | Tenant/slug | Inicio–fin | Resultado (tests/suites) | Log | Veredicto |
|---|---|---|---|---|---|---|---|
| A | … | erp_test | humano-… | | | `t1218-…` | PASA / FALLA / NO EJECUTADO |
| B | … | | | | | | |
| C1–C4 | … | erp_test | test-tenant-… | | | | |
| C2′ | … | erp_test | default | | | | |
| D | … | erp_cert / erp_test | | | | | |
| E | … | Railway | — | | | | |

---

## 5. Comprobaciones cuantitativas de cuadre

### 5.1 Identidades, fórmula y fuente

Tolerancia monetaria: **≤ 0,005 Bs** (medio centavo); cantidades ≤ 0,00005 (4 decimales).
`Σ` sobre el tenant certificado; `POSTED` y no `REVERSAL` para los informes (regla única de
`src/common/journal-entry-scope.ts`).

| # | Identidad | Fórmula | Instrumento existente | Estado |
|---|---|---|---|---|
| Q1 | Partida doble **por asiento** | Para todo asiento POSTED/no-REVERSAL: Σdebe(cuenta) = Σhaber(cuenta) (se compara asiento a asiento, no solo el total) | `audit:reconcile` R1; `audit:invariants` 3.1/3.2; `audit:independent` frente 4; SQL | **Existe** |
| Q2 | Balance de comprobación | Σ saldos deudores = Σ saldos acreedores; Σdebe = Σhaber del período; total = 0 | `GET /reports/trial-balance`; from-zero M13; `audit:reconcile` | **Existe** |
| Q3 | Ecuación contable | Activo = Pasivo + Patrimonio + Resultado del ejercicio | `/reports/balance-sheet` («Ecuación contable OK»); `financial-statements.spec.ts`; `reports-derived-quantities` | Existe (no en from-zero) |
| Q4 | Estado de resultados | Resultado = Ingresos − Costos − Gastos; coincide con «Resultado del ejercicio» del Balance | `/reports/income-statement`; `financial-statements.spec.ts` | Existe (no en from-zero) |
| Q5 | Stock = kardex (por artículo/almacén y tenant) | `Stock.stockPhysical` = Σ movimientos del kardex con signo (sin los de solo valorización); ΣStock = Σkardex; y = Σ`StockBatch.stockPhysical` (lotes) | `audit:reconcile` R2; `audit:invariants` 1.1/1.2/1.2b; `audit:independent` frente 1; from-zero M9/M10/M13; `/items/:id/kardex` | **Existe** |
| Q6 | Sin existencias negativas | `Stock.stockPhysical ≥ 0` y `StockBatch.stockPhysical ≥ 0` para todo par/lote | `audit:invariants` 1.3; `audit:independent` | Existe |
| Q7 | Costo promedio | `avgCost` = promedio ponderado corrido de las entradas (excluye G2/PDE que fijan costo; WARN) | `audit:reconcile` R3 (WARN) | Existe (WARN) |
| Q8 | **Inventario GL = Σ stock × avgCost** | Por cuenta de inventario: saldo del mayor (INVENTORY) = Σ por (artículo, almacén) `stockPhysical × avgCost`; apertura + entradas + salidas + ajustes + G2/PDE + traspasos = saldo | **No existe** hoy en los scripts (revisado `audit-reconcile`, `audit-invariants`, `audit-independent`) | **NUEVA — Fase D** |
| Q9 | **COGS = Σ salidas valorizadas** | Saldo deudor de COGS (y costo por línea de factura/entrega) = Σ costo de las salidas de kardex de venta (base) | **No existe** como identidad independiente | **NUEVA — Fase D** |
| Q10 | **COGS/Inventario tras G2/PDE** | Δinventario = ±valorización G2; PDE: Dr Inventario (en existencia) + Dr COGS (vendido) = Cr clearing/gasto/provisión; en modo variación Inv/COGS al estimado y delta a variación | Backend `stock-revaluations` (20), `landed-cost-estimates*`, `landed-cost-clearing`; identidad revisada en tests por documento | Parcial (por documento; no saldo global) |
| Q11 | CxC por factura y por socio | Por factura viva: `total − Σ cobrado aplicado − Σ NC aplicada = balanceDue`; Σ saldo = `PartnerBalance.balanceAR` (no `Partner.incomingBalance`, que es anticipos); CxP espejo (`balanceAP`) | `audit:independent` frentes 2/3; `audit:invariants` 2.1/2.2/2.3; from-zero M8/M10; `go-live-smoke` | **Existe** |
| Q12 | Anticipos / a cuenta | `advanceAR/advanceAP` = Σ anticipos aplicados/pendientes; NC con base pagada → abono; reembolso baja el saldo | `audit:independent`; `advance-application-foreign-currency`; `pos-refund-arqueo`; `credit-note-return-pending` | Existe (parcial) |
| Q13 | **Clearing**: saldo del informe = saldo GL | Por cuenta de clearing: saldo del mayor = `saldoFinal` del informe `/reports/landed-cost-clearing`; Σ débitos FCP/FRC − créditos PDE/NC/devolución; 0 tras capitalizar | Backend `landed-cost-clearing-report` (6) verifica por documento; **no** hay chequeo GL↔informe independiente | **NUEVA — Fase D** |
| Q14 | **Provisión**: saldo GL = pendiente del informe | Por cuenta de provisión: saldo acreedor = `pendingAmountBase` de `/reports/landed-cost-provisions`; 0 tras PDE final (modo estándar) o `SETTLED` (variación) | Backend `landed-cost-estimates*` por documento; sin chequeo independiente GL↔informe | **NUEVA — Fase D** |
| Q15 | **Variación P&L** | `varianceTotal` F4 = Σ asientos de variación (cuentas `varianceAccountId`) del rango; `expenseTotalBase = capitalizedTotal + cogsTotal + varianceTotal` | Backend `landed-cost-estimates-variance`, `purchase-import-report`; F4 `varianceTotal` (Karma); sin independiente | **NUEVA — Fase D** (P2) |
| Q16 | **IVA** | IVA débito fiscal (mayor `TAX_OUTPUT`) = Σ IVA de ventas/ND − NC; IVA crédito fiscal (`TAX_INPUT`) = Σ IVA de compras/FRC − NC compra; libros `/reports/iva-books` con `cuadraGl=true`; anuladas fuera | Backend `sale-credit-note-iva`, `tax-indicator-resolution`, `t270`, `obs6`, `f2-reserva`; libro con `cuadraGl`; sin chequeo independiente | Parcial / **NUEVA — Fase D** |
| Q17 | **Retenciones practicadas** | Σ retenido por tipo/cuenta = saldo de cuentas de retención por pagar del mayor (criterio `POSTED_AND_REVERSED`, por cuenta y período); libro `/reports/withholding-practiced` con «Cuadra GL» | Backend `withholding-reports` (7); UI `withholding-suffered-report-ui`; `go-live-smoke` (IT) | Existe por documento; **NUEVA** independiente |
| Q18 | **Retenciones sufridas** | Ídem sufridas: Σ retenido = movimiento de cuentas de retención sufrida/activo por período; certificado PDF/Excel | Backend `withholding-reports`; UI `withholding-suffered-report-ui` | Parcial |
| Q19 | **IT / IUE / RC-IVA** | IT: 3 % sobre base (según indicador); IUE: base = resultado contable, 25 %, pagos no cambian la determinación; RC-IVA: 13 % del neto con mínimo de 2 × SMN (sin SMN → 400) | Backend `iue` (3), `rc-iva` (4), `tax-indicator-resolution`; `go-live-smoke`; `/reports/tax-declaration` | Existe (backend) |
| Q20 | **Lotes y series** | Por lote: Σ kardex = `StockBatch.stockPhysical`; serie única por artículo, estado `AVAILABLE`/`SOLD` coherente con movimientos; anulación/devolución revierte estado; kardex por `batchId`/`serialNumberId` suma a la existencia | `audit:invariants` 1.2/1.4; `audit:tracking`; from-zero M11/M13; `batch-serial-flow`, `tracking-reversal`, `annulment-tracking` | Existe |
| Q21 | Cantidades derivadas | `deliveredQty`/`invoicedQty`/`receivedQty` = Σ documentos ACTIVOS que las explican (T265); cadenas FRV/FV/NC por naturaleza | `audit:independent` frente 5; `audit:invariants` CADENAS (4.1–4.6) | Existe |
| Q22 | Numeración | `nextNumber − 1` = último emitido; huecos solo auditables (fallo tras reservar); únicos/contiguos bajo 20 altas concurrentes; serie por sucursal no consume la global | `document-series-numbering` (5); `audit:series-gaps` | Existe (no en from-zero) |
| Q23 | **Cierre de ejercicio** | Tras `YEAR_CLOSING`: cuentas de resultado en 0; patrimonio incluye el neto en `RETAINED_EARNINGS`/`ACCUMULATED_LOSS`; asiento cuadrado; apertura siguiente sin duplicar resultado | Backend `opening-closing-parametric` (15), `fiscal-years-reopen` (8); UI `fiscal-year-close-reopen-ui` | Existe por documento |
| Q24 | **Período cerrado** | Ningún asiento POSTED con `postingDate` en período CLOSED; ningún documento nuevo confirmado dentro | `posting-date-period-guard` (15); `fiscal-years-reopen` (8); **NUEVA**: SQL directo | Parcial → **NUEVA** |
| Q25 | **Bancos** | Saldo GL de la cuenta bancaria = Σ movimientos del extracto registrado + cobros/pagos por esa cuenta (conciliado); diferencia 0 al cerrar `RECONCILED` | `bank-statements` (5), `bank-reconciliation` (3); UI `banking-reconciliation-flow`; sin chequeo independiente | Parcial → **NUEVA** (P2) |
| Q26 | **Producción / WIP** | WIP = 0 tras cierre de orden (`production-full-journey-ui` paso 6; `production-close`); WIP = Σ emisiones − Σ recibos − Σ recursos; variación a `WIP_VARIANCE` | Backend `production-*`, UI `production-full-journey-ui` | Existe |
| Q27 | **Duplicados / huérfanos** | Cada documento que debe asentar tiene exactamente 1 asiento POSTED (y ninguno de más); no hay asientos duplicados por `sourceDocumentType/id`; no hay kardex huérfano | `audit:invariants` 3.x; `audit:independent` frente 4 | Parcial → SQL nuevo (P1) |
| Q28 | **Multimoneda** | Cuenta M/E: saldo por moneda = 1.000 USD (no 6.960 Bs); equivalente base = moneda × tasa congelada; revaluación = diferencia contra cuentas `EXCHANGE_GAIN`/`EXCHANGE_LOSS`; CxC M/E | `foreign-currency` (5), `exchange-rate-adjustments` (3), `exchange-rate-remediation` (6), `multi-currency-pricing` (8) | Existe (backend) |

### 5.2 Identidades nuevas a implementar en Fase D (coordinar con `cert-invariants`, task-129)

Las cuatro que hoy **no** tienen instrumento (revisión hecha sobre `audit-reconcile.ts`,
`audit-invariants.ts`, `audit-independent-reconcile.mjs`, `src/tenant-health/*`):

1. **GL inventario = Σ stock × avgCost** (Q8): por cuenta de inventario y por almacén; excluir o
   tratar explícitamente G2/PDE/ajustes de costo; comparar con `GET /reports/stock-valuation`
   (si existe) y con `Stock.avgCost`.
2. **COGS = Σ salidas valorizadas** (Q9): por período y cuenta; `SALE_INVOICE`/`DELIVERY_ORDER`
   kardex de salida × costo; conciliar con el debe de COGS del mayor.
3. **Clearing y provisión GL ↔ informes** (Q13/Q14/Q15): saldo del mayor por cuenta = `saldoFinal`
   / `pendingAmountBase`; `varianceTotal` = Σ variación.
4. **IVA/retenciones ↔ mayor** (Q16/Q17/Q18): libros con `cuadraGl` y su contraste independiente
   por cuenta/período; más banco GL ↔ extracto (Q25) si se incluye.

Cada una debe: ser **solo lectura** (`SET default_transaction_read_only = on`), tolerar
centavos (≤ 0,005), informar `esperado · medido · desvío` y fallar con exit ≠ 0 si el desvío supera
la tolerancia. El plan de `cert-invariants` está en `%TEMP%\purchase-audit-fase2\t1218-invariants-plan.md`
(al cierre de esta redacción aún no estaba publicado; si existe al ejecutar, se sigue ese).

### 5.3 Comprobaciones de inmutabilidad/integridad (SQL, solo lectura, Fase D)

- `SELECT` de asientos `POSTED` con `postingDate` en período `CLOSED` → **0 filas**.
- `SELECT` de documentos confirmados con `updatedAt` distinto entre dos lecturas tras intento de
  PATCH → **sin cambio**; el intento devuelve 4xx con `code`.
- Por documento anulado: Σ líneas del asiento original + Σ líneas de sus `REVERSAL` por cuenta = 0;
  kardex: Σ movimientos del documento + reversa = 0 por (artículo, almacén, lote/serie).
- `AuditLog`: existe fila de `CREATE`, `CANCEL` (con motivo) por documento; no hay `DELETE` sobre
  `AuditLog` (si la tabla lo permite, la prueba es que el conteo nunca baja).
- Duplicados: `GROUP BY sourceDocumentType, sourceDocumentId HAVING count(*) > 1` sobre asientos
  POSTED no-REVERSAL → **0 filas** para documentos que asientan una vez.
- Series: `nextNumber − 1 = max(correlativo emitido)` por serie, o hueco listado por
  `audit:series-gaps` con su causa.

---

## 6. Riesgos y límites declarados

### 6.1 Riesgos operativos (con evidencia y mitigación)

| Riesgo | Evidencia | Mitigación |
|---|---|---|
| **429 de login** al encadenar `auth.setup` + from-zero | Intento 1: `t1218-humano-desde-cero-1.log` L2704–2707, L2744–2745; throttle fijo `auth.controller.ts:53`; el login de superadmin tiene el mismo límite (`super-admin-auth.controller.ts:42`) y `security-superadmin-auth` afirma el 429 del 6.º intento | `--no-deps` para la from-zero (no usa `e2e/.auth/user.json`); o espera ≥ 60 s entre `auth.setup` y la spec; no reintentar en caliente; `security-superadmin-auth` aislada y no junto a `onboarding-tenant-vacio`/`tenant-seed` en el mismo minuto |
| **Suites E2E largas** | Proyección actual **132–192 min** (194 suites, 1.523 tests estáticos; reservar 3 h 30; última completa 2026-12-16: 6.768 s); 10 subconjuntos mínimos ≈47 min; suite funcional Playwright completa ≈981 tests / 1–1,5 h + arranque | Correr subconjuntos C1–C4 (o los mínimos de `t1218-flows-map.md` §4.2) por flujos; declarar lo no corrido; no prometer suite completa en ventana corta |
| **Flakiness / fallos históricos** | `t1218-merged-times.json`: 41 de 194 specs con al menos un FAIL histórico; p. ej. `discount-propagation` 30 tests 65→142 s, `pos-currency`, `purchase-import-fase1`, `sale-invoice-uom-cost`; corridas del 15/16-12 con 9 y 7 fallos antes de la verde | Aislar en rojo (spec sola, log), comparar con histórico; no atribuir a producto sin A/B; registrar el fallo como entorno si es 429/timeout/puerto |
| **Dependencia entre corridas / estado de `erp_test`** | El arnés Playwright vuelca/restaura; `prepare-test-db` hace `prisma db push --accept-data-loss` + registra migraciones, **no siembra ni reinicia**; 179/194 suites E2E usan `createTestData` (tenant propio), 14 excepciones; algunas suites pueden dejar residuo | Orden A/B/C2′ → C1–C4; no simultáneo; `prepare` una vez con `erp_test` libre; si se alterna, re-preparar y considerar el baseline; no confiar en filas de una corrida anterior |
| **El teardown restaura `erp_test`** ⇒ no se puede auditar el tenant from-zero después | `global-teardown.ts` + `db-snapshot.mjs`; log intento 1 L2740–2741 | Fase D sobre `erp_cert` o auditoría dentro de la corrida (M14); no intentar `audit:invariants --slug=humano-…` después (ya no existe) |
| **`erp_test` es la única base que el arnés acepta** | `e2e/harness/test-database-url.cjs` (aborta si no es `erp_test`) | Base dedicada exige cambio de arnés (decisión del lead); si no se hace, usar D-b/M14 y declarar la limitación |
| **Reset/seed destructivo accidental** | `playwright.config.ts` siembra `default` contra `erp_test`; `db:recreate`/`migrate reset` borran | No correr `db:recreate` ni `seed` contra `erp_db`/`erp_uat2`; `e2e:visual` siembra `erp_test` por diseño; leer `runbook-go-live.md` antes de tocar Railway |
| **Datos UAT/on-prem** | `erp_uat2` 140+1/141; on-prem b.42/b.43; TLS sin credenciales default | Solo lectura; nada de mutaciones de negocio; si se requiere algo destructivo, lo decide el usuario |
| **Puertos/ocupación** | 3000/4200 = arnés; 4300/8443 = on-prem demo/TLS; 3100/4400 propuestos para `erp_cert` | Verificar procesos antes; no matar procesos del usuario; usar puertos alternos solo con config propia |
| **Límites de UI para tareas masivas** | Importadores existen por endpoint/plantilla (`/items/bulk-import`, `/partners/bulk-import`, `/accounts/bulk-import`, etc.) y `master-data-ui` toca `bulk-import`; **no hay E2E por importador**; CSV de tipos de gasto sin cuentas/plantilla y sin revalidar ambigüedad (C6); `BULK_IMPORT_SAFE_MODE=true` por defecto | No usar la UI para volume de prueba; no prometer carga masiva certificada; si se prueba, hacerlo por API con plantilla y verificar cuentas/efectos; declarar límites |
| **Hardware / integraciones** | Agente POS solo *dry-run*, sin impresora real; QR con referencia manual; conciliación por archivo | Declarar no cubierto el hardware y las pasarelas reales |
| **From-zero depende de `mustChangePassword` y del orden del checklist** | from-zero beforeAll cambia la contraseña temporal por API; rate limit global de login | Mantener el orden; si un paso previo falla, los siguientes no corren (serial); no «arreglar» a mano la BD |
| **Expectativa vs realidad del plan from-zero** | `recorrido-humano-desde-cero.md:24,64` dice «solo la interfaz; API solo para verificar», pero la spec escribe por API en M7b–M13 y el POS de M13 es API | Declararlo en el reporte; corregir el plan o hacer B1; no vender la Fase A como «todo por UI» |

### 6.2 Límites funcionales declarados que la certificación debe repetir (no son fallos)

De `plan-parametrizacion-contable.md` §10.10 y `guia-parametrizacion-cuentas.md` §10 (T1217):

- Política mixta de variación **no** permitida (400); sin IVA/tributos estimados; **G2 automática
  no** (G2 es manual); un solo estimado vigente por origen; estimados solo al crear la recepción
  (guardada es solo lectura); plantillas solo precargan; PO solo copia a recepción desde pedidos
  (no desde multi-cotización/multi-reserva); CSV del maestro de tipos de gasto sin cuentas/plantilla
  (C6); reporte de provisiones sin paginación; F4 sin vista «estimado vs real» (sí el reporte);
  `apply-estimate` prohibido con gastos trazados a factura real; anular `SETTLED` → 400; anular
  PDE final en modo variación devuelve a `APPLIED`; **sin Playwright nuevo de T1217** (hasta que
  B2 se implemente).
- C8 (preview de NC en borrador no transporta clearing), ND de compra y devolución logística no
  rutean a clearing, separación estándar/moving-average: límites declarados.
- Multi-moneda: `POS` divisa solo con config; el crédito/abono en divisa solo local (según
  manual 13); delivery solo local; etc. (se detallan en manuales).
- Comisiones: no hay E2E backend/UI; el plan from-zero M12 cubre un caso por API (unitarias:
  `commission-plans.service.spec`, `commission-settlements.service.spec`, `commission-allocation.util.spec`,
  `commission-plan.util.spec`, `reports.commissions.spec`).
- Cobertura de importación **por piezas, no todo junto**: un mismo E2E no combina estimado/variación
  con lote/serie (`landed-cost-estimates-variance` y `purchase-order-estimates` usan ítems sin
  lote/serie; `landed-cost-lot-serial` usa PDE estándar). Se cubren por separado; declararlo si se
  certifica «importación con provisión + variación + lote» como un solo flujo.
- `erp_uat2`/on-prem/TLS: credenciales por defecto no válidas en TLS ⇒ sin smoke autenticado.
- SAP B1: solo unitaria `sap-integration.service.spec.ts` + UI `sap-b1-ui-verification.spec.ts`, sin
  E2E de integración.

### 6.3 Qué queda declarado como NO cubierto si la ventana no alcanza

Copiar esta lista al reporte final marcando lo que sí se ejecutó:

> **Estado T1218 (2026-12-22):** la lista marcada está en **§8.7**; esta es la lista de diseño.

1. Operación **por UI** en tenant from-zero más allá de M0–M7 (compra, venta, NC, POS, inventario
   son API en la spec actual) — salvo que se implemente/ejecute B1.
2. Importación (FRC/FCP/PDE/clearing/provisión/variación/tracking/F4) en tenant from-zero y su UI
   Playwright (B2) — hoy solo backend E2E + Karma + build.
3. Full backend E2E (194 suites) y full Playwright funcional: si no se corre, declarar solo los
   subconjuntos C1–C4/C2′ ejecutados.
4. POS avanzado (offline, lealtad, delivery, multi-moneda, impresión, pedidos/cotizaciones,
   propinas) en tenant from-zero: solo `default` si se corre C2′.
5. Producción, ensamblaje, G2, conteos, centros de costo/dimensiones, apertura de saldos: solo
   `default`/backend si se corre; no en from-zero.
6. Identidades nuevas Q8/Q9/Q13/Q14/Q15/Q16/Q17/Q18/Q25: si `cert-invariants` no las entrega y no se
   corren, declararlas como **no verificadas** (no «cuadra»).
7. Suite completa `audit:reconcile` con sub-baterías puede requerir API levantada; si no se corre,
   declarar qué frente sí y cuál no.
8. Hardware de impresión/cajón, pasarelas de pago, banco online, correo, backups, rendimiento,
   pentest, migración de datos reales y aceptación fiscal/legal.
9. Cualquier spec que falle y no se aísle: se reporta FAIL, no se omite.

---

## 7. Anexos

### A. Mapa spec → dataset (¿tenant vacío o `default`?)

| Spec / familia | Dataset | ¿From-zero? |
|---|---|---|
| `recorrido-humano-desde-cero.spec.ts` (15 tests; UI M0–M7, API M7b–M13) | tenant propio `humano-…` con `seedData:false` | **Sí** (config UI; operación API) |
| `setup-center-from-scratch.spec.ts` (1) | tenant propio `e2e-cfg-…`, `seedData:false` | **Sí** (Centro + maestros base) |
| `recorrido-humano-desde-cero-profundo.spec.ts` (**propuesto**, B1) | tenant propio vacío | **Sí** (UI operativa) |
| `importacion-estimado-variacion-ui.spec.ts` (**propuesto**, B2) | `default` (datos propios) | No |
| Backend: `onboarding-tenant-vacio.e2e-spec.ts`, `setup-base-masters.e2e-spec.ts` | tenants propios | **Sí** (vacío/alta) |
| Backend: `opening-closing-parametric`, `fiscal-years-reopen`, `posting-date-period-guard`, `document-series-numbering`, `security-isolation-multitenant`, `concurrency-documents`, `cancellation-reason`, `annulment-tracking`, `annulment-posting-date`, `document-audit`, `sales-flow`, `purchase-flow`, `returns-and-credit-notes` | tenants propios de cada suite | No (fixtures propios, no centro de configuración) |
| `go-live-smoke.spec.ts` (7 tests: compra con retención, venta lote/serie, NC, devolución, pago parcial, mult-ME, cuadre) | `default` + `opening:apply` | No |
| `sales-full-journey-ui`, `qa-sales-flow`, `sales-document-flow-ui`, `sale-reserve-invoice-from-order-ui`, `sale-delivery-from-reserve-invoice-ui`, `sale-invoice-from-delivery-ui`, `sales-order-from-quotation-ui`, `service-line-*`, `sales-full-flow-credit-note`, `sales-multi-delivery-credit-note`, `credit-note-return-pending-ui`, `annulment-*`, `anulacion-composicion-factura-ui` | `default` | No |
| `purchase-full-journey-ui`, `qa-purchase-flow`, `qa-purchase-receipt-invoice-payment`, `purchase-invoice-from-origin-ui`, `purchase-reserve-invoice-from-order-ui`, `purchase-credit-note-*`, `purchase-full-flow-credit-note`, `purchase-service-line-ui`, `purchases-billing-guards`, `purchase-import-fase2-ui`, `purchase-import-frc-ui`, `purchase-import-report-ui`, `landed-cost-*-ui`, `ux-*` | `default` | No |
| `inventory-operations-ui`, `stock-revaluation-ui`, `qa-stock-flow`, `kardex`, `traceability-flow`, `production-full-journey-ui`, `stock-*` | `default` | No |
| `banking-reconciliation-flow` | `default` (contable) | No |
| `banking-reconciliation-commercial` | tenant `E2E Comercial` (sembrado, `accountingEnabled=false`) | No |
| `financial-statements`, `fiscal-year-close-reopen-ui`, `month-close-visual`, `opening-balances-ui`, `account-ledger`, `account-mappings-ui`, `master-data-ui`, `partner-defaults-ui`, `credit-panel`, `withholding-*`, `qa-tax-calculations`, `qa-document-series`, `qa-document-drafts`, `qa-reconciliation`, `qa-multitienda`, `qa-buttons-interaction`, `qa-ui-regression`, `qa-visual-checks`, `permissions-denied`, `roles-catalog-ui`, `system-outputs-permissions-ui`, `alta-sucursal-ui`, `circuito-sucursales-ui`, `document-audit-history-ui`, `document-flow-map-ui`, `annulment-reversal`, `exchange-*`, `document-date-exchange-rate-ui`, `document-flow-map-ui` | `default` | No |
| `pos-ui`, `pos-tips-ui`, `pos-currency-ui`, `pos-delivery-ui`, `pos-delivery-advanced-ui`, `pos-loyalty-ui`, `pos-offline-ui`, `pos-printing-ui`, `pos-sales-docs-ui`, `pos-parked-sales-ui`, `pos-foreign-invoice-ui`, `pos-density` | `default` (config propia por spec; POS/lealtad/divisa/delivery/offline se configuran en la propia corrida) | No |
| `ui-states` | `default` recién sembrado (proyecto `estado-vacio`, primero) | No |
| `setup-center-from-scratch` | propio vacío | **Sí** |

### B. Lista exacta de suites/comandos de la corrida

```powershell
# ── Fase 0 ────────────────────────────────────────────────────────────────────────
cd D:\ProyectosPython\erp_suite
git rev-parse HEAD; git -C backend-erp rev-parse --short HEAD; git -C erp-frontend rev-parse --short HEAD
# (verificar puertos 3000/4200 libres; no hay otra suite E2E corriendo)

# ── Fase A: from-zero (intento 2) ────────────────────────────────────────────────
cd erp-frontend
npx playwright test e2e/recorrido-humano-desde-cero.spec.ts --project=chromium --no-deps --workers=1 `
  --reporter=line --output="$env:TEMP\purchase-audit-fase2\pw-t1218-fromzero" `
  2>&1 | Tee-Object -FilePath "$env:TEMP\purchase-audit-fase2\t1218-humano-desde-cero-2.log"

# ── Fase C2′: Playwright sobre default (reutilizar; no from-zero) ────────────────
#     (esperar ≥ 60 s tras la corrida anterior; una sola invocación)
npx playwright test --project=chromium --workers=1 --reporter=line `
  --output="$env:TEMP\purchase-audit-fase2\pw-t1218-default" `
  e2e/go-live-smoke.spec.ts e2e/sales-full-journey-ui.spec.ts e2e/purchase-full-journey-ui.spec.ts `
  e2e/financial-statements.spec.ts e2e/fiscal-year-close-reopen-ui.spec.ts `
  e2e/banking-reconciliation-flow.spec.ts e2e/inventory-operations-ui.spec.ts `
  e2e/stock-revaluation-ui.spec.ts 2>&1 | Tee-Object -FilePath `
  "$env:TEMP\purchase-audit-fase2\t1218-pw-default-1.log"

# ── Fase C: backend E2E por flujos (NO antes de que Playwright termine) ─────────
#    prepare una sola vez con erp_test libre (db push + registro; NO siembra ni reinicia)
cd ..\backend-erp
npm run test:e2e:prepare
node --experimental-vm-modules --max-old-space-size=6144 node_modules/jest/bin/jest.js `
  --config ./test/jest-e2e.json --runTestsByPath `
  test/onboarding-tenant-vacio.e2e-spec.ts test/setup-base-masters.e2e-spec.ts `
  test/opening-closing-parametric.e2e-spec.ts test/fiscal-years-reopen.e2e-spec.ts `
  test/posting-date-period-guard.e2e-spec.ts test/document-series-numbering.e2e-spec.ts `
  test/document-audit.e2e-spec.ts test/security-isolation-multitenant.e2e-spec.ts `
  test/concurrency-documents.e2e-spec.ts test/cancellation-reason.e2e-spec.ts `
  test/annulment-tracking.e2e-spec.ts test/annulment-posting-date.e2e-spec.ts `
  test/sales-flow.e2e-spec.ts test/purchase-flow.e2e-spec.ts `
  test/returns-and-credit-notes.e2e-spec.ts 2>&1 | Tee-Object `
  -FilePath "$env:TEMP\purchase-audit-fase2\t1218-be-c1-nucleo.log"
# ... C2, C3, C4: mismos comando/patrón cambiando la lista (ver §4.5).

# ── Fase D: invariantes (base de certificación; DATABASE_URL explícita) ─────────
#    (solo si el tenant persiste: erp_cert o M14 dentro de la corrida)
$env:DATABASE_URL = "<url de la base de certificación>"
npm run audit:invariants -- --tenant=<ID> --samples=10
npm run audit:independent -- --tenant=<ID> --samples=10
npm run audit:reconcile -- --tenant=<ID> --max-samples=5
npm run audit:tracking
npm run audit:series-gaps
```

> `audit:reconcile` y `audit:flows` son los únicos que pueden pedir API levantada; `audit:invariants`
> e `audit:independent` son Prisma/SQL directo. Todos son de solo lectura. El `DATABASE_URL` del
> entorno manda sobre `backend-erp/.env` (no dejar que apunte a `erp_db` por descuido).

### C. Evidencia y artefactos en `%TEMP%\purchase-audit-fase2`

| Archivo | Qué es | Verificado |
|---|---|---|
| `t1218-humano-desde-cero-1.log` | intento 1 from-zero (falló 429; 1 passed/13 did not run; erp_test restaurada) | Sí (449.056 B, 22:41) |
| `t1218-suite-table.json`, `t1218-spec-titles.json`, `t1218-spec-titles.txt` | inventario estático de los 194 E2E backend (tests por suite, títulos) | Sí |
| `t1218-merged-times.json`, `t1218-all-runs.txt`, `t1218-full-runs.txt`, `t1218-full-analysis.txt` | tiempos observados en logs y corridas completas históricas | Sí (por `cert-flows`) |
| `t1218-projection.txt` | proyección del E2E backend actual (132–192 min según `t1218-flows-map.md` §2) | Sí (por `cert-flows`) |
| `t1218-functional-static.json` | análisis estático de specs Playwright (189; ignorados 21; chromium 167; ui-states 1) | Sí |
| `t1218-flows-map.md` | mapa de suites → flujo → cobertura → tiempo y plan de ejecución (10 subconjuntos mínimos ≈47 min; `IMP-min` 7 suites ≈10,2 min; huecos §6.3; Playwright funcional §5) | Sí (68.871 B, 22:47, `cert-flows`/task-130) |
| `t1218-humano-desde-cero-2.log` | intento 2 from-zero con `--no-deps` (14 tests, sin `auth.setup`) | **PASS 14/14 (9.9m)**; `erp_test` restaurada `59c7dd74f76a` (484.188 B, 22:53) |
| `root-be-push-t1217.log` | pre-push T1217: 438/438 suites, 6.141/6.141 tests | Sí (citado en AUDIT T1217) |
| `t1218-invariants-plan.md` | plan de invariantes independientes (76.034 B, `cert-invariants`/task-129) | Sí (23:07); ejecutado en Fase D (§8.4) |
| `root-fe-push-t1217.log`, `root-fe-bundle-t1217.log`, `root-push-t1217.log` | Karma 5.802, bundle 158,6/2.361,8 kB, `ci:local` 13/13 | Sí (citados en AUDIT T1217) |
| `t1218-fromzero-retain.log`, `t1218-invariants-fromzero.log`, `t1218-restore-after-fromzero.log` | run retenido (14/14, 9.3m, tenant 218 `humano-828459`), invariantes sobre 218 (17 PASS · 4 FAIL · 7 NA) y restauración de `erp_test` (`b5e3503d7f19`) | Sí (§8.2/§8.4) |
| `t1218-ui-avanzado-1.log`/`-1-summary.json`, `t1218-ui-avanzado-informe.md`, `t1218-ui-avanzado-3.log`/`-3-summary.json` | bloque UI avanzado: invocación 1 (40 PASS/7 skip/3 FAIL) y rerun tras corregir 3 specs (15 passed) | Sí (§8.3) |
| `t1218-invariants-clone-v3.log`, `t1218-invariants-onprem-demo-clone.log`, `t1218-investigate-1/2/3.out.txt` | clones de diagnóstico (`erp_db` y demo on-prem) e investigación de I02/I04/T02 | Sí (§8.4) |
| `t1218-pos-branch-fix-gates.log`, `t1218-pos-branch-fix-lint2.log`, `t1218-pos-branch-fix-derived{,2}.log`, `t1218-pos-branch-fix-reanchor-dry.log` | gates locales del fix `branchId` y reanclaje `derived` | Sí (§8.4) |
| `t1218-backend-e2e-min.log`/`-informe.md`/`.meta`, `t1218-backend-e2e-min-report-fix.log`/`.meta`, `t1218-backend-min-list.json`, `t1218-backend-e2e-prepare.log` | unión E2E backend de 63 suites/599 tests: **63/63 suites PASS · 599/599 tests PASS** (3.222,1 s; F4 corregido y re-corrido 4/4 en 42,6 s) | Sí (§8.3/§8.4) |
| `t1218-fase-e-railway-vercel.log` | sonda Fase E: Vercel gules 200/ERP Suite + 453 chunks / 8 hits T1217; Railway 404 fallback; CLI Unauthorized | Sí (2026-12-22 00:06:51) |
| `docs-t1218-typecheck-e2e.log`, `docs-t1218-prettier-specs.log` | `tsc` E2E (0) y prettier de los 3 specs corregidos (OK) | Sí (2026-12-22 00:14) |

> Lo que no esté en esta tabla o en los logs que se generen durante la corrida **no se cita**.
> Inventario ampliado de T1218 y placeholders de cierre: **§8.9**.

### D. Referencias

- `docs/plans/recorrido-humano-desde-cero.md` — plan from-zero (hitos M0–M13, criterio de terminado).
- `docs/plans/plan-onboarding-centro.md` — Centro de configuración (fases A–F, checklist).
- `docs/guides/guia-implementacion-configuracion.md` — orden canónico de parametrización, perfiles
  A/B, anexos, límites.
- `docs/guides/guia-parametrizacion-cuentas.md` — §2 (tres orígenes, clearing, provisión, variación),
  §9 (matriz de fuentes), §10 (huecos E1–E17 / C1–C8 y límites vigentes).
- `docs/guides/ACCOUNTING_ENTRIES_GUIDE.md` — asientos por familia (§7.f–§7.j).
- `docs/user-manual/02-centro-de-configuracion.md`, `03-contabilidad-e-impuestos.md`,
  `06-ventas.md`, `07-compras.md` (§9), `08-inventario.md`, `11-contabilidad-y-reportes.md`,
  `13-pos.md`.
- `docs/plans/plan-parametrizacion-contable.md` §10.10–§10.11 — límites vigentes T1216/T1217.
- `docs/plans/runbook-go-live.md` — despliegue, backups, go/no-go, rollback.
- `AUDIT.md` T1215–T1217 — cifras y commits de referencia.
- `backend-erp/scripts/audit-reconcile.ts`, `audit-invariants.ts`, `audit-independent-reconcile.mjs`,
  `audit-tracking.ts`, `audit-flow-links.mjs`, `audit-series-gaps.ts`.
- `erp-frontend/e2e/recorrido-humano-desde-cero.spec.ts`, `go-live-smoke.spec.ts`,
  `playwright.config.ts`, `playwright.functional.config.ts`, `e2e/harness/*`, `e2e/helpers/ensure-commercial-tenant.ts`.

---

## 8. Resultados de la ejecución T1218 (2026-12-21/22)

> **Escrito por:** `docs-t1218` (task-132) a partir de los logs de `%TEMP%\purchase-audit-fase2\` y
> de los reportes de `cert-coverage`, `cert-flows`, `cert-invariants` y el lead. **Corte:**
> 2026-12-22 (America/La_Paz); la unión E2E backend **cerró en verde** (63/63 suites · 599/599
> tests PASS; `t1218-backend-e2e-min-informe.md`). **Base:** `erp_test` (arnés Playwright;
> restaurada tras cada invocación); tenant from-zero 218 `humano-828459` retenido sólo para la Fase
> D; `erp_db`, `erp_uat2` y on-prem: sólo lectura (on-prem se actualizó a b.44/b.45 al cierre). **Regla:** cada cifra tiene log o comando; al cierre no quedan pendientes: raíz `a624ddd`; cierre verificado (root): pre-push BE **438 suites / 6.141 tests PASS** (172,99 s; `root-be-push-t1218.log`; origin = deploy), pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,8 kB** (techos **163 / 2375**; `root-fe-push-t1218.log`), E2E por flujos **63/63 suites PASS · 599/599 tests PASS** (53m42s; `t1218-backend-e2e-min-informe.md`), on-prem **demo b.44** (402 s; `SaleInvoice=1`) y **TLS b.45** (637 s; `SaleInvoice=2`), ambos health 200 y conteos idénticos, `ci:local` **13 pasos en verde** (`root-push-t1218.log`), BE origin=deploy `f77612b3`, FE origin `3a59f524`, raíz `a624ddd`; el backend de Railway sigue sin verificar (404 `x-railway-fallback`; CLI sin sesión) y UAT `erp_uat2` no se re-verificó en T1218 (evidencia T1217).

### 8.1 Veredicto en una tabla

| Fase | Qué se corrió | Resultado | Veredicto |
|---|---|---|---|
| A · intento 1 | from-zero con `auth.setup` (15 tests) | 1 passed / 1 failed / 13 did not run; `429 TOO_MANY_REQUESTS` en `loginTemporal`; 7.2 min | **FALLA DE ENTORNO** (cupo de 5 logins/min), no producto |
| A · intento 2 | from-zero `--project=chromium --no-deps` (14 tests) | **14 passed (9.9 min)**; tenant 215; `erp_test` restaurada (`59c7dd74f76a`) | **PASA** |
| A · run retenido (3.º) | from-zero `--no-deps` con `e2e-cert-retain.config.ts` (sin teardown) | **14 passed (9.3 min)**; tenant 218 `humano-828459`; auditado y restaurado (`b5e3503d7f19`) | **PASA**; base de la Fase D |
| B · escenario profundo | spec nuevo B1/B2/B3 | no implementado | **NO EJECUTADO** (hueco declarado, §8.7) |
| C · UI avanzado inv. 1 | 16 specs + `auth.setup`, `--project=chromium` (50 tests) | **40 PASS / 7 skipped / 3 FAIL**, 20 min 25 s | 3 rojos triados: **spec desactualizado / dato-orden**, no producto |
| C · UI avanzado rerun (3) | los 3 specs corregidos + `auth.setup` (sólo specs) | **15 passed** (13.9 min); `typecheck:e2e` 0; prettier OK | **PASA** |
| C · backend E2E | unión de 10 mínimos + 4 extras: **63 suites / 599 tests** | **63/63 suites PASS · 599/599 tests PASS** (3.222,1 s = 53m42s); bloque 62 PASS/1 FAIL → F4 corregido y re-corrido **4/4 PASS** en 42,6 s; POS fix validado: `pos-credit-qr` 27 tests y `pos-foreign-invoice` 23 tests PASS | **PASA** |
| D · invariantes (tenant 218) | batería independiente nueva (28 invariantes, SQL solo lectura) | **17 PASS · 4 FAIL · 7 NA** → 1 defecto real (T15, corregido) + 2 falsos positivos (I04, T02) + 1 escenario (I02) | **NO CUADRA al medir → 1 defecto corregido; 3 explicados** |
| D · clon `erp_db` (diagnóstico) | `erp_certificacion`, copia de `erp_db` | **15 PASS · 7 FAIL · 7 NA**; 120/140 migraciones (drift), ASI-000032 POSTED sin líneas, 190/212 pares sin kardex | **Base NO certificable** (drift + legacy); no usar `erp_db` |
| D · clon demo on-prem | `erp_certificacion_demo` | **19 PASS · 2 FAIL · 7 NA**; I01/I04 por stock de seed 4.123.965 sin kardex/GL de apertura | Limitación del demo, no del flujo |
| E · Railway/Vercel | sonda HTTP + CLI, sólo lectura | Vercel gules **200 ERP Suite** + 453 chunks / 8 hits T1217; Railway `/health`, `/health/live`, `/api-json` **404 `x-railway-fallback: true`**; `railway whoami` Unauthorized | **PARCIAL**: frontend OK; **backend productivo de T1217 NO verificado** |

**En una frase:** el ERP se dejó configurar y operar **desde un tenant vacío** (14/14; UI M0–M7 +
API M7b–M13), el bloque UI avanzado quedó en verde tras corregir 3 specs, y la batería independiente
encontró **1 defecto real** (cobro POS sin sucursal, corregido); el saldo contable/inventario del
tenant from-zero cuadra en las identidades medidas (C01–C07, I01, I03, I05, I06, T01, T03, T04,
T12–T14), con I02/I04/T02 explicados. **No** se completó el escenario profundo por UI, **no** se
corrió la suite completa de backend y **no** se pudo verificar el backend productivo.

### 8.2 Fase A — From-zero M0–M13

**Invocaciones:**

| # | Comando (resumen) | Log | Resultado | `erp_test` |
|---|---|---|---|---|
| 1 | `npx playwright test e2e/recorrido-humano-desde-cero.spec.ts --project=chromium --workers=1 --reporter=line` | `t1218-humano-desde-cero-1.log` (449.056 B) | 1 passed / 1 failed / **13 did not run**; 429 en `beforeAll`; 7.2 min | restaurada `bb94aeafd2d2` |
| 2 | igual + `--no-deps` (14 tests; sin `auth.setup`) | `t1218-humano-desde-cero-2.log` (484.188 B) | **14 passed** (9.9 min); tenant 215 | restaurada `59c7dd74f76a` |
| 3 | `-c e2e-cert-retain.config.ts` + `--no-deps` (sin teardown) | `t1218-fromzero-retain.log` (487.940 B) | **14 passed** (9.3 min); tenant **218** `humano-828459` | restaurada luego (`t1218-restore-after-fromzero.log`; `b5e3503d7f19`) |

**Por qué falló el intento 1 (entorno, no producto):** `auth.setup` es dependencia del proyecto
`chromium` y consume logins del cupo fijo de **5/min por IP** (`auth.controller.ts:53`); la spec
from-zero no usa `e2e/.auth/user.json` (crea su propio contexto), así que `--no-deps` evita el
setup y el 429. Ver §2.4. No se tocó la spec para esto.

**Cifras del run retenido (tenant 218; `t1218-fromzero-retain.log`):**

| Evidencia (línea `RECORRIDO_*`) | Valor |
|---|---|
| `RECORRIDO_CONTEXTO` | tenant 218 · slug `humano-828459` · admin `Admin Recorrido` (userId 279) |
| `RECORRIDO_PENDIENTES` / `_TRAS_CONFIG` / `RECORRIDO_SERIES` | 18 → 10 pendientes; 5 tras config; 4 tras series |
| `RECORRIDO_CUENTAS_NIVEL` | `ART-INV` ITEM 72359=72359 · `ART-LOTE` ITEM_GROUP 72362=72362 · `ART-SERIE` WAREHOUSE 72360=72360 |
| `RECORRIDO_COMPRA` | total 100 · stock 1→3 · CxP del proveedor 100→0 |
| `RECORRIDO_INVENTARIO` | stock ALM-01 5, ALM-02 1 · kardex 6 filas |
| `RECORRIDO_VENTA` | total 200 · stock 5→3 · CxC 0→200→0 |
| `RECORRIDO_LOTE_SERIE` | lote 3236: stock 1 · serie 3237: estado `SOLD` · kardex lote 2 / serie 2 |
| `RECORRIDO_VENDEDOR` | `salesPersonId` 280 · comisión **4,35** · asiento **ASI-000017** |
| `RECORRIDO_POS` | FVE-5: subtotal 87 + IVA 13 = 100 · cierre `totalSales` 100 / `expectedBalance` 100 / `closingBalance` 100 / **`difference` 0** · `status` CLOSED · serie `SOLD` |
| `RECORRIDO_CARTERA` | cliente 360: `balanceAR` 200 (`usedCredit` 200) · proveedor 361: `balanceAP` 0 · 3 filas |
| `RECORRIDO_CONSISTENCIA` | **16 cuentas** · `sumaDebe` **1.258,48** = `sumaHaber` **1.258,48** · `carteraFilas` 3 |

**Alcance real de la spec (lo que sí y lo que no cubre la Fase A):**

- **UI sólo M0–M7**: tenant vacío + login + Centro, maestros base, perfil, tasa, plan de cuentas,
  gestión/períodos, series y socios/artículos.
- **M7b–M13 por API**: 18 escrituras `apiSendTenant` (verificado por `cert-coverage`); la compra
  (M8), inventario (M9), venta (M10), lote/serie (M11), comisión (M12) y **POS + cierre (M13)** se
  crean y cierran por API, no por pantalla. No es «todo el recorrido por interfaz».
- **`trackingType` no se configura en M7**: el locator del control no encuentra el `select`; los 4
  artículos quedan **`trackingType=NONE`** (ART-INV 3235, ART-LOTE 3236, ART-SERIE 3237, SERVICIO
  3238; `t1218-investigate-1/3.out.txt`). Consecuencia: M11 opera lote/serie por API pero **no
  prueba la configuración de seguimiento por UI**; la entrada inicial `MANUAL_IN +1` no lleva lote
  y luego el lote +2/−1 deja `Stock 2` vs `StockBatch 1` → **I02** (§8.4). Es un **hueco/limitación
  del escenario**, no un error de saldo GL; próximo paso: corregir el locator de M7 (o declarar la
  cobertura de seguimiento con `traceability-flow` PASS + E2E backend `batch-serial-flow`).
- **Capturas:** la spec escribe en `test-results/recorrido-humano/` (relativo al cwd), pero el
  directorio **no existe al cierre** de T1218 en `erp-frontend`: **no hay capturas persistidas** de
  la Fase A; la evidencia de UI es el log.
- **Consola:** la aserción `erroresConsola = []` está **sólo en M0–M1** (`spec:331–334`); no hay
  aserción global al cierre del recorrido. El run retenido registró timeouts transitorios de
  conexión Prisma en M2 (`GET /setup/status → 500`, `prisma:error timeout exceeded when trying to
  connect`), y los 14 tests pasaron (la UI reintentó); no se declara «0 errores de consola en todo
  el recorrido».
- **`e2e-cert-retain.config.ts`** (untracked en `erp-frontend` al cierre) es el config temporal que
  corre la spec sin teardown; no forma parte del producto ni debe quedar versionado sin decisión.

### 8.3 Fase C — Bloque UI avanzado (Playwright sobre `default`)

**Invocación 1** (`t1218-ui-avanzado-1.log`/`.json`/`-summary.json`; `t1218-ui-avanzado-informe.md`;
2026-12-21 22:56:27 → 23:16:52; `--project=chromium --workers=1`, setup normal): **16 specs +
`auth.setup` → 50 tests: 40 PASS / 7 skipped / 3 FAIL** (20 min 25 s). PASS por spec: `go-live-smoke`
7, `sales-full-journey-ui` 5, `purchase-import-fase2-ui` 1, `purchase-import-frc-ui` 2,
`inventory-operations-ui` 5, `stock-revaluation-ui` 4, `financial-statements` 1,
`fiscal-year-close-reopen-ui` 1, `banking-reconciliation-flow` 2, `traceability-flow` 2,
`document-audit-history-ui` 1, `pos-ui` 1, `pos-sales-docs-ui` 3, y `auth.setup` 1.
`production-full-journey-ui` no estaba en la lista de esta invocación (no se corrió en T1218).

**Invocación 2** (triage aislado de los 3 rojos, 23:20:49 → 23:31:05): 11 PASS / 1 FAIL / 3 skipped
(10 min 16 s): `pos-offline-ui` **PASS 8/8** aislada; `purchase-full-journey-ui` FAIL idéntico
(determinista); `purchase-import-report-ui` PASS con el spec ya corregido.

**Triage y fix (sólo specs; 0 cambios de producto):**

| Spec | Fallo inv. 1 | Clasificación y causa | Cambio (sólo spec) | Resultado |
|---|---|---|---|---|
| `pos-offline-ui` | caso (d) `PRICE_CHANGED`: esperaba `CONFLICT`, recibió `SYNCED` | **dato/orden del spec**: `go-live-smoke` (antes por orden alfabético) crea `Cliente Smoke <ts>` con `priceListId=null`; el spec elegía el primer CLIENT sin lista; al asignarle la primera lista el precio no cambiaba. Aislada pasa 8/8 | beforeAll elige socio activo **con `priceListId`**, sin precio especial, excluye `Cliente Smoke *` y prefiere `CLI-00008` por **código** | **8/8 PASS** en inv. 3 |
| `purchase-full-journey-ui` | Paso 2 `openCopyTo('Pago')` no encuentra «Copiar a» (FRC-1 en **Borrador**) | **spec desactualizado vs T1204**: desde T1204 la FRC DRAFT no muestra «Copiar a» y exige Confirmar; el spec (2026-12-07) no confirmaba la FRC del Paso 1 | Paso 1 pulsa «Confirmar» + «Sí, confirmar», espera `POST /purchase-invoices/:id/confirm` y `status=CLOSED`, y que desaparezca el botón; luego Paso 2 | **5/5 PASS** en inv. 3 |
| `purchase-import-report-ui` | `purchase-import-notes` no contenía el texto viejo y la nota G2 | **spec desactualizado vs T1217**: `REPORT_NOTES` cambió (PDE reales `isEstimate=false`; 7.ª nota; `varianceTotal`); spec de T1207 | 2 aserciones de notas actualizadas (PDE reales; «Revalorizaciones G2 (revaluationDelta y revaluations)»); resto intacto | **1/1 PASS** en inv. 3 |

**Invocación 3** (`t1218-ui-avanzado-3.log`/`.json`/`-3-summary.json`, 23:47:10 → 00:01:06):
**15 passed** (13.9 min; `auth.setup` 1 + `pos-offline-ui` 8/8 + `purchase-full-journey-ui` 5/5 +
`purchase-import-report-ui` 1/1), exit 0. `typecheck:e2e` → 0 (`docs-t1218-typecheck-e2e.log`);
prettier de los 3 specs → OK (`docs-t1218-prettier-specs.log`). `erp_test` restaurada por el arnés en
cada invocación (`b2137eaaf0b3`, `ede22e9e3990`, `9a69cbb9cba3`; ver informe de `cert-flows`).
**No se corrió** el Playwright funcional completo (≈981 tests) ni `production-full-journey-ui`; la
evidencia es de `default` (sembrado), no from-zero.

**Backend E2E (unión de flujos) — cerrada en verde:** 63 suites / 599 tests = 10 mínimos de
`t1218-flows-map.md` §4.2 (VEN/POS/COM/IMP/INV/COST/CONT/INM/SEG/DOC) + 4 extras
(`pos-foreign-invoice`, `landed-cost-clearing-report`, `purchase-import-report`,
`opening-closing-parametric`), `t1218-backend-min-list.json`; `t1218-backend-e2e-min.log`/`.meta`;
prepare OK (`t1218-backend-e2e-prepare.log`: `erp_test` en 140 migraciones). **Bloque:**
`Test Suites: 1 failed, 62 passed, 63 total` · `Tests: 3 failed, 596 passed, 599 total` ·
`Time: 3179.5 s` (53 min 0 s de Jest; pared 00:01:19–00:54:35 = 53m16s; `JEST_EXIT=1`). **Único
FAIL:** `purchase-import-report.e2e-spec.ts` (60,2 s; 3 tests) por expectativas viejas frente a
T1217 — `notes.length` 6→7 (`:564`) y `summary` sin `varianceTotal: 0` (`:816`, `:908`; 9 bloques
`summary` actualizados)—, **spec de backend desactualizado, no producto**; corregido sólo el test
en T1218 (commit `12eb74bd`). **Rerun aislado post-fix:** `PASS purchase-import-report.e2e-spec.ts`
(41,119 s) · `Test Suites: 1 passed` · `Tests: 4 passed, 4 total` · `Time: 42,62 s` ·
`JEST_EXIT=0` (`t1218-backend-e2e-min-report-fix.log`/`.meta`; pared 00:54:48–00:55:31). **Final del
bloque con rerun: 63/63 suites PASS · 599/599 tests PASS**; Jest 3.179,5 + 42,6 = **3.222,1 s =
53 min 42 s**; pared total ≈ **54 min** (estimado 55–70; `t1218-backend-e2e-min-informe.md`).
**POS fix validado:** `pos-credit-qr` **PASS** (52,291 s, 27 tests) y `pos-foreign-invoice`
**PASS** (63,902 s, 23 tests), ambos con las aserciones nuevas de `branchId` (local y divisa).

### 8.4 Fase D — Invariantes independientes

**Instrumento.** `t1218-invariants-check.mjs` (borrador de `cert-invariants`, 2.788 líneas; **no está
en el repo**), SQL con `pg`, **solo lectura**; 28 invariantes: **C01–C07** (contabilidad), **I01–I06**
(inventario/costos), **T01–T15** (tesorería, impuestos, importación, cierre, series, sucursal), más
preflight **S00** de schema/drift en clones. Plan: `t1218-invariants-plan.md`.

**Sobre el tenant from-zero 218 (`t1218-invariants-fromzero.log`; 2026-12-22 03:43:40 UTC):**
**17 PASS · 4 FAIL · 7 NA · 28 evaluadas.**

PASS: **C01–C07** (partida doble por asiento: 20 asientos POSTED, 0 desbalanceados; cuadre global
1.258,48/1.258,48; ecuación Activo 499,80 = Pasivo 104,35 + Patrimonio 0,00 + Resultado 395,45,
residuo 0,00; sin duplicados; sin huérfanos; sin contabilizado sin asiento; C07 inmutabilidad
heurística), **I01** (Σkardex 6,0000 = ΣStock 6,0000 en 6 pares), **I03**, **I05**, **I06** (GL COGS
86,80 = salidas valorizadas 86,80 + PDE 0), **T01**, **T03**, **T04**, **T12–T14**.
NA (no ejercitado en from-zero): **T05** retenciones, **T06** IUE/RC-IVA/IT, **T07–T11**
importación/clearing/provisión/variación/F4.

| FAIL | Qué decía | Diagnóstico | Estado |
|---|---|---|---|
| **T15** ★ | 1 documento final con `branchId NULL`: `IncomingPayment REC-000002` (cobro POS de `FVE-5`) | **DEFECTO REAL**: los dos `tx.incomingPayment.create` de `src/pos/pos.service.ts` (rama local y rama de divisa) no copiaban `branchId`; la venta y el asiento sí lo tenían | **Corregido y validado** (abajo): `pos-credit-qr` PASS (52,291 s, 27 tests) y `pos-foreign-invoice` PASS (63,902 s, 23 tests) en la unión 63/63; T15 cierra en verde |
| **I04** ★ | GL inventario 76,80 vs Σ stock×avgCost 86,80; dif −10,00 | **FALSO POSITIVO del script**: faltaba la cuenta `1.1.3.04.001 Productos Terminados` (nivel `ITEM_GROUP`, 10,00). Sumando las cuentas de inventario usadas: `1.1.3.01.001` 66,80 + `1.1.3.04.001` 10,00 + `1.1.3.02.001` 10,00 = **86,80 = stock×avgCost**. El GL está bien | Ajustar el conjunto de cuentas de inventario del script (no es defecto de producto) |
| **T02** ★ | socio 362 (`Vendedor Recorrido`, SUP-0002, LIABILITY): mayor 4,35 vs documentos 0,00 | **FALSO POSITIVO**: 4,35 es `Comisiones por Pagar` de **ASI-000017** (asiento manual de devengo de comisión, `RECORRIDO_VENDEDOR`), sin documento comercial de compra/venta asociado; T02 compara CxP comercial contra documentos y debe excluir comisiones/no comerciales | Ajustar el alcance del script (no es defecto de producto) |
| **I02** ★ | `ART-LOTE` 3236: `StockBatch` 1 vs `Stock` 2 (almacén 233); 0 lotes con kardex≠StockBatch | **ESCENARIO, no GL**: los 4 artículos quedaron `trackingType=NONE` (M7 no setea el control); la entrada inicial `MANUAL_IN +1` no lleva lote y luego `MANUAL_IN +2` con lote 45 y venta −1 → stock 2, lote 1. Producto/GL coherente (`t1218-investigate-1/2/3.out.txt`) | Corregir el spec from-zero (locator de `trackingType` y lote en la entrada inicial) **o** declarar la cobertura de lotes/series con E2E backend + `traceability-flow` (PASS) |

**El defecto real y su fix (T15):**

- **Causa**: `src/pos/pos.service.ts` creaba el `IncomingPayment` en dos ramas (pago local ~L2211 y
  factura en divisa ~L3282) sin `branchId`. Un cobro sin sucursal «existe y nadie lo ve»: queda fuera
  de listados/reportes filtrados por sucursal (misma regla que `tenantId`).
- **Fix**: `branchId` (el de la venta) en ambos `incomingPayment.create` (`pos.service.ts:2214` y
  `:3285`; 8 líneas). Aserciones E2E: `test/pos-credit-qr.e2e-spec.ts` (`cobros[0].branchId ===
  data.branch.id`) y `test/pos-foreign-invoice.e2e-spec.ts` (todos los pagos USD heredan
  `data.branch.id`). Reanclaje de derived: `pendingIds` `pos.service.ts:3535→3543`, `totalToPay`
  `:2524→2528` en `scripts/derived-invariants.declarations.json`.
- **Gates locales** (`t1218-pos-branch-fix-gates.log`, `-lint2.log`, `-derived2.log`,
  `-reanchor-dry.log`; `docs-t1218` re-corrió `audit:single-engine:check` → `docs-t1218-single-engine.log`): `build` `BUILD=0`;
  `typecheck:all` `TYPECHECK=0`; `lint:ci` 0/0 tras formatear el fix (primer intento: 26 errores
  prettier, todos del fix); `audit:branch-required:check` OK (parametro=0 cuerpo=3 copiaOrigen=41
  otro=2); `audit:derived-invariants:check` OK (diana=86, sinDeclarar=0; `audit:citations:reanchor`
  dry: 77/77 OK, 0 re-anclables); `audit:single-engine:check` OK (conceptos=5, hallazgos=0);
  `src/pos/pos.service.spec.ts` 120/120 PASS.
- **E2E**: **validado** — la unión de 63 suites (63/63 PASS) incluye `pos-credit-qr` (52,291 s,
  27 tests) y `pos-foreign-invoice` (63,902 s, 23 tests), ambas PASS con las aserciones de
  `branchId`; `t1218-backend-e2e-min-informe.md` §2.

**Clones de diagnóstico (sólo lectura; no son la base de la corrida):**

- **`erp_certificacion` (copia de `erp_db`) — `t1218-invariants-clone-v3.log`: 15 PASS · 7 FAIL ·
  7 NA.** `S00`: **120 migraciones aplicadas vs ~140**; faltan `LandedCostType.clearingAccountId` y
  `LandedCost.purchaseInvoiceId` → T07/T10/T11 NA (no medibles). `C01`/`C05`: **`ASI-000032`
  POSTED sin líneas** (dato legacy). `I01`: 190 de 212 pares con kardex 0 vs Stock (p. ej. art 5 alm
  1: 0 vs 9). `I05`: art 1 alm 2: avgCost 287,0000 vs promedio corrido 278,5926. `I04`: GL inventario
  −615,52 vs stock×avgCost 861,00 (dif −1.476,52); 190 pares con `avgCost NULL`. `I06`: GL COGS
  4.492,28 vs kardex 2.207,72 (dif 2.284,56). **Conclusión: `erp_db` está en drift y con datos legacy;
  no usar como base de certificación.**
- **`erp_certificacion_demo` (clon del demo on-prem) — `t1218-invariants-onprem-demo-clone.log`:
  19 PASS · 2 FAIL · 7 NA.** `I01`/`I04` fallan porque el stock del seed (valorizado **4.123.965**)
  no tiene kardex ni GL de apertura en el demo; **limitación del demo, no del flujo**. T07–T11 NA
  (sin tipos/importación en el demo).

**Huecos de control detectados (para el reporte y próximo paso; no bloquean T1218 pero impiden
firmar «cuadra» sin asterisco):**

| Hueco | Evidencia/medición | Próximo paso |
|---|---|---|
| `audit:invariants` está cableado a `erp_db` y **aborta** en otra base; su alcance no excluye `SALE_CANCELLATION`/`PURCHASE_CANCELLATION` (sólo `REVERSAL`) | `t1218-invariants-plan.md` §7.1; líneas 798–802 de `audit-invariants.ts` | Usar `countsForReports`/`reportableJournalEntryWhere`; decidir si la batería nueva se versiona |
| `audit:independent` incluye **DRAFT** de compra en CxP/balances y no filtra `PaymentReconciliation.revertedAt`; no ve asientos POSTED sin líneas (INNER JOIN) | `t1218-invariants-plan.md` §7.2; medido en el clon: CxP 1.750 vs 450 | Excluir DRAFT, filtrar `revertedAt`, `LEFT JOIN` de líneas; sumar lotes/valoración/impuestos |
| `audit:line-accounts` **ROJO hoy** (2 hallazgos preexistentes, no está en pre-push) | `t1218-audit-line-accounts.log`: `assembly-orders.service.ts` (builder no prefiere cuenta capturada), `pos-sales-docs.service.ts` (menciona `acctCode` sin validar) | Que el dueño lo mire; sumarlo al pre-push cuando esté en verde |
| `audit:copiar-a:check` **ROJO preexistente** (`sales-orders.service.ts:2749`), fuera del pre-push | reportado por `cert-invariants` / lead | Revisar antes de firmar; no es de T1218 |
| **No hay inmutabilidad criptográfica** (sin trigger/hash/versión): sólo guards de servicio + C07 heurístico (`updatedAt≈createdAt`) + snapshot-diff | `t1218-invariants-plan.md` §7.4 | Decidir si se añade sello/versión; hoy se declara como límite |
| **Drift de base sin gate**: `erp_db` 120/140 y nada lo dice | `S00` del clon; `prisma migrate status` no está en el checklist | Añadir `prisma migrate status` al checklist de certificación/CI |
| El script de invariantes **no está versionado** (`t1218-invariants-check.mjs` es borrador en `%TEMP%`) | `t1218-invariants-plan.md` §0 | Decidir su incorporación al repo y su gate |

### 8.5 Fase E — Railway / producción (sólo lectura)

Evidencia: `t1218-fase-e-railway-vercel.log` (sonda de 2026-12-22 00:06:51 -04:00).

- **Frontend (Vercel):** `https://erp-frontend-gules.vercel.app/` → **200**, `title=ERP Suite`
  (len 16.503). **`https://erp-frontend.vercel.app` es OTRA app («Connectei»), no usar.** Crawl del
  bundle: **453 chunks** descargados; **8 chunks con marcadores de T1217**:
  `apply-estimate`, `varianceTotal`, `landed-cost-type-variance-account`, `Agregar costos sugeridos`,
  `clearing-report-settled`, `clearing-report-provisions-export-csv` (y `pde-apply-estimate`).
  ⇒ **Vercel sirve el build con T1217**. (No se comparó contra el build local del mismo commit: la
  evidencia es de marcadores; declararlo.)
- **Backend (Railway):** `https://backend-erp-production-5c3b.up.railway.app` — `GET /health`,
  `GET /health/live`, `GET /api-json` → **404 Not Found**, `Server: railway-hikari`,
  **`x-railway-fallback: true`**, `x-railway-request-id` presente (`F5d7s_nPTmq1qL-j9fVATg`, …). Es
  la respuesta del *fallback* de Railway, no el contrato del backend: **no hay `/health` 200, ni
  `prisma: up`, ni OpenAPI que comparar; no se pudo leer logs ni redesplegar**.
- **CLI:** `railway whoami` → **«Unauthorized. Please login with `railway login`»** (token local
  vencido). Config local (sin secretos): proyecto `determined-recreation`, `environmentName=production`,
  servicio `backend-erp`, `environment=56bae576-…`. El proyecto existe/local está apuntado, pero la
  sesión no.
- **Conclusión:** **backend productivo de T1217 NO verificado**. Hace falta que el usuario haga
  `railway login` (o revise el panel de Railway): confirmar servicio/dominio desplegado, estado,
  logs de arranque y `/health`. **UAT `erp_uat2`** no se re-verificó en T1218 (evidencia T1217, 140).
  **On-prem** sí se actualizó al fix: demo **b.44** (402 s; `SaleInvoice=1`, health 200) y TLS
  **b.45** (637 s; `SaleInvoice=2`, health 200), conteos idénticos antes/después y contenedores
  sanos (`onprem-demo-t1218.log`, `onprem-tls-t1218.log`). UAT conserva **49 `IncomingPayment`
  con `branchId` NULL** del 2026-12-15 (tenants 5 y 9, sin `PosPayment`), anteriores a la regla;
  si se migra esa base, corresponde un backfill desde `SaleInvoice.branchId` (no aplicado en T1218).
- **Límite de la sonda:** la evidencia de Vercel es de **marcadores en chunks** (no comparación
  canónica de OpenAPI ni huella de build del backend); el 404 de Railway no distingue «servicio
  caído» de «dominio cambiado»: hay que mirar el panel.

### 8.6 Defectos, falsos positivos y specs desactualizados (triage consolidado)

| # | Qué | Clasificación | Tratamiento | Evidencia |
|---|---|---|---|---|
| T15 | `IncomingPayment REC-000002` (POS `FVE-5`) con `branchId NULL` | **DEFECTO REAL de producto** (POS, ambas ramas) | **Corregido y validado** en `src/pos/pos.service.ts:2214/3285` + aserciones en 2 E2E + derived re-anclado; E2E **PASS**: `pos-credit-qr` 27 tests, `pos-foreign-invoice` 23 tests (unión 63/63) | `t1218-invariants-fromzero.log`; diff backend; `t1218-pos-branch-fix-*`; `t1218-backend-e2e-min-informe.md` |
| I04 | GL inventario 76,80 vs stock×avgCost 86,80 (−10,00) | **Falso positivo del script** (faltaba cuenta `1.1.3.04.001`, nivel ITEM_GROUP) | Ajustar el conjunto de cuentas del script; GL correcto (66,80+10+10=86,80) | `t1218-investigate-3.out.txt` |
| T02 | socio 362: mayor 4,35 vs documentos 0,00 | **Falso positivo del script** (comisión manual `ASI-000017` sin documento comercial) | Excluir comisiones/no comerciales de T02 | `t1218-investigate-3.out.txt` |
| I02 | `ART-LOTE` 3236: StockBatch 1 vs Stock 2 | **Escenario from-zero** (`trackingType=NONE`; entrada inicial sin lote; luego +2 con lote −1 venta) | Corregir spec from-zero (locator `trackingType` + lote en entrada inicial) o declarar cobertura con E2E/traceability (PASS); no es GL | `t1218-investigate-1/2/3.out.txt` |
| C-UI-1 | `pos-offline-ui` (d) `SYNCED` vs `CONFLICT` | **Dato/orden del spec** (contaminación por `Cliente Smoke` de `go-live-smoke`); aislada 8/8 | **Spec corregido** (socio con lista, por código); 8/8 PASS | `t1218-ui-avanzado-1.log`, informe §4.1, `-3-summary.json` |
| C-UI-2 | `purchase-full-journey-ui` Paso 2 sin «Copiar a» (FRC DRAFT) | **Spec desactualizado vs T1204** (FRC DRAFT exige Confirmar) | **Spec corregido** (confirma FRC en Paso 1); 5/5 PASS | `t1218-ui-avanzado-informe.md` §4.2; `-3-summary.json` |
| C-UI-3 | `purchase-import-report-ui` notas F4 | **Spec desactualizado vs T1217** (`REPORT_NOTES` + `varianceTotal`) | **Spec corregido**; 1/1 PASS | `t1218-ui-avanzado-informe.md` §4.3; `-3-summary.json` |
| C-BE-1 | `test/purchase-import-report.e2e-spec.ts`: `notes.length` 6→7, `summary` sin `varianceTotal: 0` | **Spec de backend desactualizado vs T1217** (sólo test) | **Corregido en T1218** (sólo test, commit `12eb74bd`) y re-corrido: **PASS 4/4** (41,119 s; `t1218-backend-e2e-min-report-fix.log`) → bloque final **63/63 suites · 599/599 tests PASS** | `t1218-backend-e2e-min.log`, `t1218-backend-e2e-min-report-fix.log`; `service.ts` T1217 `4ac71371` vs spec T1211 `94019f10` |

### 8.7 Huecos, límites y lo NO cubierto

> **Actualización T1219 (2026-12-22) — ver [`certificacion-integral-t1219.md`](certificacion-integral-t1219.md).**
> La tabla y el estado de abajo son la foto al cierre de T1218 y **no se reescriben**. T1219 movió:
> (a) **I02/tracking — cerrado**: la spec from-zero abre la pestaña «Stock y logística», setea
> `trackingType` LOT/SERIAL (afirmado contra API) y crea lote/serie iniciales con la entrada de stock;
> el run retenido 15/15 (tenant 298 `humano-271967`) + la batería versionada dan **I02 PASS**
> (**22 PASS · 0 FAIL · 7 NA**; I04/T02/T15 PASS; `t1219-fromzero-invariants.log`). (b) **script de
> invariantes — versionado**: `backend-erp/scripts/audit-certification-invariants.mjs` +
> `npm run audit:certification:invariants` (`:self-test` 20/20), I04/T02 corregidos, `S00` siempre,
> detectores 26/0/0, **no es gate de pre-push**. (c) **Fase B — parcial**: **M14** (Factura de Venta
> manual + Pago Recibido por UI, API sólo de lectura) en verde; **M15** (POS por UI), importación, NC y
> cierre por UI siguen pendientes. (d) **cobertura producción/activos + comisiones — cerrada**:
> Playwright UI **13/13 PASS** (8m54s; `kardex` 5/5, `production-full-journey-ui` 7/7, `erp_test`
> restaurada `1987e8da2d71`) + backend cobertura **13/13 suites · 91/91 tests PASS** (Jest 612,522 s
> = 10m12,5s; pared 10m26s) + **suite nueva de comisiones `test/commission-flows.e2e-spec.ts` 6/6
> PASS** (Jest 57,462 s) → backend **14 suites · 97 tests PASS**; **total cobertura T1219: 27
> suites · 110 tests PASS** (UI 13 tests + backend 14 suites/97 tests; suma de pared 20m19s;
> `t1219-coverage-*`). Huecos que siguen sin E2E: importación masiva de maestros, CRUD de
> retenciones/grupos y **Playwright de comisiones**. (e) **Railway: diferido** por decisión del
> usuario; no se reintenta. (f) La suite completa de backend y el Playwright funcional completo
> siguen sin correrse.

> **Actualización T1220 (2026-12-22) — ver [`certificacion-integral-t1220.md`](certificacion-integral-t1220.md).**
> La tabla y el estado de arriba son la foto al cierre de T1218 y **no se reescriben**. T1220 movió:
> (a) **importación masiva de maestros — cerrada en backend**: suite nueva
> `test/bulk-import.e2e-spec.ts` **20/20 PASS** + 4 fixes de producto (códigos de socios en lote sin
> colisión, `sapCardCode` duplicado → 400 por fila, monedas re-import reemplaza lista; items celda
> vacía → `null` y fallback de `currency`/`iceBasis`); unit partners **40/40**, items **80/80**.
> (b) **CRUD de retenciones y grupos de descuento — CERRADO**: suites nuevas
> `withholding-taxes-crud.e2e-spec.ts` y `discount-groups-crud.e2e-spec.ts` (**15/15 PASS** iniciales;
> final **17/17** = WHT **10/10** 73,612 s + discount **7/7** aislado 71,44 s; la combinada dio 16/17
> por un timeout Prisma de entorno en `effective-price`, re-corrida aislada 7/7) + **9 hallazgos**
> medidos por sonda y corregidos, re-sonda 1/1 (checker WHT, strings vacíos, `status`, fechas,
> `discountPct` 0..100, array del bulk, `partnerId` ajeno, `discountId` de otro grupo); unit 4 suites/44
> tests. (c) **comisiones
> — hallazgos T1219 (a)/(b) cerrados**: PATCH parcial, `validTo` que corría un día, tasa sobre el estado
> resultante, `employeeId` fuera del PATCH (400) y `cleanupAllTestData` con `Commission*`; E2E
> `commission-flows` **6/6 PASS**, unit **6 suites/60 tests PASS**. (d) **from-zero M15 — CERRADO**:
> compra local **directa** por UI (FCP manual → confirmar → pago), 16 tests; **run 3 16/16 PASS**
> (16.4 min; exit 0; tenant 350 `humano-198277`; `FCP-2`/830 `DRAFT`→`CLOSED`, pago 36 `POSTED`,
> `branchId` 362, CxP 0→100→0, stock 1→3; `erp_test` restaurada `1581ebecc03b`); runs 1 y 2 fallaron
> **sólo M0** por timeouts Prisma del entorno (`/setup/status` 500; en run 3 el 500 fue transitorio y
> se recuperó). (e) **e2e-spec:
> 194 → 197** (3 suites nuevas); `date-class-apariciones` y la diana de `derived-invariants` (82/78 →
> 86/81) se midieron y corrigieron en `AGENTS.md`. (f) **Railway sigue diferido** por decisión del
> usuario; **on-prem actualizado y verificado a b.46/b.47** (health 200, conteos idénticos); hashes
> BE `b88547ac` · FE `9edaa707` · raíz `93eb05c`; cierre verificado (root): pre-push BE **440 suites / 6.161 tests PASS** (319,33 s; `root-be-push-t1220.log`; origin = deploy), pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,8 kB** (techos **163 / 2375**; `root-fe-push-t1220.log`), `ci:local` **13 pasos en verde** (`root-push-t1220.log`), **on-prem demo b.46** (468 s; `SaleInvoice=1`) y **TLS b.47** (450 s; `SaleInvoice=2`) con health 200 y conteos idénticos, cobertura T1220: comisiones **6/6**, importación masiva **20/20**, CRUD retenciones/grupos **17/17**, from-zero run3 **16/16** (M15), BE origin=deploy `b88547ac`, FE origin `9edaa707`, raíz `93eb05c`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217)..

> **Actualización T1221 (2026-12-22) — ver [`certificacion-integral-t1221.md`](certificacion-integral-t1221.md).**
> T1220 movió lo de arriba; T1221 mueve: (a) **from-zero M16 — POS por interfaz — CERRADO**: run 1
> **17/17 PASS** (10,9 min; exit 0; tenant 365 `humano-992102`; `erp_test` restaurada `82058bd5d066`);
> abrir caja → vender `ART-INV` → cerrar caja por `/pos-sessions`; la spec queda en **17 tests** (antes
> 16). (b) **Playwright de comisiones + CRUD UI — CERRADO**: run3 **22/22 PASS** (21 tests +
> `auth.setup`; 637,3 s / 10,6 min; `erp_test` restaurada `2983d4ae834a`): nuevo `commission-plans-ui`
> 5/5 (14,2 s) + `withholding-taxes-crud-ui` 6/6 (13,8 s) + `discount-groups-ui` 3/3 (13,5 s) +
> `landed-cost-ui` 2/2 (9,5 s) + `credit-note-return-pending-ui` 5/5 (17,2 s); run1 3 PASS / 1 FAIL de
> spec corregido / 2 skip; run2 abortado a propósito (sin tests). (c) **residuales backend**
> (**CERRADOS**: unit + E2E **18/18 PASS**, 85,3 s): vigencia invertida de descuentos → **400**
> (`assertVigenciaCoherente`, upsert/bulk; +7 unit; rollback de lote mixto), `cleanupAllTestData` con
> `PartnerWithholdingTax` (WHT sin suplemento local), `PUT` sin `discountPct` = 0 % (límite); unit
> descuentos **25/25**, WHT **50/50**; 13 auditorías exit 0. (d) **e2e-spec: sigue 197**; Playwright
> **+1 spec**; `date-class-apariciones` 1764 → **1768**. (e) **on-prem actualizado y verificado a
> b.48/b.49** (341 s / 327 s; health 200; conteos idénticos); **Railway diferido**; hashes BE
> `d1b3e5c5` · FE `0b138dba` · raíz `PENDIENTE_HASH_ROOT`; cierre verificado (root): pre-push BE **440 suites / 6.168 tests PASS** (268,45 s; `root-be-push-t1221.log`; origin = deploy), pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,8 kB** (techos **163 / 2375**; `root-fe-push-t1221.log`), `ci:local` **13 pasos en verde** (`root-push-t1221.log`), **on-prem demo b.48** (341 s; `SaleInvoice=1`) y **TLS b.49** (327 s; `SaleInvoice=2`) con health 200 y conteos idénticos, M16 **17/17** (10,9 min; tenant 365 `humano-992102`; `FVE-7`/327 CLOSED; stock 3→2; sesión 16 CLOSED `difference` 0), Playwright **22/22** (5 specs; 10,6 min; `commission-plans-ui` 5/5 + CRUD UI + landed-cost + NC UI), residuales E2E **18/18** (85,3 s; WHT 10/10 + discount 8/8), BE origin=deploy `d1b3e5c5`, FE origin `0b138dba`, raíz `PENDIENTE_HASH_ROOT`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217).

**Lo que sigue abierto (por prioridad):**

| # | Hueco / límite | Estado | Próximo paso |
|---|---|---|---|
| 1 | **Fase B**: escenario profundo nuevo por UI en tenant from-zero (compra/venta/POS/NC/cierre/inmutabilidad) y B2 importación por UI (T1216/T1217) | **NO implementado ni ejecutado** | Crear `recorrido-humano-desde-cero-profundo.spec.ts` / `importacion-estimado-variacion-ui.spec.ts`; hoy la operación from-zero es por API |
| 2 | **UI from-zero sólo M0–M7**; M7b–M13 por API (18 `apiSendTenant`); POS y cierre de M13 por API | límite de la spec, documentado | Completar por UI (Fase B) o aceptar y declarar: la Fase A certifica *configuración* por UI y *operación* por API |
| 3 | **`trackingType` no se setea en M7** → 4 ítems `NONE`; M11 no prueba la configuración de seguimiento por UI; I02 | hueco/limitación del escenario | Corregir el locator del `select` en M7 y la entrada inicial con lote; o declarar cobertura con E2E backend + `traceability-flow` (PASS) |
| 4 | **Suite completa backend E2E** (194 specs / 1.523 declaraciones; proyección 132–192 min) | **NO corrida**: sólo la unión de 63 suites / 599 tests, **cerrada 63/63 suites PASS · 599/599 tests PASS** (3.222,1 s; F4 corregido y re-corrido 4/4) | La unión ya está verificada; si se exige, programar la suite completa |
| 5 | **Playwright funcional completo** (≈981 tests; `production-full-journey-ui`, `ui-states`/estado-vacio, etc.) | NO corrido: 16 specs + 3 corregidos | Declarar; correr por flujos si se requiere |
| 6 | **Importación (FRC/FCP/PDE/clearing/provisión/variación/tracking/F4) en from-zero** | NO: sólo `default` (UI `purchase-import-*`) y backend E2E (unión 63/63 PASS) | Fase B2 |
| 7 | **Inmutabilidad y bordes**: `PATCH`/`DELETE` → 4xx con `SELECT` antes/después, período cerrado 409 con `curl.exe`, anulación con reversa, concurrencia, idempotencia en tenant from-zero | Parcial: C07 heurístico, T12–T14, snapshot-diff; sin E2E de mutación en from-zero | Fase B/D (D-b en la spec o base persistente) |
| 8 | **`audit:invariants`/`independent`/`reconcile`/`tracking`/`series-gaps`** sobre el tenant | NO corridos en el tenant (el script nuevo los sustituye); huecos de alcance §8.4 | Versionar la batería nueva y/o corregir los existentes |
| 9 | **`erp_db` y demo on-prem**: drift 120/140, ASI-000032 sin líneas, apertura sin kardex/GL | Diagnosticado; no se tocó | No usar `erp_db` como base de certificación; `prisma migrate status` en el checklist |
| 10 | **Backend productivo Railway** | **NO verificado** (404 fallback; CLI Unauthorized) | `railway login` del usuario / panel; verificar `/health`, `/api-json`, logs, build |
| 11 | **UAT `erp_uat2` y on-prem** | UAT no re-verificada en T1218 (evidencia T1217; conserva 49 cobros históricos con `branchId` NULL, sin `PosPayment`, del 2026-12-15 → backfill si se migra). On-prem actualizado a **b.44/b.45** con el fix, health 200 y conteos idénticos | Re-sondear UAT y decidir backfill sólo si se requiere |
| 12 | **Retenciones, IUE/RC-IVA/IT, importación (T05–T11) en from-zero** | NA en la batería (no ejercitados) | Fase B escenarios de impuestos/importación |
| 13 | **Capturas de la Fase A** y aserción global de consola | No persistidas / sólo M0–M1 | Fijar `--output` durable; añadir aserción de consola al cierre |
| 14 | **Hardware de impresión/cajón, pasarelas, banco online, correo, backups, rendimiento, pentest, migración de datos reales, aceptación fiscal/legal** | No cubierto (límite declarado §6.2) | Declarar en el reporte final |
| 15 | **`e2e-cert-retain.config.ts`** (temporal, untracked) | Queda en `erp-frontend` sin versionar | Decidir: eliminarlo o versionarlo como config de certificación |
| 16 | **Script de invariantes** (`t1218-invariants-check.mjs`) fuera del repo | Borrador en `%TEMP%` | Decidir su incorporación y gate |

**Estado de los 20 huecos priorizados de §3.9 tras T1218:**

| # | Hueco (§3.9) | Estado T1218 |
|---|---|---|
| 1 | From-zero sólo UI M0–M7; POS no por pantalla | **Abierto** (documentado en §8.2 y plan from-zero); Fase A 14/14 |
| 2 | From-zero intento 1 caído por 429 | **Cerrado** (intento 2 y retenido 14/14 con `--no-deps`) |
| 3 | Sin auditoría independiente del tenant from-zero | **Cubierto con salvedades**: run retenido 218 auditado con la batería nueva; script fuera del repo |
| 4 | Identidades GL inventario/COGS/clearing/IVA sin instrumento | **Parcial**: I04/I06/T04/T12–T14 medidas; T07–T11 NA (no ejercitado); I04 falso positivo por cuentas; script no versionado |
| 5 | Importación sin from-zero ni Playwright | **Abierto** (UI `purchase-import-*` PASS sobre `default`; from-zero no) |
| 6 | Ventas completas/NC/descuentos/multipago/M-E sólo `default` | **Abierto** (UI `sales-full-journey-ui` PASS sobre `default`) |
| 7 | Compras locales/retenciones/ND-NC sólo `default` | **Abierto** (UI `purchase-full-journey-ui` 5/5 sobre `default` tras corregir spec; retenciones no en from-zero) |
| 8 | Comisiones sin E2E backend/UI | **Abierto** (from-zero M12 por API: comisión 4,35 / ASI-000017; T02 falso positivo) |
| 9 | Bancos/cuentas→GL no en from-zero; sin identidad independiente | **Abierto** (UI `banking-reconciliation-flow` PASS sobre `default`) |
| 10 | Cierre/período cerrado/reapertura no en from-zero | **Abierto** (UI `fiscal-year-close-reopen-ui` PASS sobre `default`) |
| 11 | Inmutabilidad/período cerrado/anulación sin aserción BD en from-zero | **Parcial** (C07, T12–T14; sin PATCH/DELETE 4xx ni anulación en from-zero) |
| 12 | Sucursal múltiple/usuario restringido/multi-tenant no en from-zero | **Parcial** (T15 corregido y validado por E2E; E2E de seguridad PASS en la unión backend 63/63) |
| 13 | Reportes sin E2E backend propio; conteos sin suite | **Abierto** (no cubierto en T1218) |
| 14 | Carga masiva/plantillas sin E2E por importador; límites CSV | **Abierto** (no cubierto) |
| 15 | Centros de costo/dimensiones, apertura de saldos, producción, G2, POS avanzado fuera del from-zero | **Abierto** (algunos UI PASS sobre `default`; POS offline/lealtad/delivery/divisa/impresión/pedidos no corridos en T1218) |
| 16 | Sin E2E único estimado/variación + lote/serie | **Abierto** (límite declarado) |
| 17 | Import masiva de ítems/socios sin E2E backend | **Abierto** |
| 18 | CRUD grupos de descuento y tipos de retención sin suite backend dedicada | **Abierto** |
| 19 | Salidas del sistema/SAP B1 sin E2E backend | **Abierto** |
| 20 | Estados financieros/ledger sin suite backend dedicada | **Parcial** (UI `financial-statements` PASS sobre `default`; sin contraste SQL independiente) |

> **Estado T1219 de los huecos anteriores (resumen; detalle y medición en el plan T1219):** #3
> (tracking/I02) → **cerrado** (I02 PASS en el tenant 298; `RECORRIDO_TRACKING_API` y
> `RECORRIDO_TRAZA_INICIAL`); #16 (script fuera del repo) → **cerrado** (versionado; no es gate);
> #1/#2 (Fase B / UI from-zero) → **parcial** (M14 por UI; M7b–M13 siguen por API; M15 POS,
> importación, NC y cierre por UI pendientes); #4 (suite backend completa) y #5 (Playwright funcional
> completo) → **abiertos**; #10 Railway → **diferido** por decisión del usuario; #12 (T05–T11) →
> **siguen NA**; **comisiones → parcial**: E2E backend nuevo `test/commission-flows.e2e-spec.ts`
> **6/6 PASS** (plan → factura atribuida → reporte → devengo → liquidación + guardas; 2 tenants),
> sigue **sin Playwright**; #17/#18 → **abiertos** (importación masiva de maestros, CRUD de
> retenciones/grupos; inventariados en el plan T1219 §2.3/§4).
> `e2e-cert-retain.config.ts` sigue untracked y no se commitea.

### 8.8 Próximos pasos

> **Actualización T1219 (2026-12-22) — estado de estos pasos (detalle en
> [`certificacion-integral-t1219.md`](certificacion-integral-t1219.md)):**
> - **Pasos 6 y 7 — CERRADOS**: tracking configurado por UI + traza inicial (**I02 PASS**); script
>   versionado con I04/T02 corregidos (`audit:certification:invariants`; `--self-test` 20/20);
>   corrida sobre el tenant 298: **22 PASS · 0 FAIL · 7 NA** (I02/T15/I04/T02 PASS; T05–T11 NA).
> - **Paso 5 (alcance por UI) — PARCIAL**: **M14** venta directa + cobro por UI en verde; **M15** POS
>   por UI, importación desde cero, NC y cierre por UI **siguen pendientes**.
> - **Paso 4 (Railway) — DIFERIDO** por decisión del usuario («railway todavía no tenemos, vamos a
>   dejarlo para después»): no se reintenta en T1219 y sigue **sin verificar**.
> - **Cobertura nueva producción/activos/ensamblaje + comisiones — CERRADA**: Playwright UI
>   **13/13 PASS** (8m54s; `kardex` 5/5, `production-full-journey-ui` 7/7; `erp_test` restaurada
>   `1987e8da2d71`) + backend cobertura **13/13 suites · 91/91 tests PASS** (Jest 612,522 s =
>   10m12,5s; pared 10m26s) + **suite nueva `test/commission-flows.e2e-spec.ts` 6/6 PASS** (Jest
>   57,462 s) → backend **14 suites · 97 tests PASS**; **total cobertura T1219: 27 suites · 110
>   tests PASS** (UI 13 tests + backend 14 suites/97 tests; suma de pared 20m19s; `t1219-coverage-*`).
>   Huecos sin E2E que siguen abiertos: importación masiva de maestros, CRUD de retenciones/grupos
>   y Playwright de comisiones.
> - **Paso 11 (P2) — parcial**: **comisiones ya tiene E2E backend** (`commission-flows`, 6/6 PASS);
>   faltan su **Playwright**, la importación masiva de maestros y el CRUD de retenciones/grupos
>   (huecos inventariados en el plan T1219 §2.3/§4); suite backend completa y Playwright funcional
>   completo no corridos.
> - **Hashes/cierre T1219**: BE `caca8538` (impl `abcaf849`), FE `78a6cbde` (impl `d7263d51`), raíz `10d1312`; cierre verificado (root): pre-push BE **438 suites / 6.141 tests PASS** (214,24 s; `root-be-push-t1219.log`; origin = deploy), pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,8 kB** (techos **163 / 2375**; `root-fe-push-t1219.log`), cobertura T1219 **27 suites · 110 tests PASS** (UI 13 + backend 14 suites/97 tests, incluida `commission-flows` 6/6), from-zero **15/15** ×2 + invariantes **22 PASS · 0 FAIL · 7 NA**, `ci:local` **13 pasos en verde** (`root-push-t1219.log`), BE origin=deploy `caca8538` (impl `abcaf849`), FE origin `78a6cbde` (impl `d7263d51`), raíz `10d1312`; **Railway diferido por decisión del usuario** (no reintentado; backend productivo sigue sin verificar; Vercel gules sirve T1217); on-prem b.44/b.45 sin cambios (T1219 no toca producto; health y conteos verificados en T1218).
>
> Los puntos numerados de abajo son la foto al cierre de T1218 y se conservan como histórico.

> **Actualización T1220 (2026-12-22) — estado de estos pasos (detalle y medición en
> [`certificacion-integral-t1220.md`](certificacion-integral-t1220.md)):**
> - **Comisiones (hallazgos T1219 (a)/(b)) — CERRADOS**: `UpdateCommissionPlanDto` independiente y
>   opcional (PATCH parcial real), `validTo` conserva su instante, tasa validada sobre el estado
>   resultante, `employeeId` fuera del PATCH (400) y `cleanupAllTestData` borra `Commission*`; E2E
>   `commission-flows` **6/6 PASS** (133,486 s), unit **6 suites/60 tests PASS**.
> - **Importación masiva de maestros — CERRADA en backend**: `test/bulk-import.e2e-spec.ts`
>   **20/20 PASS** (78,236 s) + 4 fixes de producto; unit partners **40/40**, items **80/80**; huecos
>   declarados (fechas inválidas → `null`, filas vacías intermedias, `useSpecialPrice`, >5 MB).
> - **CRUD retenciones/grupos — CERRADO**: suites nuevas (15/15 iniciales; final **17/17**: WHT
>   **10/10** + discount **7/7** aislado; 9 hallazgos de sonda corregidos y re-sonda 1/1); no hay
>   Playwright de retenciones/grupos.
> - **M15 — CERRADO**: run 3 **16/16 PASS** (16.4 min; exit 0; tenant 350 `humano-198277`; `FCP-2`/
>   830 `DRAFT`→`CLOSED`, pago 36 `POSTED` `branchId` 362, CxP 0→100→0, stock 1→3; `erp_test`
>   restaurada `1581ebecc03b`); compra local **directa** por UI (sin recepción/GRIR/PO) + robustez M0
>   para el 500 transitorio de `/setup/status`; runs 1 y 2 fallaron sólo M0 por timeouts Prisma del
>   entorno (en run 3 el 500 fue transitorio: `{"errores":1,"recuperado":true}`). El POS por UI sigue
>   pendiente.
> - **Railway — DIFERIDO** por decisión del usuario; **on-prem actualizado y verificado a b.46/b.47**;
>   hashes BE `b88547ac` / FE `9edaa707` / raíz `93eb05c`; cierre verificado (root): pre-push BE **440 suites / 6.161 tests PASS** (319,33 s; `root-be-push-t1220.log`; origin = deploy), pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,8 kB** (techos **163 / 2375**; `root-fe-push-t1220.log`), `ci:local` **13 pasos en verde** (`root-push-t1220.log`), **on-prem demo b.46** (468 s; `SaleInvoice=1`) y **TLS b.47** (450 s; `SaleInvoice=2`) con health 200 y conteos idénticos, cobertura T1220: comisiones **6/6**, importación masiva **20/20**, CRUD retenciones/grupos **17/17**, from-zero run3 **16/16** (M15), BE origin=deploy `b88547ac`, FE origin `9edaa707`, raíz `93eb05c`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217).. **e2e-spec: 197** (194 + 3 suites nuevas).

> **Actualización T1221 (2026-12-22) — estado de estos pasos (detalle y medición en
> [`certificacion-integral-t1221.md`](certificacion-integral-t1221.md)):**
> - **M16 POS por UI — CERRADO**: run 1 **17/17 PASS** (10,9 min; exit 0; tenant 365 `humano-992102`;
>   `erp_test` restaurada `82058bd5d066`); test 17.º del from-zero (abrir caja → vender `ART-INV` →
>   cerrar caja por `/pos-sessions`); la spec queda en **17 tests**.
> - **Playwright comisiones + CRUD UI — CERRADO**: run3 **22/22 PASS** (21 tests + `auth.setup`; 0 failed /
>   0 skipped; 637,3 s / 10,6 min; `erp_test` restaurada `2983d4ae834a`): `commission-plans-ui` 5/5,
>   `withholding-taxes-crud-ui` 6/6, `discount-groups-ui` 3/3, `landed-cost-ui` 2/2,
>   `credit-note-return-pending-ui` 5/5; run1 3 PASS / 1 FAIL de spec corregido / 2 skip; run2
>   abortado a propósito (sin tests).
> - **Residuales backend** (**CERRADOS**: unit + E2E **18/18 PASS**, 85,3 s): vigencia invertida →
>   **400** en `discount-groups` (upsert/bulk), `cleanupAllTestData` borra `PartnerWithholdingTax`,
>   `PUT` sin `discountPct` = 0 % (límite); unit **25/25** + **50/50**; `e2e-spec` sigue **197**.
> - **`date-class-apariciones` 1764 → 1768** y `audit:agents-figures` 30/30; **on-prem actualizado y
>   verificado a b.48/b.49**; **Railway diferido**; hashes BE `d1b3e5c5` / FE `0b138dba` / raíz
>   `PENDIENTE_HASH_ROOT`; cierre verificado (root): pre-push BE **440 suites / 6.168 tests PASS** (268,45 s; `root-be-push-t1221.log`; origin = deploy), pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,8 kB** (techos **163 / 2375**; `root-fe-push-t1221.log`), `ci:local` **13 pasos en verde** (`root-push-t1221.log`), **on-prem demo b.48** (341 s; `SaleInvoice=1`) y **TLS b.49** (327 s; `SaleInvoice=2`) con health 200 y conteos idénticos, M16 **17/17** (10,9 min; tenant 365 `humano-992102`; `FVE-7`/327 CLOSED; stock 3→2; sesión 16 CLOSED `difference` 0), Playwright **22/22** (5 specs; 10,6 min; `commission-plans-ui` 5/5 + CRUD UI + landed-cost + NC UI), residuales E2E **18/18** (85,3 s; WHT 10/10 + discount 8/8), BE origin=deploy `d1b3e5c5`, FE origin `0b138dba`, raíz `PENDIENTE_HASH_ROOT`; UAT `erp_uat2` no re-verificada; **Railway diferido** por decisión del usuario (backend productivo sigue sin verificar; Vercel gules sirve T1217).

**P0 — estado al cierre (2026-12-22):**

1. **Unión E2E backend — CERRADA**: **63/63 suites PASS · 599/599 tests PASS** (Jest 3.179,5 + 42,6
   = 3.222,1 s = 53m42s; pared ≈54 min; `t1218-backend-e2e-min-informe.md`). Bloque 62 PASS / 1 FAIL
   (spec F4 viejo) → corregido sólo test y re-corrido **4/4 PASS** en 42,6 s; `pos-credit-qr` y
   `pos-foreign-invoice` PASS validan el fix `branchId`. Sin acción pendiente.
2. **T15 — CERRADO**: fix backend en `12eb74bd`, E2E validado, documentado en `AUDIT.md`. Sin acción.
3. **Hashes/cierre — cerrados por root:** BE `12eb74bd` (cierre `f77612b3`) y FE `eab3edb3` (cierre `3a59f524`); raíz `a624ddd`; cierre verificado (root): pre-push BE **438 suites / 6.141 tests PASS** (172,99 s; `root-be-push-t1218.log`; origin = deploy), pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,8 kB** (techos **163 / 2375**; `root-fe-push-t1218.log`), E2E por flujos **63/63 suites PASS · 599/599 tests PASS** (53m42s; `t1218-backend-e2e-min-informe.md`), on-prem **demo b.44** (402 s; `SaleInvoice=1`) y **TLS b.45** (637 s; `SaleInvoice=2`), ambos health 200 y conteos idénticos, `ci:local` **13 pasos en verde** (`root-push-t1218.log`), BE origin=deploy `f77612b3`, FE origin `3a59f524`, raíz `a624ddd`; el backend de Railway sigue sin verificar (404 `x-railway-fallback`; CLI sin sesión) y UAT `erp_uat2` no se re-verificó en T1218 (evidencia T1217). `AUDIT.md` y CHANGELOGs actualizados.
4. **Verificación productiva del backend — PENDIENTE**: `railway login` del usuario o panel →
   confirmar servicio, `/health` 200 `prisma: up`, `/api-json`, logs y build; hoy **no verificado**.
5. **Decidir el alcance de la certificación — PENDIENTE**: si se exige «operado por UI desde cero»,
   implementar Fase B (B1 mínimo: compra→pago, venta→cobro, POS por UI en tenant vacío); si no,
   declarar formalmente que la Fase A es UI M0–M7 + API M7b–M13.

**P1 (huecos relevantes):**

6. Corregir el `trackingType` de M7 y la entrada inicial con lote (o declarar la cobertura de
   lotes/series con E2E + `traceability-flow`); re-correr from-zero y la batería → I02 debe pasar.
7. Ajustar el script de invariantes: cuentas de inventario (I04) y comisiones/no comerciales (T02);
   versionarlo (`scripts/`) y decidir su gate; arreglar los huecos de `audit:invariants`/
   `audit:independent` y el rojo preexistente de `audit:line-accounts`/`audit:copiar-a:check`.
8. Persistir capturas de la Fase A (`--output` durable) y añadir aserción de consola al cierre.
9. Importación y retenciones en el tenant from-zero (Fase B2/B3) y contraste IVA/retenciones ↔ mayor.
10. `erp_db`: `prisma migrate status` en el checklist; no usarlo como base de certificación.

**P2 (ampliación):**

11. Suite backend completa y Playwright funcional completo; POS avanzado en from-zero; comisiones
    UI/backend; bancos/cierre en from-zero; inmutabilidad criptográfica; `erp_cert` como base
    dedicada si se quiere repetir sin retener `erp_test`.

### 8.9 Evidencia, placeholders y cierre

**Inventario de evidencia T1218 en `%TEMP%\purchase-audit-fase2\`:**

| Archivo | Qué contiene |
|---|---|
| `t1218-humano-desde-cero-1.log` | from-zero intento 1: 1 passed / 13 did not run, 429; `erp_test` restaurada (`bb94aeafd2d2`) |
| `t1218-humano-desde-cero-2.log` | from-zero intento 2 `--no-deps`: **14 passed (9.9m)**; `RECORRIDO_*`; restaurada `59c7dd74f76a` |
| `t1218-fromzero-retain.log` | from-zero run retenido (3.º): **14 passed (9.3m)**, tenant 218 `humano-828459` |
| `t1218-invariants-fromzero.log` | batería independiente sobre tenant 218: **17 PASS · 4 FAIL · 7 NA** |
| `t1218-investigate-1.out.txt`, `-2.out.txt`, `-3.out.txt` | investigación de I02 (lote/tracking), cuentas de inventario (I04) y comisión (T02) |
| `t1218-restore-after-fromzero.log` | restauración de `erp_test` tras el run retenido: `b5e3503d7f19`, 230 tablas |
| `t1218-invariants-clone-v3.log` | clon `erp_certificacion` (copia de `erp_db`): 15 PASS · 7 FAIL · 7 NA; drift 120/140 |
| `t1218-invariants-onprem-demo-clone.log` | clon demo on-prem: 19 PASS · 2 FAIL · 7 NA |
| `t1218-invariants-plan.md`, `t1218-invariants-check.mjs` | plan (76.034 B) y borrador del script (2.788 líneas; **no en repo**) |
| `t1218-ui-avanzado-1.log`/`.json`/`-summary.json`, `t1218-ui-avanzado-informe.md` | bloque UI inv. 1: 40 PASS / 7 skipped / 3 FAIL; triage |
| `t1218-ui-avanzado-2.log`/`-summary.json` | triage aislado: pos-offline 8/8 PASS; purchase-full-journey FAIL; purchase-import-report PASS |
| `t1218-ui-avanzado-3.log`/`.json`/`-summary.json` | rerun tras corregir 3 specs: **15 passed (13.9m)** |
| `t1218-pos-branch-fix-gates.log`, `t1218-pos-branch-fix-lint2.log`, `t1218-pos-branch-fix-derived.log`, `t1218-pos-branch-fix-derived2.log`, `t1218-pos-branch-fix-reanchor-dry.log` | gates locales del fix `branchId` y reanclaje `derived` |
| `t1218-backend-e2e-min.log`/`-informe.md`/`.meta`, `t1218-backend-e2e-min-report-fix.log`/`.meta`, `t1218-backend-min-list.json`, `t1218-backend-e2e-prepare.log` | unión E2E backend 63 suites / 599 tests: **63/63 suites PASS · 599/599 tests PASS** (3.222,1 s; bloque 62 PASS/1 FAIL + rerun F4 4/4 PASS en 42,6 s) |
| `t1218-fase-e-railway-vercel.log` | sonda Fase E (Vercel 200/ERP Suite + 453 chunks/8 hits T1217; Railway 404 `x-railway-fallback`; CLI Unauthorized; config proyecto) |
| `t1218-audit-line-accounts.log` | `audit:line-accounts` ROJO: 2 hallazgos preexistentes |
| `docs-t1218-typecheck-e2e.log`, `docs-t1218-prettier-specs.log` | `typecheck:e2e` 0; prettier OK de los 3 specs corregidos |
| `docs-t1218-single-engine.log` | `audit:single-engine:check` re-corrido por `docs-t1218`: OK (conceptos=5, hallazgos=0) |

**Hashes y placeholders de cierre (estado 2026-12-22):**

| Hash / placeholder | Dónde | Estado |
|---|---|---|
| `12eb74bd` | este plan §8, `AUDIT.md` T1218, `backend-erp/CHANGELOG.md` #127 | **Puesto**: commit del fix backend (POS `branchId` + 2 E2E + spec F4 + derived + CHANGELOG) |
| `eab3edb3` | este plan §8, `AUDIT.md` T1218, `erp-frontend/CHANGELOG.md` #141 | **Puesto**: commit de los 3 specs E2E frontend |
| `a624ddd` | este plan §8, `AUDIT.md` T1218 | **Puesto**: SHA del commit raíz (commit D + cierre) |
| cierre verificado (root) | este plan §8, `AUDIT.md` T1218 | **Puesto**: pre-push BE **438 suites / 6.141 tests PASS** (172,99 s; `root-be-push-t1218.log`; origin = deploy), pre-push FE **Karma 5.802 SUCCESS** + bundle **158,6 / 2.361,8 kB** (techos **163 / 2375**; `root-fe-push-t1218.log`), E2E por flujos **63/63 suites PASS · 599/599 tests PASS** (53m42s; `t1218-backend-e2e-min-informe.md`), on-prem **demo b.44** (402 s; `SaleInvoice=1`) y **TLS b.45** (637 s; `SaleInvoice=2`), ambos health 200 y conteos idénticos, `ci:local` **13 pasos en verde** (`root-push-t1218.log`), BE origin=deploy `f77612b3`, FE origin `3a59f524`, raíz `a624ddd`; el backend de Railway sigue sin verificar (404 `x-railway-fallback`; CLI sin sesión) y UAT `erp_uat2` no se re-verificó en T1218 (evidencia T1217). |

**Cierre de la redacción:** `docs-t1218` editó este plan (§8 y correcciones de estado), la nota T1218
de `docs/plans/recorrido-humano-desde-cero.md`, la fila T1218 de `AUDIT.md`, `backend-erp/CHANGELOG.md`
#127 y `erp-frontend/CHANGELOG.md` #141; no tocó producto/tests/scripts; no commiteó. **Estado de
commits:** BE `12eb74bd` (fix POS + 2 E2E + spec F4 + derived + CHANGELOG #127; cierre de hash
`5a6f7231`) y FE `eab3edb3` (3 specs + CHANGELOG #141; cierre de hash `05eeae35`) ya commiteados por
el root; el commit raíz (plan, AUDIT, nota T1218) queda pendiente.

**Gates de la raíz al cierre de esta redacción (2026-12-22, madrugada):** `audit:encoding:check` →
**VERDE** (0 hallazgos sin declarar, 0 declaraciones huérfanas; el plan nuevo aún untracked no entra
en `git ls-files`, se verificó aparte con las mismas regex R1/R2: 0 controles y 0 mojibake en lo
añadido); `audit:agents-figures` → **VERDE** (`figuras=30 verdes=30 rojas=0`; sin cambios en
`AGENTS.md` ni en `scripts/audit-agents-figures.declarations.json`); `git diff --check` → exit 0 en
raíz, `backend-erp` y `erp-frontend`. `AUDIT.md` conserva CRLF; se escaparon los 2 pipes de la
fórmula `Σ|delta−|` de T1217 (su fila partía en 6 celdas). `docs-t1218` re-corrió
`audit:single-engine:check` (OK) y `typecheck:e2e` (0) y prettier de los 3 specs (OK).
