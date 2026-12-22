# Guía de implementación — Configuración y parametrización del ERP

> Fecha: 2026-09-05 · Aplica a cualquier tenant nuevo o existente que se quiera dejar operativo.
> Objetivo: **orden canónico de configuración** para que, al usar el ERP, no aparezcan errores
> de "falta configurar o crear algo". Se apoya en el orden del seed (`seedTenantData`) y en el
> nuevo modelo de **contabilidad opcional por tenant** (`accountingEnabled`).
> Referencia técnica del flag: `docs/plans/plan-contabilidad-opcional.md`.

---

## 0. Lo primero: definir el perfil del cliente

| Perfil | Contabilidad | Qué necesita sí o sí |
|--------|--------------|----------------------|
| **A — Contabilidad completa** | `accountingEnabled = true` | Plan de cuentas → gestión y períodos → series → maestros → parametrización |
| **B — Solo comercial / inventario** | `accountingEnabled = false` | **NO** plan de cuentas, mappings ni períodos; **SÍ** gestión (año fiscal) para las series, maestros e impuestos |

El perfil se decide en el **alta del tenant** (panel superadmin → switch "Contabilización")
o después, en **Parametrización → Contabilidad** del tenant activo.

> Regla de oro: el flag es **progresivo**.
> - B → A: se habilita contabilidad y se ejecuta "Generar Plan de Cuentas" + gestión/períodos.
>   Los documentos anteriores no generan asientos retroactivos.
> - A → B: solo se permite si el tenant **no tiene asientos** (409 si los tiene).

---

## Fase 0 — Alta del tenant (panel superadmin)

| # | Paso | Dónde | Verificación |
|---|------|-------|--------------|
| 0.1 | Crear tenant: slug, nombre, plan (SHARED/DEDICATED), **país** (BO = plan oficial; otro país = plan universal), zona horaria, **switch contabilización**, usuario admin inicial | Panel superadmin (modal "Nuevo tenant") | Login con el usuario admin; `GET /tenants` lo lista |
| 0.2 | Completar **perfil fiscal de la empresa** (razón social, NIT, dirección, teléfono, logo…) — se usa en PDFs/facturas | Administración → Perfil de la empresa | `GET settings/company-profile` con datos |
| 0.3 | Verificar país/idioma/zona horaria/monedas | Administración → Parametrización | `GET /settings` |

> El alta por panel ejecuta el seed: moneda base, UoMs, sucursal PRIN, almacén ALM-01,
> grupo GEN, impuestos, condiciones de pago, lista LP-01, cliente/proveedor/artículo de
> prueba, la **gestión del año en curso con sus 12 períodos mensuales y las 31 series de
> numeración** (T132 en la semilla de la demo y **T253 en el alta del tenant**: hasta
> entonces un tenant creado desde el panel nacía sin gestión ni series y su primer
> documento respondía 400). **Con contabilidad activada** además siembra plan de cuentas
> + mappings + cuentas de mayor (incluidas las cuentas propias de sus indicadores de
> impuesto, T253). Con contabilidad desactivada **no** siembra el bloque
> contable (se genera luego), pero la gestión y las series **sí** (las series exigen gestión
> en ambos perfiles). La **tasa de cambio del día** no se siembra a propósito (§15 del seed):
> es el único paso manual del arranque y el Centro de configuración lo marca bloqueante.

---

## Perfil A — Con contabilidad (secuencia estricta)

> El orden importa: cada paso desbloquea el siguiente. Los errores típicos se listan al final.

### Paso A.1 — Habilitar contabilidad + generar el plan de cuentas
1. En **Parametrización → Contabilidad**, toggle "Habilitar contabilización" en ON.
2. Ejecutar **"Generar Plan de Cuentas"** (botón en el mismo bloque).
   - Crea el **plan estándar del país** (BO → plan boliviano; otro país → plan universal),
     los **mapeos contables por defecto** y las **cuentas de mayor asignadas a los maestros**
     (grupos, almacenes, artículos, matrices artículo-almacén y partners sin cuenta).
3. Verificación: el bloque muestra "Plan de cuentas generado — Bolivia (BO) · N cuentas ·
   mapeos configurados". En `/accounts` (Plan de Cuentas) se navega la jerarquía.

> ⚠️ Si no se genera el plan y se confirma un documento: la determinación de cuentas
> fallará ("no se encontró cuenta…") — es el error más común al arrancar con contabilidad.

### Paso A.2 — Gestión contable: año fiscal + períodos
> Desde **T132** el seed ya crea la gestión del año en curso con sus 12 períodos mensuales
> abiertos: este paso solo hace falta si se parte de un **núcleo vacío**
> (`npm run reset:core`), si la empresa usa otro rango (año fiscal no calendario) o si se
> quiere otra frecuencia de períodos.
1. Crear el **Año Fiscal / gestión** (código, nombre, rango de fechas): Finanzas → Años Fiscales
   (backend: `POST /fiscal-years`).
2. Generar los **períodos contables** de la gestión (mensual / trimestral / anual):
   botón en el detalle de la gestión (`POST /fiscal-years/:id/generate-periods`).
3. Verificación: la gestión lista sus períodos ACTIVOS; la fecha de cada documento debe caer
   en un período activo.

> ⚠️ Con contabilidad habilitada y ≥1 gestión, todo asiento exige un **período activo** que
> cubra la fecha del documento. Sin períodos generados → 409 «No existe un período contable
> activo que cubra la fecha…». Si aún no hay gestión → modo libre (sin exigencia de período).

> Opcional avanzado: asiento de **apertura** con arrastre de saldos del ejercicio anterior
> (`POST /fiscal-years/:id/generate-opening-entry`), solo si existe gestión previa contabilizada.

### Paso A.3 — Series de numeración (exigen la gestión)
> Desde **T132** el seed ya crea **las 26 series** ligadas a la gestión del año (con el
> catálogo canónico `DEFAULT_DOCUMENT_SERIES` y correlativo desde 1). Este paso es para el
> núcleo vacío, para numeraciones propias (prefijos/rangos de la empresa) o para añadir una
> **serie por sucursal**.
1. Crear la gestión (paso A.2) **antes** que las series: cada serie se liga a un año fiscal
   y su vigencia se deriva de la gestión.
2. Definir una **serie por tipo de documento** que la empresa emite: Administración → Series de
   numeración (26 tipos: 9 ventas, 10 compras, 5 inventario, 2 logística/producción).
3. Asignar la **serie por defecto por usuario** (pestaña Asignaciones).
4. Verificación: `GET /document-series/doc-types` lista los 26 tipos; al confirmar cualquier
   documento sin serie → 400 «Defina primero una serie de numeración para [TIPO]».

> ⚠️ **Toda la operación depende de este paso**: sin series no se puede registrar ningún
> documento (venta, compra, inventario). Es el primer "bloqueante" operativo real.

### Paso A.4 — Datos maestros comerciales (orden del seed)
Orden sugerido (coincide con `seedTenantData`):

| # | Maestro | Pantalla | Notas |
|---|---------|----------|-------|
| A.4.1 | **Sucursales** | Datos Maestros → Sucursales | Crear las reales; la sucursal principal con almacén por defecto |
| A.4.2 | **Almacenes** | Inventario → Almacenes | Con cuentas de mayor por defecto (si se crearon antes del plan, "Completar/regenerar" las asigna) |
| A.4.3 | **Monedas** | Tesorería → Monedas / Parametrización | Moneda base y secundaria definidas en Parametrización |
| A.4.4 | **Condiciones de pago** | Administración → Condiciones de Pago | Contado + crédito (15/30) si aplica |
| A.4.5 | **Indicadores de impuesto** | Administración → Indicadores de Impuesto | BO: IVA-13 / IVA-0 (necesarios para facturar aunque sea solo comercial) |
| A.4.6 | **Grupos de artículos** | Datos Maestros → Catálogo → Grupos de Artículos | Con cuentas de mayor (ingreso/costo/inventario) si hay contabilidad |
| A.4.7 | **Listas de precios** | Catálogo Comercial → Listas de Precio | Moneda + vigencia |
| A.4.8 | **Unidades de medida + conversiones** | Catálogo Comercial → UoM | Sobre todo si hay artículos por unidad/caja/kg |
| A.4.9 | **Partners** (clientes/proveedores) | Datos Maestros → Partners | Pestaña **Contabilidad**: cuentas CxC/CxP/anticipos (la generación del plan asigna las por defecto a los que no las tienen) |
| A.4.10 | **Artículos** | Inventario → Artículos | Precio/costo, impuesto, cuentas (pestaña Almacenes y cuentas / matriz artículo-almacén) |

> Opcionales según necesidad: empleados/vendedores, proyectos, dimensiones, motivos de
> devolución/NC, reglas de alertas y aprobaciones.

### Paso A.4b — Centros de costo, normas de reparto e informes (C1–C3)
1. **Configuración de Dimensiones** (`/settings/dimensions`, pestaña *Dimensiones*): ponga
   nombre visible y **habilite** los ejes que va a usar y marque **un solo** eje como
   **«Eje de centros de costo»** (el interruptor de la tarjeta). Si no marca ninguno, el ERP
   usa el eje que se llame «Centro de costo»/«Centros de Costo».
2. Pestaña *Centros de Costo*: cargue el maestro **en ese eje** (código + nombre). Es lo que
   alimenta los selectores de los documentos.
3. **Efecto medido**: en cuanto el eje de centros de costo tiene al menos un centro
   **activo**, toda línea que contabiliza (documentos comerciales, stock, producción,
   asientos manuales) solo acepta **códigos del maestro** —un código inventado responde
   **400** nombrando la línea y el eje—. Con el maestro **vacío** el eje sigue aceptando
   texto libre (una instalación que usa el eje para otra cosa no queda bloqueada).
4. Pestaña *Normas de Reparto*: reglas por porcentaje sobre los centros de costo del eje
   (la suma debe dar **100 %**). La norma se **captura por línea** en la grilla de **los 15
   formularios que contabilizan** (columna **«Norma reparto»** en ventas, compras, stock y
   producción) y al contabilizar el motor **expande la línea en una por centro de costo**
   con el importe prorrateado al céntimo (el **último tramo absorbe el resto**) y el código
   del centro en el eje de la norma.
5. **Dónde se lee**: `Reportes → Centros de costo` (`/reports/cost-centers`) trae las dos
   lecturas del mayor —**Costos por centro** (centro × cuenta, con cuántas líneas llegaron
   de una norma) y **Asientos con norma de reparto** (norma × centro)— con filtros de rango,
   eje, centro y norma, totales a la vista y **exportación CSV**; los totales **cuadran con
   el balance de comprobación** del mismo rango.
6. **Qué NO hace** (declarado): el reparto aplica **solo a las patas de resultados**
   (ingreso, costo, gasto) —una línea de inventario/CxC/IVA con norma capturada se
   contabiliza entera—, el **traspaso de stock** queda fuera, las normas capturadas en
   pedidos/cotizaciones no se heredan al documento que los copia y la **vista previa** del
   asiento no expande (la expansión es al contabilizar). El detector **R17** de
   `npm run audit:flows` avisa si un builder nuevo deja de transportar la norma al asiento.

### Paso A.4c — Dimensiones automáticas: proyecto + dimensiones 1..5 (v1, 2026-12-19)

Con los ejes habilitados y el maestro cargado (A.4b), automatice la asignación en la 4.ª pestaña
**Automatización** de **Configuración de Dimensiones** (`/settings/dimensions`):

1. **Reglas** (**«+ Nueva regla»**): elija **Documentos** (`Venta POS`, `Factura de venta`,
   `Factura de compra`), **Condiciones** (ítem, grupo/categoría, almacén, sucursal, socio,
   terminal POS, canal `POS`/`APP`, app externa; y `projectId` solo para reglas de dimensión),
   **Objetivo** (`Proyecto` o `Dimensión N`), **Valor** (código de centro activo del eje, código
   de proyecto activo o texto libre si el eje no tiene maestro), **Prioridad** (0..9999; **menor
   gana**; empate → menor `id`), **Vigencia desde/hasta** y **Activa**. Todas las condiciones se
   combinan con **Y**; gana la primera regla que casa. **Lo existente no se pisa** (capturado a
   mano o por «Relleno automático»).
2. **Obligatoriedad**: marque en la matriz **tipo de documento × objetivo** lo que no puede quedar
   vacío y guarde (`PUT /policies`). Si falta, el alta/confirmación responde **400** nombrando el
   objetivo y las líneas; no queda documento ni asiento. Deje una regla *catch-all* o un centro
   «por asignar» como **fallback**.
3. **Simulador**: pruebe casos reales (mostrador, APP, compra) **antes** de activar la
   obligatoriedad. Muestra por línea `projectCode`/`dimension1..5` con su **fuente**
   (`EXISTING`/`RULE`/`NONE`), la regla y los **faltantes** (`missing`); no escribe nada y **no**
   evalúa «Relleno automático».
4. **Dónde actúa**: **Venta POS** (todas sus rutas, divisa, delivery con canal `APP`/`POS`;
   offline al **sincronizar**), **Factura de venta** al confirmar (excepción
   `createFromMultiDelivery` con `isReserve='N'`) y **Factura de compra** al confirmar (el
   borrador no se autodimensiona). La **NC de venta** hereda `projectCode` y `dimension1..5` de la
   línea de la factura origen. El asiento lleva **proyecto en todas** las líneas y **dimensiones
   solo en cuentas de resultado**; la compra ahora sí las lleva.
5. **Auditoría**: `AuditLog` con `DIMENSION_RULE` (alta/cambio/borrado de reglas) y
   `DIMENSION_POLICY` (obligatoriedad), en **Administración → Acceso → Logs de auditoría**.
6. **Qué NO hace v1** (declarado): nada de pedidos, cotizaciones, entregas, recepciones,
   devoluciones, NC de compra, stock, producción, pagos, activos, landed costs, guías, ensamblaje,
   facturas de reserva ni consolidada; sin reparto automático, derivación entre ejes, backfill,
   `ruleId` por línea ni automatización en `update`/borradores.
7. **Guía completa**: [`guia-dimensiones-automaticas.md`](guia-dimensiones-automaticas.md)
   (paso a paso, ejemplos numéricos, errores típicos); diseño y límites en
   [`plan-dimensiones-automaticas.md`](../plans/plan-dimensiones-automaticas.md).

### Paso A.5 — Parametrización fina y usuarios

> **Cuentas**: qué cuenta va en cada campo, los tres orígenes y «Fijar Cuenta de Mayor según» están
> en [`guia-parametrizacion-cuentas.md`](guia-parametrizacion-cuentas.md). Cárguelas con esa guía
> delante: un mapeo en el sitio equivocado **cuadra y miente**.
| # | Paso | Dónde |
|---|------|-------|
| A.5.1 | Cuentas de **diferencia de cambio** (ganancia y pérdida) en **Mapeos contables** (roles `EXCHANGE_GAIN` y `EXCHANGE_LOSS`) + **diferencia de cambio automática en asientos manuales** (default OFF). Si faltan, el Centro de configuración enlaza a Mapeos contables | Mapeos contables (`/account-mappings`) / Parametrización → Contabilidad (toggle) |
| A.5.2 | Roles y permisos (ADMIN, FINANCIERA, LOGISTICA…) | Administración → Roles / Permisos |
| A.5.3 | Usuarios con sucursal/almacén por defecto y **serie por defecto por tipo** | Datos Maestros → Usuarios + Series → Asignaciones |
| A.5.4 | **Prueba end-to-end**: crear 1 documento por familia (venta, compra, stock) y validar que confirma y genera su asiento | Pantallas de documentos + Finanzas → Asientos Contables |
| A.5.5 | *(Opcional, solo si importa con gastos de importación)* **Cuenta de tránsito/clearing** por tipo de gasto (cuenta `ASSET`/`LIABILITY`, distinta de la de gasto) y luego **conciliar** en **Informes → Reportes → «Saldos de tránsito / clearing»** (T1212/T1215) | Tipos de Gasto de Importación (`/landed-cost-types`) + Reportes (`/reports/landed-cost-clearing`) |
| A.5.6 | *(Opcional, solo si quiere devengar costos estimados al recibir, en un pedido o desde una FCP directa)* **Cuenta de provisión de costos estimados** (`accrualAccountId`): primero cree en el plan una cuenta de **pasivo (`LIABILITY`)** activa, de detalle y no bloqueada (p. ej. «Provisión de costos estimados de importación»); luego configúrela en cada **tipo de gasto** que vaya a estimar (distinta de la cuenta de gasto y de la de tránsito/clearing). El orden importa: **cuenta de provisión → tipo con provisión → recepción con costos estimados (o PO / DRAFT con «Aplicar estimado») → PDE final**. Sin la cuenta en el tipo, el tipo no se ofrece en la recepción ni en el PO. (T1216 · T1217) | Plan de cuentas → Tipos de Gasto de Importación (`/landed-cost-types`) → Recepción de Compra / Pedido de Compra / Precio de Entrega → Informe de clearing (sección «Provisiones de costos estimados») |
| A.5.7 | *(Opcional, solo si quiere modo variación P&L y/o precargar líneas)* **Cuenta de variación P&L** (`varianceAccountId`): cree en el plan una cuenta **`EXPENSE` o `COST`** activa, de detalle y no bloqueada (p. ej. «Variación de costos de importación»), **distinta** de la cuenta de gasto, de la de tránsito/clearing y de la de provisión; configúrela en **todos** los tipos que use un mismo estimado (si la tiene solo alguno → **400** por política mixta; si ninguno → modo estándar T1216). Luego, si quiere sugerencias, defina la **plantilla** del tipo (`NONE`/`FIXED`/`PERCENT_VALUE` + valor); es solo precarga («Agregar costos sugeridos» en recepción y PO, no contabiliza). Para el **Pedido de Compra**, capture los costos estimados en el pedido (planificación, no contabiliza ni mueve stock): se copian como borrador editable a la recepción del pedido. Para **FCP directa**, «Copiar a → Precio de Entrega» → gastos estimados manuales → **«Aplicar estimado»** (sin traza a factura real). (T1217) | Plan de cuentas → Tipos de Gasto de Importación (cuenta de variación + plantilla) → Recepción / Pedido de Compra / Precio de Entrega → Precio de Entrega final → Informe de clearing (historial «Estimado vs real») |

### Checklist A (verificación final)
- [ ] Parametrización: contabilidad ON, país correcto, monedas, zona horaria.
- [ ] Plan de cuentas generado (N cuentas + mappings) y navegable en /accounts.
- [ ] Año fiscal con períodos generados (estado ACTIVO que cubre el año).
- [ ] Series creadas para los tipos que se usan + asignación por usuario.
- [ ] Perfil de empresa completo (NIT/razón social) — usado por PDFs/facturas.
- [ ] Sucursal principal + almacén por defecto asignados al usuario admin.
- [ ] Impuestos (IVA), condiciones de pago, lista de precios, UoMs creados.
- [ ] *(Opcional)* Eje de centros de costo marcado + su maestro cargado en Configuración de
      Dimensiones (si no se usa, no se marca y nada se valida).
- [ ] *(Opcional)* Reglas de **Dimensiones automáticas** probadas en el **Simulador** y, si se
      exige obligatoriedad, fallback (*catch-all* / centro «por asignar») configurado (paso A.4c).
- [ ] Prueba E2E: documento → asiento automático POSTED sin errores de cuentas.
- [ ] *(Opcional)* Si hay importación con clearing: tipos con cuenta de tránsito y, tras una FCP + PDE de
      prueba, la cuenta queda **Cuadrada** en **Reportes → «Saldos de tránsito / clearing»** (y 0 en el
      mayor); las cuentas de ajuste/ensamblaje/G2/extracto/conciliación/cobros-pagos/indicador/FX deben
      ser imputables, activas, no bloqueadas y de la naturaleza que exige el rol (T1215 E6–E14;
      `guia-parametrizacion-cuentas.md` §2.9).
- [ ] *(Opcional)* Si va a usar **costos estimados de importación (T1216 · T1217)**: existe una cuenta
      de **provisión** `LIABILITY` activa/de detalle/no bloqueada y cada tipo que se usará la tiene en
      `accrualAccountId` (distinta de gasto y clearing); una recepción de prueba con costos estimados
      confirmada deja un **PDE estimado** `APPLIED` (Dr Inventario/COGS · Cr Provisión) y el **PDE
      final** deja provisión 0, clearing 0 e Inventario/COGS al costo real (**modo estándar**), o
      deja el estimado **`SETTLED`**, el inventario/COGS al estimado y la diferencia en **variación
      P&L** (**modo variación**, con cuenta de variación `EXPENSE`/`COST` en **todos** los tipos del
      estimado); el informe de clearing muestra —y luego deja de mostrar en pendientes— la provisión
      y, en modo variación, la fila en **«Estimado vs real (regularizados)»**; **plantilla** y
      **costos estimados del Pedido de Compra** (que se copian a la recepción) configurados si se
      usan; **«Aplicar estimado»** probado desde una FCP directa si aplica (pasos A.5.6–A.5.7;
      cap. 07 §9.7).

---

## Perfil B — Solo comercial / inventario (sin contabilidad)

**Qué NO se hace** (el menú ya lo oculta con el flag en OFF):
- Plan de cuentas, mappings, cuentas de mayor (el motor no las pide).
- Períodos contables (no hay asientos; la validación de período nunca corre).
- Asientos Contables y Activos Fijos (ocultos en el menú; sus endpoints responderían 409
  si se invocan directo). **Extractos/Reconciliaciones SÍ están visibles** como control
  bancario (T12, 2026-09-05): el extracto se registra sin generar asientos y la
  conciliación matchea contra pagos/cobros; solo el ajuste de diferencia (asiento) queda
  bloqueado con mensaje claro.

**Qué SÍ se hace:**

| # | Paso | Dónde |
|---|------|-------|
| B.1 | Año Fiscal (gestión) — **sigue siendo necesario** porque las series exigen gestión | Finanzas → Años Fiscales (crear; **no hace falta generar períodos**) |
| B.2 | Series de numeración + asignación por usuario (igual que A.3) | Administración → Series de numeración |
| B.3 | Maestros comerciales: sucursales, almacenes, monedas, condiciones de pago, **indicadores de impuesto** (se factura igual), grupos de artículos, listas de precios, UoMs, partners, artículos | Igual que A.4 (sin la pestaña contable obligatoria) |
| B.4 | Parametrización: país, moneda, zona horaria, perfil de empresa, usuarios/roles | Igual que A.5.1–A.5.3 |
| B.5 | **Prueba E2E comercial**: factura de venta/compra y movimientos de stock confirman **sin** pedir cuentas ni períodos | Pantallas de documentos |
| B.6 | **Pagos**: cobros a clientes y pagos a proveedores se registran normal (saldo de partner actualizado; **sin asiento**) | Tesorería → Pagos Recibidos/Efectuados |
| B.7 | **Control bancario**: importar el extracto y **Registrar** (sin asientos), luego Reconciliaciones → auto/match manual contra pagos/cobros del período (sin cuentas contables) | Tesorería → Extractos Bancarios / Reconciliaciones |

### Checklist B (verificación final)
- [ ] Contabilidad OFF en Parametrización; menú sin Asientos/Plan de Cuentas/Activos Fijos; Extractos/Reconciliaciones visibles como control bancario.
- [ ] Año fiscal creado (basta la gestión; sin períodos) y series definidas.
- [ ] Impuestos/condiciones/precios/UoMs/almacenes/partners/artículos creados.
- [ ] Prueba E2E: documentos y pagos confirman sin errores de cuentas ni períodos.
- [ ] Si mañana se habilita contabilidad: generar plan → crear gestión/períodos → seguir (progresivo).

---

## Anexo A — Mapa del seed → pasos manuales

Lo que crea `seedTenantData` al alta (con contabilidad ON) y su equivalente manual para
cuando se parte de cero o se replica en un cliente real:

| # seed | Crea | Paso manual equivalente |
|--------|------|------------------------|
| 0 | Flag `accountingEnabled` (SystemSettings) | Parametrización → Contabilidad (toggle) |
| 1 | Moneda base (BOB/USD) | Parametrización → Moneda base / Tesorería → Monedas |
| 2 | UoMs (UNIDAD/CAJA/KG/LT/MTR) | Catálogo Comercial → UoM |
| 3 | Sucursal principal PRIN | Datos Maestros → Sucursales |
| 4 | Almacén principal ALM-01 (default de la sucursal) | Inventario → Almacenes |
| 5 | Grupo de artículos GEN | Grupos de Artículos |
| 6 | Indicadores de impuesto (BO: IVA-13/IVA-0) | Administración → Indicadores de Impuesto |
| 7 | Condiciones de pago (Contado/Crédito 15/30) | Administración → Condiciones de Pago |
| 8 | Lista de precios LP-01 | Catálogo Comercial → Listas de Precio |
| 9 | Cliente de prueba | Datos Maestros → Partners (CLIENTE) |
| 10 | Proveedor de prueba | Datos Maestros → Partners (PROVEEDOR) |
| 11 | Artículo de prueba (con impuesto/precios) | Inventario → Artículos |
| 12 | Matriz artículo-almacén | Artículo → Almacenes y cuentas |
| 13 (solo contabilidad) | Plan de cuentas + mappings + cuentas de mayor en maestros | Parametrización → Contabilidad → **Generar Plan de Cuentas** |
| 14 | **Gestión del año en curso + 12 períodos mensuales abiertos** y **las 26 series de numeración** (T132) | Finanzas → Años Fiscales (**Crear gestión** + *Generar períodos*) y Administración → **Series de numeración** (una por tipo, ligada a la gestión) |

> **Con contabilidad OFF** el paso 13 del seed se omite; la gestión (año fiscal) y las
> series **sí** las crea el seed igual (paso 14, T132) porque las series exigen gestión en
> ambos perfiles. Se siguen pudiendo crear/reemplazar por pantalla como en A.2/A.3.

> **Receta ejecutable del arranque (T104/T132).** Desde el **paso 14 (T132)** el seed deja la
> **estructura** lista: gestión del año en curso (en la zona horaria del tenant) con sus 12
> períodos mensuales y una serie activa por cada uno de los 26 tipos de documento. Lo que
> queda **manual y es intencional** es la **tasa de cambio del día** (el seed **no** crea tasas
> a propósito: ver `prisma/seed.ts` §15 — la cotización es dato del día y el guard
> `assertTodayExchangeRate` bloquea cualquier transacción sin ella). Antes de T132 el seed no
> creaba ninguna de las tres cosas y el primer documento fallaba con `400 Defina primero una
> serie de numeración…`: la secuencia completa (gestión + períodos + series + tasa) está
> automatizada en `backend-erp/scripts/flow-sweep.mjs` (paso 0), que sigue siendo la referencia
> de qué hace falta **como mínimo** para operar y la receta verificable
> (`node scripts/flow-sweep.mjs`).
> Ojo con el borde de fecha: el «hoy» del documento lo resuelve el backend con la zona del
> tenant (UTC−4 en Bolivia), que puede ser el día anterior al UTC — la tasa conviene
> registrarla por rango (`POST /exchange-rates/bulk`).

---

## Anexo B — Errores típicos → causa → solución

| Error al usar el ERP | Causa probable | Solución |
|----------------------|----------------|----------|
| 400 «Defina primero una serie de numeración para X» | Falta la serie del tipo X (o no cubre la fecha). Desde T132 el seed las crea para los 26 tipos: si aparece, se está ante un núcleo vacío, una gestión nueva sin series o una serie desactivada | Administración → Series de numeración (ligada a la gestión vigente) |
| 400 «No existe el tipo de cambio del día entre BOB y USD…» | Tenant con moneda secundaria sin la tasa **del día** (guard global impide registrar cobros/pagos y documentos) | Configuración → Tipos de cambio: registrar la tasa del día. El Centro de configuración lo marca como bloqueante |
| 400 «La cuenta bancaria no tiene una cuenta contable asociada» | Cuenta bancaria sin cuenta de mayor (perfil contable: posteo de extractos / auto-match de conciliación) | Bancos → Cuenta bancaria: vincular su cuenta contable. Ítem «Cuentas bancarias → cuenta contable» del Centro |
| 409 «No existe un período contable activo que cubra la fecha…» | Gestión sin períodos o documento fuera del rango | Generar períodos; ajustar fecha del documento |
| «No se encontró cuenta…» al confirmar | Plan no generado o cuenta sin asignar (artículo/grupo/mapping) | Generar plan de cuentas; revisar pestaña contable del maestro |
| 409 «La contabilización está deshabilitada…» | Operación contable en tenant sin contabilidad | Habilitar contabilidad (solo si el cliente la necesita) |
| Factura sin impuesto/IVA | Falta indicador de impuesto o no está en el artículo/partner | Administración → Indicadores de Impuesto + maestro del artículo |
| PDF sin razón social/NIT | Perfil de empresa incompleto | Administración → Perfil de la empresa |
| Usuario no ve documentos de su almacén | Restricción por almacén sin asignar sucursal/almacén al usuario | Usuarios → sucursal/almacén por defecto |
| Stock con costo cero / sin matriz | Artículo sin costo o sin matriz artículo-almacén | Costear el artículo; crear matriz (pestaña Almacenes y cuentas) |
| 400 al guardar un **indicador de impuesto** (cuenta de ventas/compras) | La cuenta de ventas debe ser pasivo (`LIABILITY`) y la de compras activo (`ASSET`); imputable, activa y no bloqueada (T1215 E13) | Corregir las cuentas del indicador en Indicadores de Impuesto; los exentos sin cuentas no se validan |
| 400 en **extracto, conciliación, cobro/pago a cuenta, ajuste de inventario, ensamblaje, G2 o diferencia de cambio** nombrando una cuenta | La cuenta capturada/configurada no es imputable, está inactiva/bloqueada, es de otra empresa o no tiene la naturaleza del rol (T1215 E6–E8/E10–E14) | El mensaje nombra el documento/línea/campo, la cuenta y el motivo; corregir la cuenta o el mapeo. Detalle: `guia-parametrizacion-cuentas.md` §2.9 y `ACCOUNTING_ENTRIES_GUIDE.md` §7.h |
| 400 al guardar un **tipo de gasto** por la **cuenta de provisión** (`accrualAccountId`) o al crear una **recepción con costos estimados** («El tipo de gasto X — Y no tiene cuenta de provisión de costos estimados configurada…») | La cuenta de provisión debe ser `LIABILITY` activa/de detalle/no bloqueada y distinta de la de gasto y de la de clearing; el tipo del estimado debe estar ACTIVE y tener `accrualAccountId` (T1216) | Cree/configuré la **Cuenta de provisión de costos estimados** en el tipo (paso A.5.6) o quite el costo estimado; el alta es atómica (no queda recepción ni stock). Detalle: `guia-parametrizacion-cuentas.md` §2.10 y `ACCOUNTING_ENTRIES_GUIDE.md` §7.i |
| 400 al guardar un **tipo de gasto** por la **cuenta de variación P&L** (`varianceAccountId`) o «Los tipos de un costo estimado deben usar la misma política de variación: …» al estimar | La cuenta de variación debe ser `EXPENSE`/`COST` activa/de detalle/no bloqueada y distinta de gasto, clearing y provisión; la política es homogénea: todos los tipos del estimado con variación o ninguno (T1217) | Cree/configuré la **Cuenta de variación P&L** en **todos** los tipos del estimado (paso A.5.7) o déjela vacía en todos (modo estándar); no hay política mixta. Detalle: `guia-parametrizacion-cuentas.md` §2.11 y `ACCOUNTING_ENTRIES_GUIDE.md` §7.j |
| 400 «La línea de gasto N está trazada a una factura real…» al pulsar **«Aplicar estimado»** (FCP directa/recepción) | El DRAFT tiene gastos traídos de facturas reales; un estimado no se vincula a facturas reales (T1217) | Quite la traza o use «Aplicar costeo»; cargue gastos estimados **manuales** en el DRAFT y luego «Aplicar estimado». Detalle: cap. 07 §9.7 |
| 400 «El Precio de Entrega estimado … ya fue regularizado por el PDE final …; anule primero el PDE final.» al anular un estimado | El estimado está `SETTLED` (modo variación, T1217) | Anule primero el **PDE final** en modo variación (devuelve el estimado a `APPLIED`) y luego el estimado; detalle: cap. 03 §2.8 y `ACCOUNTING_ENTRIES_GUIDE.md` §7.j.4 |
| 400 en el **Pedido de Compra** al guardar `estimatedCosts` (tipo sin provisión, inactivo, importe ≤ 0, más de 50) o en la **plantilla** del tipo (valor fuera de rango) | El pedido valida tipo ACTIVE con `accrualAccountId`, importe > 0 y cota 50 (T1217); la plantilla `FIXED` exige > 0 y ≤ 9.999.999.999,99 y `PERCENT_VALUE` > 0, ≤ 100 y ≤ 4 decimales | Corrija la línea del pedido (tipo/importe/cantidad) o la plantilla en **Tipos de Gasto de Importación** (o pase a `NONE`); detalle: `guia-parametrizacion-cuentas.md` §2.11 |

---

## Anexo C — Centro de configuración (validador automático) ✅ (2026-09-05)

El checklist manual se puede **verificar automáticamente** desde el sistema:

- **Pantalla:** Administración → **Centro de configuración** (`/setup`).
- **API:** `GET /setup/checklist` (permiso `settings:view`) — audita el tenant según su
  perfil y devuelve ítems agrupados con estado `OK` / `WARN` (revisar) / `MISSING` (falta)
  / `NOT_REQUIRED` (no aplica), detalle de qué falta y la **acción con ruta** a la pantalla
  que lo resuelve.

Qué valida (mismo orden que esta guía):

| Grupo | Ítems |
|-------|-------|
| Empresa | Perfil de la empresa (razón social + NIT); moneda base y secundaria en el catálogo; **tasa de cambio del día (requerido con moneda secundaria — bloquea registrar documentos si falta)** |
| Contabilidad *(perfil A)* | Plan de cuentas + mapeos generados; cuentas contables de los partners (recomendado); **cuentas bancarias → cuenta contable (requerido — posteo de extractos y auto-match)** |
| Gestión y series | Gestión (año fiscal) creada; períodos activos que cubren la fecha (solo perfil A); series por tipo de documento (26) |
| Maestros | Sucursales, almacenes (+ por defecto), impuestos (+ por defecto), condiciones de pago, listas de precios (+ por defecto), grupos de artículos, UoMs, partners, artículos |
| Usuarios y acceso | Sucursal/almacén por defecto del usuario |

- Perfil **comercial**: el plan de cuentas y los períodos aparecen como "No aplica"; la
  gestión y las series siguen siendo obligatorias (el validador lo refleja).
- El resumen muestra contadores y el número de **pasos bloqueantes pendientes**; cuando el
  tenant está listo, la pantalla lo indica y se puede hacer la prueba end-to-end del checklist.

> El validador es de solo lectura: cada ítem resuelve su acción en la pantalla de origen
> (Parametrización, Años Fiscales, Series, maestros…). El backend de cada módulo sigue
> siendo la autoridad final (400 serie, 409 período, 409 contabilidad deshabilitada).

### Mejoras 2026-09-05 (segunda iteración)

- **Mini-wizard "Resolver siguiente paso"** en `/setup`: botón en el encabezado que navega
  directo a la pantalla que resuelve el **primer pendiente bloqueante en orden de la guía**
  (MISSING required ordenado por `order`); al volver, la página re-verifica y avanza al
  siguiente. Convierte el checklist en un onboarding guiado paso a paso.
- **Vista agregada multi-tenant (superadmin)** — `GET /admin/setup-overview`
  (SuperAdminOnly + `admin:view`) + pantalla `/super-admin/setup-overview` (botón
  "Configuración de tenants" en el panel): audita **todos los tenants** con la misma lógica
  del checklist (perfil, `requiredPending` y la lista de pendientes bloqueantes con su
  etiqueta) para priorizar implementaciones y detectar clientes que no terminaron de
  configurar. El `SetupService` lee los settings **por tenant sin cache global** (evita el
  cache de `SettingsService`, que es de una sola entrada) vía `getChecklistForTenant`.

### Mejoras 2026-09-05 (tercera iteración)

- **Series por tipos en uso ("Documentos que usaré")** — en `/setup` se puede marcar qué
  tipos de documento usará el tenant (agrupados por familia: Ventas, Compras, Inventario,
  Logística/Producción; `GET/PUT /setup/doc-types`, guardado en SystemSettings
  `setupDocTypes`; default = los 26). El ítem **series** del checklist exige numeración
  **solo para los tipos habilitados** — un cliente que solo factura ventas ya no ve WARN por
  no tener serie de ensamblaje.
- **Aviso proactivo (badge)** — `GET /setup/status` (resumen liviano de bloqueantes) y
  badge **"N"** en el menú (grupo Administración) cuando hay pasos bloqueantes; se
  refresca al cargar/guardar settings y al volver del Centro de configuración.
- **Checks de consistencia (calidad)** — nuevos ítems recomendados (WARN) en el checklist:
  artículos inventariables sin costo y partners activos sin indicador de impuesto por
  defecto (la tasa del día pasó a bloqueante — ver cuarta iteración).
- **Cuentas de mayor por nivel de determinación (T1030)** — el nivel es del **ARTÍCULO**
  (pestaña «Almacenes y cuentas» de su ficha: Artículo, Grupo de artículos o Almacén) y
  **no hay nivel del tenant ni fallback**: el motor lee la cuenta de la fuente que declara
  el artículo y, si falta, responde 400 nombrando el artículo y el campo. Dos ítems del
  checklist lo enseñan antes de la primera venta: `itemAccountLevel` (artículos activos sin
  nivel — el documento que los use no contabiliza) y `determinationAccounts` (artículos
  inventariables sin cuenta de inventario/costo en la fuente de **su** nivel). Los hints de
  «Fijar Cuenta de Mayor según» se alinearon con ese comportamiento.

### Mejoras 2026-09-05 (cuarta iteración) — hallazgos del E2E F5.2

- **`exchangeRateToday` pasa a bloqueante (MISSING required)** — el guard global
  (`SystemExchangeRateGuard`) impide registrar documentos en tenants con moneda secundaria
  si falta la tasa **del día**; antes figuraba solo como WARN recomendado y el operador
  recibía el 400 «No existe el tipo de cambio del día…» sin aviso previo.
- **Nuevo ítem `bankAccounts` (perfil A)** — valida que cada cuenta bancaria **activa**
  tenga su cuenta contable: sin ella, el posteo de extractos y el auto-match de
  conciliación fallan con 400. Acción directa a Bancos.
- **Fix de ruta `GET /banks/accounts`** — quedaba sombreada por `GET /banks/:id`
  (Nest/Express matchean por orden de declaración) y devolvía 400; los selectores de cuenta
  bancaria de extractos/conciliaciones no cargaban. Rutas estáticas declaradas antes de
  `:id` + cubierto por el E2E F5.2.

---

## Anexo C.1 — Onboarding desde núcleo vacío (Centro de configuración) ✅ (2026-09-05)

Para partir de cero y dejar que el **Centro de configuración** guíe toda la
parametrización:

1. `npm run reset:core` en `backend-erp` — deja el tenant con **solo** `admin/admin123` y
   roles (sin cuentas, maestros, series, años fiscales ni settings): el Centro queda todo
   en rojo y guía el orden.
2. En `/setup`, botón **"Generar maestros base"** (wizard por país) o
   `POST /setup/base-masters`: crea los maestros técnicos (monedas, impuestos BO, UoMs,
   condiciones, grupo/lista por defecto, sucursal/almacén principal y return reasons) y
   asigna al ejecutor la sucursal/almacén por defecto (requisito del guard de sucursal).
3. Seguir el checklist: perfil → plan de cuentas → gestión + períodos → series por tipo →
   tasa del día → maestros comerciales → **Validación operativa** (confirmar 1 documento
   por familia: venta, compra, inventario, tesorería).
4. Alternativa por API reproducible: `npm run walkthrough:config` (hasta `requiredPending =
   0`; la validación por familia se hace con documentos reales).

Verificado local y en Railway (`{ok:22, warn:4, missing:0, requiredPending:0}`). Plan:
`docs/plans/plan-onboarding-centro.md`.

## Anexo D — Prueba end-to-end guiada (validación de arranque)

Cuando el checklist está completo (`requiredPending = 0`), el Centro de configuración lo
indica. Para cerrar el ciclo, ejecuta la **prueba end-to-end por familia** (crear y
**confirmar** 1 documento de cada tipo y validar el resultado):

1. **Ventas:** crear y confirmar una **Factura de Venta** con serie + cliente + artículo.
   - Validar: asiento automático POSTED (perfil contable) en Finanzas → Asientos; el saldo
     del cliente (estado de cuenta) y el stock disminuyen.
2. **Compras:** crear y confirmar una **Factura de Compra** (idealmente desde un pedido).
   - Validar: asiento POSTED (perfil contable), saldo del proveedor y stock/costo.
3. **Inventario:** confirmar una **Entrada de Mercadería** (o traspaso/ajuste) según el negocio.
   - Validar: kardex actualizado y (perfil contable) asiento de inventario.
4. **Pagos (ambos perfiles):** registrar un **Pago Recibido** del cliente y un **Pago
   Efectuado** al proveedor.
   - Validar: sin contabilidad → se registran sin asiento; con contabilidad → asiento del
     cobro/pago y saldo del banco/caja.
5. **Cierre:** verificar que **no aparecen errores** de los del Anexo B (400 serie,
   409 período, cuentas no encontradas) y que `/setup/checklist` sigue sin bloqueantes.

**Cierre de ejercicio (perfil contable, 2026-09-05):** al terminar la gestión —
1. Cerrar los períodos salvo el último (o dejar un período de ajuste) que cubra el 31/12.
2. Finanzas → Años Fiscales → detalle de la gestión → **"Generar asiento de cierre"**:
   pone en cero las cuentas de resultado y traslada el neto a Resultados Acumulados
   (Utilidad `3.1.3.02.001` / Pérdida `3.1.3.02.002`); idempotente; resultado 0 crea
   comprobación. Plan: `docs/plans/plan-cierre-ejercicio.md`.
   > **Actualización T1213 (2026-12-21):** esos códigos son el **default/legado** de las filas
   > `YEAR_CLOSING/RETAINED_EARNINGS` y `YEAR_CLOSING/ACCUMULATED_LOSS` de **Configuración → Mapeos
   > contables**; se puede configurar otra cuenta EQUITY. Ver `ACCOUNTING_ENTRIES_GUIDE.md` §7.f y
   > `guia-parametrizacion-cuentas.md` §2.6.
3. Cerrar el último período y la gestión. La **apertura** del año siguiente arrastra saldos
   sin duplicar el resultado.

> **Gate de go-live:** antes del corte (ver `docs/plans/runbook-go-live.md`), el checklist
> del tenant debe quedar con `requiredPending = 0` y la prueba E2E de arriba aprobada — el
> Centro de configuración es la evidencia objetiva de "configuración completa".
