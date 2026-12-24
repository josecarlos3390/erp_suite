# T1238 — Certificación integral: gate móvil/tablet (`mobile-chrome` + `tablet-safari`, 97 tests / 14 ficheros): run 1 verde al primer intento — 91 PASS · 6 skipped por diseño · 0 FAIL · 0 flaky (24m39,8 s; `erp_test` `e08319c27591`, 230 tablas); BE `733947e8`; FE `7ef89420`; on-prem `b.50/b.51` sin re-despliegue (Docker detenido → health no verificable); Railway diferido

> **Fecha:** 2026-12-23 (America/La_Paz) · **Dueño de la redacción:** `docs-t1238` (task-178) ·
> **Estado: CERRADO — run 1 verde al primer intento: 91 PASS · 6 skipped por diseño · 0 FAIL · 0 flaky (97 tests; 24m39,8 s; `erp_test` restaurada `e08319c27591`, 230 tablas); sin reruns ni fixes.**
> **Base:** raíz `70429c0` (cierre de hash de T1237); `backend-erp` `733947e8` (cierre T1234; sin
> cambios en T1235–T1238); `erp-frontend` `7ef89420` (cierre T1237; base del run 1).
> **Hashes T1238:** BE `733947e8` (sin cambios) · FE `7ef89420` (sin cambios) · raíz
> `e2ad605`; **cierre verificado (root):** `ci:local` **13 pasos en verde** (`root-push-t1238.log`), FE `7ef89420` y BE `733947e8` **sin cambios** (origin=deploy), gate móvil/tablet **91 PASS · 6 skipped por diseño · 0 FAIL · 0 flaky (97 tests / 14 ficheros)** — `T1238_MOBILE_EXIT=0`, JSON duration **1.479,803 s = 24m39,8 s**, wrapper 19:35:03→19:59:44 = 1.480,8 s; por proyecto `setup` 1/1, `mobile-chrome` 46 PASS + 2 skipped, `tablet-safari` 44 PASS + 4 skipped; sin reruns ni fixes; `erp_test` restaurada `e08319c27591` (230 tablas, idéntica al snapshot); **sin cambios de producto ni de specs** (FE `7ef89420`, BE `733947e8`; sin CHANGELOG), on-prem **b.50/b.51** sin re-despliegue (Docker Desktop detenido → health no verificable), raíz `e2ad605`; **Railway sigue pendiente** (`whoami` Unauthorized; productivo 404); UAT `erp_uat2` no re-verificada; `e2e-spec` **197**; Playwright **196** specs; gate funcional **1.081 / 175**; gate visual **57 / 2**; gate móvil **97 / 14**; from-zero **22**; `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**..
> **Gate móvil/tablet:** `npm run e2e:mobile` = `playwright test -c playwright.mobile.config.ts
> --project=mobile-chrome --project=tablet-safari` → **97 tests en 14 ficheros** (`setup` 1 +
> `mobile-chrome` 48 + `tablet-safari` 48; los 13 specs existentes de la lista curada + `auth.setup.ts`).
> **Run 1: 91 PASS · 6 skipped por diseño · 0 FAIL · 0 flaky (97 tests; proceso 19:35:03 → 19:59:44 = 24m40,8 s; JSON `duration` 1.479,803 s = 24m39,8 s; `erp_test` `e08319c27591`, 230 tablas; `T1238_MOBILE_EXIT=0`).**
> **On-prem:** sin cambios de producto → **b.50/b.51** sin re-despliegue; **Docker Desktop detenido →
> no se arranca → health no verificable** (la última verificación es T1225); **Railway diferido**
> (`railway whoami`: `Unauthorized`); UAT `erp_uat2` no re-verificada.
>
> **Qué es.** T1238 corre el **gate móvil/tablet** de `erp-frontend`: la lista curada de specs que
> **debe** funcionar en las dos superficies táctiles del arnés, `mobile-chrome` (Chromium, `Pixel 7`,
> 412×839) y `tablet-safari` (WebKit/Safari, `iPad (gen 7)`, 810×1080). La invocación del repo es
> `npm run e2e:mobile` = `playwright test -c playwright.mobile.config.ts --project=mobile-chrome
> --project=tablet-safari`; `playwright.mobile.config.ts` extiende `playwright.config.ts` y sustituye
> `testMatch` por la lista curada. `--list --reporter=json` inventaría **97 tests en 14 ficheros**:
> `setup` **1** (`e2e/auth.setup.ts`) + `mobile-chrome` **48** + `tablet-safari` **48**, repartidos en
> **13 `*.spec.ts`** que existen en el árbol. El `testMatch` declara **14 patrones** de spec, pero
> `master-data-bulk-upload.spec.ts` **no existe en `e2e/`** (el único fichero con ese nombre es un
> Karma unitario en `src/app/pages/bulk-upload/`, fuera de `testDir: './e2e'`), así que no aporta
> tests: son **13 specs + `auth.setup.ts` = 14 ficheros**. El gate se apoya en el mismo arnés de
> `erp_test` que los demás (`e2e-reset-db --if-dirty` → `test:e2e:prepare` → seed → `opening:apply` →
> `npm run start` → `ng serve`), con `globalSetup`/`globalTeardown` de volcado y restauración
> verificada y, en esta ronda, el agente de impresión **dry-run** en `:17890` con `POS24_AGENT_JOBS`.
> **Seis tests se saltan por diseño** (2 `pos-ui` en ambos proyectos + 4 condicionales de
> `mobile-navigation` por ancho de viewport); el run no tuvo fallos: **91 PASS · 6
> skipped · 0 FAIL · 0 flaky**. **Run 1: 91 PASS · 6 skipped por diseño · 0 FAIL · 0 flaky (97 tests; 24m39,8 s; `erp_test` `e08319c27591`, 230 tablas; `T1238_MOBILE_EXIT=0`).**
>
> **Insumos leídos (2026-12-23):** `docs/plans/certificacion-integral-t1237.md` (cierre anterior),
> `docs/plans/certificacion-integral-t1236.md`–`t1232.md` (cabecera y §4); `erp-frontend/package.json`,
> `playwright.config.ts`, `playwright.mobile.config.ts`, `e2e/auth.setup.ts`, `e2e/global-setup.ts`,
> `e2e/global-teardown.ts`, `e2e/harness/db-snapshot.mjs`, `e2e/fixtures/authenticated-test.ts` y los
> 13 specs de la lista curada; `AUDIT.md` (fila T1237 y antecedentes T1089/T85/T77); los artefactos del
> run `%TEMP%\purchase-audit-fase2\t1238-mobile-run1.log`/`.json` (cerrado; run 1 verde), `t1238-print-agent.log`
> y `t1238-print-agent-jobs`, y el inventario `%TEMP%\docs-t1238-list.json`. Las cifras salen de esos
> logs/inventarios; lo no medido queda como límite.

---

## 0. Resumen ejecutivo

**T1238 corre el gate móvil/tablet** — `npm run e2e:mobile` = `playwright test -c
playwright.mobile.config.ts --project=mobile-chrome --project=tablet-safari` — sobre **97 tests en 14
ficheros**: `setup` **1** (`e2e/auth.setup.ts`) + `mobile-chrome` **48** + `tablet-safari` **48**, que
son los **13 specs existentes** de la lista curada en los dos proyectos, con `workers: 1`, `retries: 0`
en local, el `webServer` de `erp_test` (base limpia sin reset → `test:e2e:prepare` → seed →
`opening:apply` → `npm run start`; frontend `ng serve` en :4200), el `globalSetup`/`globalTeardown` de
volcado y restauración verificada y el agente de impresión **dry-run** en `:17890` con
`POS24_AGENT_JOBS`. Los proyectos son `mobile-chrome` (`Pixel 7`, Chromium, 412×839) y `tablet-safari`
(`iPad (gen 7)`, WebKit/Safari, 810×1080), con `isMobile`/`hasTouch` del descriptor de dispositivo y
`storageState: 'e2e/.auth/user.json'` (dependen de `setup`).

- **Run 1 (gate móvil/tablet; root; `t1238-mobile-run1.log`/`.json`):** **91 PASS · 6 skipped por
  diseño · 0 FAIL · 0 flaky · 0 reintentos** (97 tests; JSON `duration` **1.479,803 s = 24m39,8 s**;
  wrapper **19:35:03 → 19:59:44 = 1.480,8 s = 24m40,8 s**; `T1238_MOBILE_EXIT=0`; log `91 passed
  (24.7m)`, `6 skipped`; `errorsGlobal=[]`); `setup` **1/1 PASS** (7,657 s); `mobile-chrome` **46
  PASS · 2 skipped** de 48 (Σ 519,745 s); `tablet-safari` **44 PASS · 4 skipped** de 48 (Σ 620,216
  s); Σ specs **1.147,618 s = 19m07,6 s**. **0 fallos → sin triage ni reruns.**
- **Skips por diseño (6):** **2** `pos-ui` (el único test se salta con
  `test.skip(/mobile|tablet/.test(project.name), 'POS es una superficie desktop/touch')`) + **4**
  condicionales de `mobile-navigation` por ancho: 3 con `width > 768` (se saltan en `tablet-safari`,
  que corre a 810 px) y 1 con `width < 769 || width > 1024` (se salta en `mobile-chrome`, que corre a
  412 px). El run cerró sin fallos: **91 PASS · 6 skipped · 0 FAIL · 0 flaky** =
  `setup` 1/1 + `mobile-chrome` 46 PASS + 2 skipped + `tablet-safari` 44 PASS + 4 skipped.
- **Triage y reruns:** sin fallos (0 `unexpected`, 0 `flaky`, 0 `did not run`, 0 reintentos): no hubo triage, fixes test-only, update ni rerun; el gate quedó verde al primer intento.
- **`erp_test`:** base limpia al arrancar (`tenants=1 (pactados=0) branches=2 warehousesActivos=4 =>
  limpia`; `base limpia: no se toca.`, sin reset); `prepare` en sync con **140 migraciones**; seed;
  `opening:apply` a las **19:36:11** (`192 pares · 3085 u · importe 4123965 · asiento ASI-000012 · 0
  sin costo`); `globalSetup` volcó `erp_test` (**1881 kB**) con huella de **230 tablas
  `e08319c27591`**; la restauración verificada del `globalTeardown` es **`e08319c27591`** (idéntica
  al snapshot; 230 tablas): `[arnes] base localhost:5432/erp_test restaurada y verificada: huella
  identica (e08319c27591) en 230 tablas: la base de TEST quedo como estaba.` `erp_db` y `erp_uat2` no
  se tocan.
- **Agente de impresión dry-run:** `pos-print-agent/agent.mjs --dry-run --port 17890 --jobs-dir
  %TEMP%\purchase-audit-fase2\t1238-print-agent-jobs` (arrancado 19:34:55; `/health` 200; impresoras
  simuladas `POS-80`, `Zebra ZD421`, `Impresora Carta`). Con `pos-ui` saltado por diseño no se espera
  tráfico de impresión en este gate; el directorio de trabajos quedó con **0** trabajos (`jobs=0`).
- **Producto y despliegue:** **sin cambios de producto ni de specs**; BE `733947e8`; FE `7ef89420`;
  sin CHANGELOG nuevo (salvo fix que el root avise); on-prem **b.50/b.51** sin re-despliegue
  (**Docker Desktop detenido → health no verificable**); Railway diferido (`railway whoami`:
  `Unauthorized`); UAT `erp_uat2` no re-verificada.
- **Recuentos:** `e2e-spec` **197**; Playwright **196** specs; gate funcional **1.081 tests / 175
  ficheros**; gate visual **57 tests / 2 ficheros**; gate móvil **97 tests / 14 ficheros** (13 specs +
  `auth.setup.ts`); from-zero **22 tests**; `date-class-apariciones` **1768**; `audit:agents-figures`
  **30/30**.
- **Hashes y cierre:** BE `733947e8` (sin cambios); FE `7ef89420` (sin cambios); raíz
  `e2ad605`; **cierre verificado (root):** `ci:local` **13 pasos en verde** (`root-push-t1238.log`), FE `7ef89420` y BE `733947e8` **sin cambios** (origin=deploy), gate móvil/tablet **91 PASS · 6 skipped por diseño · 0 FAIL · 0 flaky (97 tests / 14 ficheros)** — `T1238_MOBILE_EXIT=0`, JSON duration **1.479,803 s = 24m39,8 s**, wrapper 19:35:03→19:59:44 = 1.480,8 s; por proyecto `setup` 1/1, `mobile-chrome` 46 PASS + 2 skipped, `tablet-safari` 44 PASS + 4 skipped; sin reruns ni fixes; `erp_test` restaurada `e08319c27591` (230 tablas, idéntica al snapshot); **sin cambios de producto ni de specs** (FE `7ef89420`, BE `733947e8`; sin CHANGELOG), on-prem **b.50/b.51** sin re-despliegue (Docker Desktop detenido → health no verificable), raíz `e2ad605`; **Railway sigue pendiente** (`whoami` Unauthorized; productivo 404); UAT `erp_uat2` no re-verificada; `e2e-spec` **197**; Playwright **196** specs; gate funcional **1.081 / 175**; gate visual **57 / 2**; gate móvil **97 / 14**; from-zero **22**; `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**..

**En una frase:** T1238 es el **gate móvil/tablet** (`npm run e2e:mobile`, `playwright.mobile.config.ts`,
`mobile-chrome` Pixel 7 + `tablet-safari` iPad gen 7): **97 tests en 14 ficheros** (13 specs + `setup`),
`workers: 1`, `retries: 0` local, `erp_test` limpia → seed → `opening:apply` `ASI-000012`, agente de
impresión dry-run en `:17890` y `globalSetup`/`globalTeardown` (`e08319c27591`, 230 tablas); **6 tests
se saltan por diseño** (2 `pos-ui` + 4 condicionales de `mobile-navigation`); **Run 1: 91 PASS · 6
skipped por diseño · 0 FAIL · 0 flaky (97 tests; 24m39,8 s; `erp_test` `e08319c27591`, 230 tablas)**;
sin cambios de producto ni de specs (BE `733947e8`, FE `7ef89420`); on-prem
**b.50/b.51** sin re-despliegue (Docker detenido → **health no verificable**), Railway diferido y UAT
no re-verificada.

| Frente T1238 | Movimiento | Estado |
|---|---|---|
| **`setup` — 1 test / 1 fichero** | `e2e/auth.setup.ts`: login único + tasa del día, gestión abierta, series del año, terminal POS y tenant comercial; escribe `e2e/.auth/user.json`; dependencia de los dos proyectos | **1/1 PASS** (7,657 s) |
| **`mobile-chrome` — 48 tests / 13 specs** | `Pixel 7` (Chromium, 412×839, `isMobile`, `hasTouch`): 13 specs de la lista curada; **46 PASS · 2 skipped** (Σ 519,745 s) — 0 FAIL |
| **`tablet-safari` — 48 tests / 13 specs** | `iPad (gen 7)` (WebKit/Safari, 810×1080, `isMobile`, `hasTouch`): los mismos 13 specs; **44 PASS · 4 skipped** (Σ 620,216 s) — 0 FAIL |
| **Total — 97 tests / 14 ficheros** | `--project=mobile-chrome --project=tablet-safari`; `workers: 1`; `retries: 0` local; `setup` es dependencia de ambos | **91 PASS · 6 skipped · 0 FAIL · 0 flaky** (97 tests; 24m39,8 s; wrapper 24m40,8 s) — final 91 PASS |
| **Recuentos / producto / despliegue** | `e2e-spec` **197**; Playwright **196** specs; gate funcional **1.081 / 175**; gate visual **57 / 2**; gate móvil **97 / 14**; from-zero **22**; `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**; BE `733947e8`; FE `7ef89420`; on-prem **b.50/b.51** (sin re-despliegue; Docker detenido → health no verificable); Railway diferido | **sin cambios de producto ni specs**; raíz `e2ad605`; cierre verificado (root): `ci:local` **13 pasos en verde** (`root-push-t1238.log`), FE `7ef89420` y BE `733947e8` **sin cambios** (origin=deploy), gate móvil/tablet **91 PASS · 6 skipped por diseño · 0 FAIL · 0 flaky (97 tests / 14 ficheros)** — `T1238_MOBILE_EXIT=0`, JSON duration **1.479,803 s = 24m39,8 s**, wrapper 19:35:03→19:59:44 = 1.480,8 s; por proyecto `setup` 1/1, `mobile-chrome` 46 PASS + 2 skipped, `tablet-safari` 44 PASS + 4 skipped; sin reruns ni fixes; `erp_test` restaurada `e08319c27591` (230 tablas, idéntica al snapshot); **sin cambios de producto ni de specs** (FE `7ef89420`, BE `733947e8`; sin CHANGELOG), on-prem **b.50/b.51** sin re-despliegue (Docker Desktop detenido → health no verificable), raíz `e2ad605`; **Railway sigue pendiente** (`whoami` Unauthorized; productivo 404); UAT `erp_uat2` no re-verificada; `e2e-spec` **197**; Playwright **196** specs; gate funcional **1.081 / 175**; gate visual **57 / 2**; gate móvil **97 / 14**; from-zero **22**; `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**. |

---

## 1. Objetivo y alcance

**Objetivo.** Certificar el **gate móvil/tablet** de `erp-frontend` —el que `docs/plans/certificacion-integral-t1237.md`
§4 dejaba explícitamente como pendiente («`e2e:mobile` (gate móvil/tablet curado) … sigue pendiente de
corrida en esta ronda»)—, dejar su resultado medido y resolver el triage de lo que destape. En
concreto, T1238:

1. **Correr el gate tal como lo invoca el repo**: `npm run e2e:mobile` = `playwright test -c
   playwright.mobile.config.ts --project=mobile-chrome --project=tablet-safari` (el root lo lanza con
   `node_modules\@playwright\test\cli.js test -c playwright.mobile.config.ts --project=mobile-chrome
   --project=tablet-safari --reporter=line,json`, Node del runtime **v24.22.3**, cwd `erp-frontend`), y
   registrar **passed / failed / skipped / flaky, duración, resultado por proyecto y por fichero,
   fallos y artefactos** — **91 PASS · 6 skipped por diseño · 0 FAIL · 0 flaky** (97 tests; 24m39,8 s; `erp_test` `e08319c27591`, 230 tablas).
2. **Verificar el inventario real de la lista curada**: `--list --reporter=json` da **97 tests en 14
   ficheros** = `setup` 1 + `mobile-chrome` 48 + `tablet-safari` 48; los 13 specs existentes de la
   lista curada corren en los dos proyectos. El `testMatch` declara 14 patrones, pero
   `master-data-bulk-upload.spec.ts` no existe en `e2e/` (sólo hay un Karma homónimo en `src/`), así
   que **no aporta tests**.
3. **Triagar los fallos y dejar el gate en verde (o declarar lo que quede):** **0 fallos** (0 `unexpected`, 0 `flaky`, 0 `did not run`); el gate cerró verde al primer intento, sin triage, fixes ni rerun.
4. **Registrar la cobertura real del gate, sus skips por diseño y sus huecos:** 13 specs en
   `mobile-chrome` y `tablet-safari`; **6 skips por construcción** (2 `pos-ui` + 4 condicionales de
   `mobile-navigation`); el POS se salta en ambos proyectos por ser «superficie desktop/touch»; la
   carga masiva de maestros no tiene spec E2E en `e2e/` (sólo Karma).
5. **Dejar el resultado medido** en este plan (§3), en `AUDIT.md` (fila T1238) y en los bloques
   «Actualización T1238» de T1237/T1236/T1235/T1234/T1233/T1232 (cabecera + §4), con la evidencia en
   `%TEMP%\purchase-audit-fase2\t1238-*` y `%TEMP%\docs-t1238-*`.
6. **No cambiar producto ni specs:** BE `733947e8`; FE `7ef89420`; sin `src/`, sin `e2e/*.ts`, sin
   schema ni migración, sin configuración; `docs/plans/recorrido-humano-desde-cero.md` **no se toca**;
   sin commit (lo hace el root). Si el run destapa un fix, el root lo avisa y se actualizan los hashes
   y el CHANGELOG correspondiente.
7. **Declarar el estado de despliegue:** on-prem **b.50/b.51** sin re-despliegue — **Docker Desktop
   detenido; no se arranca; health no verificable** (la última verificación es T1225); Railway
   diferido (`railway whoami`: `Unauthorized`; productivo 404); UAT `erp_uat2` no re-verificada.
8. **Recuento y ledger.** `e2e-spec` **197**; Playwright **196** specs; gate funcional **1.081 / 175**;
   gate visual **57 / 2**; gate móvil **97 / 14**; from-zero **22**; `date-class-apariciones` **1768**;
   `audit:agents-figures` **30/30**; actualizar `AUDIT.md` (fila T1238), T1237–T1232 («Actualización
   T1238») y este plan; `AGENTS.md`/declaraciones no cambian.

**Alcance exacto — la invocación y sus tres proyectos.** El run 1 del root es:

```text
node_modules\@playwright\test\cli.js test -c playwright.mobile.config.ts \
  --project=mobile-chrome --project=tablet-safari --reporter=line,json
```

(Node del runtime `…\dependencies\node\bin\node.exe`, **v24.22.3**; cwd `erp-frontend`; log
`%TEMP%\purchase-audit-fase2\t1238-mobile-run1.log` y JSON `…\t1238-mobile-run1.json`). El script npm
equivalente es `npm run e2e:mobile` (`erp-frontend/package.json`); `workers: 1` coincide con
`playwright.config.ts` y `retries: 0` en local (`retries: 2` sólo con `CI`). El inventario estático
(`--list --reporter=json`, `%TEMP%\docs-t1238-list.json`) da **97 tests en 14 ficheros**:

| Proyecto | Ficheros | Tests | Qué corre |
|---|---|---:|---|
| `setup` | 1 (`e2e/auth.setup.ts`) | 1 | `authenticate`: login único, tasa del día, gestión abierta, series del año, terminal POS y tenant comercial; escribe `e2e/.auth/user.json` (dependencia de los dos proyectos) |
| `mobile-chrome` | 13 (`*.spec.ts`) | 48 | `Pixel 7` (Chromium, 412×839, `isMobile`, `hasTouch`): 13 specs de la lista curada; 46 PASS + 2 skipped esperados |
| `tablet-safari` | 13 (`*.spec.ts`) | 48 | `iPad (gen 7)` (WebKit/Safari, 810×1080, `isMobile`, `hasTouch`): los mismos 13 specs; 44 PASS + 4 skipped esperados |
| **Total** | **14** | **97** | **13 `*.spec.ts` + `auth.setup.ts`**; `workers: 1`, `retries: 0` local |

**La lista curada y sus 13 specs existentes.** `playwright.mobile.config.ts` sustituye `testMatch`
por una lista curada; el inventario real por fichero (tests en los dos proyectos):

| Fichero | Tests | Por proyecto | Qué cubre | Skips esperados |
|---|---:|---:|---|---:|
| `accessibility-focus.spec.ts` | 12 | 6 + 6 | Foco y nombres accesibles: menú de fila, modal que atrapa y devuelve foco, filtros con nombre accesible, select LUNA con teclado, un solo `h1` + encabezado de acciones, axe sin violaciones en listado y formulario | 0 |
| `account-ledger.spec.ts` | 10 | 5 + 5 | Libro mayor de cuenta contable: carga, paginación, búsqueda, enlace del Nº de asiento a `journal-entries`, exportar CSV; `beforeAll` garantiza una cuenta con movimientos (T73/T141) | 0 |
| `header-consistency.spec.ts` | 18 | 9 + 9 | Consistencia de cabeceras en 9 formularios de documento: orden de campos comunes y alineación por fila | 0 |
| `mobile-navigation.spec.ts` | 12 | 6 + 6 | Navegación móvil/tablet: un solo botón de menú en el header, cajón que tapa el header, filas táctiles ≥44 px, navegar y cerrar, raíz al Dashboard, sidebar de tablet expandido que desplaza contenido y deja la action bar clicable | **4** (3 en `tablet-safari` + 1 en `mobile-chrome`) |
| `mobile-full-flow.spec.ts` | 2 | 1 + 1 | Recorrido completo: sesión → menú de 3 niveles → listado → alta de cotización → guardar → verificar por UI y API → volver y buscar; sin desborde horizontal, action bar visible/clicable y pestañas con scroll horizontal | 0 |
| `purchase-full-journey-ui.spec.ts` | 10 | 5 + 5 | Journey de compras por UI: cotización → orden → recepción → F. Reserva Compra; pago saliente; NC de compra; devolución; verificación integral (serial, 5 pasos) | 0 |
| `qa-tax-calculations.spec.ts` | 10 | 5 + 5 | Cálculos de impuestos INCLUSIVE/EXCLUSIVE en compra y venta; totales del formulario de compra al cambiar el indicador (serial) | 0 |
| `setup-checklist-smoke.spec.ts` | 2 | 1 + 1 | Smoke del Centro de configuración: carga del checklist con resumen e ítems | 0 |
| `partner-account-statement.spec.ts` | 10 | 5 + 5 | Estado de cuenta de partner: carga, paginación, filtro «Reconciliados», chip de grupo RCN, exportar CSV; fixture garantiza un partner con movimientos (T61/T73) | 0 |
| `sales-order-from-quotation-ui.spec.ts` | 2 | 1 + 1 | Crear cotización y convertir a pedido mostrando los datos de inmediato | 0 |
| `sales-document-flow-ui.spec.ts` | 2 | 1 + 1 | Cotización → pedido → entrega → factura de reserva de venta por UI (serial) | 0 |
| `traceability-flow.spec.ts` | 4 | 2 + 2 | Trazabilidad de lote/serie por el flujo de ventas: cotización con lote → pedido → entrega → factura; flujos directos y borrador multi conservan el lote (serial) | 0 |
| `pos-ui.spec.ts` | 2 | 1 + 1 | POS UI: caja abierta + venta completa por interfaz; **se salta en ambos proyectos** con `test.skip(/mobile\|tablet/, 'POS es una superficie desktop/touch')` | **2** |
| `e2e/auth.setup.ts` (`setup`) | 1 | 1 | `authenticate`; escribe el `storageState` que usan los dos proyectos | 0 |
| **Total** | **97** | **48 + 48 + 1** | **13 `*.spec.ts` + `auth.setup.ts`** | **6** |

**Los 6 skips por diseño (condiciones exactas).** `mobile-navigation` decide por ancho: tres tests
—«con el cajón abierto el fondo tapa el header», «las filas del menú son táctiles (≥44 px)» y «elegir
una entrada navega y cierra el cajón; tocar fuera también cierra»— llevan
`test.skip(width > MOBILE_MAX_WIDTH, 'el cajón de navegación es de móvil (≤768 px)')` y se saltan en
`tablet-safari` (810 px); el test «al expandirlo se desplazan el contenido y la cabecera, y la action
bar fija sigue clicable» lleva `test.skip(width < 769 || width > 1024, …)` y se salta en
`mobile-chrome` (412 px). `pos-ui` se salta íntegro en los dos proyectos. No hay ningún otro `test.skip`
en los 13 specs (los `beforeAll` de `account-ledger`, `partner-account-statement` y
`qa-tax-calculations` garantizan sus datos y ya no se saltan; T141/T61/T73). **Por tanto, sin fallos:
91 PASS · 6 skipped · 0 FAIL · 0 flaky** (`setup` 1 + `mobile-chrome` 46 + `tablet-safari` 44);
`mobile-navigation` corre 5 de sus 6 tests en móvil y 3 de 6 en tablet.

**Un patrón del `testMatch` sin fichero.** `playwright.mobile.config.ts` declara
`'**/master-data-bulk-upload.spec.ts'` entre los 14 patrones; en `e2e/` **no existe** ningún
`master-data-bulk-upload.spec.ts` (ni en el historial de `e2e/`) y el único fichero con ese nombre del
repo es un spec de Karma en `src/app/pages/bulk-upload/master-data-bulk-upload.spec.ts`, fuera de
`testDir: './e2e'`. Playwright simplemente no encuentra coincidencias: **no es un fallo del gate**, pero
deja una lista curada que **aparenta** cubrir carga masiva de maestros y no lo hace por E2E. Se declara
en §4 y §6; no se toca la config en T1238 (sin cambios de specs ni config).

**Lo que el gate mide y lo que no.** Mide que los **13 specs curados** sigan pasando en las dos
superficies táctiles: accesibilidad (foco, nombres, axe), navegación y layout móvil/tablet (cajón,
sidebar, action bar, scroll de pestañas, sin desborde), libros/estados de cuenta, consistencia de
cabeceras, cálculos de impuestos, recorridos documentales de compras y ventas, trazabilidad de
lotes/series y el flujo móvil completo; sobre `erp_test` preparada, con `setup` compartido. **No**
mide: escritorio `chromium`/`firefox` (eso es `e2e:functional` de T1236 y `e2e:visual` de T1237), el
resto de proyectos (`mobile-safari`, `firefox`), `e2e:ssr`, `e2e:perf`, Karma ni la suite backend de
197 `e2e-spec`; el POS no se ejercita en móvil/tablet (se salta por diseño); no crea un caso de carga
masiva de maestros en E2E; no valida hardware de impresión (agente dry-run).

**Antecedente.** La última corrida completa documentada del gate es **T1089 (2026-12-07)**:
`e2e:mobile` **COMPLETO**: 1.ª **95 casos · 87 passed · 6 skipped · 2 failed** (ambos `tablet-safari`,
regresión de la campaña que se corrigió sólo ≤1024 px; `tablet 810 px` …) → **re-corrida completa: 95
casos · 89 passed · 6 skipped · 0 failed (26,4 min)**. Aquella vez eran **95** tests (hoy **97**: +2
desde entonces); `mobile-full-flow`, la página de densidad del header y el sidebar de tablet se
cerraron en T1049/T1089. T1236 (gate funcional 1.081/175) y T1237 (gate visual 57/2) son las corridas
inmediatamente anteriores; T1238 completa el frente móvil/tablet.

**No es objetivo de T1238:** tocar producto, `src/`, specs (`e2e/*.ts`), configuración, seed ni el
`testMatch`; correr `e2e:functional`, `e2e:visual`, `e2e:functional:all-browsers`, `e2e:ssr`,
`e2e:perf`, Karma ni la suite backend (`e2e-spec` 197); regenerar baselines; re-desplegar on-prem ni
arrancar Docker Desktop; reintentar Railway; re-verificar UAT `erp_uat2`; editar
`docs/plans/recorrido-humano-desde-cero.md` ni `AGENTS.md`; commitear (lo hace el root).

---

## 2. Cambios T1238

### 2.1 Sin cambios de producto ni de specs (salvo fix que el root avise)

- **`backend-erp` queda en `733947e8`** (cierre T1234): sin cambios de producto, sin migración, sin
  configuración, sin CHANGELOG. **`erp-frontend` queda en `7ef89420`** (cierre T1237): sin cambios de
  `src/`, sin cambios de specs (`e2e/*.ts`), sin cambios de config/seed/arnés, sin CHANGELOG nuevo.
  **Esperado: cero cambios de producto**; si el run destapa un fix, el root lo avisa y se actualizan
  hashes, CHANGELOG y este plan.
- **La ronda es documental:** este plan nuevo, la fila T1238 de `AUDIT.md` y los bloques
  «Actualización T1238» de T1237/T1236/T1235/T1234/T1233/T1232 (cabecera + §4). `AGENTS.md` y
  `scripts/audit-agents-figures.declarations.json` **no cambian** (las cifras no se mueven: 197
  `e2e-spec`; 196 Playwright specs; gate funcional 1.081/175; gate visual 57/2; gate móvil 97/14;
  from-zero 22; `date-class-apariciones` 1768; `audit:agents-figures` 30/30).
  `docs/plans/recorrido-humano-desde-cero.md` **no se toca**.
- **`erp_db` y `erp_uat2` no se tocan:** los runs escriben sólo en `erp_test` y el `globalTeardown` la
  restaura; el `webServer` deriva la URL de test con `test-database-url.cjs` y **aborta** si la base
  resuelta es `erp_db` (regla 13 de AGENTS.md). `reuseExistingServer: false` en el backend evita
  reutilizar un `npm run start` de desarrollo que hablaría con `erp_db`.
- **Sin CHANGELOG** (`erp-frontend/CHANGELOG.md`, `backend-erp/CHANGELOG.md`) mientras no haya fix. El
  CHANGELOG FE de T1237 (#156) es el último y no se toca.

### 2.2 Diseño de la corrida (run 1)

- **Preparación previa:** puertos **3000/4200** libres al lanzar; sin otra suite E2E del backend ni
  Playwright en paralelo (regla 1 de AGENTS.md y límite de login de 5 intentos/min por IP). La corrida
  la lanza el root; el wrapper escribe `%TEMP%\purchase-audit-fase2\t1238-mobile-run1.log` y
  `…\t1238-mobile-run1.json`.
- **Invocación:** `node_modules\@playwright\test\cli.js test -c playwright.mobile.config.ts
  --project=mobile-chrome --project=tablet-safari --reporter=line,json` con Node **v24.22.3** del
  runtime y cwd `erp-frontend`; `npm run e2e:mobile` es la forma del repo. `workers: 1`, `retries: 0`
  en local (`retries: 2` sólo si `CI`), `fullyParallel: true` (la config base; la ejecución va con
  `workers: 1`), `expect.timeout: 15000`, `actionTimeout: 30000`, `reporter: 'html'` en la config y
  `line,json` en la invocación del root.
- **Proyectos y dispositivos:** `mobile-chrome` = `devices['Pixel 7']` (Chromium; viewport 412×839;
  `isMobile: true`, `hasTouch: true`) y `tablet-safari` = `devices['iPad (gen 7)']` (WebKit/Safari;
  viewport 810×1080; `isMobile: true`, `hasTouch: true`); ambos con `storageState:
  'e2e/.auth/user.json'`, `screenshot: 'on'`, `video: 'retain-on-failure'` y `dependencies: ['setup']`.
  El comentario del spec `mobile-full-flow` cita «412×915»; el descriptor de dispositivo medido en
  este árbol da **412×839** para `Pixel 7` y **810×1080** para `iPad (gen 7)`.
- **`webServer` (dos entradas, la primera escribe):**
  - **Backend (:3000):** `node scripts/e2e-reset-db.mjs --if-dirty && cd ..\backend-erp && npm run
    test:e2e:prepare && npx prisma db seed && npm run opening:apply -- --slug default && npm run
    start`, con `PORT=3000`, `DATABASE_URL` y `E2E_DATABASE_URL` = URL de `erp_test` derivada de
    `backend-erp/.env`; `reuseExistingServer: false`; timeout 1200 s.
  - **Frontend (:4200):** `npm run start` (`ng serve` en local; en CI `--watch=false`),
    `reuseExistingServer: true` en local; timeout 600 s.
- **`globalSetup`/`globalTeardown`:** `e2e/harness/db-snapshot.mjs` vuelca `erp_test` y toma su huella
  de contenido antes de las pruebas y la restaura + verifica al terminar; si no coincide, el teardown
  lanza y la corrida se marca fallida. Orden: `webServer` → `globalSetup`; `auth.setup.ts` escribe
  después (gestión, períodos, series, terminal POS, tenant comercial) y el teardown lo revierte.
- **Agente de impresión dry-run:** `pos-print-agent/agent.mjs --dry-run --port 17890 --jobs-dir
  %TEMP%\purchase-audit-fase2\t1238-print-agent-jobs`, con `POS24_AGENT_JOBS`/`POS_AGENT_URL` en el
  entorno del run (patrón de T1236). Arrancó a las 19:34:55; `/health` 200; impresoras simuladas
  `POS-80`, `Zebra ZD421`, `Impresora Carta`. Con `pos-ui` saltado por diseño no se espera tráfico de
  impresión.
- **Línea de tiempo del run 1 (medida en el log):** `e2e-reset-db --if-dirty` → base limpia, no se
  toca; `prepare` → `Historial de migraciones al día … (140 migraciones)`; seed; `opening:apply`
  **19:36:11** (`192 pares · 3085 u · importe 4123965 · asiento ASI-000012 · 0 sin costo`); backend
  `Nest application successfully started` 19:38:52; `ng serve` en :4200; `globalSetup` volcó
  `erp_test` (**1881 kB**) con huella **`e08319c27591`** (230 tablas); `Running 97 tests using 1
  worker`; **91 PASS · 6 skipped por diseño · 0 FAIL · 0 flaky** (24m39,8 s; wrapper 19:35:03 → 19:59:44
  = 1.480,8 s; `T1238_MOBILE_EXIT=0`); `globalTeardown` restauró y verificó **`e08319c27591`**
  (idéntica; 230 tablas).
- **Node:** runtime **v24.22.3** (`…\dependencies\node\bin\node.exe`), frente al `.nvmrc` **24.21.0**
  y al `C:\Program Files\nodejs` v24.14.0. Desviación de versión declarada, no fallo.
- **Sin concurrencia:** no corre ninguna otra suite E2E (backend/Playwright) a la vez; `erp_uat2` y
  `erp_db` no se tocan.

### 2.3 Cobertura, skips y serialización

- **13 specs + `auth.setup.ts` = 14 ficheros; 97 tests** (inventario `--list --reporter=json`,
  `%TEMP%\docs-t1238-list.json`): `setup` 1, `mobile-chrome` 48, `tablet-safari` 48. La tabla de §1
  detalla tests y qué cubre cada fichero.
- **Modo serial** (un fallo deja en `did not run` a los siguientes del mismo fichero):
  `purchase-full-journey-ui.spec.ts` (5 pasos), `qa-tax-calculations.spec.ts`, `pos-ui.spec.ts`,
  `sales-document-flow-ui.spec.ts`, `traceability-flow.spec.ts`. Los demás son independientes.
- **Skips por diseño (6):** 2 `pos-ui` (se salta en ambos proyectos) + 4 `mobile-navigation` por
  ancho de viewport (3 `width > 768` en `tablet-safari`; 1 `width < 769 || width > 1024` en
  `mobile-chrome`). Sin fallos, el máximo alcanzable es **91 PASS · 6 skipped**; los `did not run`
  sólo aparecerían si un test serial previo falla.
- **Hueco declarado:** `master-data-bulk-upload.spec.ts` del `testMatch` no existe en `e2e/` (sólo
  Karma en `src/`); la carga masiva de maestros no tiene cobertura E2E en este gate. No se corrige en
  T1238 (sin cambios de config/specs).
- **Lo que no se toca:** ni el helper, ni los specs, ni la config, ni el seed, ni el arnés.

### 2.4 On-prem, Railway y UAT

- **On-prem:** sin cambios de producto → **b.50/b.51** sin re-despliegue. **Docker Desktop está
  detenido y no se arranca** (decisión del lead): **health no verificable** en T1238; no se mide
  `/health` ni conteos. La última verificación on-prem es la de T1225 (demo b.50 632 s, TLS b.51
  181 s; health 200; conteos idénticos), que se cita como antecedente, no como medición de esta ronda.
- **UAT `erp_uat2`:** no re-verificada en T1238.
- **Railway:** diferido por decisión del usuario; `railway whoami` responde **`Unauthorized`**; el
  backend productivo sigue sin verificar (404).

---

## 3. Resultados medidos

### 3.1 Run 1 (gate móvil/tablet) — 91 PASS · 6 skipped por diseño · 0 FAIL · 0 flaky

**Invocación:** `node_modules\@playwright\test\cli.js test -c playwright.mobile.config.ts
--project=mobile-chrome --project=tablet-safari --reporter=line,json --workers=1` (Node **v24.22.3**;
cwd `erp-frontend`; `workers: 1`; `retries: 0` local). **Totales oficiales (JSON/log):** **91 passed ·
6 skipped · 0 failed · 0 flaky**; `stats`: `expected=91`, `unexpected=0`, `skipped=6`, `flaky=0`; JSON
`startTime` **2026-12-23T23:35:04.290Z** = 19:35:04 local; `duration` **1.479.803,457 ms = 1.479,803 s
= 24m39,8 s**; wrapper **19:35:03 → 19:59:44 = 1.480,8 s = 24m40,8 s**; `T1238_MOBILE_EXIT=0`; log
`91 passed (24.7m)` y `6 skipped`; 0 errores globales (`errorsGlobal=[]`); 0 reintentos; `retries: 0`
local. Σ duraciones por spec **1.147,618 s = 19m07,6 s** (el resto es preparación `webServer` +
snapshot/teardown).

| Proyecto | Ficheros | Tests | PASS | FAIL | Skipped | Duración Σ (s) |
|---|---:|---:|---:|---:|---:|---:|
| `setup` | 1 (`e2e/auth.setup.ts`) | 1 | **1** | 0 | 0 | 7,657 |
| `mobile-chrome` | 13 (`*.spec.ts`) | 48 | **46** | 0 | **2** | 519,745 |
| `tablet-safari` | 13 (`*.spec.ts`) | 48 | **44** | 0 | **4** | 620,216 |
| **Total** | **14** | **97** | **91** | **0** | **6** | **1.147,618** |

**Resultado por fichero (run 1; `expected`/`unexpected`/`skipped` del JSON):**

| Fichero | Tests | PASS | FAIL | Skipped | Duración Σ (s) |
|---|---:|---:|---:|---:|---:|
| `e2e/auth.setup.ts` (`setup`) | 1 | **1** | 0 | 0 | 7,657 |
| `e2e/accessibility-focus.spec.ts` | 12 | **12** | 0 | 0 | 46,298 |
| `e2e/account-ledger.spec.ts` | 10 | **10** | 0 | 0 | 28,869 |
| `e2e/header-consistency.spec.ts` | 18 | **18** | 0 | 0 | 95,023 |
| `e2e/mobile-full-flow.spec.ts` | 2 | **2** | 0 | 0 | 21,676 |
| `e2e/mobile-navigation.spec.ts` | 12 | **8** | 0 | **4** | 33,014 |
| `e2e/partner-account-statement.spec.ts` | 10 | **10** | 0 | 0 | 26,486 |
| `e2e/pos-ui.spec.ts` | 2 | **0** | 0 | **2** | 1,585 |
| `e2e/purchase-full-journey-ui.spec.ts` | 10 | **10** | 0 | 0 | 339,282 |
| `e2e/qa-tax-calculations.spec.ts` | 10 | **10** | 0 | 0 | 17,055 |
| `e2e/sales-document-flow-ui.spec.ts` | 2 | **2** | 0 | 0 | 159,174 |
| `e2e/sales-order-from-quotation-ui.spec.ts` | 2 | **2** | 0 | 0 | 12,026 |
| `e2e/setup-checklist-smoke.spec.ts` | 2 | **2** | 0 | 0 | 5,557 |
| `e2e/traceability-flow.spec.ts` | 4 | **4** | 0 | 0 | 353,916 |
| **Total** | **97** | **91** | **0** | **6** | **1.147,618** |

**Los 6 skips, por fichero (run 1; todos `skipped`, por diseño, no fallos):**

| Fichero | Skipped | Dónde | Motivo |
|---|---:|---|---|
| `pos-ui.spec.ts` | 2 | `mobile-chrome` 1 + `tablet-safari` 1 | `test.skip(/mobile\|tablet/.test(testInfo.project.name), 'POS es una superficie desktop/touch')` |
| `mobile-navigation.spec.ts` | 4 | `tablet-safari` 3 + `mobile-chrome` 1 | 3 con `width > 768` (cajón abierto, filas táctiles, elegir entrada) en tablet 810 px; 1 con `width < 769 \|\| width > 1024` (sidebar de tablet expandido) en móvil 412 px |

**Fallos del run 1, por fichero:** ninguno — **0 `unexpected` · 0 `flaky` · 0 `did not run` · 0
reintentos**; 14 ficheros / 97 tests = **91 PASS + 6 skipped**. Los 14 ficheros tienen 0 FAIL;
`errorsGlobal=[]`; el gate quedó verde al primer intento.

**Más lentos (run 1):** `tablet-safari` `traceability-flow` «Cotización (lote asignado) → Pedido →
Entrega → Factura conservan el lote» 99,258 s; `tablet-safari` `purchase-full-journey-ui` «Paso 1:
Cotización Compra → Orden → Recepción → F. Reserva Compra» 97,534 s; `mobile-chrome`
`traceability-flow` caso 1 90,675 s; `tablet-safari` `traceability-flow` «Flujos directos…» 89,990 s;
`mobile-chrome` `purchase-full-journey-ui` Paso 1 88,614 s; `tablet-safari`
`sales-document-flow-ui` 80,863 s; `mobile-chrome` `sales-document-flow-ui` 78,311 s; `mobile-chrome`
`traceability-flow` caso 2 73,993 s. Por fichero, los más pesados: `traceability-flow` 353,916 s,
`purchase-full-journey-ui` 339,282 s, `sales-document-flow-ui` 159,174 s, `header-consistency`
95,023 s. Los más rápidos: `pos-ui` 1,585 s (2 skipped), `setup-checklist-smoke` 5,557 s,
`auth.setup.ts` 7,657 s.

**`erp_test`:** base limpia al arrancar (`tenants=1 (pactados=0) branches=2 warehousesActivos=4 =>
limpia`; `base limpia: no se toca.`; sin reset); `prepare` en sync con **140 migraciones**; seed;
`opening:apply` a las **19:36:11** (`192 pares · 3085 u · importe 4123965 · asiento ASI-000012 · 0
sin costo`); `globalSetup` volcó **`e08319c27591`** (1881 kB; 230 tablas); `globalTeardown` restauró y
verificó **`e08319c27591`** (idéntica; 230 tablas): `[arnes] base localhost:5432/erp_test restaurada y
verificada: huella identica (e08319c27591) en 230 tablas: la base de TEST quedo como estaba.`

**Agente de impresión dry-run:** arrancado 19:34:55 (`/health` 200; `POS-80`, `Zebra ZD421`,
`Impresora Carta`; `--dry-run --port 17890 --jobs-dir %TEMP%\purchase-audit-fase2\t1238-print-agent-jobs`);
trabajos en disco: **0** (`jobs=0`). Con `pos-ui` saltado por diseño no hubo tráfico de impresión.

### 3.2 Triage y reruns — sin fallos; no hubo triage ni rerun

**Run 1: 91 PASS · 6 skipped por diseño · 0 FAIL · 0 flaky** (97 tests; 24m39,8 s). `stats`:
`expected=91`, `unexpected=0`, `skipped=6`, `flaky=0`; 0 reintentos; `errorsGlobal=[]`;
`T1238_MOBILE_EXIT=0`. **No hay fallos que triagar, y no hay fixes test-only, update ni rerun:** FE
`7ef89420` y BE `733947e8` quedan intactos; **el gate cerró verde al primer intento**. Los 6 skipped
son exactamente los de diseño descritos en §1/§2.3: **2 `pos-ui`** (POS es superficie desktop/touch,
se salta en ambos proyectos) + **4 `mobile-navigation`** condicionales por ancho (3 `width > 768` en
`tablet-safari` a 810 px; 1 `width < 769 || width > 1024` en `mobile-chrome` a 412 px) — no son fallos
ni deuda. **Es el cierre de T1238.**

### 3.3 Cobertura, recuentos y alcance

| Concepto | Valor | Fuente |
|---|---|---|
| `erp-frontend/e2e/**/*.spec.ts` | **196** (sin cambios) | conteo directo, 2026-12-23 |
| Gate móvil: ficheros ejecutados | **14** = 13 `*.spec.ts` + `e2e/auth.setup.ts` | `--list --reporter=json`; `docs-t1238-list.json` |
| Gate móvil: tests | **97** = `setup` 1 + `mobile-chrome` 48 + `tablet-safari` 48 | `--list --reporter=json` |
| Patrones del `testMatch` | **14** declarados; **13** con fichero en `e2e/` (`master-data-bulk-upload.spec.ts` sin fichero en `e2e/`; sólo Karma en `src/`) | `playwright.mobile.config.ts`; `git ls-files` |
| Proyectos / dispositivos | `mobile-chrome` Pixel 7 (Chromium, 412×839) · `tablet-safari` iPad (gen 7) (WebKit/Safari, 810×1080) | `devices` de Playwright; `playwright.config.ts` |
| Skips por diseño | **6** = `pos-ui` 2 + `mobile-navigation` condicionales 4 (3 en tablet + 1 en móvil) | `test.skip` de los 2 specs |
| Run 1 | **91 PASS · 6 skipped por diseño · 0 FAIL · 0 flaky** (97 tests; 24m39,8 s; `erp_test` `e08319c27591`, 230 tablas) | `t1238-mobile-run1.log`/`.json` |
| Triage / reruns | **sin fallos**; no hubo triage, fixes ni rerun | `t1238-mobile-run1.log`/`.json` |
| Gate funcional (T1236, no se corre aquí) | **1.081 tests / 175 ficheros** | T1236 |
| Gate visual (T1237, no se corre aquí) | **57 tests / 2 ficheros** | T1237 |
| `docs/plans/recorrido-humano-desde-cero.spec.ts` | **22 tests** (dentro del gate funcional, no en `e2e:mobile`) | T1236 |
| `backend-erp/test/*.e2e-spec.ts` | **197** (sin cambios) | conteo directo, 2026-12-23 |
| `date-class-apariciones` / `audit:agents-figures` | **1768** (sin cambios) → **30/30** | `docs-t1238-agents-figures.log` |
| Planes actualizados | T1237, T1236, T1235, T1234, T1233 y T1232 («Actualización T1238»); este plan | este repo |
| CHANGELOG | sin CHANGELOG nuevo (0 fixes; FE `7ef89420`, BE `733947e8`) | `erp-frontend/CHANGELOG.md`, `backend-erp/CHANGELOG.md` |

**Alcance de este gate frente a otras corridas.** `e2e:mobile` es **sólo** la lista curada en
`mobile-chrome` y `tablet-safari` (superficies táctiles); **no** es el gate funcional de escritorio
(1.081/175, T1236), ni el visual (57/2, T1237), ni `e2e:functional:all-browsers` (firefox + mobile +
tablet), ni `e2e:ssr`, ni `e2e:perf`, ni Karma, ni la suite backend de 197 `e2e-spec`. No es toda la
suite en móvil: son los 13 specs curados; `pos-ui` se salta por diseño; `mobile-safari` y `firefox`
quedan fuera; la carga masiva de maestros no tiene spec E2E.

### 3.4 Recuento de la ronda

| Concepto | Run 1 | Final |
|---|---:|---:|
| Ficheros / tests | 14 / 97 | 14 / 97 |
| PASS | **91** | **91** |
| FAIL | **0** | **0** |
| skipped | **6** | **6** |
| `did not run` | **0** | **0** |
| flaky / reintentos | **0 / 0** | **0 / 0** |
| Exit | **0** (`T1238_MOBILE_EXIT=0`) | **0** |
| Duración | **1.479,803 s = 24m39,8 s** (wrapper 1.480,8 s = 24m40,8 s) | **1.479,803 s = 24m39,8 s** |
| `erp_test` (huella, tablas) | `e08319c27591` (230 tablas; snapshot y restauración idénticas) | `e08319c27591` (230 tablas) |

### 3.5 Gates de la documentación T1238

| Gate | Resultado | Evidencia |
|---|---|---|
| `npm run audit:encoding:check` | **VERDE** — 4374 ficheros (raíz 388 + backend-erp 1774 + erp-frontend 2212; el plan T1238 está aún sin trackear y el gate resuelve por `git ls-files`, así que no entra: al commitearlo el root pasará a 4375 / raíz 389); R1 **0**; R2 **24** (24 cubiertas por declaración, 0 sin declarar); R3 20 en 7 ficheros (informa); 9 declaraciones (9 usadas, 0 huérfanas); `VEREDICTO: VERDE — 0 hallazgos sin declarar, 0 declaraciones huérfanas` | `docs-t1238-encoding.log` |
| R1/R2 sobre lo añadido/nuevo (mismo regex del gate) | **LIMPIO** — 0 controles, 0 mojibake, 0 U+FFFD en **14 entradas**: plan T1238 (completo), fila T1238 de `AUDIT.md` y las 12 piezas (cabecera + §4) de T1237–T1232; `TOTAL entradas=14 con R1/R2=0` | `docs-t1238-r1r2.log` |
| `npm run audit:agents-figures` | **VERDE 30/30** — `figuras=30 verdes=30 rojas=0 no_medidas=0 anclas_no_evaluables=0 hallazgos=0 problemas=0 no_vigiladas=3 comandos=20`; `date-class-apariciones` ancla=**1768**, instrumento=**1768**, esperado=**1768**; `ROJO: 0 hallazgos`; `VEREDICTO: VERDE` | `docs-t1238-agents-figures.log` |
| `git diff --check` (raíz, `backend-erp`, `erp-frontend`) | **exit 0** en los tres (`ROOT_EXIT=0 BE_EXIT=0 FE_EXIT=0`; avisos LF→CRLF de git en docs; BE y FE limpios); plan nuevo: 0 espacios finales / 0 tabs (`PLAN_WS_BAD=0`) | `docs-t1238-diff-check.log` |

---

## 4. Qué sigue

**P0 — pendientes de esta misma ronda (los cierra el root con su log):**

1. **Gate móvil/tablet — CERRADO: 91 PASS · 6 skipped por diseño · 0 FAIL · 0 flaky (97 tests;
   24m39,8 s; run 1 verde al primer intento, sin reruns ni fixes).** Invocación: `npm run e2e:mobile` =
   `playwright test -c playwright.mobile.config.ts --project=mobile-chrome --project=tablet-safari`
   (root: `node_modules\@playwright\test\cli.js test -c playwright.mobile.config.ts
   --project=mobile-chrome --project=tablet-safari --reporter=line,json --workers=1`, Node
   **v24.22.3**); **97 tests / 14 ficheros** (`setup` 1 + `mobile-chrome` 48 + `tablet-safari` 48).
   **Run 1** (log `%TEMP%\purchase-audit-fase2\t1238-mobile-run1.log`/`.json`): **91 PASS · 6 skipped
   por diseño · 0 FAIL · 0 flaky** (`stats` expected=91, unexpected=0, skipped=6, flaky=0; JSON
   `duration` 1.479,803 s = 24m39,8 s; wrapper 19:35:03 → 19:59:44 = 1.480,8 s = 24m40,8 s;
   `T1238_MOBILE_EXIT=0`); `setup` **1/1** (7,657 s); `mobile-chrome` **46 PASS · 2 skipped** (Σ
   519,745 s); `tablet-safari` **44 PASS · 4 skipped** (Σ 620,216 s); Σ specs 1.147,618 s; 0
   `unexpected`, 0 `flaky`, 0 `did not run`, 0 reintentos. **Skips por diseño (6):** 2 `pos-ui` + 4
   `mobile-navigation` condicionales; no son fallos. `erp_test`: base limpia sin reset, 140
   migraciones, seed, `opening:apply` `ASI-000012` (19:36:11; 192 pares · 3085 u · 4123965 · 0 sin
   costo), snapshot y restauración verificada **`e08319c27591`** (idéntica; 1881 kB; 230 tablas).
   **Triage/reruns: sin fallos; no hubo triage, fixes ni rerun.**
2. **Hashes y cierre — por cerrar (root):** BE `733947e8` (sin cambios); FE `7ef89420` (sin cambios);
   raíz `e2ad605`; **cierre verificado (root):** `ci:local` **13 pasos en verde** (`root-push-t1238.log`), FE `7ef89420` y BE `733947e8` **sin cambios** (origin=deploy), gate móvil/tablet **91 PASS · 6 skipped por diseño · 0 FAIL · 0 flaky (97 tests / 14 ficheros)** — `T1238_MOBILE_EXIT=0`, JSON duration **1.479,803 s = 24m39,8 s**, wrapper 19:35:03→19:59:44 = 1.480,8 s; por proyecto `setup` 1/1, `mobile-chrome` 46 PASS + 2 skipped, `tablet-safari` 44 PASS + 4 skipped; sin reruns ni fixes; `erp_test` restaurada `e08319c27591` (230 tablas, idéntica al snapshot); **sin cambios de producto ni de specs** (FE `7ef89420`, BE `733947e8`; sin CHANGELOG), on-prem **b.50/b.51** sin re-despliegue (Docker Desktop detenido → health no verificable), raíz `e2ad605`; **Railway sigue pendiente** (`whoami` Unauthorized; productivo 404); UAT `erp_uat2` no re-verificada; `e2e-spec` **197**; Playwright **196** specs; gate funcional **1.081 / 175**; gate visual **57 / 2**; gate móvil **97 / 14**; from-zero **22**; `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**..
3. **On-prem — sin cambios.** Sin cambios de producto queda en **b.50/b.51** (sin re-despliegue).
   **Docker Desktop detenido → no se arranca → health no verificable** en T1238 (la última
   verificación es T1225). UAT `erp_uat2` no re-verificada.
4. **Railway — diferido** por decisión del usuario (`railway whoami`: `Unauthorized`; productivo 404);
   no es pendiente de esta ronda.

**P1 — próximos incrementos (huecos concretos):**

5. **Gates de UI que siguen sin corrida en esta ronda:** `e2e:functional:all-browsers` (firefox +
   mobile + tablet), `e2e:ssr` y `e2e:perf`; `e2e:functional` (T1236, 1.081/175), `e2e:visual` (T1237,
   57/2) y `e2e:mobile` (T1238, 97/14) ya tienen su corrida. `e2e:mobile` no los sustituye.
6. **Cobertura E2E de carga masiva de maestros:** `playwright.mobile.config.ts` declara
   `**/master-data-bulk-upload.spec.ts` pero no existe en `e2e/` (sólo el Karma
   `src/app/pages/bulk-upload/master-data-bulk-upload.spec.ts`, fuera de `testDir`); el gate aparenta
   cubrirla y no lo hace. Queda como hueco a decidir: crear el E2E (y valorar incluirlo en la lista
   curada) o retirar el patrón muerto del `testMatch`.
7. **POS en móvil/tablet:** `pos-ui` se salta por diseño (`POS es una superficie desktop/touch`); la
   cobertura del POS en táctil queda fuera de este gate.
8. **From-zero:** los 22 tests (M0–M21) corren dentro del gate funcional de T1236; los límites
   declarados en T1218/T1226/T1229/T1230 siguen (M7b–M13 por API; `trackingType` en M7; etc.).
9. **Suite backend completa:** cobertura de uniones **197/197 (100 %)** cerrada en T1234 (63 + 34 +
   38 + 31 + 31, 1.569 tests); lo que queda abierto es una **corrida única** de las 197 suites (no
   hecha: la cobertura es por uniones de cinco corridas).
10. **Resto de huecos de certificación** (T1218 §8.7, T1219–T1237 §4): inmutabilidad criptográfica,
    `erp_db` con drift y no certificable, `audit:line-accounts`/`audit:copiar-a:check` preexistentes,
    T05–T11 NA en from-zero, hardware/pasarelas/banco online/migración real fuera del alcance.

**P2 — cuando se retome:**

11. **Railway** (diferido por el usuario): `railway login`/panel → `/health` 200 `prisma: up`,
    `/api-json`, logs, build, ambos espejos. **No es pendiente de esta ronda.**
12. **UAT `erp_uat2` / on-prem**: re-sondear cuando corresponda (Docker estaba detenido; no se arranca
    en T1238); backfill de los 49 cobros históricos con `branchId` NULL sólo si se migra esa base.

**Hallazgos T1238 (a tener en cuenta al seguir):**

- **(a) Gate móvil/tablet:** run 1 verde al primer intento: **91 PASS · 6 skipped por diseño · 0
  FAIL · 0 flaky** (97 tests; 24m39,8 s; `T1238_MOBILE_EXIT=0`; `erp_test` restaurada
  `e08319c27591`, 230 tablas); `setup` 1/1 (7,657 s), `mobile-chrome` 46 PASS + 2 skipped (Σ
  519,745 s), `tablet-safari` 44 PASS + 4 skipped (Σ 620,216 s); 0 fallos → sin triage ni reruns; los
  6 skipped son exactamente los de diseño (`pos-ui` 2 + `mobile-navigation` 4).
- **(b) Skips por diseño (6):** 2 `pos-ui` (`POS es una superficie desktop/touch`, en ambos
  proyectos) + 4 condicionales de `mobile-navigation` por ancho (3 `width > 768` en `tablet-safari`
  a 810 px; 1 `width < 769 || width > 1024` en `mobile-chrome` a 412 px). Sin fallos, el techo es **91
  PASS · 6 skipped**; no son fallos ni deuda.
- **(c) `testMatch` con un patrón sin fichero:** `**/master-data-bulk-upload.spec.ts` no existe en
  `e2e/` (sólo Karma en `src/app/pages/bulk-upload/`, fuera de `testDir: './e2e'`); la lista efectiva
  es **13 specs + `auth.setup.ts` = 14 ficheros / 97 tests**, y la carga masiva de maestros no tiene
  cobertura E2E en el gate. No se toca la config en T1238.
- **(d) Producto y despliegue:** **sin cambios de producto ni de specs**; BE `733947e8`; FE
  `7ef89420`; sin CHANGELOG nuevo (salvo fix que el root avise). On-prem **b.50/b.51** sin
  re-despliegue; **Docker Desktop detenido → no se arranca → health no verificable**; Railway diferido
  (`railway whoami`: `Unauthorized`); UAT `erp_uat2` no verificada. `erp_db` y `erp_uat2` no se tocan.
- **(e) Agente de impresión dry-run:** `:17890` con `POS24_AGENT_JOBS`; impresoras simuladas
  (`POS-80`, `Zebra ZD421`, `Impresora Carta`); con `pos-ui` saltado por diseño no se espera tráfico
  de impresión; sin hardware real ni spool/cajón.
- **(f) Node:** runtime **v24.22.3**; `.nvmrc` fija 24.21.0 y `C:\Program Files\nodejs` es v24.14.0;
  desviación de versión declarada, no fallo.

---

## 5. Evidencia y logs

`%TEMP%` = `C:\Users\jdiaz\AppData\Local\Temp`. Los logs de la corrida viven en
`%TEMP%\purchase-audit-fase2\`.

| Archivo | Qué contiene |
|---|---|
| `%TEMP%\purchase-audit-fase2\t1238-mobile-run1.log` | Salida completa del run 1 del root (reporter `line,json`): `[arnes] base de test … erp_test`; `e2e-reset-db`: base limpia, no se toca; `prepare`: schema en sync, 140 migraciones; seed; `opening:apply` (`192 pares · 3085 u · 4123965 · ASI-000012 · 0 sin costo`, 19:36:11); arranque de backend y `ng serve`; `globalSetup` (`1881 kB`; huella `e08319c27591`, 230 tablas); `Running 97 tests using 1 worker`; `6 skipped` / `91 passed (24.7m)`; `[arnes] base localhost:5432/erp_test restaurada y verificada: huella identica (e08319c27591) en 230 tablas: la base de TEST quedo como estaba.` |
| `%TEMP%\purchase-audit-fase2\t1238-mobile-run1.json` | Resultado JSON de Playwright del run 1: `expected`/`unexpected`/`skipped`/`flaky`, `duration`, `startTime`, por proyecto y por fichero (base de §3.1) — `stats` expected=91, unexpected=0, skipped=6, flaky=0; `duration` 1.479.803,457 ms; `startTime` 2026-12-23T23:35:04.290Z; `errorsGlobal=[]` |
| `%TEMP%\docs-t1238-run-analysis.txt` | Derivado del JSON del run 1: totales, por proyecto, por fichero, skipped, más lentos (base de §3.1) |
| `%TEMP%\purchase-audit-fase2\t1238-print-agent.log` | Agente de impresión dry-run: escucha en `http://127.0.0.1:17890`, modo emulador, `jobs-dir`, impresoras simuladas `POS-80`/`Zebra ZD421`/`Impresora Carta`, orígenes CORS; `GET /health -> 200` |
| `%TEMP%\purchase-audit-fase2\t1238-print-agent-jobs/` | Trabajos `.bin` del emulador: **0** (`jobs=0`); con `pos-ui` saltado por diseño no hubo impresión |
| `%TEMP%\docs-t1238-list.json` | Inventario estático `--list --reporter=json`: 97 tests / 14 ficheros (`setup` 1, `mobile-chrome` 48, `tablet-safari` 48); títulos, ficheros y líneas |
| `%TEMP%\docs-t1238-encoding.log`, `docs-t1238-r1r2.log`, `docs-t1238-diff-check.log`, `docs-t1238-agents-figures.log` | Gates de la redacción T1238 (§3.5) |
| `erp-frontend/package.json` | Script `e2e:mobile` = `playwright test -c playwright.mobile.config.ts --project=mobile-chrome --project=tablet-safari` |
| `erp-frontend/playwright.mobile.config.ts` | Config del gate: `defineConfig(base, { testMatch: [...] })`; 14 patrones (13 con fichero en `e2e/`); comentarios de T77/T85/T1049/T1089 |
| `erp-frontend/playwright.config.ts` | Base: `testDir: './e2e'`, `globalSetup`/`globalTeardown`, `workers: 1`, `retries`, `expect.timeout` 15000, `actionTimeout` 30000, proyectos `setup`/`mobile-chrome`/`tablet-safari`, `webServer` de `erp_test` y `ng serve` |
| `erp-frontend/e2e/auth.setup.ts` | `setup` (1 test): login único, tasa del día, gestión, series, terminal POS, tenant comercial; escribe `e2e/.auth/user.json` |
| 13 specs de `erp-frontend/e2e/` | `accessibility-focus`, `account-ledger`, `header-consistency`, `mobile-full-flow`, `mobile-navigation`, `partner-account-statement`, `pos-ui`, `purchase-full-journey-ui`, `qa-tax-calculations`, `sales-document-flow-ui`, `sales-order-from-quotation-ui`, `setup-checklist-smoke`, `traceability-flow` |
| `erp-frontend/e2e/global-setup.ts`, `e2e/global-teardown.ts`, `e2e/harness/db-snapshot.mjs` | Volcado + huella antes y restauración verificada después (`e08319c27591`, 230 tablas, 1881 kB) |
| `erp-frontend/scripts/e2e-reset-db.mjs` y `e2e/harness/test-database-url.cjs` | Reset de `erp_test` si está sucia (`--if-dirty`) y derivación/guarda de la URL de test (nunca `erp_db`) |
| `pos-print-agent/agent.mjs` y `README.md` | Agente local de impresión dry-run en `:17890` (emulador ESC/POS; `POS24_AGENT_JOBS`) |
| `docs/plans/certificacion-integral-t1237.md` y `AUDIT.md` (fila T1237) | Cierre anterior: gate visual 57/57; deuda Linux; antecedente directo |
| `docs/plans/certificacion-integral-t1237.md`, T1236, T1235, T1234, T1233, T1232 | Planes actualizados con bloque «Actualización T1238» (cabecera + §4) |
| `docs/plans/recorrido-humano-desde-cero.md` | **No se toca** en T1238 |
| `AUDIT.md` (fila T1238) y este plan | Ledger y detalle de la ronda |

**Fuera del repo / temporales:** `%TEMP%\purchase-audit-fase2\t1238-*` y `%TEMP%\docs-t1238-*`; no se
commitea ningún temporal. `erp-frontend/test-results/` es salida de Playwright (no versionada); el
root decide si la limpia tras el cierre.

---

## 6. Límites honestos

- **Sin cambios de producto ni de specs:** BE `733947e8`; FE `7ef89420`; sin `src/`, sin
  `e2e/*.ts`, sin schema, sin migración, sin configuración. La escritura en raíz es documental (este
  plan, fila T1238 de `AUDIT.md` y bloques «Actualización T1238» de T1237–T1232);
  `docs/plans/recorrido-humano-desde-cero.md` no se toca. `erp_db` y `erp_uat2` no se tocan.
- **Run 1: 91 PASS · 6 skipped por diseño · 0 FAIL · 0 flaky (97 tests; 24m39,8 s; wrapper 24m40,8 s;
  `erp_test` restaurada `e08319c27591`, 230 tablas; `T1238_MOBILE_EXIT=0`)**; 0 `unexpected`, 0
  `flaky`, 0 `did not run`, 0 reintentos; sin triage ni rerun.
- **Skips por diseño (6):** 2 `pos-ui` + 4 `mobile-navigation` condicionales; alcanzado: **91
  PASS · 6 skipped**. No son fallos ni deuda.
- **Alcance:** sólo la lista curada de 13 specs + `setup`, en `mobile-chrome` (Chromium, Pixel 7,
  412×839) y `tablet-safari` (WebKit/Safari, iPad gen 7, 810×1080); **no** el gate funcional
  (1.081/175), ni el visual (57/2), ni `e2e:functional:all-browsers` (firefox + mobile + tablet), ni
  `e2e:ssr`, ni `e2e:perf`, ni Karma, ni la suite backend de 197 `e2e-spec`; `pos-ui` no se ejercita;
  `mobile-safari` y `firefox` quedan fuera.
- **Patrón sin fichero:** `master-data-bulk-upload.spec.ts` está en el `testMatch` pero no existe en
  `e2e/` (sólo Karma en `src/`); la carga masiva de maestros no tiene cobertura E2E en el gate.
- **`erp_test`:** arrancó limpia (`tenants=1`, `branches=2`, `warehousesActivos=4`; sin reset),
  `prepare` en sync con **140 migraciones**, seed y `opening:apply` `ASI-000012` (19:36:11; 192 pares ·
  3085 u · 4123965 · 0 sin costo). `globalSetup` volcó **`e08319c27591`** (1881 kB; 230 tablas);
  restauración final: **`e08319c27591`** (idéntica al snapshot; 230 tablas).
- **On-prem:** **b.50/b.51** sin re-despliegue; **Docker Desktop detenido → no se arranca → health no
  verificable** (la última verificación es T1225). **Railway diferido** (`railway whoami`:
  `Unauthorized`); UAT `erp_uat2` no re-verificada.
- **Node v24.22.3** frente a `.nvmrc` 24.21.0 y `C:\Program Files\nodejs` v24.14.0; desviación
  declarada, no fallo.
- **`AGENTS.md`:** no cambia ninguna cifra (`e2e-spec` 197; Playwright 196 specs; gate funcional
  1.081/175; gate visual 57/2; from-zero 22; `date-class-apariciones` 1768; `audit:agents-figures`
  30/30); no se toca ni se añaden declaraciones.
- **Gates no corridos por esta redacción:** `audit:workflow-inputs`, `audit:encoding:self-test`,
  Karma, `e2e:functional`/`e2e:visual`/`e2e:functional:all-browsers`/`e2e:ssr`/`e2e:perf`, suites
  completas, pre-push y `ci:local` (los corre el root). Los `docs-t1238-*` son de la redacción, no
  sustituyen al cierre del root.

---

## 7. Placeholders y cierre

| Placeholder | Dónde | Significado / quién lo cierra |
|---|---|---|
| Run 1 (placeholder del run ya rellenado) | cabecera, §0, §1, §2.2, §3.1–§3.4, §4 (P0 #1, #2 y Hallazgos), §5, §6, §7; fila T1238 de `AUDIT.md`; bloques «Actualización T1238» | **Rellenado por `docs-t1238`**: **91 PASS · 6 skipped por diseño · 0 FAIL · 0 flaky** (97 tests; 24m39,8 s; proceso 19:35:03 → 19:59:44; `erp_test` restaurada `e08319c27591`, 230 tablas; `T1238_MOBILE_EXIT=0`); `setup` 1/1, `mobile-chrome` 46 PASS + 2 skipped, `tablet-safari` 44 PASS + 4 skipped; sin triage ni rerun. |
| `e2ad605` | cabecera, §0, §4 (P0 #2), §7; fila T1238 de `AUDIT.md`; bloques «Actualización T1238» | **Puesto**: commit raíz de T1238 (plan + AUDIT + bloques; commit D + cierre) |
| cierre verificado (root) | cabecera, §0, §4 (P0 #2), §7; fila T1238 de `AUDIT.md`; bloques «Actualización T1238» | **Puesto**: `ci:local` **13 pasos en verde** (`root-push-t1238.log`), FE `7ef89420` y BE `733947e8` **sin cambios** (origin=deploy), gate móvil/tablet **91 PASS · 6 skipped por diseño · 0 FAIL · 0 flaky (97 tests / 14 ficheros)** — `T1238_MOBILE_EXIT=0`, JSON duration **1.479,803 s = 24m39,8 s**, wrapper 19:35:03→19:59:44 = 1.480,8 s; por proyecto `setup` 1/1, `mobile-chrome` 46 PASS + 2 skipped, `tablet-safari` 44 PASS + 4 skipped; sin reruns ni fixes; `erp_test` restaurada `e08319c27591` (230 tablas, idéntica al snapshot); **sin cambios de producto ni de specs** (FE `7ef89420`, BE `733947e8`; sin CHANGELOG), on-prem **b.50/b.51** sin re-despliegue (Docker Desktop detenido → health no verificable), raíz `e2ad605`; **Railway sigue pendiente** (`whoami` Unauthorized; productivo 404); UAT `erp_uat2` no re-verificada; `e2e-spec` **197**; Playwright **196** specs; gate funcional **1.081 / 175**; gate visual **57 / 2**; gate móvil **97 / 14**; from-zero **22**; `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**. |
| `70429c0` | cabecera | **Puesto**: raíz base de T1238 (cierre de hash y evidencia final de T1237); no es el HEAD final: ver `e2ad605` |
| `733947e8` | cabecera, §0, §1, §2.1, §2.4, §4, §6; fila T1238 de `AUDIT.md`; bloques «Actualización T1238» | **Puesto**: `backend-erp` cierre T1234 (sin cambios en T1235–T1238; sin CHANGELOG BE nuevo) |
| `7ef89420` | cabecera, §0, §1, §2.1, §2.4, §4, §6; fila T1238 de `AUDIT.md`; bloques «Actualización T1238» | **Puesto**: `erp-frontend` cierre T1237 (2 baselines `-win32` + sello + CHANGELOG #156); base del run 1 |
| `b.50/b.51` | cabecera, §0, §1, §2.4, §4, §6; fila T1238 de `AUDIT.md`; bloques «Actualización T1238» | **Puesto**: on-prem sin re-despliegue; **health no verificable** (Docker Desktop detenido; no se arranca) |
| `e08319c27591` | §0, §2.2, §3.1, §3.3, §3.4, §4, §5, §6 | **Puesto**: huella de contenido de `erp_test` del snapshot `globalSetup` (230 tablas; 1881 kB); restauración final idéntica (`e08319c27591`, 230 tablas) |
| Placeholder de la redacción | este plan | `docs-t1238` (task-178): redactó el plan, actualizó T1237/T1236/T1235/T1234/T1233/T1232, `AUDIT.md` y los bloques; rellenó el placeholder del run con el resultado medido; **no toca** producto, specs, `AGENTS.md` ni el plan from-zero; **no commitea** |

**Cierre de la redacción:** `docs-t1238` (task-178) creó este plan y añadió «Actualización T1238» en
T1237/T1236/T1235/T1234/T1233/T1232 (cabecera + §4), la fila T1238 de `AUDIT.md` (2 celdas, CRLF
preservado, pipes escapados); rellenó el placeholder del run con los resultados del run 1 (91 PASS · 6
skipped por diseño · 0 FAIL · 0 flaky; 24m39,8 s; `erp_test` restaurada `e08319c27591`, 230 tablas;
`T1238_MOBILE_EXIT=0`; sin triage ni rerun); **no toca** producto, `src/`, specs, `AGENTS.md` ni
`docs/plans/recorrido-humano-desde-cero.md`; **no commitea**. Quedan por cerrar el root:
`e2ad605`, **cierre verificado (root):** `ci:local` **13 pasos en verde** (`root-push-t1238.log`), FE `7ef89420` y BE `733947e8` **sin cambios** (origin=deploy), gate móvil/tablet **91 PASS · 6 skipped por diseño · 0 FAIL · 0 flaky (97 tests / 14 ficheros)** — `T1238_MOBILE_EXIT=0`, JSON duration **1.479,803 s = 24m39,8 s**, wrapper 19:35:03→19:59:44 = 1.480,8 s; por proyecto `setup` 1/1, `mobile-chrome` 46 PASS + 2 skipped, `tablet-safari` 44 PASS + 4 skipped; sin reruns ni fixes; `erp_test` restaurada `e08319c27591` (230 tablas, idéntica al snapshot); **sin cambios de producto ni de specs** (FE `7ef89420`, BE `733947e8`; sin CHANGELOG), on-prem **b.50/b.51** sin re-despliegue (Docker Desktop detenido → health no verificable), raíz `e2ad605`; **Railway sigue pendiente** (`whoami` Unauthorized; productivo 404); UAT `erp_uat2` no re-verificada; `e2e-spec` **197**; Playwright **196** specs; gate funcional **1.081 / 175**; gate visual **57 / 2**; gate móvil **97 / 14**; from-zero **22**; `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**..
