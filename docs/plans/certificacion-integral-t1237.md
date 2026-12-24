# T1237 — Certificación integral: gate de regresión visual de formularios (`forms-visual-regression`, chromium): run 1 55 PASS · 2 FAIL de baseline (2 PNG win32 obsoletos por el bloque de costos estimados de T1216/T1217; 0 de producto) → update targeted 3 passed (SELLA `c20ba430-213`) → rerun completo 57/57 PASS · 0 FAIL · 0 skipped · 0 flaky (14m37,3 s; `erp_test` `0860f55fadce`); BE `733947e8`; FE `33d3577f` → `7ef89420`; on-prem `b.50/b.51` sin re-despliegue (Docker detenido → health no verificable); Railway diferido

> **Fecha:** 2026-12-23 (America/La_Paz) · **Dueño de la redacción:** `docs-t1237` (task-177) ·
> **Estado: CERRADO — run 1 55 PASS · 2 FAIL · 0 skipped · 0 flaky (2 baselines win32 obsoletos,
> 0 de producto) → update targeted de 2 baselines + sello (3 passed; `SELLA`) → rerun completo:
> 57/57 PASS · 0 FAIL · 0 skipped · 0 flaky (14m37,3 s; `erp_test` `0860f55fadce`, 230 tablas).**
> **Base:** raíz `93dec85` (cierre de hash de T1236); `backend-erp` `733947e8` (cierre T1234; sin
> cambios en T1235–T1237); `erp-frontend` `33d3577f` (cierre T1236; base del run 1) →
> `7ef89420` (2 baselines `-win32` + sello + `CHANGELOG.md` #156).
> **Hashes T1237:** BE `733947e8` (sin cambios) · FE `7ef89420` · raíz
> `1523096`; **cierre verificado (root):** `ci:local` **13 pasos en verde** (`root-push-t1237.log`), FE `7ef89420` (**Karma 5.802 SUCCESS**, bundle **158,6 / 2.361,7 kB**, 4 ficheros: 2 baselines `-win32` + sello + CHANGELOG #156; `root-fe-push-t1237.log`), backend `733947e8` (sin cambios; origin=deploy); gate visual **57/57 PASS** (rerun completo: 14m37,3 s; `t1237-visual-rerun1.log/.json`; `erp_test` `0860f55fadce`); run 1 55 PASS · 2 FAIL (baselines `-win32` obsoletos por el bloque de costos estimados T1216/T1217, no regresión) → update targeted 3 passed (6.2m; SELLA `c20ba430-213`; `2c403fb9610d`) → rerun **57/57**; **sin cambios de producto** (FE sólo 2 baselines win32 + sello + CHANGELOG #156; BE `733947e8`), on-prem **b.50/b.51** sin re-despliegue (Docker Desktop detenido → health no verificable), raíz `1523096`; **deuda Linux declarada**: 53 `-linux` del 3-dic (purchase-orders/receipts también obsoletas) y faltan `-linux` de production-orders/issues/receipts; UAT `erp_uat2` no re-verificada; **Railway diferido** (`whoami` Unauthorized); `e2e-spec` **197**; Playwright **196** specs; gate funcional **1.081 / 175**; gate visual **57 / 2**; from-zero **22**; `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**..
> **Gate visual:** `npm run e2e:visual` = `playwright test e2e/forms-visual-regression.spec.ts
> --project=chromium --workers=1` → **57 tests en 2 ficheros** (`setup` 1 +
> `forms-visual-regression` 56). **Run 1: 55 PASS · 2 FAIL · 0 skipped · 0 flaky (15m02,1 s;
> `erp_test` `316d06dec89e`, 230 tablas)**; los 2 fallos son **baselines win32 obsoletos** (falta el
> bloque «COSTOS ESTIMADOS DE IMPORTACIÓN» de T1216/T1217; 0 de producto) → **update targeted de 2
> baselines win32 + re-sello** (`3 passed`, 6m14s; `erp_test` `2c403fb9610d`, 230 tablas) →
> **rerun completo del gate: 57/57 PASS · 0 FAIL · 0 skipped · 0 flaky (14m37,3 s; `erp_test`
> `0860f55fadce`, 230 tablas) — cierre.**
> **On-prem:** sin cambios de producto → **b.50/b.51** sin re-despliegue; **Docker Desktop detenido →
> no se arranca → health no verificable** (la última verificación es T1225); **Railway diferido**
> (`railway whoami`: `Unauthorized`); UAT `erp_uat2` no re-verificada.
>
> **Qué es.** T1237 corre el **gate de regresión visual de formularios** de `erp-frontend`
> (`npm run e2e:visual`), que **compara las 56 capturas full-page de los formularios nuevos** contra
> los baselines por plataforma (`e2e/screenshots/{name}-form-after-{platform}.png`) con
> `toHaveScreenshot`, **después de validar la huella del seed** (`e2e/screenshots/.seed-fingerprint.json`,
> `test.beforeAll`): si el seed cambió, el gate **falla nombrando la colección** en vez de enseñar un
> diff de píxeles que no distingue «se rompió el formulario» de «cambió el dato». La invocación es
> `playwright test e2e/forms-visual-regression.spec.ts --project=chromium --workers=1`; `chromium`
> depende de `setup`, así que `--list` inventaría **57 tests en 2 ficheros** (`auth.setup.ts` 1 +
> `forms-visual-regression.spec.ts` 56). No es el gate funcional de T1236 (`1.081 tests / 175
> ficheros`, que excluye este spec con `--grep-invert "visual regression"`) ni el resto de visuales:
> `e2e:visual` **solo** corre este spec. **Run 1 no fue verde: 55 PASS · 2 FAIL**; los 2 fallos son
> **baselines win32 obsoletos** (el bloque de costos estimados de importación de T1216/T1217 —21-dic—
> no está en los PNG del 7-dic); el root autoriza regenerar **sólo** esos 2 baselines con
> `--update-snapshots -g …` (re-sella la huella) y lanza un **rerun completo** del gate, que cierra
> en **57/57 PASS · 0 FAIL · 0 skipped · 0 flaky (14m37,3 s; `erp_test` `0860f55fadce`, 230 tablas)**.
>
> **Insumos leídos (2026-12-23):** `docs/plans/certificacion-integral-t1236.md` (cierre anterior),
> `docs/plans/certificacion-integral-t1235.md` (§2.2, §3, §5 y §6), `docs/plans/certificacion-integral-t1234.md`–`t1231.md`
> (§4); `erp-frontend/package.json`, `playwright.config.ts`, `e2e/forms-visual-regression.spec.ts`,
> `e2e/forms-screenshot.helper.ts`, `e2e/helpers/seed-fingerprint.ts`, `e2e/global-setup.ts`,
> `e2e/global-teardown.ts`, `e2e/auth.setup.ts`, `e2e/harness/test-database-url.cjs`,
> `scripts/e2e-reset-db.mjs`, `e2e/screenshots/.seed-fingerprint.json`, los PNG
> `*-form-after-win32.png` / `*-form-after-linux.png` y los artefactos de fallo de `test-results/`;
> `erp-frontend/CHANGELOG.md` #156; `AUDIT.md` (fila T1236); `git status`/`git log` de raíz,
> `backend-erp` y `erp-frontend`; los runs `%TEMP%\purchase-audit-fase2\t1237-visual-run1.log`/`.json`,
> `t1237-visual-update.log` y `t1237-visual-rerun1.log`/`.json`; y los artefactos de la redacción
> `%TEMP%\docs-t1237-*`. Las cifras salen de esos logs/inventarios; lo no medido queda como límite.

> **Actualización T1238 (2026-12-23) — ver [`certificacion-integral-t1238.md`](certificacion-integral-t1238.md).**
> Los puntos de arriba son la foto del cierre anterior y **no se reescriben**. T1238 corre el **gate
> móvil/tablet**: `npm run e2e:mobile` = `playwright test -c playwright.mobile.config.ts
> --project=mobile-chrome --project=tablet-safari` (Node v24.22.3) sobre **97 tests en 14 ficheros**
> (`setup` 1 en `e2e/auth.setup.ts` + `mobile-chrome` 48 + `tablet-safari` 48; 13 specs existentes de
> la lista curada), `workers: 1` y `retries: 0` en local, con `mobile-chrome` (Chromium, Pixel 7,
> 412×839) y `tablet-safari` (WebKit/Safari, iPad gen 7, 810×1080), el `webServer` de `erp_test`
> (base limpia sin reset → `prepare` 140 migraciones → seed → `opening:apply` `ASI-000012`), el
> agente de impresión dry-run en `:17890` con `POS24_AGENT_JOBS` y `globalSetup`/`globalTeardown`
> (snapshot `e08319c27591`, 230 tablas). **6 tests se saltan por diseño**: 2 `pos-ui` (POS es una
> superficie desktop/touch) + 4 condicionales de `mobile-navigation` por ancho; sin fallos el techo es
> **91 PASS · 6 skipped**. **Run 1: 91 PASS · 6 skipped por diseño · 0 FAIL · 0 flaky (97 tests;
> 24m39,8 s; proceso 19:35:03 → 19:59:44; `erp_test` restaurada `e08319c27591`, 230 tablas;
> `T1238_MOBILE_EXIT=0`); sin triage ni rerun.** **Sin cambios de producto ni de specs**: BE `733947e8`; FE `7ef89420`; sin
> CHANGELOG; on-prem **b.50/b.51** sin re-despliegue (**Docker Desktop detenido → health no
> verificable**); **Railway diferido** (`railway whoami`: `Unauthorized`); UAT `erp_uat2` no
> re-verificada; raíz `e2ad605`; **cierre verificado (root):** `ci:local` **13 pasos en verde** (`root-push-t1238.log`), FE `7ef89420` y BE `733947e8` **sin cambios** (origin=deploy), gate móvil/tablet **91 PASS · 6 skipped por diseño · 0 FAIL · 0 flaky (97 tests / 14 ficheros)** — `T1238_MOBILE_EXIT=0`, JSON duration **1.479,803 s = 24m39,8 s**, wrapper 19:35:03→19:59:44 = 1.480,8 s; por proyecto `setup` 1/1, `mobile-chrome` 46 PASS + 2 skipped, `tablet-safari` 44 PASS + 4 skipped; sin reruns ni fixes; `erp_test` restaurada `e08319c27591` (230 tablas, idéntica al snapshot); **sin cambios de producto ni de specs** (FE `7ef89420`, BE `733947e8`; sin CHANGELOG), on-prem **b.50/b.51** sin re-despliegue (Docker Desktop detenido → health no verificable), raíz `e2ad605`; **Railway sigue pendiente** (`whoami` Unauthorized; productivo 404); UAT `erp_uat2` no re-verificada; `e2e-spec` **197**; Playwright **196** specs; gate funcional **1.081 / 175**; gate visual **57 / 2**; gate móvil **97 / 14**; from-zero **22**; `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**.;
> `e2e-spec` **197**; Playwright **196** specs; gate funcional **1.081 tests / 175 ficheros**; gate
> visual **57 tests / 2 ficheros**; from-zero **22 tests**; `date-class-apariciones` **1768**;
> `audit:agents-figures` **30/30**; **hallazgos**: `testMatch` declara `master-data-bulk-upload.spec.ts`
> sin fichero en `e2e/` (sólo Karma en `src/`) y el POS se salta en móvil/tablet por diseño.


---

## 0. Resumen ejecutivo

**T1237 corre el gate de regresión visual de formularios** — `npm run e2e:visual` =
`playwright test e2e/forms-visual-regression.spec.ts --project=chromium --workers=1` — sobre **57
tests en 2 ficheros** (`setup` 1, `chromium` 56 del spec de formularios), con `workers: 1`,
`retries: 0` en local, el mismo `webServer` de `erp_test` (base limpia sin reset → `test:e2e:prepare`
→ seed → `opening:apply` → `npm run start`) y el `globalSetup`/`globalTeardown` de volcado y
restauración verificada de la base. **Antes de comparar un píxel**, el `beforeAll` calcula la
**huella del seed** sobre 17 colecciones y la compara con la sellada en
`e2e/screenshots/.seed-fingerprint.json` (`c20ba430-213`); si no coincide, **falla nombrando las
colecciones cambiadas**. Cada uno de los **56 formularios** navega con la fecha congelada
(`VISUAL_REFERENCE_TIME = 2026-09-10T15:00:00Z`), espera su selector de «listo», congela lo volátil
(chip de serie, reloj de `tenant-health`, toasts, orden de tokens) y compara
`toHaveScreenshot('<name>-form-after.png', { fullPage: true, maxDiffPixels: 500 })` —con **8.000
px** de tolerancia solo para `delivery-orders`— contra el baseline **de su plataforma**
(`*-win32.png` en este host; `*-linux.png` en CI).

- **Run 1 (gate visual; root; `t1237-visual-run1.log`/`.json`; 18:00:24 → 18:15:27 = 15m03s; JSON
  `duration` 902,123 s = 15m02,1 s):** **55 PASS · 2 FAIL · 0 skipped · 0 flaky · 0 reintentos**
  (57 tests); `setup` **1/1 PASS** (7,390 s); `chromium` **54 PASS · 2 FAIL** de 56 (Σ 449,237 s;
  Σ specs 456,627 s = 7m36,6 s). **2 fallos en 2 ficheros, ambos de baseline (0 de producto):**
  `purchase-orders new form` (expected 1280×1149 / received 1280×1364; **5.417 px**) y
  `purchase-receipts new form` (1057→1297; **7.685 px**); el diff es el bloque nuevo **«COSTOS
  ESTIMADOS DE IMPORTACIÓN»** que T1217 (`db2021e2`, pedido) y T1216 (`6fe282a9`, recepción)
  añadieron el 21-dic, posterior a los baselines del 7-dic (`c1cf51a2`). `erp_test`: base limpia sin
  reset, 140 migraciones en sync, seed, `opening:apply` `ASI-000009` (18:01:35), snapshot y
  restauración verificada **`316d06dec89e`** (1881 kB; 230 tablas). Huella del seed:
  `updateSnapshots=missing → COMPARA (c20ba430-213)` (sello correcto).
- **Triage, update targeted y rerun:** el root revisa actual/expected/diff (mismo formulario + bloque
  nuevo + anti-aliasing), descarta regresión y producto, y autoriza **regenerar sólo** los 2 baselines
  `-win32` con `--update-snapshots -g "visual regression purchase-orders new form|visual regression
  purchase-receipts new form"` → **3 passed (6.2m)** (18:16:39 → 18:22:53 = 6m14s; `setup` + 2
  casos); `updateSnapshots=changed → SELLA (c20ba430-213)`; 2 PNG regenerados (1280×1364; 1280×1297),
  sello re-sellado (`stamp` `c20ba430-213`; `at` `2026-12-23T22:21:52.405Z`; sólo cambia `at`; conteos
  intactos), `opening:apply` `ASI-000010` (18:17:42), snapshot/restauración **`2c403fb9610d`** (230
  tablas). **Rerun completo del gate (18:25:06 → 18:39:44 = 14m38s; JSON `duration` 877,251 s =
  14m37,3 s; wrapper 877,8 s): 57/57 PASS · 0 FAIL · 0 skipped · 0 flaky** — `setup` **1/1 PASS**
  (8,825 s); `chromium` **56/56 PASS** (Σ 514,016 s; Σ specs 522,841 s = 8m42,8 s); `erp_test`:
  base limpia sin reset, 140 migraciones, seed, `opening:apply` `ASI-000011` (18:26:08),
  snapshot/restauración **`0860f55fadce`** (1881 kB; 230 tablas); huella `COMPARA (c20ba430-213)`.
  **Es el cierre del gate visual.**
- **Huella del seed (`erp_test`):** sello vigente **`c20ba430-213`** (17 colecciones); run 1
  **COMPARA** (coincide); update **SELLA** (mismo hash; `at` actualizado al 2026-12-23T22:21:52.405Z);
  rerun **COMPARA (c20ba430-213)** (coincide).
- **Baselines y cobertura:** `e2e/screenshots/` tiene **56 `*-form-after-win32.png`** y **53
  `*-form-after-linux.png`**; las 53 `-linux` son del **3-dic** (`d8af2925`), anteriores a
  T1216/T1217 (por lo que `purchase-orders` y `purchase-receipts` también fallarían en Linux) y
  **faltan** los `-linux` de `production-orders`, `production-issues` y `production-receipts` (sus
  `-win32` entraron con `02048e56`). **Deuda de baselines Linux**, no regenerable en Windows; se
  declara en §4 P1 y §6 y no se toca en T1237.
- **Producto y despliegue:** **sin cambios de producto ni de specs**; BE `733947e8`; FE `33d3577f` →
  `7ef89420` (**sólo** 2 PNG `-win32` + `.seed-fingerprint.json` + `CHANGELOG.md` #156; sin
  `src/`, sin `e2e/*.ts`, sin config); on-prem **b.50/b.51** sin re-despliegue (**Docker Desktop
  detenido → health no verificable**); Railway diferido (`railway whoami`: `Unauthorized`); UAT
  `erp_uat2` no re-verificada.
- **Recuentos:** `e2e-spec` **197**; Playwright **196** specs; gate funcional **1.081 tests / 175
  ficheros**; gate visual **57 tests / 2 ficheros**; from-zero **22 tests** (corre dentro del gate
  funcional, no en este); `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**.
- **Hashes y cierre:** BE `733947e8` (sin cambios); FE `33d3577f` → `7ef89420`; raíz
  `1523096`; **cierre verificado (root):** `ci:local` **13 pasos en verde** (`root-push-t1237.log`), FE `7ef89420` (**Karma 5.802 SUCCESS**, bundle **158,6 / 2.361,7 kB**, 4 ficheros: 2 baselines `-win32` + sello + CHANGELOG #156; `root-fe-push-t1237.log`), backend `733947e8` (sin cambios; origin=deploy); gate visual **57/57 PASS** (rerun completo: 14m37,3 s; `t1237-visual-rerun1.log/.json`; `erp_test` `0860f55fadce`); run 1 55 PASS · 2 FAIL (baselines `-win32` obsoletos por el bloque de costos estimados T1216/T1217, no regresión) → update targeted 3 passed (6.2m; SELLA `c20ba430-213`; `2c403fb9610d`) → rerun **57/57**; **sin cambios de producto** (FE sólo 2 baselines win32 + sello + CHANGELOG #156; BE `733947e8`), on-prem **b.50/b.51** sin re-despliegue (Docker Desktop detenido → health no verificable), raíz `1523096`; **deuda Linux declarada**: 53 `-linux` del 3-dic (purchase-orders/receipts también obsoletas) y faltan `-linux` de production-orders/issues/receipts; UAT `erp_uat2` no re-verificada; **Railway diferido** (`whoami` Unauthorized); `e2e-spec` **197**; Playwright **196** specs; gate funcional **1.081 / 175**; gate visual **57 / 2**; from-zero **22**; `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**..

**En una frase:** T1237 es el **gate de regresión visual de los 56 formularios** (`npm run e2e:visual`,
`forms-visual-regression.spec.ts`, `chromium`, `workers: 1`): sella/compara la **huella del seed**
(`c20ba430-213`) antes de mirar píxeles y compara **56 capturas full-page** contra baselines de
Windows con tolerancia 500 px (8.000 en `delivery-orders`); el **run 1 da 55 PASS · 2 FAIL · 0
skipped · 0 flaky (15m02,1 s)**, ambos fallos por **baselines win32 obsoletos** (bloque «COSTOS
ESTIMADOS DE IMPORTACIÓN» de T1216/T1217, 0 de producto) → **update targeted de 2 baselines + sello**
(`3 passed`, 6m14s) → **rerun completo 57/57 PASS · 0 FAIL · 0 skipped · 0 flaky (14m37,3 s;
`erp_test` `0860f55fadce`, 230 tablas)**; FE cambia sólo 2 PNG `-win32` + sello +
`CHANGELOG.md` #156; on-prem **b.50/b.51** sin re-despliegue (Docker detenido → **health no
verificable**), Railway diferido y UAT no re-verificada; **deuda de baselines Linux** declarada.

| Frente T1237 | Movimiento | Estado |
|---|---|---|
| **`setup` — 1 test / 1 fichero** | `e2e/auth.setup.ts`: login único + tasa del día, gestión abierta, series, terminal POS y tenant comercial; escribe `e2e/.auth/user.json`; dependencia de `chromium` | **Run 1: 1/1 PASS** (7,390 s); update: PASS; rerun: **1/1 PASS** (8,825 s) |
| **`chromium` — 56 tests / 1 fichero** | `e2e/forms-visual-regression.spec.ts`: `test.beforeAll` de huella del seed + 56 `FORM_CASES` con `toHaveScreenshot(..., fullPage, maxDiffPixels 500/8000)` contra `e2e/screenshots/*-win32.png` | **Run 1: 54 PASS · 2 FAIL** (Σ 449,237 s); 2 baselines regenerados + sello; rerun: **56/56 PASS** (Σ 514,016 s) |
| **Total — 57 tests / 2 ficheros** | `--project=chromium --workers=1`; `chromium` depende de `setup`; `retries: 0` local | **Run 1: 55 PASS · 2 FAIL · 0 skipped · 0 flaky** (15m02,1 s); update 3 passed (6m14s); **rerun 57/57 PASS · 0 FAIL · 0 skipped · 0 flaky (14m37,3 s)** — final 57/57 |
| **Recuentos / producto / despliegue** | `e2e-spec` **197**; Playwright **196** specs; gate funcional **1.081 / 175**; gate visual **57 / 2**; from-zero **22**; `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**; BE `733947e8`; FE `33d3577f` → `7ef89420` (2 PNG win32 + sello + CHANGELOG #156); on-prem **b.50/b.51** (sin re-despliegue; Docker detenido → health no verificable); Railway diferido | **sin cambios de producto ni specs**; FE sólo baselines/sello/CHANGELOG; raíz `1523096`; cierre `ci:local` **13 pasos en verde** (`root-push-t1237.log`), FE `7ef89420` (**Karma 5.802 SUCCESS**, bundle **158,6 / 2.361,7 kB**, 4 ficheros: 2 baselines `-win32` + sello + CHANGELOG #156; `root-fe-push-t1237.log`), backend `733947e8` (sin cambios; origin=deploy); gate visual **57/57 PASS** (rerun completo: 14m37,3 s; `t1237-visual-rerun1.log/.json`; `erp_test` `0860f55fadce`); run 1 55 PASS · 2 FAIL (baselines `-win32` obsoletos por el bloque de costos estimados T1216/T1217, no regresión) → update targeted 3 passed (6.2m; SELLA `c20ba430-213`; `2c403fb9610d`) → rerun **57/57**; **sin cambios de producto** (FE sólo 2 baselines win32 + sello + CHANGELOG #156; BE `733947e8`), on-prem **b.50/b.51** sin re-despliegue (Docker Desktop detenido → health no verificable), raíz `1523096`; **deuda Linux declarada**: 53 `-linux` del 3-dic (purchase-orders/receipts también obsoletas) y faltan `-linux` de production-orders/issues/receipts; UAT `erp_uat2` no re-verificada; **Railway diferido** (`whoami` Unauthorized); `e2e-spec` **197**; Playwright **196** specs; gate funcional **1.081 / 175**; gate visual **57 / 2**; from-zero **22**; `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**. |

---

## 1. Objetivo y alcance

**Objetivo.** Certificar el **gate de regresión visual de formularios** de `erp-frontend` —el que
`docs/plans/certificacion-integral-t1236.md` §4 dejaba explícitamente como pendiente («`e2e:visual`
(regresión visual, `forms-visual-regression`, baseline por plataforma) … siguen pendientes de
corrida en esta ronda»)—, dejar su resultado medido y resolver el triage de lo que destape. En
concreto, T1237:

1. **Correr el gate tal como lo invoca el repo**: `npm run e2e:visual` =
   `playwright test e2e/forms-visual-regression.spec.ts --project=chromium --workers=1` (el root lo
   lanza con `node_modules\@playwright\test\cli.js test e2e/forms-visual-regression.spec.ts
   --project=chromium --workers=1 --reporter=line,json`, Node del runtime **v24.22.3**, `workers: 1`,
   `retries: 0` en local), y registrar **passed / failed / skipped / flaky, duración, resultado por
   fichero, fallos, píxeles/ratio y artefactos de cada diff**.
2. **Verificar la huella del seed antes de los píxeles** (`seed-fingerprint`): la huella calculada
   sobre `erp_test` tiene que ser la sellada (`c20ba430-213`, 17 colecciones); si no lo es, el gate
   falla en `beforeAll` nombrando las colecciones cambiadas y el resultado **no** es un juicio de
   regresión visual. En T1237 la huella coincide (`COMPARA (c20ba430-213)`).
3. **Triagar los fallos y dejar el gate en verde:** el run 1 da **2 fallos en 2 ficheros**,
   `purchase-orders` y `purchase-receipts`, **ambos por baselines `-win32` obsoletos** (el bloque
   nuevo «COSTOS ESTIMADOS DE IMPORTACIÓN» de T1216/T1217 —21-dic— no está en los PNG del 7-dic;
   **0 de producto**). El root autoriza **regenerar sólo esos 2 baselines** con
   `--update-snapshots -g "visual regression purchase-orders new form|visual regression
   purchase-receipts new form"` (re-sella la huella; 2 PNG + `.seed-fingerprint.json` +
   `CHANGELOG.md` #156) y lanza un **rerun completo** del gate → **57/57 PASS · 0 FAIL · 0 skipped ·
   0 flaky (14m37,3 s; `erp_test` `0860f55fadce`, 230 tablas)** — cierre.
4. **Registrar la cobertura real del gate y su deuda:** 56 `FORM_CASES` (24 maestros, 3
   contabilidad/pagos, 10 inventario/producción, 9 compras, 8 ventas, 1 salud, 1 reportes) contra los
   baselines `*-form-after-win32.png`; declarar la deuda Linux (**53** `-linux`, todas del 3-dic
   `d8af2925`; `purchase-orders`/`purchase-receipts` también obsoletas en Linux; faltan
   `production-orders`, `production-issues`, `production-receipts`).
5. **Dejar el resultado medido** en este plan (§3), en `AUDIT.md` (fila T1237) y en los bloques
   «Actualización T1237» de T1236/T1235/T1234/T1233/T1232/T1231 (cabecera + §4), con la evidencia en
   `%TEMP%\purchase-audit-fase2\t1237-*` y `%TEMP%\docs-t1237-*`.
6. **No cambiar producto ni specs:** BE `733947e8`; FE `33d3577f` → `7ef89420` **sólo** por
   2 baselines `-win32` + sello + `CHANGELOG.md` #156; sin `src/`, sin `e2e/*.ts`, sin schema ni
   migración, sin configuración; `docs/plans/recorrido-humano-desde-cero.md` **no se toca**; sin
   commit (lo hace el root).
7. **Declarar el estado de despliegue:** on-prem **b.50/b.51** sin re-despliegue — **Docker Desktop
   detenido; no se arranca; health no verificable** (la última verificación es T1225); Railway
   diferido (`railway whoami`: `Unauthorized`); UAT `erp_uat2` no re-verificada.
8. **Recuento y ledger.** `e2e-spec` **197**; Playwright **196** specs; gate funcional **1.081 / 175**;
   gate visual **57 / 2**; from-zero **22**; `date-class-apariciones` **1768**; `audit:agents-figures`
   **30/30**; actualizar `AUDIT.md` (fila T1237), T1236/T1235/T1234/T1233/T1232/T1231
   («Actualización T1237») y este plan; `AGENTS.md`/declaraciones no cambian.

**Alcance exacto — la invocación y sus dos ficheros.** El run 1 del root es:

```text
node_modules\@playwright\test\cli.js test e2e/forms-visual-regression.spec.ts \
  --project=chromium --workers=1 --reporter=line,json
```

(Node del runtime `…\dependencies\node\bin\node.exe`, **v24.22.3**; cwd `erp-frontend`; log
`%TEMP%\purchase-audit-fase2\t1237-visual-run1.log` y JSON `…\t1237-visual-run1.json`). El script npm
equivalente es `npm run e2e:visual` (`package.json:25`); `workers: 1` coincide con
`playwright.config.ts:112` y con el script; los reintentos locales son **0** (`retries:
process.env['CI'] ? 2 : 0`, `playwright.config.ts:111`). El update targeted y el rerun usan la misma
invocación base (ver §2.2). El inventario estático (`--list --reporter=json`,
`docs-t1237-list.json`/`.txt`) da **57 tests en 2 ficheros**:

| Proyecto | Ficheros | Tests | Qué corre |
|---|---|---:|---|
| `setup` | 1 (`e2e/auth.setup.ts`) | 1 | `authenticate`: login único, tasa del día, gestión abierta, series del año, terminal POS y tenant comercial; escribe `e2e/.auth/user.json` (es dependencia de `chromium` y por eso entra en el inventario de la invocación) |
| `chromium` | 1 (`e2e/forms-visual-regression.spec.ts`) | 56 | `test.beforeAll` de huella del seed + un test por cada `FORM_CASE` (`visual regression <name> new form`): navega al formulario, lo deja estable y compara `toHaveScreenshot` full-page contra el baseline de la plataforma |
| **Total** | **2** | **57** | **1 `auth.setup.ts` + 1 `*.spec.ts`**; ningún otro spec entra: la invocación nombra el fichero |

**La invocación no corre el gate funcional.** `playwright.functional.config.ts` y
`--grep-invert "visual regression"` son de T1235/T1236; T1237 **solo** ejecuta
`forms-visual-regression.spec.ts` (más su dependencia `setup`). Quedan fuera, por tanto, los **196**
`e2e/**/*.spec.ts` salvo ese fichero: los 14 de capturas (`forms-reference-screenshots`,
`mobile-forms-visual` y los 12 `*-screenshot.spec.ts`), los 6 diagnósticos, `perf-budget`, y el resto
de specs funcionales (incluidos `ui-states.spec.ts` de `estado-vacio`, `recorrido-humano-desde-cero`,
`smoke-routes`, `a11y-audit`, etc.). Tampoco corre `e2e:mobile`, `e2e:functional:all-browsers`,
`e2e:ssr`, `e2e:perf` ni Karma.

**Los 56 formularios capturados (`FORM_CASES`, `e2e/forms-screenshot.helper.ts`).** Cada caso tiene
`name`, `route` y un `readySelector` opcional (por defecto `app-document-form-header h1`):

- **Maestros (24):** `account` (`/accounts/new`), `bank`, `bank-account` (`/banks/1/accounts/new`),
  `branch`, `currency`, `discount-groups`, `employee`, `exchange-rate`, `item-barcode`, `item-boms`,
  `item-group`, `item`, `partner-group`, `partner`, `payment-term`, `price-list`, `projects`,
  `special-price`, `tax-indicator`, `uom-conversion`, `uom`, `udf`, `user`, `warehouse`.
- **Contabilidad y pagos (3):** `journal-entries`, `incoming-payments`, `outgoing-payments`.
- **Operaciones de inventario y producción (10):** `assembly-order`, `production-orders`,
  `production-issues`, `production-receipts`, `stock-adjustments`, `stock-counts`, `stock-entries`
  (`?manual=1`), `stock-exits` (`?manual=1`), `stock-transfers` (`?manual=1`), `transport-guides`.
- **Compras (9):** `purchase-credit-notes`, `purchase-debit-notes`, `purchase-invoices` (`?manual=1`),
  `purchase-orders` (`?manual=1`), `purchase-quotations`, `purchase-receipts` (`?manual=1`),
  `purchase-requests`, `purchase-reserve-invoices` (`?manual=1`), `purchase-returns`.
- **Ventas (8):** `sales-credit-notes`, `sales-debit-notes`, `sales-orders` (`?manual=1`),
  `sales-quotations`, `sales-returns`, `sale-invoices` (`?manual=1`), `sale-reserve-invoices`
  (`?manual=1`), `delivery-orders` (`?manual=1`).
- **Salud (1):** `tenant-health` (`/tenant-health`; `readySelector: 'app-tenant-health .health-summary'`;
  no es un formulario, es la pantalla que publica el «todo verde»).
- **Reportes (1):** `query-manager-editor` (`/reports/query-manager/editor`;
  `readySelector: 'app-query-manager-subnav'`).

**Lo que el gate mide y lo que no.** Mide que los **56 formularios nuevos** sigan rindiendo la misma
captura full-page que su baseline (con tolerancia de píxeles), sobre un seed cuya **huella** es la
sellada. No crea documentos, no asienta, no valida comportamiento funcional (eso es el gate funcional
de T1236), no captura mobile/tablet, no corre el resto de visuales ni Karma ni la suite backend.

**No es objetivo de T1237:** tocar producto, `src/`, specs (`e2e/*.ts`), configuración o seed; correr
`e2e:functional`, `e2e:mobile`, `e2e:functional:all-browsers`, `e2e:ssr`, `e2e:perf`, Karma ni la
suite backend (`e2e-spec` 197); regenerar los baselines **Linux** ni los 54 `-win32` restantes (sólo
se regeneran los 2 `-win32` que el triage identifica como obsoletos); re-desplegar on-prem ni
arrancar Docker Desktop; reintentar Railway; re-verificar UAT `erp_uat2`; editar
`docs/plans/recorrido-humano-desde-cero.md` ni `AGENTS.md`; commitear (lo hace el root).

---

## 2. Cambios T1237

### 2.1 Sin cambios de producto ni de specs; 2 baselines `-win32` + sello + `CHANGELOG.md` #156

- **`backend-erp` queda en `733947e8`** (cierre T1234): sin cambios de producto, sin migración, sin
  configuración, sin CHANGELOG. **`erp-frontend`**: sin cambios de `src/`, sin cambios de specs
  (`e2e/*.ts`), sin cambios de `playwright.config.ts`; **sólo** cambian, tras el triage del run 1:
  - `e2e/screenshots/purchase-orders-form-after-win32.png` — regenerado a **1280×1364** (142.457 →
    **173.391 B**); antes 1280×1149, sin el bloque de costos estimados.
  - `e2e/screenshots/purchase-receipts-form-after-win32.png` — regenerado a **1280×1297** (133.813 →
    **174.986 B**); antes 1280×1057.
  - `e2e/screenshots/.seed-fingerprint.json` — **re-sellado**: `stamp` sigue **`c20ba430-213`** (17
    colecciones, mismos conteos), `at` pasa de `2026-12-17T16:36:03.045Z` a
    **`2026-12-23T22:21:52.405Z`** (1 línea; 1 inserción / 1 borrado).
  - `erp-frontend/CHANGELOG.md` — **#156** (nueva entrada encima de #155; +26 líneas): T1237, run 1,
    triage de baselines obsoletos, update targeted, deuda de baselines Linux.
  - **FE `33d3577f` → `7ef89420`**: 4 ficheros (`CHANGELOG.md`, `.seed-fingerprint.json` y
    2 PNG); sin `src/`, sin `e2e/*.ts`, sin configuración. Los 2 PNG son los **únicos** baselines que
    se regeneran (`--update-snapshots -g "visual regression purchase-orders new form|visual
    regression purchase-receipts new form"`); los otros 54 `-win32` y los 53 `-linux` no se tocan.
- **Por qué se regeneran esos 2**: `purchase-orders` y `purchase-receipts` incorporaron el bloque
  **«COSTOS ESTIMADOS DE IMPORTACIÓN»** en T1217 (`db2021e2`, 2026-12-21, pedido;
  `purchase-orders-form.component.html:403`) y T1216 (`6fe282a9`, 2026-12-21, recepción;
  `purchase-receipts-form.component.html:310`); sus baselines `-win32` venían del **7-dic**
  (`c1cf51a2`). El diff del run 1 es ese bloque (aviso «No hay tipos de gasto con cuenta de provisión
  de costos estimados configurada. Configurar tipos de gasto de importación.», botones «Agregar
  costo estimado» / «Agregar costos sugeridos», «Total estimado 0,00 BOB») más el reflujo/anti-aliasing
  de la página más alta. **No es una regresión de producto ni un cambio de seed.**
- **La ronda es documental + baselines:** este plan nuevo, la fila T1237 de `AUDIT.md`, los bloques
  «Actualización T1237» de T1236/T1235/T1234/T1233/T1232/T1231 (cabecera + §4) y, en FE, lo anterior.
  `AGENTS.md` y `scripts/audit-agents-figures.declarations.json` **no cambian** (las cifras no se
  mueven: 197 `e2e-spec`; 196 Playwright specs; gate funcional 1.081/175; from-zero 22;
  `date-class-apariciones` 1768; `audit:agents-figures` 30/30).
  `docs/plans/recorrido-humano-desde-cero.md` **no se toca**.
- **`erp_db` y `erp_uat2` no se tocan:** los runs escriben solo en `erp_test` y el `globalTeardown`
  la restaura; el `webServer` deriva la URL de test con `test-database-url.cjs` y **aborta** si la
  base resuelta es `erp_db` (regla 13 de AGENTS.md). `reuseExistingServer: false` en el backend
  evita reutilizar un `npm run start` de desarrollo que hablaría con `erp_db`.

### 2.2 Diseño de las corridas (run 1, update targeted y rerun)

- **Preparación previa:** puertos **3000/4200** libres al lanzar cada corrida; sin otra suite E2E del
  backend ni Playwright en paralelo (regla 1 de AGENTS.md y límite de login de 5 intentos/min por
  IP). La corrida la lanza el root; su wrapper escribe
  `%TEMP%\purchase-audit-fase2\t1237-visual-run1.log`/`.json` y `t1237-visual-update.log` (el rerun
  escribe su propio `t1237-visual-rerun1.*`).
- **Invocación del run 1:** `node_modules\@playwright\test\cli.js test
  e2e/forms-visual-regression.spec.ts --project=chromium --workers=1 --reporter=line,json` con Node
  **v24.22.3** del runtime y cwd `erp-frontend`; `npm run e2e:visual` es la forma del repo
  (`package.json:25`). `workers: 1`, `retries: 0` en local (`retries: 2` solo si `CI`),
  `fullyParallel: true`, `expect.timeout: 15000`, `actionTimeout: 30000`, `test.setTimeout(60000)` en
  el helper; reporter `line,json` en la invocación del root. `--list --reporter=json` confirma **57
  tests / 2 ficheros** (`setup` 1, `chromium` 56).
- **`webServer` (dos entradas, la primera escribe):** igual que en T1235/T1236.
  - **Backend (:3000):** `node scripts/e2e-reset-db.mjs --if-dirty && cd ..\backend-erp && npm run
    test:e2e:prepare && npx prisma db seed && npm run opening:apply -- --slug default && npm run
    start`, con `PORT=3000`, `DATABASE_URL` y `E2E_DATABASE_URL` = URL de `erp_test` derivada de
    `backend-erp/.env` por el arnés; `reuseExistingServer: false`; timeout 1200 s.
  - **Frontend (:4200):** `npm run start` (`ng serve`), `reuseExistingServer: true` en local;
    timeout 600 s. Se arranca después de que el backend responda (medido en el log del run 1:
    backend arriba a las 18:05:47 y a continuación `ng serve`).
- **Run 1 — línea de tiempo medida:** proceso Playwright **18:00:24** → **18:15:27** = **15m03s**;
  JSON `startTime` **2026-12-23T22:00:25.372Z** = 18:00:25 local; `duration` **902,123 s = 15m02,1
  s**; log `55 passed (15.0m)`. `e2e-reset-db --if-dirty` leyó `tenants=1 (pactados=0) branches=2
  warehousesActivos=4 => limpia` → `base limpia: no se toca.` (sin reset); `prepare`: `Historial de
  migraciones al día … (140 migraciones)`; seed; `opening:apply` **18:01:35**: `192 pares · 3085 u ·
  importe 4123965 · asiento ASI-000009 · 0 sin costo`; `nest build && nest start` arrancó el backend
  en :3000 (18:05:47) y `ng serve` en :4200 (`[arnes] base de test (..\backend-erp\.env (base
  cambiada a erp_test))`).
- **`globalSetup`/`globalTeardown`:** el arnés `e2e/harness/db-snapshot.mjs` **vuelca `erp_test` y
  toma su huella de contenido** antes de las pruebas y **restaura + verifica la huella** al
  terminar; si la huella no coincide, el teardown **lanza** y la corrida se marca fallida. El orden
  medido es `webServer` → `globalSetup`: el volcado incluye seed + apertura; lo que escribe
  `e2e/auth.setup.ts` (gestión, períodos, series, terminal POS, tenant comercial) ocurre después y
  lo revierte la restauración. **Run 1:** `[arnes] base localhost:5432/erp_test volcada (1881 kB);
  huella de 230 tablas: 316d06dec89e` → restaurada y verificada **`316d06dec89e`** en **230 tablas**.
- **Update targeted — invocación y línea de tiempo:** `node_modules\@playwright\test\cli.js test
  e2e/forms-visual-regression.spec.ts --project=chromium --workers=1 --update-snapshots -g "visual
  regression purchase-orders new form|visual regression purchase-receipts new form"`. Proceso
  **18:16:39** → **18:22:53** = **6m14s**; log `3 passed (6.2m)` (solo `setup` + los 2 casos; `[1/3]`
  `setup`, `[2/3]` `purchase-orders`, `[3/3]` `purchase-receipts`). `e2e-reset-db --if-dirty`: base
  limpia, no se toca; `prepare` 140 migraciones; seed; `opening:apply` **18:17:42**: `192 pares ·
  3085 u · importe 4123965 · asiento ASI-000010 · 0 sin costo`; `[huella del seed]
  updateSnapshots=changed → SELLA (c20ba430-213)` / `sellada (c20ba430-213) sobre 17 colecciones`;
  `purchase-orders-form-after-win32.png is re-generated, writing actual` y
  `purchase-receipts-form-after-win32.png is re-generated, writing actual`; snapshot **`2c403fb9610d`**
  (230 tablas) y restauración verificada **`2c403fb9610d`** en **230 tablas**. **No hay JSON del
  update** en `%TEMP%\purchase-audit-fase2\` (solo log; los totales `3 passed` salen del log).
- **Rerun completo:** misma invocación que el run 1 (sin `--update-snapshots`, sin `-g`), `workers:
  1`, `retries: 0`; proceso **18:25:06 → 18:39:44 = 14m38s** (wrapper **877,8 s**; JSON `startTime`
  2026-12-23T22:25:06.923Z = 18:25:06 local; `duration` **877,251 s = 14m37,3 s**; log `57 passed
  (14.6m)`); `e2e-reset-db --if-dirty`: base limpia, no se toca; `prepare` 140 migraciones; seed;
  `opening:apply` **18:26:08** `ASI-000011`; snapshot y restauración **`0860f55fadce`** (1881 kB;
  230 tablas). **Resultado: 57/57 PASS · 0 FAIL · 0 skipped · 0 flaky** (detalle en §3.2).
- **`auth.setup.ts` (1 test, `setup`):** login único, tasa del día, gestión abierta, series del año,
  terminal POS y tenant comercial; escribe `e2e/.auth/user.json`; `chromium` depende de `setup` y
  usa `storageState: 'e2e/.auth/user.json'`. Además cada `gotoForm` llama a `setupAuth(page)`
  (inyecta las cookies y `auth_user` del archivo) — está en `forms-screenshot.helper.ts`.
- **Huella del seed (`test.beforeAll`, `e2e/forms-visual-regression.spec.ts:39-79` +
  `e2e/helpers/seed-fingerprint.ts`):** ver §2.3 y §3.2.
- **Comparación de píxeles (`e2e/forms-visual-regression.spec.ts:81-89`):** un test por `FORM_CASE`
  (`visual regression <name> new form`), `gotoForm(page, route, readySelector)` y
  `await expect(page).toHaveScreenshot(`${name}-form-after.png`, { fullPage: true, maxDiffPixels:
  DIFF_TOLERANCE[name] ?? 500 })`, con **`DIFF_TOLERANCE = { 'delivery-orders': 8000 }`**. La config
  fija `expect.toHaveScreenshot = { maxDiffPixels: 100, threshold: 0.2 }`, pero la llamada del spec
  **sobrescribe `maxDiffPixels`** a 500 (o 8.000 en `delivery-orders`); `fullPage: true` captura la
  página entera. `snapshotPathTemplate: 'e2e/screenshots/{arg}-{platform}{ext}'` ⇒
  `e2e/screenshots/<name>-form-after-win32.png` en este host.
- **`updateSnapshots` y el sello:** `updateSnapshots: isCI ? 'none' : 'missing'`; en local sin
  `--update-snapshots` el modo efectivo es `missing` y el `beforeAll` imprime
  `[huella del seed] updateSnapshots=missing → COMPARA (<stamp>)`; **solo `all`/`changed` sellan**
  (`--update-snapshots` = `all`, imprime `→ SELLA` y escribe la huella; con `-g` el modo medido en el
  update fue `changed`). La primera versión sellaba con `updateSnapshots !== 'none'` y la rama de
  comparación era código muerto (T213); el modo se imprime en cada corrida para que el camino tomado
  sea evidencia visible.
- **Gancho de la plataforma:** los baselines viven por plataforma; el árbol trae **56 `-win32`** y
  **53 `-linux`**. La corrida de esta ronda es Windows (`win32`): compara contra los 56 de Windows.
  El hueco/obsolescencia Linux se declara en §4 P1 y §6; no se regeneran baselines Linux en T1237.
- **Node:** runtime **v24.22.3** (`…\dependencies\node\bin\node.exe`), frente al `.nvmrc` **24.21.0**
  y al `C:\Program Files\nodejs` v24.14.0. Desviación de versión declarada, no fallo.
- **Sin concurrencia:** no corre ninguna otra suite E2E (backend/Playwright) a la vez; `erp_uat2` y
  `erp_db` no se tocan.

### 2.3 Huella del seed, determinismo de la captura y baselines

- **Qué sella y qué compara.** `computeSeedStamp(api)` recorre **17 colecciones** con una petición
  cada una: `items`, `partners`, `partner-groups`, `warehouses`, `branches`, `accounts`, `users`,
  `item-groups`, `discount-groups`, `price-lists`, `payment-terms`, `uoms`, `currencies`,
  `tax-indicators`, `banks`, `projects` y `employees`. Las **paginadas** (`{ data, total }`) piden
  `?limit=1&page=1` y usan `total`; las **de array pelado** (`/accounts`, `/uoms`, `/partner-groups`
  y `/discount-groups/groups`) piden `?limit=1000&page=1` y usan `length` (si llegan a 1000 la cuenta
  **satura** y el gate falla; `ARRAY_LIMIT = 1000`). Si una colección no se puede contar (respuesta
  sin `total`/array, error HTTP), `computeSeedStamp` **lanza** con el detalle y **no sella una huella
  incompleta**.
- **Hash.** `hashCounts` ordena las claves, arma `clave=valor|…` y aplica un hash de 32 bits
  (`hash * 31 + charCode`, `>>> 0`), serializado como `<hex>-<longitud canónica>` — de ahí el sufijo
  `-213` de `c20ba430-213`. No es criptográfico: es una huella de **conteos**, no de contenido.
- **Comparación y diagnóstico.** En modo comparar: `readStamp()` (tolera BOM; si el archivo existe
  y no parsea **lanza** en vez de mandar a regenerar); si es `null`, lanza «Falta la huella del seed
  (…`.seed-fingerprint.json`)… `npm run e2e:visual:update`»; si existe, `diffCounts(previous.counts,
  current.counts)` lista `items 137→138` por colección y `expect(differences, 'El seed cambió desde
  que se generaron los baselines: un diff de píxeles puede ser un cambio de DATOS, no una
  regresión.\nCambios: …\nHuella: <hash previo> → <stamp actual> (sellada el <at>).\nRevisá…)` debe
  dar `[]`. El hash «desde» se recalcula de los conteos sellados (si alguien editó el archivo, el
  `stamp` que trae dentro no describe lo que hay). **En T1237 la huella coincide** (`c20ba430-213`)
  y el `beforeAll` no falla.
- **Límites declarados del sello (T213):** cuenta **cuántos** registros hay por colección, no su
  contenido: renombrar un artículo o cambiar un precio no mueve la huella y depende del juicio de
  quien revisa el diff. `projects` y `employees` tienen conteo **0** en el sello; el resto de conteos
  sellados: `items 137`, `partners 14`, `partner-groups 4`, `warehouses 4`, `branches 2`, `accounts
  318`, `users 3`, `item-groups 9`, `discount-groups 9`, `price-lists 3`, `payment-terms 6`, `uoms
  7`, `currencies 3`, `tax-indicators 4`, `banks 1`.
- **Determinismo de `gotoForm` (`e2e/forms-screenshot.helper.ts`):** `page.clock.setFixedTime(
  VISUAL_REFERENCE_TIME)` con `2026-09-10T15:00:00Z` (sin tocar timers) para que «Fecha» / «F.
  Contab.» rindan siempre la misma fecha (T58); `addInitScript` que desactiva transiciones y
  animaciones (`transition: none; animation: none`; T91); espera a `readySelector` visible
  (timeout 30 s), al loader oculto (15 s), a que el `.doc-number-chip` esté resuelto (texto con
  dígito/`#`; 5 s), a las fuentes self-hosted `Inter` y `JetBrains Mono`; `freezeVolatileUi()` quita
  toasts/`app-toast`/`.alert-summary`, normaliza los dígitos finales del chip de serie a `###` (sin
  borrar nodos), congela en `tenant-health` los metric «Medición»/«Petición completa» (`### ms`) y
  «Medido» (`###`), y ordena los tokens de `trackingType` y los `<li>` de `.finding-culprits`; se
  aplica con esperas de 1200 ms y 400 ms antes de la captura. El título de la página y los
  `readySelector` propios de `tenant-health` y `query-manager-editor` están en `FORM_CASES`.
- **Baselines y su fecha:** `e2e/screenshots/*-form-after-win32.png` = **56**, `*-form-after-linux.png`
  = **53**. Los 56 `-win32` del 7-dic (`c1cf51a2`/`964b0a90`) salvo los 2 regenerados en T1237
  (`purchase-orders`, `purchase-receipts`); **las 53 `-linux` son del 3-dic (`d8af2925`)**, anteriores
  a T1216/T1217, y faltan las `-linux` de `production-orders`, `production-issues` y
  `production-receipts` (sus `-win32` entraron con `02048e56`). Es **deuda de baselines Linux**
  (§4 P1 #6, §6): el job `visual-regression` de `erp-frontend/.github/workflows/ci.yml` corre en
  `ubuntu-latest` con `updateSnapshots: 'none'`; ahí `purchase-orders`/`purchase-receipts` fallarían
  por el bloque nuevo y los 3 `production-*` no tienen baseline. **No se regeneran en T1237**
  (Windows no produce `-linux`; se cierra con `npm run e2e:visual:update` en Linux o el workflow
  `update-baselines.yml`).
- **Lo que no se toca en T1237:** ni el helper, ni el spec, ni la config, ni el seed, ni los 54
  `-win32` restantes, ni los 53 `-linux`. El `--update-snapshots` autorizado se limita con `-g` a los
  2 casos del triage.

### 2.4 On-prem, Railway y UAT

- **On-prem:** sin cambios de producto → **b.50/b.51** sin re-despliegue. **Docker Desktop está
  detenido y no se arranca** (decisión del lead): **health no verificable** en T1237; no se mide
  `/health` ni conteos. La última verificación on-prem es la de T1225 (demo b.50 632 s, TLS b.51
  181 s; health 200; conteos idénticos), que se cita como antecedente, no como medición de esta
  ronda.
- **UAT `erp_uat2`:** no re-verificada en T1237.
- **Railway:** diferido por decisión del usuario; `railway whoami` responde **`Unauthorized`**; el
  backend productivo sigue sin verificar.

---

## 3. Resultados medidos

### 3.1 Run 1 (gate de regresión visual) — 55 PASS · 2 FAIL · 0 skipped · 0 flaky

**Invocación:** `node_modules\@playwright\test\cli.js test e2e/forms-visual-regression.spec.ts
--project=chromium --workers=1 --reporter=line,json` (Node **v24.22.3**; wrapper **18:00:24 →
18:15:27 = 15m03s**; JSON `startTime` **2026-12-23T22:00:25.372Z** = 18:00:25 local; `duration`
**902,123 s = 15m02,1 s**; log `55 passed (15.0m)`; 0 errores globales; 0 reintentos; `retries: 0`
local). **Totales oficiales (JSON/log):** `55 passed · 2 failed · 0 skipped · 0 flaky`; `stats`:
`expected=55`, `unexpected=2`, `skipped=0`, `flaky=0`; Σ duraciones por spec **456,627 s = 7m36,6 s**
(el resto es preparación `webServer` ≈ 6,5 min + snapshot/teardown).

| Fichero | Tests | PASS | FAIL | Skipped | Duración Σ (s) |
|---|---:|---:|---:|---:|---:|
| `e2e/auth.setup.ts` (`setup`) | 1 | **1** | 0 | 0 | 7,390 |
| `e2e/forms-visual-regression.spec.ts` (`chromium`) | 56 | **54** | **2** | 0 | 449,237 |
| **Total** | **57** | **55** | **2** | **0** | **456,627** |

**Los 2 fallos, por fichero (run 1; ambos `unexpected`, ninguno flaky):**

| Fichero / test | Duración (s) | Expected vs Received | Píxeles / ratio | Causa |
|---|---:|---|---:|---|
| `purchase-orders` · `visual regression purchase-orders new form` | 19,838 | 1280×1149 → 1280×1364 | **5.417 px** (0,01) | Bloque **«COSTOS ESTIMADOS DE IMPORTACIÓN»** nuevo (T1217, `db2021e2`, 21-dic) ausente en baseline `-win32` del 7-dic (`c1cf51a2`) |
| `purchase-receipts` · `visual regression purchase-receipts new form` | 18,703 | 1280×1057 → 1280×1297 | **7.685 px** (0,01) | Mismo bloque nuevo (T1216, `6fe282a9`, 21-dic) ausente en baseline `-win32` del 7-dic (`c1cf51a2`) |

Los **2 artefactos** de `test-results/` (`forms-visual-regression-vi-23f3b-on-purchase-orders-new-form-chromium\`
y `…-vi-76657--purchase-receipts-new-form-chromium\`) conservan `error-context.md`, `test-failed-1.png`,
`…-actual.png`, `…-expected.png` y `…-diff.png`. El diff resalta **todo el bloque** de costos estimados
(encabezado, aviso de tipos sin cuenta de provisión, botones «Agregar costo estimado» / «Agregar
costos sugeridos», «Total estimado 0,00 BOB») y el reflujo de la página más alta; el resto del
formulario coincide (anti-aliasing). `maxDiffPixels` aplicable: 500. **No es regresión de producto
ni cambio de seed** (la huella `c20ba430-213` coincide).

**Los otros 54 casos de `chromium` y `setup` quedan en PASS** (55 PASS en total). Más lentos:
`tenant-health` 25,407 s; `sales-returns` 20,784 s; `purchase-orders` 19,838 s; `sales-credit-notes`
19,339 s; `stock-exits` 19,104 s. Media Σ/tests ≈ 8,0 s.

**`erp_test`:** base limpia al arrancar (`tenants=1 (pactados=0) branches=2 warehousesActivos=4 =>
limpia`; `base limpia: no se toca.`; sin reset); `prepare` en sync con **140 migraciones**; seed;
`opening:apply` a las **18:01:35** (`192 pares · 3085 u · importe 4123965 · asiento ASI-000009 · 0
sin costo`); snapshot `globalSetup` **`316d06dec89e`** (1881 kB; 230 tablas) y `globalTeardown`
restauró y verificó **`316d06dec89e`** en **230 tablas**.

### 3.2 Triage, update targeted y rerun

**Run 1: 2 fallos en 2 ficheros → 2 causas, ambas de baseline (0 de producto).** El root revisa
actual, expected y diff de cada fallo (artefactos de `test-results/`): en ambos casos el formulario
es el mismo y lo único nuevo es el bloque **«COSTOS ESTIMADOS DE IMPORTACIÓN»** más el reflujo de la
página. Ese bloque entra en T1217 (`db2021e2`, 2026-12-21; `purchase-orders-form.component.html:403`)
y T1216 (`6fe282a9`, 2026-12-21; `purchase-receipts-form.component.html:310`); los baselines `-win32`
de ambos eran del **7-dic** (`c1cf51a2`, «fix(ux): el tipo de cambio ocupa su columna…»). Con el seed
sellado intacto (`c20ba430-213`), un diff de píxeles aquí es **evolución legítima de UI no
baselinada**, no regresión. **No se toca producto ni spec.**

**Update targeted (root; `t1237-visual-update.log`; 18:16:39 → 18:22:53 = 6m14s; `3 passed
(6.2m)`):**

```text
node_modules\@playwright\test\cli.js test e2e/forms-visual-regression.spec.ts \
  --project=chromium --workers=1 --update-snapshots \
  -g "visual regression purchase-orders new form|visual regression purchase-receipts new form"
```

- Solo corren `setup` + los 2 casos (`[1/3]`, `[2/3]`, `[3/3]`); base limpia sin reset, `prepare`
  140 migraciones, seed, `opening:apply` **18:17:42** (`192 pares · 3085 u · importe 4123965 ·
  asiento ASI-000010 · 0 sin costo`); snapshot y restauración verificada **`2c403fb9610d`** (230
  tablas).
- `[huella del seed] updateSnapshots=changed → SELLA (c20ba430-213)`; `[huella del seed] sellada
  (c20ba430-213) sobre 17 colecciones: los baselines de esta corrida le corresponden.`
- `purchase-orders-form-after-win32.png is re-generated, writing actual.` y
  `purchase-receipts-form-after-win32.png is re-generated, writing actual.`
- **Resultado:** 2 PNG `-win32` nuevos (1280×1364, 173.391 B; 1280×1297, 174.986 B),
  `.seed-fingerprint.json` re-sellado (`stamp` `c20ba430-213`; `at` `2026-12-23T22:21:52.405Z`; sólo
  cambia `at`, los 17 conteos no), `CHANGELOG.md` #156. **No se regeneran** los otros 54 `-win32` ni
  los 53 `-linux`. **Diff FE:** `CHANGELOG.md` +26, `.seed-fingerprint.json` 1/1, 2 PNG binarios;
  **4 ficheros**, sin `src/`, sin `e2e/*.ts`, sin config.

**Rerun completo del gate (root; `t1237-visual-rerun1.log`/`.json`; misma invocación que el run 1,
sin `--update-snapshots` ni `-g`): 57/57 PASS · 0 FAIL · 0 skipped · 0 flaky — cierre.** Proceso
**18:25:06 → 18:39:44 = 14m38s** (wrapper **877,8 s**); JSON `startTime`
**2026-12-23T22:25:06.923Z** = 18:25:06 local; `duration` **877,251 s = 14m37,3 s**; log `57 passed
(14.6m)`; `T1237_VISUAL_RERUN1_EXIT=0`; `stats`: `expected=57`, `unexpected=0`, `skipped=0`,
`flaky=0`; 0 errores globales; 0 reintentos. Por fichero: `setup` **1/1 PASS** (8,825 s);
`chromium` **56/56 PASS** de 56 (Σ 514,016 s; Σ specs **522,841 s = 8m42,8 s**); slow file
`[chromium] › e2e\forms-visual-regression.spec.ts (8.6m)`. Más lentos: `tenant-health` 19,884 s,
`sales-returns` 18,998 s, `uom-conversion` 18,921 s, `purchase-quotations` 18,372 s,
`purchase-orders` 18,370 s, `exchange-rate` 18,320 s. `erp_test`: base limpia sin reset, `prepare`
140 migraciones en sync, seed, `opening:apply` **18:26:08** `ASI-000011` (192 pares · 3085 u ·
4123965 · 0 sin costo); snapshot y restauración verificada **`0860f55fadce`** (1881 kB; 230
tablas); huella del seed `updateSnapshots=missing → COMPARA (c20ba430-213)` (coincide).
`purchase-orders` y `purchase-receipts` pasan contra los baselines regenerados (18,370 s y el suyo
propio). **Es el cierre de T1237: run 1 55 PASS · 2 FAIL de baseline → update targeted → rerun
57/57 PASS · 0 FAIL · 0 skipped · 0 flaky (14m37,3 s; `erp_test` `0860f55fadce`).** Esfuerzo:
run 1 902,123 s + update (wrapper 373,8 s) + rerun 877,251 s = **2.153,174 s ≈ 35m53,2 s**; ventana
18:00:24 → 18:39:44 = **39m20s**.

### 3.3 Cobertura, recuentos y alcance

| Concepto | Valor | Fuente |
|---|---|---|
| `erp-frontend/e2e/**/*.spec.ts` | **196** (sin cambios) | conteo directo, 2026-12-23 |
| Gate visual: ficheros ejecutados | **2** = `e2e/forms-visual-regression.spec.ts` + `auth.setup.ts` | `--list --reporter=json` |
| Gate visual: tests | **57** = `setup` 1 + `chromium` 56 | `--list --reporter=json`; `docs-t1237-list.json` |
| Formularios en el gate | **56** `FORM_CASES` = 24 maestros + 3 contabilidad/pagos + 10 inventario/producción + 9 compras + 8 ventas + 1 salud + 1 reportes | `FORM_CASES`, `forms-screenshot.helper.ts` |
| Baselines | **56** `*-form-after-win32.png` (2 regenerados en T1237) · **53** `*-form-after-linux.png` (todas del 3-dic `d8af2925`; faltan 3 `-linux`) | `e2e/screenshots/`; `git log` |
| Huella del seed sellada | `c20ba430-213` (17 colecciones; `at 2026-12-23T22:21:52.405Z` tras el update) | `e2e/screenshots/.seed-fingerprint.json` |
| Run 1 | **55 PASS · 2 FAIL · 0 skipped · 0 flaky** (57 tests; 15m02,1 s; `erp_test` `316d06dec89e`) | `t1237-visual-run1.log`/`.json` |
| Update targeted | **3 passed** (setup + 2 casos; 6m14s; `erp_test` `2c403fb9610d`; `SELLA c20ba430-213`) | `t1237-visual-update.log` |
| Rerun completo | **57/57 PASS · 0 FAIL · 0 skipped · 0 flaky** (57 tests; 14m37,3 s; `erp_test` `0860f55fadce`) | `t1237-visual-rerun1.log`/`.json` |
| Gate funcional (T1236, no se corre aquí) | **1.081 tests / 175 ficheros** | T1236 |
| `docs/plans/recorrido-humano-desde-cero.spec.ts` | **22 tests** (dentro del gate funcional, no en `e2e:visual`) | T1236 |
| `backend-erp/test/*.e2e-spec.ts` | **197** (sin cambios) | conteo directo, 2026-12-23 |
| `date-class-apariciones` / `audit:agents-figures` | **1768** (sin cambios) → **30/30** | `docs-t1237-agents-figures.log` |
| Planes actualizados | T1236, T1235, T1234, T1233, T1232 y T1231 («Actualización T1237»); este plan | este repo |
| CHANGELOG | **`erp-frontend/CHANGELOG.md` #156** (T1237: run 1, triage, update targeted, deuda Linux; +26 líneas); **sin CHANGELOG BE** | `erp-frontend/CHANGELOG.md` |

**Alcance de este gate frente a otras corridas.** `e2e:visual` es **solo** la regresión visual de los
56 formularios en `chromium` de escritorio contra baselines de Windows con la huella del seed
validada; **no** es el gate funcional (1.081/175), ni `e2e:mobile`, ni `e2e:functional:all-browsers`,
ni `e2e:ssr`, ni `e2e:perf`, ni Karma, ni la suite backend de 197 `e2e-spec`. No crea documentos;
navega formularios nuevos y compara píxeles. Los otros visuales (`line-mode-switch-visual`,
`month-close-visual`, `mobile-forms-visual`, `qa-visual-checks`) no entran en `e2e:visual`.

### 3.4 Recuento de la ronda

| Concepto | Run 1 | Update targeted | Rerun completo | Final |
|---|---:|---:|---:|---:|
| Ficheros / tests | 2 / 57 | 2 / 3 (`setup` + 2) | 2 / 57 | 2 / 57 |
| PASS | **55** | **3** | **57** | **57** |
| FAIL | **2** | **0** | **0** | **0** |
| skipped / `did not run` | **0** | **0** | **0** | **0** |
| flaky / reintentos | **0 / 0** | **0 / 0** | **0 / 0** | **0 / 0** |
| Exit | **1** (2 failed) | **0** (`3 passed`) | **0** (`T1237_VISUAL_RERUN1_EXIT=0`) | **0** |
| Duración | **902,123 s = 15m02,1 s** (wrapper 15m03s) | **6m14s** (`3 passed (6.2m)`; wrapper 373,8 s) | **877,251 s = 14m37,3 s** (wrapper 14m38s) | run 1 + update + rerun = 2.153,174 s ≈ 35m53,2 s; ventana 18:00:24 → 18:39:44 = 39m20s |
| `erp_test` (huella, tablas) | `316d06dec89e` (230 tablas) | `2c403fb9610d` (230 tablas) | `0860f55fadce` (230 tablas) | `0860f55fadce` (230 tablas) |
| Sello (`updateSnapshots`) | `COMPARA (c20ba430-213)` | `SELLA (c20ba430-213)`; `at` 2026-12-23T22:21:52.405Z | `COMPARA (c20ba430-213)` | `c20ba430-213` (`at` 2026-12-23T22:21:52.405Z) |

### 3.5 Gates de la documentación T1237

| Gate | Resultado | Evidencia |
|---|---|---|
| `npm run audit:encoding:check` | **VERDE** — 4373 ficheros (raíz 387 + backend-erp 1774 + erp-frontend 2212; el plan T1237 está aún sin trackear y el gate resuelve por `git ls-files`, así que no entra: al commitearlo el root pasará a 4374 / raíz 388); R1 **0**; R2 **24** (24 cubiertas por declaración, 0 sin declarar); R3 20 en 7 ficheros (informa); 9 declaraciones (9 usadas, 0 huérfanas); `VEREDICTO: VERDE` | `docs-t1237-encoding.log` |
| R1/R2 sobre lo añadido/nuevo (mismo regex del gate) | **LIMPIO** — 0 controles, 0 mojibake, 0 U+FFFD en **15 entradas**: plan T1237 (completo), fila T1237 de `AUDIT.md`, añadido de `CHANGELOG.md` #156 y las 12 piezas (cabecera + §4) de T1236–T1231; `TOTAL entradas=15 con R1/R2=0` | `docs-t1237-r1r2.log` |
| `npm run audit:agents-figures` | **VERDE 30/30** — `figuras=30 verdes=30 rojas=0 no_medidas=0 anclas_no_evaluables=0 hallazgos=0 problemas=0 no_vigiladas=3 comandos=20`; `date-class-apariciones` ancla=**1768**, instrumento=**1768**, esperado=**1768**; `ROJO: 0 hallazgos`; `VEREDICTO: VERDE` | `docs-t1237-agents-figures.log` |
| `git diff --check` (raíz, `backend-erp`, `erp-frontend`) | **exit 0** en los tres (`ROOT_EXIT=0 BE_EXIT=0 FE_EXIT=0`; avisos LF→CRLF de git en docs; BE limpio; FE limpio tras el commit `7ef89420` —4 ficheros: CHANGELOG #156 + sello + 2 PNG—); plan nuevo: 0 espacios finales / 0 tabs (`PLAN_WS_BAD=0`) | `docs-t1237-diff-check.log` |

---

## 4. Qué sigue

> **Actualización T1238 (2026-12-23) — ver [`certificacion-integral-t1238.md`](certificacion-integral-t1238.md).**
> Los puntos de arriba son la foto del cierre anterior y **no se reescriben**. T1238 corre el **gate
> móvil/tablet**: `npm run e2e:mobile` = `playwright test -c playwright.mobile.config.ts
> --project=mobile-chrome --project=tablet-safari` (Node v24.22.3) sobre **97 tests en 14 ficheros**
> (`setup` 1 en `e2e/auth.setup.ts` + `mobile-chrome` 48 + `tablet-safari` 48; 13 specs existentes de
> la lista curada), `workers: 1` y `retries: 0` en local, con `mobile-chrome` (Chromium, Pixel 7,
> 412×839) y `tablet-safari` (WebKit/Safari, iPad gen 7, 810×1080), el `webServer` de `erp_test`
> (base limpia sin reset → `prepare` 140 migraciones → seed → `opening:apply` `ASI-000012`), el
> agente de impresión dry-run en `:17890` con `POS24_AGENT_JOBS` y `globalSetup`/`globalTeardown`
> (snapshot `e08319c27591`, 230 tablas). **6 tests se saltan por diseño**: 2 `pos-ui` (POS es una
> superficie desktop/touch) + 4 condicionales de `mobile-navigation` por ancho; sin fallos el techo es
> **91 PASS · 6 skipped**. **Run 1: 91 PASS · 6 skipped por diseño · 0 FAIL · 0 flaky (97 tests;
> 24m39,8 s; proceso 19:35:03 → 19:59:44; `erp_test` restaurada `e08319c27591`, 230 tablas;
> `T1238_MOBILE_EXIT=0`); sin triage ni rerun.** **Sin cambios de producto ni de specs**: BE `733947e8`; FE `7ef89420`; sin
> CHANGELOG; on-prem **b.50/b.51** sin re-despliegue (**Docker Desktop detenido → health no
> verificable**); **Railway diferido** (`railway whoami`: `Unauthorized`); UAT `erp_uat2` no
> re-verificada; raíz `e2ad605`; **cierre verificado (root):** `ci:local` **13 pasos en verde** (`root-push-t1238.log`), FE `7ef89420` y BE `733947e8` **sin cambios** (origin=deploy), gate móvil/tablet **91 PASS · 6 skipped por diseño · 0 FAIL · 0 flaky (97 tests / 14 ficheros)** — `T1238_MOBILE_EXIT=0`, JSON duration **1.479,803 s = 24m39,8 s**, wrapper 19:35:03→19:59:44 = 1.480,8 s; por proyecto `setup` 1/1, `mobile-chrome` 46 PASS + 2 skipped, `tablet-safari` 44 PASS + 4 skipped; sin reruns ni fixes; `erp_test` restaurada `e08319c27591` (230 tablas, idéntica al snapshot); **sin cambios de producto ni de specs** (FE `7ef89420`, BE `733947e8`; sin CHANGELOG), on-prem **b.50/b.51** sin re-despliegue (Docker Desktop detenido → health no verificable), raíz `e2ad605`; **Railway sigue pendiente** (`whoami` Unauthorized; productivo 404); UAT `erp_uat2` no re-verificada; `e2e-spec` **197**; Playwright **196** specs; gate funcional **1.081 / 175**; gate visual **57 / 2**; gate móvil **97 / 14**; from-zero **22**; `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**.;
> `e2e-spec` **197**; Playwright **196** specs; gate funcional **1.081 tests / 175 ficheros**; gate
> visual **57 tests / 2 ficheros**; from-zero **22 tests**; `date-class-apariciones` **1768**;
> `audit:agents-figures` **30/30**; **hallazgos**: `testMatch` declara `master-data-bulk-upload.spec.ts`
> sin fichero en `e2e/` (sólo Karma en `src/`) y el POS se salta en móvil/tablet por diseño.


**P0 — pendientes de esta misma ronda (los cierra el root con su log):**

1. **Gate de regresión visual de formularios (`npm run e2e:visual`) — CERRADO: run 1 55 PASS · 2
   FAIL de baseline; update targeted 3 passed; rerun 57/57 PASS · 0 FAIL · 0 skipped · 0 flaky.**
   Invocación: `node_modules\@playwright\test\cli.js test e2e/forms-visual-regression.spec.ts
   --project=chromium --workers=1 --reporter=line,json` (Node **v24.22.3**); **57 tests / 2
   ficheros** (`setup` 1 + `chromium` 56). **Run 1 (18:00:24 → 18:15:27 = 15m03s; JSON `duration`
   902,123 s = 15m02,1 s): 55 PASS · 2 FAIL · 0 skipped · 0 flaky · 0 reintentos**; `setup` **1/1**
   (7,390 s); `chromium` **54 PASS · 2 FAIL** de 56 (Σ 449,237 s); Σ specs 456,627 s. **2 fallos,
   ambos de baseline (0 de producto):** (1) `purchase-orders new form` — Expected 1280×1149 /
   Received 1280×1364; **5.417 px** (ratio 0,01); (2) `purchase-receipts new form` — Expected
   1280×1057 / Received 1280×1297; **7.685 px** (ratio 0,01); el diff es el bloque **«COSTOS
   ESTIMADOS DE IMPORTACIÓN»** de T1217 (`db2021e2`, `purchase-orders-form.component.html:403`) y
   T1216 (`6fe282a9`, `purchase-receipts-form.component.html:310`) frente a baselines del 7-dic
   (`c1cf51a2`); no regresión, no seed. `erp_test`: base limpia sin reset, 140 migraciones, seed,
   `opening:apply` `ASI-000009` (18:01:35; 192 pares · 3085 u · 4123965 · 0 sin costo), snapshot y
   restauración **`316d06dec89e`** (1881 kB; 230 tablas); huella `updateSnapshots=missing → COMPARA
   (c20ba430-213)`. **Update targeted (18:16:39 → 18:22:53 = 6m14s; `3 passed (6.2m)`):**
   `--update-snapshots -g "visual regression purchase-orders new form|visual regression
   purchase-receipts new form"`; `SELLA (c20ba430-213)`; 2 PNG `-win32` regenerados (1280×1364;
   1280×1297); sello `stamp c20ba430-213`, `at 2026-12-23T22:21:52.405Z`; `opening:apply`
   `ASI-000010` (18:17:42); snapshot/restauración **`2c403fb9610d`** (230 tablas). **Rerun completo
   del gate (18:25:06 → 18:39:44 = 14m38s; JSON `duration` 877,251 s = 14m37,3 s; wrapper 877,8 s;
   `T1237_VISUAL_RERUN1_EXIT=0`; `57 passed (14.6m)`): 57/57 PASS · 0 FAIL · 0 skipped · 0 flaky**;
   `setup` **1/1** (8,825 s); `chromium` **56/56** de 56 (Σ 514,016 s; Σ specs 522,841 s = 8m42,8
   s); `erp_test`: base limpia sin reset, `prepare` 140 migraciones, seed, `opening:apply`
   `ASI-000011` (18:26:08), snapshot/restauración **`0860f55fadce`** (1881 kB; 230 tablas); huella
   `COMPARA (c20ba430-213)` (coincide); slow file `forms-visual-regression.spec.ts` (8.6m).
   **Cierre: 57/57 PASS (run 1 55/2 → update targeted → rerun 57/57).**
2. **Hashes y cierre — por cerrar (root):** BE `733947e8` (sin cambios); FE `33d3577f` →
   **`7ef89420`** (4 ficheros: 2 PNG `-win32` + `.seed-fingerprint.json` + `CHANGELOG.md`
   #156; sin `src/`, sin `e2e/*.ts`); raíz **`1523096`**; **cierre verificado (root):**
   `ci:local` **13 pasos en verde** (`root-push-t1237.log`), FE `7ef89420` (**Karma 5.802 SUCCESS**, bundle **158,6 / 2.361,7 kB**, 4 ficheros: 2 baselines `-win32` + sello + CHANGELOG #156; `root-fe-push-t1237.log`), backend `733947e8` (sin cambios; origin=deploy); gate visual **57/57 PASS** (rerun completo: 14m37,3 s; `t1237-visual-rerun1.log/.json`; `erp_test` `0860f55fadce`); run 1 55 PASS · 2 FAIL (baselines `-win32` obsoletos por el bloque de costos estimados T1216/T1217, no regresión) → update targeted 3 passed (6.2m; SELLA `c20ba430-213`; `2c403fb9610d`) → rerun **57/57**; **sin cambios de producto** (FE sólo 2 baselines win32 + sello + CHANGELOG #156; BE `733947e8`), on-prem **b.50/b.51** sin re-despliegue (Docker Desktop detenido → health no verificable), raíz `1523096`; **deuda Linux declarada**: 53 `-linux` del 3-dic (purchase-orders/receipts también obsoletas) y faltan `-linux` de production-orders/issues/receipts; UAT `erp_uat2` no re-verificada; **Railway diferido** (`whoami` Unauthorized); `e2e-spec` **197**; Playwright **196** specs; gate funcional **1.081 / 175**; gate visual **57 / 2**; from-zero **22**; `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**..
3. **On-prem — sin cambios.** Sin cambios de producto queda en **b.50/b.51** (sin re-despliegue).
   **Docker Desktop detenido → no se arranca → health no verificable** en T1237 (la última
   verificación es T1225). UAT `erp_uat2` no re-verificada.
4. **Railway — diferido** por decisión del usuario (`railway whoami`: `Unauthorized`); no es
   pendiente de esta ronda.

**P1 — próximos incrementos (huecos concretos):**

5. **Otros gates de UI no corridos en T1237:** `e2e:functional` (ya cubierto en T1236; no se repite),
   `e2e:mobile` (gate móvil/tablet curado), `e2e:functional:all-browsers` (firefox + mobile +
   tablet), `e2e:ssr` y `e2e:perf` siguen pendientes de corrida en esta ronda. El gate visual no los
   sustituye.
6. **Deuda de baselines Linux (hallazgo de T1237):** el árbol trae **56** `*-form-after-win32.png` y
   **53** `*-form-after-linux.png`. Las 53 `-linux` son del **3-dic** (`d8af2925`), anteriores a
   T1216/T1217 ⇒ `purchase-orders` y `purchase-receipts` también fallarían en Linux; **faltan** los
   `-linux` de `production-orders`, `production-issues` y `production-receipts` (sus `-win32`
   entraron con `02048e56`). El job `visual-regression` de `erp-frontend/.github/workflows/ci.yml`
   corre en `ubuntu-latest` con `updateSnapshots: 'none'`; T1237 no regenera baselines Linux (Windows
   no produce `-linux`): el cierre es correr `npm run e2e:visual:update` en Linux o el workflow
   `update-baselines.yml` (que genera `*-linux.png` y re-sella) y commitear los `*-linux.png` (más
   el sello si cambia). Se declara como deuda de baselines, no como defecto de producto.
7. **From-zero:** los 22 tests (M0–M21) corren dentro del gate funcional de T1236; los límites
   declarados en T1218/T1226/T1229/T1230 siguen (M7b–M13 por API; `trackingType` en M7; etc.).
8. **Suite backend completa:** cobertura de uniones **197/197 (100 %)** cerrada en T1234 (63 + 34 +
   38 + 31 + 31, 1.569 tests); lo que queda abierto es una **corrida única** de las 197 suites (no
   hecha: la cobertura es por uniones de cinco corridas).
9. **Resto de huecos de certificación** (T1218 §8.7, T1219–T1236 §4): inmutabilidad criptográfica,
   `erp_db` con drift y no certificable, `audit:line-accounts`/`audit:copiar-a:check` preexistentes,
   T05–T11 NA en from-zero, hardware/pasarelas/banco online/migración real fuera del alcance.

**P2 — cuando se retome:**

10. **Railway** (diferido por el usuario): `railway login`/panel → `/health` 200 `prisma: up`,
    `/api-json`, logs, build, ambos espejos. **No es pendiente de esta ronda.**
11. **UAT `erp_uat2` / on-prem**: re-sondear cuando corresponda (Docker estaba detenido; no se
    arranca en T1237); backfill de los 49 cobros históricos con `branchId` NULL sólo si se migra esa
    base.

**Hallazgos T1237 (a tener en cuenta al seguir):**

- **(a) Run 1 no fue verde; los 2 fallos son baselines obsoletos, no producto:** **55 PASS · 2 FAIL
  · 0 skipped · 0 flaky** (15m02,1 s; `erp_test` `316d06dec89e`, 230 tablas). `purchase-orders new
  form` (1280×1149 → 1280×1364; 5.417 px) y `purchase-receipts new form` (1280×1057 → 1280×1297;
  7.685 px): el diff es el bloque **«COSTOS ESTIMADOS DE IMPORTACIÓN»** de T1217 (`db2021e2`,
  21-dic) y T1216 (`6fe282a9`, 21-dic), ausente en los baselines `-win32` del 7-dic (`c1cf51a2`). El
  update targeted (`--update-snapshots -g …`) regenera **sólo** esos 2 PNG y re-sella la huella
  (`c20ba430-213`; `at` 2026-12-23T22:21:52.405Z); el **rerun completo (18:25:06 → 18:39:44; 14m37,3
  s; `erp_test` `0860f55fadce`, 230 tablas) cierra en 57/57 PASS · 0 FAIL · 0 skipped · 0 flaky**:
  `purchase-orders` y `purchase-receipts` pasan contra los baselines regenerados y los otros 54
  casos siguen verdes; huella del seed `COMPARA (c20ba430-213)`.
- **(b) La huella del seed es un gate de *conteos*, no de contenido:** `hashCounts` usa un hash de
  32 bits sobre 17 conteos; no detecta un cambio de contenido que no mueva el número de filas (p.
  ej. renombrar un artículo o cambiar un precio). Es el compromiso declarado en T213 (una petición
  por colección); el juicio del diff sigue siendo de quien revisa. El sello vigente es
  `c20ba430-213` (17 colecciones; `at` actualizado por el update del 23-dic).
- **(c) `updateSnapshots: 'missing'` en local y `--update-snapshots`:** sin `--update-snapshots`, el
  modo local es `missing`, no `none`; el `beforeAll` solo sella con `all`/`changed` (T213). El run 1
  imprimió `COMPARA (c20ba430-213)`; el update con `--update-snapshots` imprimió `SELLA
  (c20ba430-213)` y `at` avanzó. El rerun debe volver a `COMPARA`.
- **(d) Deuda de baselines Linux:** **56 `-win32` vs 53 `-linux`**; las 53 `-linux` son del 3-dic
  (`d8af2925`) y anteriores a T1216/T1217 (`purchase-orders`/`purchase-receipts` también fallarían
  en Linux); faltan `-linux` de `production-orders`, `production-issues` y `production-receipts`.
  El job `visual-regression` de CI es Linux con `updateSnapshots: 'none'`; no regenerable en
  Windows. Los comentarios de `playwright.config.ts` que hablan de «53/53» y «52» baselines están
  desactualizados respecto de los 56 casos actuales (documental; no se toca la config en T1237).
- **(e) Producto y despliegue:** **sin cambios de producto ni de specs**: BE `733947e8`; FE
  `33d3577f` → `7ef89420` sólo por 2 PNG `-win32` + sello + `CHANGELOG.md` #156. On-prem
  **b.50/b.51** sin re-despliegue; **Docker Desktop detenido → no se arranca → health no
  verificable**; Railway diferido (`railway whoami`: `Unauthorized`); UAT `erp_uat2` no verificada.
  `erp_db` y `erp_uat2` no se tocan.
- **(f) Node:** runtime **v24.22.3**; `.nvmrc` fija 24.21.0 y `C:\Program Files\nodejs` es v24.14.0;
  desviación de versión declarada, no fallo.

---

## 5. Evidencia y logs

`%TEMP%` = `C:\Users\jdiaz\AppData\Local\Temp`. Los logs de la corrida viven en
`%TEMP%\purchase-audit-fase2\`.

| Archivo | Qué contiene |
|---|---|
| `%TEMP%\purchase-audit-fase2\t1237-visual-run1.log` | Salida completa del run 1 del root (reporter `line,json`, UTF-16LE): preparación del `webServer` (`e2e-reset-db`: base limpia, no se toca; `prepare`: schema en sync, 140 migraciones; seed; `opening:apply`: 192 pares · 3085 u · 4123965 · `ASI-000009` · 0 sin costo), arranque, `[huella del seed] updateSnapshots=missing → COMPARA (c20ba430-213)`, 55 PASS · 2 FAIL con los diffs (`purchase-orders`, `purchase-receipts`), `55 passed (15.0m)`, `2 failed`, y `[arnes] … restaurada y verificada: huella identica (316d06dec89e) en 230 tablas` |
| `%TEMP%\purchase-audit-fase2\t1237-visual-run1.json` | Resultado JSON de Playwright del run 1 (57 tests; `expected=55`, `unexpected=2`, `skipped=0`, `flaky=0`; `duration=902.123,589 ms`; por fichero y errores — base de §3.1) |
| `%TEMP%\purchase-audit-fase2\t1237-visual-update.log` | Update targeted: `3 passed (6.2m)`; `[1/3]` `setup`, `[2/3]` `purchase-orders`, `[3/3]` `purchase-receipts`; `updateSnapshots=changed → SELLA (c20ba430-213)`; `sellada (c20ba430-213) sobre 17 colecciones`; los 2 `is re-generated, writing actual`; `opening:apply` `ASI-000010`; restauración **`2c403fb9610d`** (230 tablas). (Sin JSON.) |
| `%TEMP%\purchase-audit-fase2\t1237-visual-rerun1.log`/`.json` | Rerun completo del gate: `57 passed (14.6m)`; `stats` expected=57, unexpected=0, skipped=0, flaky=0; `duration=877.251,489 ms`; `opening:apply` `ASI-000011`; huella `0860f55fadce` restaurada y verificada (230 tablas); slow file `forms-visual-regression.spec.ts` (8.6m) |
| `erp-frontend/test-results/forms-visual-regression-vi-23f3b-on-purchase-orders-new-form-chromium/` y `…-vi-76657--purchase-receipts-new-form-chromium/` | Artefactos de los 2 fallos: `error-context.md`, `test-failed-1.png`, `…-actual.png`, `…-expected.png`, `…-diff.png` (el diff resalta el bloque «COSTOS ESTIMADOS DE IMPORTACIÓN») |
| `%TEMP%\docs-t1237-list.json`, `docs-t1237-list.txt` | Inventario estático `--list --reporter=json`: 57 tests / 2 ficheros (`auth.setup.ts` 1, `forms-visual-regression.spec.ts` 56) |
| `%TEMP%\docs-t1237-run-analysis.*` | Derivado del JSON del run 1: totales, por fichero, fallos, píxeles/ratio, duraciones, más lentos |
| `%TEMP%\docs-t1237-encoding.log`, `docs-t1237-r1r2.log`, `docs-t1237-diff-check.log`, `docs-t1237-agents-figures.log` | Gates de la redacción T1237 (§3.5) |
| `erp-frontend/package.json` | Scripts `e2e:visual` (`playwright test e2e/forms-visual-regression.spec.ts --project=chromium --workers=1`), `e2e:visual:update` (`--update-snapshots`) y `e2e:baseline` (otro spec) |
| `erp-frontend/playwright.config.ts` | `snapshotPathTemplate`, `updateSnapshots`, `expect.toHaveScreenshot`, `workers: 1`, `retries`, `webServer`, `globalSetup`/`globalTeardown`, `projects` |
| `erp-frontend/e2e/forms-visual-regression.spec.ts` | El spec: `beforeAll` de huella del seed, `DIFF_TOLERANCE` (8000 en `delivery-orders`), 56 `toHaveScreenshot` |
| `erp-frontend/e2e/forms-screenshot.helper.ts` | `FORM_CASES` (56), `gotoForm`, `VISUAL_REFERENCE_TIME`, `freezeVolatileUi` |
| `erp-frontend/e2e/helpers/seed-fingerprint.ts` | `COLLECTIONS` (17), `computeSeedStamp`, `hashCounts`, `diffCounts`, `readStamp`/`writeStamp`, `STAMP_FILE` |
| `erp-frontend/e2e/screenshots/.seed-fingerprint.json` | Sello: `stamp` `c20ba430-213`, 17 conteos, `at 2026-12-23T22:21:52.405Z` (tras el update) |
| `erp-frontend/e2e/screenshots/*-form-after-win32.png` / `*-linux.png` | Baselines de regresión: 56 `-win32` (2 regenerados en T1237: `purchase-orders`, `purchase-receipts`), 53 `-linux` (3-dic; faltan 3 `production-*`) |
| `erp-frontend/e2e/auth.setup.ts`, `e2e/global-setup.ts`, `e2e/global-teardown.ts`, `e2e/harness/db-snapshot.mjs` | `setup` (1 test); volcado + huella antes y restauración verificada después |
| `erp-frontend/scripts/e2e-reset-db.mjs` y `e2e/harness/test-database-url.cjs` | Reset de `erp_test` si está sucia (`--if-dirty`) y derivación/guarda de la URL de test (nunca `erp_db`) |
| `erp-frontend/CHANGELOG.md` #156 | Entrada nueva (encima de #155): T1237 — run 1 55/2, triage de baselines obsoletos, update targeted, deuda de baselines Linux |
| `docs/plans/certificacion-integral-t1236.md` y `AUDIT.md` (fila T1236) | Cierre anterior: gate funcional 1.081/175, pasada única verde 1.020 PASS; antecedente directo |
| `docs/plans/certificacion-integral-t1236.md`, T1235, T1234, T1233, T1232, T1231 | Planes actualizados con bloque «Actualización T1237» (cabecera + §4) |
| `docs/plans/recorrido-humano-desde-cero.md` | **No se toca** en T1237 |
| `AUDIT.md` (fila T1237) y este plan | Ledger y detalle de la ronda |

**Fuera del repo / temporales:** `%TEMP%\purchase-audit-fase2\t1237-*` y `%TEMP%\docs-t1237-*`; no
se commitea ningún temporal. `erp-frontend/test-results/` es salida de Playwright (no versionada); el
root decide si la limpia tras el cierre.

---

## 6. Límites honestos

- **Sin cambios de producto ni de specs:** BE `733947e8`; FE `33d3577f` → `7ef89420`
  **sólo** por 2 PNG `-win32` regenerados + `.seed-fingerprint.json` re-sellado + `CHANGELOG.md`
  #156; sin `src/`, sin `e2e/*.ts`, sin schema, sin migración, sin configuración. La escritura en
  raíz es documental (este plan, fila T1237 de `AUDIT.md` y bloques «Actualización T1237» de
  T1236–T1231); `docs/plans/recorrido-humano-desde-cero.md` no se toca. `erp_db` y `erp_uat2` no se
  tocan.
- **Run 1: 55 PASS · 2 FAIL · 0 skipped · 0 flaky (57 tests; 15m02,1 s; `erp_test` `316d06dec89e`,
  230 tablas)**; los 2 fallos son **baselines `-win32` obsoletos** (`purchase-orders` 5.417 px;
  `purchase-receipts` 7.685 px; bloque «COSTOS ESTIMADOS DE IMPORTACIÓN» de T1216/T1217), no
  regresión ni seed. **Update targeted: 3 passed (6m14s; `erp_test` `2c403fb9610d`)** → 2 PNG
  nuevos + sello `at 2026-12-23T22:21:52.405Z` (`stamp` `c20ba430-213`). **Rerun completo: 57/57
  PASS · 0 FAIL · 0 skipped · 0 flaky (57 tests; 14m37,3 s; wrapper 14m38s; `erp_test`
  `0860f55fadce`, 230 tablas; `opening:apply` `ASI-000011`; huella `COMPARA (c20ba430-213)`;
  `T1237_VISUAL_RERUN1_EXIT=0`; slow file `forms-visual-regression.spec.ts` 8.6m).** Esfuerzo
  run 1 + update + rerun = 2.153,174 s ≈ 35m53,2 s; ventana 18:00:24 → 18:39:44 = 39m20s.
- **Deuda de baselines Linux:** **56 `-win32` vs 53 `-linux`**; las 53 `-linux` son del 3-dic
  (`d8af2925`), anteriores a T1216/T1217 (por lo que `purchase-orders`/`purchase-receipts` también
  fallarían en Linux), y faltan `production-orders`, `production-issues` y `production-receipts`.
  El job de CI `visual-regression` es Linux con `updateSnapshots: 'none'`; no regenerable en
  Windows. T1237 no regenera baselines Linux; el hueco queda declarado (§4 P1 #6).
- **La huella del seed es de conteos:** 17 colecciones, hash de 32 bits sobre `clave=valor`; un
  cambio de contenido que no mueva el conteo no se detecta. `projects` y `employees` sellan 0.
- **Alcance:** solo `forms-visual-regression.spec.ts` + su dependencia `setup`, en `chromium` de
  escritorio y contra baselines de Windows; no el gate funcional (1.081/175), ni `e2e:mobile`,
  `e2e:functional:all-browsers`, `e2e:ssr`, `e2e:perf`, Karma ni la suite backend de 197 `e2e-spec`.
  No crea documentos ni valida comportamiento: navega formularios nuevos y compara píxeles.
- **`erp_test`:** arrancó limpia (`tenants=1`, `branches=2`, `warehousesActivos=4`; sin reset),
  `prepare` en sync con **140 migraciones**, seed y `opening:apply` (run 1: `ASI-000009`, 18:01:35;
  update: `ASI-000010`, 18:17:42; 192 pares · 3085 u · 4123965 · 0 sin costo). Run 1
  snapshot/restauración **`316d06dec89e`** (1881 kB; 230 tablas); update **`2c403fb9610d`** (230
  tablas); rerun **`0860f55fadce`** (1881 kB; 230 tablas; `opening:apply` `ASI-000011`, 18:26:08).
- **On-prem:** **b.50/b.51** sin re-despliegue; **Docker Desktop detenido → no se arranca → health no
  verificable** (la última verificación es T1225). **Railway diferido** (`railway whoami`:
  `Unauthorized`); UAT `erp_uat2` no re-verificada.
- **Node v24.22.3** frente a `.nvmrc` 24.21.0 y `C:\Program Files\nodejs` v24.14.0; desviación
  declarada, no fallo.
- **`AGENTS.md`:** no cambia ninguna cifra (`e2e-spec` 197; Playwright 196 specs; gate funcional
  1.081/175; from-zero 22; `date-class-apariciones` 1768; `audit:agents-figures` 30/30); no se toca
  ni se añaden declaraciones.
- **Gates no corridos por esta redacción:** `audit:workflow-inputs`, `audit:encoding:self-test`,
  Karma, `e2e:functional`/`e2e:mobile`/`e2e:ssr`/`e2e:perf`, suites completas, pre-push y
  `ci:local` (los corre el root). Los `docs-t1237-*` son de la redacción, no sustituyen al cierre
  del root.

---

## 7. Placeholders y cierre

| Placeholder | Dónde | Significado / quién lo cierra |
|---|---|---|
| Run 1 + update + rerun (placeholder del run ya rellenado) | cabecera, §0, §1, §2.2, §3.1–§3.5, §4 (P0 #1 y Hallazgos), §5, §6; fila T1237 de `AUDIT.md`; bloques «Actualización T1237» | **Rellenado por `docs-t1237`**: run 1 **55 PASS · 2 FAIL · 0 skipped · 0 flaky** (15m02,1 s; `erp_test` `316d06dec89e`) → update targeted **3 passed** (6m14s; `erp_test` `2c403fb9610d`; `SELLA c20ba430-213`) → rerun **57/57 PASS · 0 FAIL · 0 skipped · 0 flaky** (14m37,3 s; `erp_test` `0860f55fadce`, 230 tablas) — **final 57/57** |
| `7ef89420` | cabecera, §0, §1, §2.1, §3.3, §4 (P0 #2 y Hallazgos), §6, §7; fila T1237 de `AUDIT.md`; bloques «Actualización T1237» | **Puesto**: commit FE de T1237 sobre `33d3577f` (4 ficheros: 2 PNG `-win32` + `.seed-fingerprint.json` + `CHANGELOG.md` #156; +27/−1 incluido binarios); árbol FE limpio; push FE en curso por el root |
| `1523096` | cabecera, §0, §4 (P0 #2), §7; fila T1237 de `AUDIT.md`; bloques «Actualización T1237» | **Puesto**: commit raíz de T1237 (plan + AUDIT + bloques; commit D + cierre) |
| cierre verificado (root) | cabecera, §0, §4 (P0 #2), §7; fila T1237 de `AUDIT.md`; bloques «Actualización T1237» | **Puesto**: `ci:local` **13 pasos en verde** (`root-push-t1237.log`), FE `7ef89420` (**Karma 5.802 SUCCESS**, bundle **158,6 / 2.361,7 kB**, 4 ficheros: 2 baselines `-win32` + sello + CHANGELOG #156; `root-fe-push-t1237.log`), backend `733947e8` (sin cambios; origin=deploy); gate visual **57/57 PASS** (rerun completo: 14m37,3 s; `t1237-visual-rerun1.log/.json`; `erp_test` `0860f55fadce`); run 1 55 PASS · 2 FAIL (baselines `-win32` obsoletos por el bloque de costos estimados T1216/T1217, no regresión) → update targeted 3 passed (6.2m; SELLA `c20ba430-213`; `2c403fb9610d`) → rerun **57/57**; **sin cambios de producto** (FE sólo 2 baselines win32 + sello + CHANGELOG #156; BE `733947e8`), on-prem **b.50/b.51** sin re-despliegue (Docker Desktop detenido → health no verificable), raíz `1523096`; **deuda Linux declarada**: 53 `-linux` del 3-dic (purchase-orders/receipts también obsoletas) y faltan `-linux` de production-orders/issues/receipts; UAT `erp_uat2` no re-verificada; **Railway diferido** (`whoami` Unauthorized); `e2e-spec` **197**; Playwright **196** specs; gate funcional **1.081 / 175**; gate visual **57 / 2**; from-zero **22**; `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**. |
| `733947e8` | cabecera, §0, §1, §2.1, §2.4, §4, §6; fila T1237 de `AUDIT.md`; bloques «Actualización T1237» | **Puesto**: `backend-erp` cierre T1234 (sin cambios en T1235–T1237; sin CHANGELOG BE nuevo) |
| `33d3577f` | cabecera, §0, §1, §2.1, §2.4, §4, §6; fila T1237 de `AUDIT.md`; bloques «Actualización T1237» | **Puesto**: `erp-frontend` base del run 1 (cierre T1236); no es el HEAD final: ver `7ef89420` |
| `93dec85` | cabecera | **Puesto**: raíz base de T1237 (cierre de hash y evidencia final de T1236); no es el HEAD final: ver `1523096` |
| `b.50/b.51` | cabecera, §0, §1, §2.4, §4, §6, §7; fila T1237 de `AUDIT.md`; bloques «Actualización T1237» | **Puesto**: on-prem sin re-despliegue; **health no verificable** (Docker Desktop detenido; no se arranca) |
| `c20ba430-213` | cabecera, §0, §2.2, §2.3, §3.2, §3.3, §4, §7; fila T1237 de `AUDIT.md`; bloques «Actualización T1237» | **Puesto**: huella del seed (17 colecciones); `stamp` idéntico antes y después del update; `at` `2026-12-23T22:21:52.405Z` tras re-sellar |
| Placeholder de la redacción | este plan | `docs-t1237` (task-177): redacta el plan, actualiza T1236/T1235/T1234/T1233/T1232/T1231, `AUDIT.md` y `erp-frontend/CHANGELOG.md` #156; **no toca** producto, specs, `AGENTS.md` ni el plan from-zero; **no commitea** |

**Cierre de la redacción:** `docs-t1237` (task-177) creó este plan, añadió «Actualización T1237» en
T1236/T1235/T1234/T1233/T1232/T1231 (cabecera + §4), la fila T1237 de `AUDIT.md` (2 celdas, CRLF
preservado, pipes escapados), `erp-frontend/CHANGELOG.md` #156 (con el resultado del rerun) y redactó
el triage + update targeted; rellenó el placeholder del run con run 1 55/2, update 3 passed y rerun
57/57; **no tocó** producto, `src/`, specs, `AGENTS.md` ni `docs/plans/recorrido-humano-desde-cero.md`;
**no commiteó**. El root commiteó FE en **`7ef89420`** (4 ficheros sobre `33d3577f`; push en curso).
Quedan por cerrar el root: `1523096` (commit raíz: este plan + `AUDIT.md` + bloques) y
**cierre verificado (root):** `ci:local` **13 pasos en verde** (`root-push-t1237.log`), FE `7ef89420` (**Karma 5.802 SUCCESS**, bundle **158,6 / 2.361,7 kB**, 4 ficheros: 2 baselines `-win32` + sello + CHANGELOG #156; `root-fe-push-t1237.log`), backend `733947e8` (sin cambios; origin=deploy); gate visual **57/57 PASS** (rerun completo: 14m37,3 s; `t1237-visual-rerun1.log/.json`; `erp_test` `0860f55fadce`); run 1 55 PASS · 2 FAIL (baselines `-win32` obsoletos por el bloque de costos estimados T1216/T1217, no regresión) → update targeted 3 passed (6.2m; SELLA `c20ba430-213`; `2c403fb9610d`) → rerun **57/57**; **sin cambios de producto** (FE sólo 2 baselines win32 + sello + CHANGELOG #156; BE `733947e8`), on-prem **b.50/b.51** sin re-despliegue (Docker Desktop detenido → health no verificable), raíz `1523096`; **deuda Linux declarada**: 53 `-linux` del 3-dic (purchase-orders/receipts también obsoletas) y faltan `-linux` de production-orders/issues/receipts; UAT `erp_uat2` no re-verificada; **Railway diferido** (`whoami` Unauthorized); `e2e-spec` **197**; Playwright **196** specs; gate funcional **1.081 / 175**; gate visual **57 / 2**; from-zero **22**; `date-class-apariciones` **1768**; `audit:agents-figures` **30/30**..
