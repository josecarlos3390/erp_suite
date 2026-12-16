# Plan — confianza, cumplimiento y escala del ERP

> **Origen.** Diagnóstico de cierre de la campaña UX + monetaria (T1075–T1100, 2026-12-09):
> estados medidos en ese momento — `backend-erp` `bd16a634` (origin = deploy), `erp-frontend`
> `051d68eb`, raíz `e1883ed`; suites verdes `e2e:functional` 964 casos (903 passed / 60 skipped,
> 1 spec desactualizada corregida), `e2e:mobile` 95 (89/6), `e2e:visual` 57/57, Karma 3 661,
> Jest backend 4 486. El ERP se parece a **SAP Business One / Odoo de mercado medio** con
> ingeniería por encima de la media; para «robusto consolidado» faltan **cumplimiento local,
> cierre financiero, planeación y operación**.
>
> **Regla del plan.** Ningún bloque se declara terminado sin su **criterio de aceptación medido**
> (comando + salida), y ningún criterio se satisface bajando aserciones, relajando gates o
> declarando «debería pasar».

---

## B0 — Confianza (0–90 días): que los números no mientan

**Objetivo:** ningún documento nuevo puede quedar mal valorizado, un cierre de mes se puede
bloquear y auditar, y la operación tiene red de seguridad.

| # | Frente | Alcance | Criterio de aceptación medible |
|---|---|---|---|
| B0.1 | **Documentos históricos con tasa 1** | Inventario medido de documentos persistidos con moneda extranjera y `exchangeRate = 1`; decisión de producto (revaluar, ajuste por diferencia de cambio o aceptar y documentar); herramienta de remedición con dry-run y auditoría. | Informe con **conteo por tipo/moneda/fecha** y suma de desvío en base; la decisión escrita en `docs/plans/`; si se revalúa, asiento de ajuste balanceado por documento y **0** documentos con tasa 1 tras la remedición. |
| B0.2 | **Selector de moneda en stock** | Las 4 pantallas de stock (entradas, salidas, ajustes, traspasos) exponen moneda/TC con el componente compartido; el backend ya soporta el documento extranjero y valora kardex en base. | Alta por UI de una entrada USD: documento con moneda/tasa de la fecha, kardex y `Stock.avgCost` en base (mismo importe que el E2E del backend), móvil 390 sin overflow y Karma/E2E verdes. |
| B0.3 | **Valorización de ensamblaje** | Decidir si el kit se valora en la moneda de cabecera usando la tasa del documento; ajustar el llamador del motor contable. | Ensamblaje USD con tasa 6,96: asiento y `unitCost` del kit en base = importe del documento × tasa; caso E2E API + documento; convención escrita. |
| B0.4 | **Cierres y bloqueo de fechas** | Verificar si existe periodo contable/fiscal con bloqueo; si falta, implementarlo (posteo, anulación y copia rechazan fechas cerradas con error accionable). | Intento de postear/anular/copiar en un mes cerrado ⇒ **400/409 con código** y mensaje; postear en abierto ⇒ 201; suite y E2E dirigidos verdes. |
| B0.5 | **Bitácora de negocio (audit trail)** | Registro de cambios por documento: estado, importes, moneda/tasa, quién y cuándo; consulta desde la ficha. | Crear → editar → confirmar → anular deja **4 eventos** consultables con usuario y valores antes/después; E2E de un flujo; sin `as any` y con índice/consulta acotada. |
| B0.6 | **Despliegue y operación** | Verificación viva por medición (`/health` con `prisma: up`, contrato de error con `requestId`, OpenAPI canónico igual al build local del mismo commit, huella de bundle, sonda `/login` 0 errores de consola); backups/DR y observabilidad mínima. | Informe de verificación con los cinco puntos y sus salidas; restauración de backup probada en una base desechable; alerta de health documentada. |

**Decisiones que requieren al usuario (antes de ejecutar):** (a) tasa 1 histórica: revaluar vs
ajuste vs aceptar; (b) si el ensamblaje debe valorizar en moneda del documento; (c) alcance y
prioridad de la facturación electrónica (B1.1) frente al resto.

---

## B1 — Cumplimiento local (3–6 meses): que un cliente boliviano pueda facturar y declarar

| # | Frente | Alcance | Criterio de aceptación medible |
|---|---|---|---|
| B1.1 | **Facturación electrónica (SIAT)** | Emisión, contingencia, anulación y reenvío; estado por documento; integración con la cola y reintentos idempotentes. | Factura emitida con CUFD/CUIS y código de recepción **aceptado**; contingencia probada; anulación con motivo válido; **0** documentos en estado ambiguo tras reintento. |
| B1.2 | **Libros y reportes fiscales** | Libro IVA compras/ventas, RC-IVA, retenciones sufridas y efectuadas, reportes municipales; cuadre contra contabilidad. | Reporte del mes cuadra **al centavo** con los asientos; caso con NC/ND/devolución/diferencia de cambio; gate de cuadre en un caso E2E. |
| B1.3 | **Tesorería y bancos** | Conciliación bancaria con extracto, programación de pagos, cobranza con aging/promesas; diferencias de conciliación como asiento. | Importar extracto → conciliar → cerrar: diferencia 0 o asiento propuesto; aging por moneda; E2E de un ciclo mensual. |
| B1.4 | **Seguridad y auditoría de acceso** | RBAC granular por módulo/acción, política de sesión, bitácora de accesos y acciones sensibles. | Un usuario sin rol no ve ni ejecuta la acción (**403** con código); bitácora con login/acciones; pruebas de aislamiento multi-tenant por tenantId. |
| B1.5 | **Rendimiento con volumen** | Datos sintéticos representativos (12 meses, N documentos), `k6` perfiles small/large, índices y paginación; cierre mensual medido. | Listados de 10k filas < 2 s p95; cierre mensual de 10k asientos < 5 min; sin consultas sin cota nuevas. |

---

## B2 — Escala y diferenciación (6–12 meses)

| # | Frente | Alcance | Criterio de aceptación medible |
|---|---|---|---|
| B2.1 | **MRP y capacidad** | Requerimientos por demanda/stock, explosión de BOM, capacidad finita por centro, reprogramación; rutas/operaciones. | Un pedido planifica componentes y capacidad con fechas factibles; escenario con cuello de botella y reprogramación; E2E de plan. |
| B2.2 | **Costos alternativos** | Estándar/FIFO evaluados junto a promedio, con revaluación y trazabilidad; impacto contable documentado. | Costo por método auditable por movimiento; revaluación genera asiento; comparación de métodos en un período de prueba. |
| B2.3 | **Precios avanzados** | Promociones, escalas por volumen, contratos por fecha, redondeos por moneda y trazabilidad del precio aplicado. | Caso E2E con lista + promoción + contrato; la línea explica «de dónde salió el precio» (lista, regla, tasa). |
| B2.4 | **Multi-compañía y consolidación** | Varias empresas por tenant con eliminaciones intercompany y reporte consolidado. | Dos empresas consolidan eliminando intercompany; cuadre al centavo con asientos base. |
| B2.5 | **BI y vistas guardadas** | Vistas/filtros por usuario, dashboards operativos y exportación; sin duplicar el motor de cálculo. | Un dashboard y una vista guardada por usuario con datos del motor; export reproducible. |
| B2.6 | **UDF y anexos transversales** | `LandedCost` en el índice UDF, cabecera con `customFields`, anexos donde falten; personalización sin código. | Censo `udf-index` sin déficit; E2E de UDF en landed cost; anexos en los documentos del flujo. |

---

## UAT integral desde cero (en ejecución, 2026-12-09)

Prueba de aceptación de negocio aprobada por el usuario: base limpia, configuración como humano por
el Centro de Configuración, transacciones reales y cuadratura. No sustituye a los gates: los
complementa con lo que el negocio espera.

| Fase | Estado | Evidencia |
|---|---|---|
| **F0 — entorno** | Cerrado | `erp_uat` creada (`db push` + `apply-manual-migrations` + `seed-min`); `erp_db` intacta con backup verificado en 209 tablas |
| **F1 — configuración** | Cerrado (`requiredPending=0`) | 318 cuentas + 83 mapeos, 2 gestiones/24 períodos, 3 tasas, 14 series, 2 almacenes, 4 socios, 6 artículos (lote/serie/UoM), stock inicial; 79 capturas + `CONFIG-UAT-F1.md` |
| **Fixes de F1** | Cerrado | 8 defectos hallados: stock inicial lote/serie, UoM delete/base, maestros idempotentes, comprador por defecto, nombre de lista, confirmación única, drop-zone, aviso obsoleto; `6fa690a4` + 4 commits frontend |
| **F2 — transacciones** | Cerrado | 36 cabeceras, 29 asientos (D=H 66 425,59), 32 movimientos; 10 defectos D-01…D-10 registrados |
| **F3 — cuadratura** | Cerrado | Replay limpio con los fixes: 90 puntos de cuadratura, 86 con 0,00 y 4 explicados al centavo; 13 defectos N-01…N-13 corregidos |
| **Aceptación final** | **GO** | Acta 2026-12-10: 23/23 defectos cerrados, GL D=H 67 995,20, ecuación OK, cierre/reopen y UI sin errores; condiciones N-14/N-15 corregidas y re-verificadas en UAT; gate final completo en verde (911/0/60 funcional, 89/0/6 móvil, 57/57 visual) y verificación local de release |
| **Retenciones y producción** | Cerrado | Extensión UAT: retenciones IT/RC-IVA con libro y reversa por NC; producción/ensamblaje con BOM, rutas y recursos; 8 defectos corregidos y re-verificados (51/51 API, 14/14 UI) |
| **Seguimientos menores** | Declarados | `-linux` baselines (workflow); decisión de reabrir OPR-1 para refrescar snapshot; despliegue real pendiente de facturación; B1/SIAT como siguiente fase |

Reglas de la campaña: nada destructivo contra `erp_db`; `erp_uat` es la base de trabajo; cada fase
cierra con evidencia y con los defectos registrados (repro + esperado vs real) para fix dirigido.

## Maestros y multi-moneda (2026-12-10)

| Ítem | Estado | Evidencia |
|---|---|---|
| **Lista en USD + documento en BOB** | Soportado y probado (motor E2E) + **traza visible** en la línea | `multi-currency-pricing.e2e-spec.ts` (100 USD × 6,96 = 696 BOB); frontend `ba5ccc9e` pinta «USD × TC = BOB» y tooltip |
| **Auditoría de maestros (P0/P1/P2)** | Cerrada la primera ola | Informe con `fichero:línea` (573 líneas) en `%TEMP%\maestros-audit\`; 2 P0 y 11 P1 priorizados |
| **P0 corregidos** | Sí | Vaciar campos en Artículo/Socio (`null` explícito, `ValidateWhenPresent`); `maxCommitment` fantasma oculto y deprecado |
| **P1 corregidos** | Sí | `Item.cost` escribible (referencia, sin pisar `Stock.avgCost`); `uomGroupId`/`currency` en artículo; lista especial del socio; cuentas FX y ventana de conciliación en Ajustes; `sourcePrice` exacto |
| **UX/limpieza** | Sí (primera ola) | Pestañas del socio envueltas a 1280, bloque SAP condicional, campos sin lector ocultos de UI (modelo intacto), `costingMethod` read-only |
| **Gate final de la ola** | Verde | funcional 909/0/60 (+1 spec desactualizada adaptada y re-corrida 14/14), móvil 89/0/6, visual 57/57, Karma 3.795, backend 375/4.575; verificación local de release completa |
| **Pendiente P2** | **Cerrado (2026-12-11)** | CRUD de **Marcas** (página + selector en artículo, `b36610d4`/`0a86cda5`); **`maxCommitment` retirado** con migración `20261211053000_drop_partner_max_commitment` aplicada y verificada; indicador fiscal por defecto preseleccionado; conversiones UoM visibles en la ficha. Se decidió **no** retirar las demás columnas sin lector (quedan ocultas y reservadas; evita migraciones de riesgo) |
| **Hallazgo de despliegue** | Crítico y declarado | El **frontend de producción** está vivo (`erp-frontend-gules.vercel.app`, mismo bundle `2A6EB289…`) pero el **backend de producción responde 404 `Application not found`** (Railway) y el CLI no tiene login válido ⇒ la app en producción está rota hasta redeployar el backend; sigue atado al bloqueo por facturación |

## Indicador de impuesto y cumplimiento fiscal (2026-12-11)

| Ítem | Estado | Evidencia |
|---|---|---|
| **Indicador resuelto y persistido** | Corregido | Motor único en **todas las rutas fiscales** (`5a03dd08`): línea → default del socio → artículo si `taxable` → `isDefault` del tenant; 400 `TAX_INDICATOR_REQUIRED` dentro de la transacción si no resuelve |
| **UI del indicador** | Corregido | `af0fc79c`: celda con indicador efectivo + insignia «auto», preselección, advertencia «Sin indicador (requerido)» y bloqueo de guardado fiscal; mensaje del 400 del backend |
| **Remediación histórica** | **Descartada por decisión del usuario** (2026-12-12) | Base de desarrollo recreable: no se remedia. `npm run tax:indicator:scan` queda como herramienta read-only; lo importante es que no vuelva a ocurrir (motor + bloqueo + UI ya corregidos) |
| **Semántica `taxable=false`** | **Cerrada** | `taxable=false` = no sujeto ⇒ indicador propio de tasa 0/exento, **nunca** el IVA por defecto; 400 `ITEM_TAXABLE_INDICATOR_MISMATCH` en el maestro y `TAX_INDICATOR_REQUIRED` en el documento; UI filtra/preselecciona exentos y bloquea; factura exenta verificada (FV-31, tax 0, asiento sin IVA) |
| **Gate final del fix fiscal** | Verde | Funcional **914 passed / 0 failed / 60 skipped** (exit 0), móvil **89/0/6** (exit 0), visual 57/57, Karma 3.868, backend 376/4.605, E2E fiscal 61; verificación local de release completa |
| **Gate final de exentos** | Verde | Funcional **914/0/60** y móvil **89/0/6** completos con `fed50062` + `7dc6c2b7`; arnés restaurado con huella idéntica en 209 tablas |

## UAT2 integral de empresa (desde cero, 2026-12-12)

Prueba de aceptación completa con el código actual: backup/restore probado, configuración desde cero,
operación de compras/ventas/inventario/producción/pagos, cuadratura y barrido de formularios.

| Fase | Estado | Evidencia |
|---|---|---|
| **F0 — backup/restore** | Cerrado | `erp_db` 209 tablas/3.032 filas, huella `b4598a11…`; dump 1.674.567 B; restore temporal **9,92 s** y estilo producción **17,63 s** con **huella idéntica**; runbook en `%TEMP%\uat2\f0\` |
| **F1 — configuración desde cero** | Cerrado (`requiredPending=0`) | `erp_uat2` (208 tablas), empresa UAT2, 2 sucursales/3 almacenes, 3 tasas, 33 series, 318 cuentas+83 mapeos, impuestos y retenciones, 9 artículos (lote/serie/servicio/exento/fabricado/kit/UoM), 4 socios, 242 ficheros de evidencia (167 capturas) |
| **F2 — operación completa** | Cerrado | Compras/ventas/inventario/producción/anticipos/multi-moneda/cierre sobre `erp_uat2`; defectos D1–D12 encontrados y corregidos (D1/D2/D3, N1/N2/N3) y verificados con replay limpio: 62 documentos, 54 asientos ΣD=ΣH 47.829,58 |
| **F3 — cuadratura y reportes** | Cerrado | Núcleo al centavo: D=H 47.829,56, reportable 46.397,60, ecuación 0,00, trial balance exacto; reportes con defectos (OBS-2, N-05, OBS-3, D8, D11, N-04, D6) corregidos y verificados en el replay final |
| **F4 — barrido de formularios** | Cerrado | 324 rutas (296/299 smoke OK) y 131 formularios (107 OK, 11 rozaduras, 1 defecto); N-F4-01 corregido; N-F4-02/03/04/05 declarados |
| **F5 — corrección y acta** | **GO de release** | `ACTA-UAT2` + addendums en `erp-frontend\test-results\uat2\acta\`; backend **`586277d4`** en **GO**: N-04 (salida al costo promedio, 400 al costo distinto, Revalorización), OBS-6 (FRC fiscal con IVA **según indicador**, exenta sin IVA, final documental) y P2 de anulación de recepción (restaura stock y costo promedio; GL=valoración=kardex) cerrados y verificados en vivo; restan solo P2/P3 declarados (D5, D7, D10, D12, D13, OBS-1, N-11, N-F4-02..05, `StockBatch.avgCost` en reversa de lote, campos `cancelledAt/cancelledById` de anulación simple) |

## P2 de la UAT2 — pagados (2026-12-13)

| Defecto | Estado |
|---|---|
| D5 bitácora producción/ensamblaje/ND + UPDATE | **Cerrado** (`fc245837`): CREATE/CONFIRM/UPDATE/CANCEL por familia, verificable por `/audit-logs` |
| D7 descuento de cabecera en factura desde FRC | **Cerrado** (`f77b3830`): final materializa descuento, sigue documental (0 asientos) |
| D12 libro de retenciones practicadas | **Cerrado** (`beb210cc` + UI `f40428f5`): endpoint con filtros, totales, CSV y `cuadraGl=true` contra GL |
| Lote en anulación + `cancelledAt/cancelledById` | **Cerrado** (`3e72da5c`): restaura `avgCost` del lote y sella quién/cuándo |
| OBS-1 confirmación de factura de venta | **Cerrado** (`86edbbbd`): `POST /sale-invoices/:id/confirm` idempotente; compra sigue DRAFT+aprobación |
| D13/D10 producción (costo/tiempo/merma; `operationId`) | **Cerrado** (`3b7960e0`): persiste costo real, tiempo real y merma valorizada; exige `operationId` |
| N-11 columna legacy `debitInBaseCurrency` | **Cerrado** (`069e3a9e`): espejo de la doble expresión |
| N-F4-02 a11y LUNA (switch/checkbox/inputs) | **Cerrado** (`c0f57de4`): axe 0 violaciones en las 3 pantallas; foco/teclado medidos |
| N-F4-03 anclas de devolución | **Cerrado** (`ca50a671`): INVOICE/ITEM_WINDOW/REASON con validaciones y permisos |
| N-F4-05 exportación en listados | **Cerrado parcial** (`c58f5e11`): CSV en 8 listados; resto pendiente al tocar cada pantalla |
| Baseline visual `/sales-returns/new` | **Regenerada** (`fc16ae00`), visual 57/57 |
| `StockBatch.avgCost` en reversa | **Declarado informativo**: consistente con kardex, no entra en GL/valoración |
| D12 UI / libro | **Cerrado** (`f40428f5`) |

> **Nota de vigencia (2026-12-16).** El «final documental» que citan OBS-6 y D7 (la factura final
> desde la FRC/FRV) **se retiró**: la FRC/FRV **es** la factura final del circuito con
> recepción/entrega y no se emite una FCP/FVE posterior. Los documentos legados de UAT2 (p. ej.
> `FCP-1`, `FCP-4`, `FVE-1`) quedan como históricos y no duplican stock/asiento/libros; producción
> nace limpia.

## Cierre de regresión (2026-12-13)

Huecos detectados después del GO y cerrados:

| Hueco | Estado |
|---|---|
| Gates completos no re-ejecutados con el código final | **Cerrado**: backend E2E **141 suites/865 tests** (flake de arnés del cron corregido `2a33eb2d`); funcional **913 + retest 41/0** (specs alineadas `060ca9b9`); móvil **91/0/6**; SSR **3/0** |
| Re-cuadratura F3 con el código final | **Cerrado**: **47/47 checks**, D=H 45.720,06, ecuación 0,00, IVA/FRC `cuadraGl=true`, inventario +30,31 explicado histórico, D12 cuadrado; sin defectos nuevos |
| Reproducibilidad esquema/seed | **Cerrado**: `db:recreate` determinista (2 corridas idénticas) y **seed idempotente** (`05c13cd1`; `PriceListItem` 408 desde la 1.ª pasada, script `seed:idempotency:check`) |
| Gate de ids del smoke ausente del pre-push | **Cerrado** (`4292886c`): hook con copia congelada y A/B; push rechazado con manifiesto roto |
| Release local tras los cambios | **Cerrado**: 12/12 API + 6/6 navegador; OpenAPI 704/946/427; contrato de error y login |

**Pendiente declarado (no bloqueante)**: multi-tenant/RBAC profundo, concurrencia, rendimiento/carga, seguridad, staging/despliegue, POS/tienda, paridad CI Linux (UTC/`-linux`), documentación de usuario y `e2e:visual`/`e2e:perf` en el último lote.

## Seguridad y trazabilidad (2026-12-13)

| Frente | Estado |
|---|---|
| **RBAC/multi-tenant** | **Cerrado** (`47ebcff0` + `c53eb04b`): censo RBAC que daba verde vacío corregido (18 handlers sin permiso), fail-open de 51 escrituras con permiso de lectura eliminado (52 decoradores), permiso mal declarado en `purchase-invoices` corregido, catálogo de permisos completo (26 módulos/19 acciones) y matriz E2E de aislamiento **15/15** (30 detalles/30 listados, escrituras ajenas 404, sucursal 403, RBAC 403, SUPERADMIN) |
| **Lote/serie en documentos consultados** | **Cerrado** (`3e85ff60` + `b1cfdc7f`): chip por línea y botón «Ver asignación (solo lectura)» en **19 formularios** (antes solo en alta); el detalle ya no descarta `batchId`/`serialNumberId`; la FRC conserva lote/serie de la recepción y las FRC existentes lo publican por fallback de lectura (REC-1/DEL-1/FRV-1/FRC-1 verificados en vivo); Karma **3.946** |

**Pendiente declarado**: concurrencia (cubierta por `concurrency-documents` y `delivery-reserve-concurrency`, sin hueco nuevo medido), staging/despliegue, paridad CI Linux, documentación de usuario y `e2e:visual`/`e2e:perf` del último lote.

## Documentación y cierre de formularios (2026-12-14)

| Frente | Estado |
|---|---|
| **Manual de Usuario** | **Entregado** (`docs/user-manual/`): 2 tomos, 13 capítulos, **186 capturas** verificadas contra UAT2; configuración/maestros, operación (ventas, compras, inventario, producción, tesorería, contabilidad/reportes) y administración; límites declarados |
| **Re-auditoría F4b** | **324/325 rutas** (smoke 0 fallos), 21 rutas N/C cubiertas, 13 ediciones; **1 N/C**: `/web-orders/:id` (sólo entran por la tienda) |
| **Activos Fijos** | **Corregido**: formulario/categoría guardan (`1e28cbbd`), `DELETE` con asiento ⇒ 409 y baja por `dispose` con asiento balanceado (`6f5a2902`); verificado en vivo (AF-000002 dado de baja, asiento 71 D=H 1.000) |
| **Baja de activos (UI)** | **Entregada** (`c51bddd2`): acción «Dar de baja» en listado/ficha, diálogo con fecha/importe/cuenta de efectivo/motivo, resumen y estados SOLD/SCRAPPED, «Ver baja»/«Ver asiento», errores guiados; verificado en vivo chatarra (asiento 78) y venta (asiento 79), Karma 3.989; docs 04/12 actualizadas; `AF-000007` ACTIVE para demo |
| **Pendientes no bloqueantes** | `/web-orders/:id` N/C; N-F4b-05 (401 cosmético super-admin); `GDR-1`/`BankReconciliation` DRAFT residuales de prueba; CSV de retenciones `,` vs `;`; producción/emisión/recibo/conteos/ensamblaje sin shell de lote/serie; exportación 8 listados; `document-copy-purchases` 7/14 preexistente por tasa; fecha «Adquisición» del listado de activos corrida un día (ficha bien); baja ofrecida solo a `ACTIVE` (no a `DEPRECIATED`) |

**Lectura para producción**: el ERP está en **GO técnico** (contable/fiscal/RBAC/inventario verificados), pero "sin bugs" no es una afirmación sostenible; antes de operar en real se recomienda **staging con `db:recreate` + replay**, **piloto acotado** con usuarios reales, y mantener el backlog declarado y el runbook de backup/restore a mano.

## Producción para clientes (2026-12-14)

Con las definiciones del usuario (sin facturación electrónica, 2 clientes, ambos modelos, infra local por ahora, datos de ejemplo):

| Frente | Estado |
|---|---|
| **Cliente A — multi-tenant** | **Validado extremo a extremo** sobre `erp_uat2`: alta desde consola super-admin, seed, operación completa (compra 1.130 y venta 226, 6 asientos D=H, stock 8@100), aislamiento real A↔UAT2 (0 filas cruzadas, 14/14 GET 404), backup 1,52 MB y restore en 21 s. Runbook en `docs/plans/runbook-cliente-a-multitenant.md`; defectos D1–D5/D7 corregidos (`7cf4e1d3`, `bf31d9db`) |
| **Cliente B — on-premise** | **Paquete Docker probado en local** (`deploy/on-premise/`): frontend nginx `:4300` + backend `:3200` + Postgres `:55432`; instalación 68 s, seed de ejemplo, FVE-1 por UI, backup 2 s / restore 50 s / update 89–209 s / reinicio; `TRUST_PROXY`; runbook `docs/plans/runbook-onpremise.md` y evidencia `EVIDENCIA-INSTALACION.md` |
| **Pendiente para go-live real** | TLS/dominio (cookies `Secure`), backup offsite y RTO con datos reales, carga/seguridad, importación de datos del cliente, contrato/SLA/soporte y capacitación; definir restore por tenant en multi-tenant (hoy full-instance; alternativa: BD dedicada por cliente) |
| **Limitaciones de los paquetes** | On-premise sin TLS probado, dump sin cifrar, `SEED_EXAMPLE=false` no ejercitado, restore selectivo no existe, empaquetado offline y Windows no probados; multi-tenant: el backup es de toda la instancia |

## Carga, seguridad y concurrencia (2026-12-14)

| Frente | Resultado |
|---|---|
| **Seguridad** | **P0 corregido**: escalada USER→ADMIN por `PUT /permissions` (3 capas). **P1 corregidos**: `?token=` en cualquier ruta, rol cacheado/sesiones al cambiar contraseña, SSRF por logo en PDF, SQL directo del Query Manager. Informe `docs/plans/informe-seguridad.md` |
| **Carga** | k6 small 5 VUs: 0 % errores; venta 4,62 req/s p95 **1,72 s** (SLA 1,5 s), p99 2,18 s; kardex 63,5 req/s p95 99 ms; aislamiento sin fuga. **Veredicto 2 clientes: condicional/marginal** (≤5 usuarios concurrentes); cuello: hot row `DocumentSeries` (hasta 5,27 s de espera), `lastActivityAt` por request, ~26,6 tx/request. Informe `docs/plans/informe-carga.md` |
| **Concurrencia** | **3 carreras P0/P1 corregidas** (`1c749551`): doble confirm de compra (2 asientos/2 movimientos/stock duplicado), doble confirm de salida, doble `apply-balance`; barrido de confirmaciones con lock + revalidación; **10 escenarios/13 invariantes en rojo → 0 fallos**; `lastActivityAt` máx. 1/min |
| **DocumentSeries + re-medición** | **Cerrado** (`0a563928`): numeración en autocommit (lock microsegundos, `nextNumber` atómico; huecos permitidos y auditados con `audit:series-gaps`), motor único y `DOC_TYPE_TABLE` completo (31 tipos); venta p95 **790→486 ms**, 5 VUs p95 1,34→0,51 s, 10 VUs p95 2,89→0,82 s y 20 VUs p99 1,90 s, **0 esperas de lock**; arreglado de paso el orden de locks de stock (`9c6f8b4e`, 3/15 deadlocks); veredicto **~10 usuarios concurrentes con holgura** (hasta ~20 con p95 ~1,7 s); cuello actual CPU de un proceso Node |
| **Pendiente antes de producción** | Política de credenciales y TLS ya cerradas; quedan: ACME real con dominio/DNS, `settings:view`/`users:view` (decisión de producto), dependencias (1 critical/8 high backend, 1/3 FE), dump cifrado/offsite, `apply-balance` vs `createOne` (mismo socio, facturas distintas), `production-issues/receipts.create`, `commission-settlements`, `medium`/`large`/multi-instancia/soak, importación de datos reales y despliegue productivo |

## Credenciales y TLS (2026-12-14)

| Frente | Estado |
|---|---|
| **Credenciales** | **P1 cerrados** (`ad9dd8be`, `c125d21a`; migración `20261214120000_p1_credentials_policy`): cambio obligatorio en primer acceso (403 `PASSWORD_CHANGE_REQUIRED`), política (mín. 10, 3 de 4 clases, no usuario/común/anterior; 400 `PASSWORD_POLICY_VIOLATION`), bloqueo 10 fallos→423 15 min, `JWT_SECRET` fuerte obligatorio en producción, USER por defecto mínimo; pantalla `/change-password`; verificado en vivo con tenant `cli-pwd` (limpiado) |
| **TLS on-premise** | **Implementado y probado** (`474ec3a2` + `deploy/on-premise/`): Caddy overlay (`internal`/`acme`), redirect 301, HSTS/CSP/Permissions-Policy, cookies `Secure`, backend no root, `/metrics`+`/api-json`+`/api-docs` cerrados en vhost público, secretos generados, `validate_env` 12/12; stack TLS aislado 8443/8080 con FVE-1/FVE-2 y PDF OK |
| **Verificación final on-premise** | **Verde** (`deploy/on-premise/EVIDENCIA-FINAL-ONPREM.md`): instalación limpia TLS con seed real y **cambio obligatorio en el primer acceso** (débil→400, fuerte→200, `admin123`→401, re-login, FVE-1 250,00, PDF, **0 errores de consola**), rate limit por IP real (429), lockout 423, update TLS 79 s (Caddy/CA intactos), backup/restore 77 s; **fix `8ed3ba95`**: el bootstrap ya no pide `/settings`/`/currencies` con `mustChangePassword` (Karma 4.013). Demo `:4300` `.b.4` (admin/admin123) y TLS `:8443` `.b.5` (`admin`/`OnPrem2026!Prueba`) |
| **Dependencias críticas/altas** | **Cerrado** (`5b3f883e`, `9f118429`): backend `npm audit --omit=dev` **1C/8H → 0/0** y frontend **1C/3H → 0/0**; dev 0C/0H (backend) y solo 3 altas dev de Storybook (frontend, fix major no aplicado); lock normalizado con npm del contenedor y Docker build OK en ambos; overrides mínimos (`effect 3.22.6`, `zod 4.6.7`, `vite`, `http-proxy-middleware`, `@modelcontextprotocol/server`) |
| **Pendiente** | ACME real (requiere dominio+DNS+80/443), proxy TLS externo, CSP nonce/hash, dump cifrado/offsite, `settings:view`/`users:view` (a decisión de producto), superadmin sin lockout, `apply-balance`/`production-issues`/comisiones, `medium`/`large`/multi-instancia/soak, moderadas dev-only, importación de datos reales y despliegue productivo de Cliente B |

## Batería funcional de cierre (2026-12-15)

| Frente | Resultado |
|---|---|
| **Método** | 3 tenants nuevos con seed (`bateria-pos`, `bateria-contab`, `bateria-proc`) + `bateria-aux` inactivo; camino de escritura por API y UI; 157 capturas; informes `erp-frontend/test-results/bateria-*/INFORME*.md` |
| **Ejercitado** | POS/caja (contado, mixto, descuento, arqueo, ticket, cierre UI), comisiones (planes, informe, liquidación, devengo), crédito (off/warn/block, override, aging), precios/descuentos; activos fijos (cronograma, depreciación, baja), saldos iniciales, FX, revaluación, IUE/RC-IVA, reportes; aprobaciones, alertas, UDF/reglas/automatización, compras desde solicitud y cotización, ventas desde cotización, guías, importación xlsx, consola superadmin |
| **Defectos** | 2 P0 + 24 P1 + 21 P2 + 15 P3 detectados; **corregidos** en `5ad1207d` (backend) y `e2776374` (frontend): FX seguro/idempotente, comisiones POSTED, IUE en moneda base, mayor sin solape, sucursal en apertura/reval, reporte de activos, kardex, POS anulable, importaciones idempotentes, alertas/WARN/automatización, aproximaciones UX/visual (alertas, h1, picker FX, comisiones, sesiones, precios, carga masiva, POS, fechas/labels, móvil) |
| **Diferido declarado** | NC POS del mismo día (la vía es la anulación, ya revierte cobros), WARN en todos los `createFrom*`, service requests sin tienda, apertura solo stock, IUE/RC-IVA declarativos sin arrastres, P2/P3 menores de producto, `e2e:visual` (no ejecutado; declarado) |
| **Pendiente** | Importación de datos reales, despliegue productivo (Railway/VM + dominio/TLS), ACME real, `settings:view`/`users:view`, dump cifrado/offsite, `medium`/`large`/soak, dependencias dev-only (Storybook 3 altas), superadmin sin lockout, `apply-balance`/`production-issues`/comisiones bordes |

## Re-verificación de la batería (2026-12-15)

| Frente | Resultado |
|---|---|
| **Método** | 3 tenants limpios (`reverif-pos` 9, `reverif-contab` 10, `reverif-proc` 11; `reverif-aux` 12 inactivo). Comercial: 3/3 P0/P1 PASS; contable: todos los fixes PASS; procesos: 15/19 PASS; sin regresiones imputables. Informes `erp-frontend/test-results/reverif-*/` |
| **Hallazgos nuevos** | **Backend** (`1444f96b`, 19/19 verde): ND-1 `branchId` string→int en `GET /journal-entries` (500), ND-2 anclaje `00:00Z` de asientos FX/activos vs día del tenant, O-1 sucursal en cabeceras de activos, D-N1 kardex de un día, D-N2 devengo+liquidación duplicados (409 simétrico), D-N3 reversa de asiento POSTED (`POST /journal-entries/:id/reverse` + alias PATCH), R-01/R-02 close/cancel con estado nuevo, R-03 `avisos` WARN de CONFIRM, R-04 reglas SAVE de pedido desde cotización |
| **Frontend** (`dcf291b9` + baseline `1135f548`) | D-10 vigencia del plan en día del tenant (+ no borrar `pct` al guardar), V-3/V-4 tablas y acciones visibles + indicador de scroll, OBS-01 resumen móvil, OBS-02 ayuda 61/61 y 46/46, D-17 textos/miga, **interceptor de `avisos` WARN**; Karma 4.093; `e2e:visual` 57/57 con baseline `transport-guides` regenerado |
| **Regresión E2E backend** (`5ad1207d`, `erp_test`) | **153 suites: 151 pass / 2 fail; 932 tests: 923 pass / 9 fail**, 1 h 21 min; los 2 fallos eran **preexistentes** (`mustChangePassword` en 2 specs de sucursales; fallan igual en `5b3f883e`) y se corrigieron en `ead377c7` (9/9) ⇒ **no regresión de la batería** |
| **Regresión E2E frontend** | `e2e:visual` **57/57** (baseline `transport-guides` regenerado, `1135f548`); `e2e:mobile` **91 passed / 0 failed / 6 skipped**; `e2e:functional` **885 pass / 9 fail / 60 skipped / 26 no ejecutados** — 4 causas: expectativas E2E por UI nueva, 3 specs que aprobaban con el mismo creador (T896), **deadlock real de onboarding de tenant vacío** (preexistente) y 1 flake de red. **Corregido**: `c6c7ed60` (fix onboarding + E2E 5/5) y `98d409c9` (specs actualizadas; **dirigido 39/39**; Karma 4.093) |
| **Re-corridas completas (T1175)** | **Backend** (`c6c7ed60`, 1 h 18): **154 suites — 153 pass / 1 fail; 937 tests — 930 pass / 7 fail**; único fallo `document-copy-purchases` 7/14 (`7.25` vs `6.96`) = **preexistente documentado** (CHANGELOG 79, 2026-12-13), no tocado por la batería. **Frontend funcional** (`98d409c9` + spec `1ad2d18f`, 1 h 08): **919 pass / 1 fail / 60 skip / 0 no ejecutados**; los 9 fallos previos verdes; único fallo `anulacion-composicion-factura-ui` = **carrera real de producto** (el `replaceState` del filtro con rebote de 350 ms cancela la navegación del nodo ANUV; 2/15 con instrumentación, compartida por 21 listados de `DocumentListBase`); spec endurecido (`1ad2d18f`, 17/17 y 15× verde), producto **sin arreglar** |
| **Cierre de los 2 rojos (T1176)** | **Backend `6b6bb002`** (solo arnés; producto intacto): `document-copy-purchases` 7/14 era el spec (Prisma compara `@db.Date` por día UTC; entre 20:00–24:00 de La Paz actualizaba la fila de mañana) → `tasaDelDia` usa `new Date(TODAY)`; **14/14** y verde con `TZ=UTC`/La Paz; relacionados 6 suites/34; 381/4.716. **Frontend `6aa7e277`** (producto, 21 listados): la escritura diferida de URL del filtro (350 ms) cancelaba una navegación iniciada antes → guarda en `DocumentListBase` (`getCurrentNavigation()===null` y path del listado); 4 unitarios, regresión E2E **4/4 rojo → ×15 verde**, archivo 18/18, relacionados **41 passed**; Karma **4.097**; build/audit verdes |
| **Pendiente declarado** | Guarda de URL solo cubre la escritura diferida (no filtros inmediatos/paginación/sucursal) y listados con `ListUrlSync` fuera de `DocumentListBase` (cuentas, artículos, socios, monedas, kardex, activos, BOM, tipos de cambio, estado de cuenta) conservan el patrón latente; **`e2e:functional` completa y E2E backend completa no re-ejecutadas** tras los dos fixes (dirigido: 14/14 + 6 suites/34; regresión ×15 + 41 relacionados; la última completa fue 930/937 y 919/920 con estos dos únicos fallos ya corregidos); R-04 en otras conversiones `createFrom*`, acción «reversar» en formulario, «El condición de pago» (`partners.service.ts:761`), D-14 y fallback F1 a decisión de producto, cobertura E2E de comisiones/importaciones, 60 skipped, `e2e:functional:all-browsers`/`e2e:ssr`/`e2e:perf` |

## Go-live y gate final (2026-12-16)

| Frente | Resultado |
|---|---|
| **Plan de go-live** | `docs/plans/plan-go-live-clientes-2026-12.md` (1.080 líneas): topología B on-premise / A multi-tenant, checklist go/no-go en 7 bloques con responsable, datos reales, backup/DR, seguridad de producción, staging, smoke de 18 casos, cutover/rollback, marcha blanca B→A, riesgos (17 + 20 diferidos), cronograma semana 1/2 |
| **Importación de datos** | `docs/plans/runbook-importacion-datos-clientes.md` (530 líneas): 8 plantillas reales, rutas `/bulk-upload/*`, límites, dry-run (solo socios), orden con dependencias, lo que NO tiene carga masiva (mapeos, aperturas contables/socios, empleados, bancos, series, usuarios), reconciliaciones y acta |
| **Seguridad on-premise** | Alias de diagnóstico bajo `/api/` (`/api/metrics`, `/api/api-json`, `/api/api-yaml`, `/api/api`) respondían **200**; corregido en `erp-frontend` `9c5f4cc6` (nginx `~*` + `^/api/...` antes de `/api/`; `/api-yaml` directo): 22 rutas + 47 bypass → 404, loopback 200, stacks demo/TLS actualizados; `README` §6.7 y plan actualizados |
| **Gate final** | **Backend E2E completa: 154/154 suites, 937/937 tests** (1 h 53 min, exit 0). **Funcional FE: 921 passed / 0 failed / 60 skipped / 0 did not run** (981 tests, 1 h 10 min, exit 0). **Visual: 57/57** (16 min, 0 diffs). Evidencia `%TEMP%\regresion-e2e3\`, `%TEMP%\regresion-fe3\`; §12 del plan completado |
| **Pendiente para el GO real** | 1) infraestructura productiva (B: servidor+dominio+DNS+ACME real; A: Railway/VM — Railway da 404); 2) datos reales (maestros; apertura no-stock = decisión; validación contador); 3) backup offsite + cifrado + restore con datos reales + RTO/RPO; 4) secretos/config de producción (rotar JWT/BD, superadmin, `SEED_EXAMPLE=false`, dominio/URL/CORS); 5) smoke productivo en staging + actas/firmas. **Operación diaria**: cargar la tasa USD→BOB del día (el guard redirige a `/exchange-rates` si falta) |

## Métricas de éxito (cuadro de mando)

- **Exactitud:** documentos con tasa incorrecta = 0; cuadre de reportes fiscales al centavo.
- **Cobertura:** `e2e:functional`/`mobile`/`visual` completos verdes en cada release; Karma y Jest sin
  regresiones.
- **Operación:** `/health` con `prisma: up` y OpenAPI canónico verificado por release; restauración de
  backup probada; p95 de listados y cierre dentro de presupuesto.
- **Cumplimiento:** facturas electrónicas aceptadas y libros cuadrados por período.
- **Deuda declarada:** cada bloque cierra con su `AUDIT.md` (`T####`) y su entrada de `CHANGELOG`.

## Decisiones del usuario (2026-12-09)

1. **B0.1 — tasa 1 histórica:** se implementa la recomendación **inventario + ajuste único auditado**,
   aunque los datos actuales sean de desarrollo y se puedan recrear: el **mecanismo** (detección con
   dry-run y asiento de ajuste idempotente) queda para el futuro.
2. **B0.3 — ensamblaje:** se valoriza en la **moneda de cabecera del documento** con su tasa, dejando
   el kardex/`Stock.avgCost` en base.
3. **B0.6 — despliegue:** Railway/Vercel **sigue bloqueado por facturación**; se mantiene así y la
   verificación viva queda pendiente hasta que se resuelva. La verificación equivalente se hará contra
   el **build local del mismo commit** (health, OpenAPI canónico, contrato de error, bundle, `/login`).

## Estado de ejecución (2026-12-09)

| Ítem | Estado | Evidencia |
|---|---|---|
| B0.2 Moneda en stock | Cerrado | `erp-frontend 167d34c9`; E2E por pantalla; kardex en base |
| B0.4 Cierres | Cerrado | `backend-erp 1c9e0e3d` + `15d2282c`; códigos de período; reapertura con fecha de reversa |
| B0.5 Bitácora | Cerrado (MVP) | `CONFIRM` en 6 familias; 4 eventos; tope de `limit`; UI «Historial» (`5877dacc`) |
| B0.3 Ensamblaje | Cerrado | valorización en moneda del documento; kardex en base; E2E 6/6 |
| B0.1 Remedición tasa 1 | En ejecución | inventario/dry-run + ajuste auditado idempotente |
| B0.6 Despliegue | Bloqueado por facturación | declarado; se mantiene el bloqueo |

## Riesgos y mitigaciones

1. **Sobre-ingeniería de gates** → mantener los gates existentes, medir su costo y no añadir uno nuevo
   sin un defecto real que lo justifique.
2. **Alcance SIAT incierto** → hacer primero el «camino feliz + contingencia + reintento idempotente»,
   con catálogo de estados, y ampliar por iteración.
3. **Remedición histórica mal hecha** → dry-run obligatorio, asiento balanceado por documento y
   aprobación del usuario antes de aplicar.
4. **Despliegue bloqueado** (Railway/Vercel) → separar «release» de «operación»: verificar el build
   local del mismo commit y dejar la verificación viva como criterio de go-live.
