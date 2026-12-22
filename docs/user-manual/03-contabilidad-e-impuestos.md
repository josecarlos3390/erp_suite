# 03 — Contabilidad e impuestos

**Objetivo:** configurar el plan de cuentas, los mapeos que usa el motor contable, los impuestos y retenciones, y entender cómo se registra la diferencia de cambio.

**Requisitos:** contabilidad habilitada en la empresa (ver más abajo) y usuario con permisos de contabilidad. En UAT2 el usuario `admin` tiene acceso total; el perfil de la empresa es **Contabilidad completa · País BO**.

**Permisos usados:** `accounts`, `account-mappings`, `tax-indicators`, `withholding-taxes`, `journal-entries`, `settings`, `fiscal-years`.

> **Cómo saber si la contabilidad está activa:** en **Administración → Configuración → Parametrización**, sección **CONTABILIDAD**, el interruptor **«Habilitar contabilización»** está encendido. En UAT2 está activo y el sistema tiene asientos generados, por lo que **no se puede apagar** desde la interfaz (el propio formulario lo explica).

---

## 1. Plan de cuentas

**Ruta:** `Finanzas → Plan de Cuentas` (URL `/accounts`).

Es el catálogo contable, con soporte para **5 niveles jerárquicos**. El listado muestra **Código**, **Nombre**, **Tipo**, **Naturaleza**, **Nivel**, **Moneda**, **Saldo**, **Estado** y acciones, con dos vistas: **Lista** y **Árbol**.

- **Filtros:** **Tipo** (Activo, Pasivo, Patrimonio, Ingreso, Costo, Gasto, Cuenta de Orden Activo/Pasivo), **Naturaleza** (Deudor/Acreedor) y **Nivel** (1 a 5).
- **Incluir borradores / Suma asientos DRAFT a los saldos (proyección):** permiten ver los saldos con los asientos en borrador incluidos.
- **Exportar:** descarga el plan de cuentas.
- Las **cuentas bloqueadas** no permiten asientos manuales (lo indica el texto de la pantalla).

En UAT2 el plan está generado con la **plantilla Bolivia (BO)** y tiene **319 cuentas**.

![Plan de cuentas](img/36-plan-cuentas.png)

### Crear una cuenta

1. Pulse **+ Nueva Cuenta**.
2. Complete **Código** (respete la máscara jerárquica: `1`, `1.1`, `1.1.1`, `1.1.1.01`, `1.1.1.01.001`), **Nombre**, **Tipo**, **Naturaleza**, **Nivel** y **Moneda**.
3. Indique si la cuenta admite movimientos y si está activa.
4. Guarde.

> **Regla práctica:** las cuentas de **último nivel** son las que se usan en asientos y en las asociaciones (cuentas de artículos, partners, impuestos). Las cuentas de mayor (niveles superiores) solo agrupan.

### Errores típicos

| Síntoma | Causa | Solución |
|---------|-------|----------|
| Al elegir una cuenta no aparece en un selector | La cuenta no es de último nivel, está inactiva o tiene movimientos. | Revisar el nivel y el estado de la cuenta. |
| «La cuenta ya tiene movimientos» al intentar desactivarla o editarla | La cuenta está usada en asientos. | Crear una cuenta nueva y dejar la anterior como histórica. |
| Saldos que no cuadran | Hay asientos en borrador y no se marcó **Incluir borradores**. | Activar el filtro o contabilizar los borradores. |

---

## 2. Mapeos contables (determinación de cuentas)

**Ruta:** `Finanzas → Mapeos Contables` (URL `/account-mappings`).

Aquí se define **qué cuenta usa cada concepto** al confirmar documentos. La pantalla tiene pestañas por familia: **Ventas**, **Compras**, **Inventario**, **General**, **Recursos** y **Asignación WIP**, y acciones **Asignar Cuentas a Maestros** y **Restaurar Defaults**.

![Mapeos contables](img/37-mapeos-contables.png)

### 2.1 «¿De dónde sale esta cuenta?»

Herramienta de consulta: elija un **Artículo** y un **Rol contable** (Inventario, Costo de ventas, Ingreso por venta, Compra / gasto, Diferencia de precio, Devolución de venta/compra, Reparto / asignación, Producción en proceso, Variación de producción, Merma / desperdicio, **Diferencia de cambio**, Crédito de venta/compra, Mercancía recibida no facturada, Contrapartida de entrada/salida, Revalorización aumento/disminución, Descuento de venta/compra) y opcionalmente un **Almacén**. El sistema muestra la cuenta que usaría y la **cascada completa**, de lo más específico a lo más general.

### 2.2 Cómo se asocian las cuentas

1. Elija la pestaña de la familia (por ejemplo **Ventas**).
2. Localice el concepto (por ejemplo **Ingresos por Ventas**, **Cuentas por Cobrar**, **Descuento Ventas**).
3. Asigne la cuenta de mayor correspondiente. Cada concepto muestra su código interno y la cuenta actual (por ejemplo `SALES_REVENUE → 4.1.1.01.001 Ventas de Mercaderías`).
4. Guarde los cambios. Para volver a la configuración de fábrica use **Restaurar Defaults**.

> **Niveles de determinación.** Las cuentas también pueden definirse en los maestros (**Artículo**, **Grupo de Artículos**, **Almacén**) según el nivel que declare cada artículo (ver capítulo 4, pestaña «Almacenes y cuentas»). El motor lee la cuenta desde la fuente que declare el artículo y, si no encuentra, cae al mapeo.

**En UAT2:** plan generado con **319 cuentas y 83 mapeos** (lo reporta el Centro de configuración).

### 2.3 Cuentas que **no** se configuran en Mapeos contables

Mapeos contables es solo **una** de las fuentes. El mapa completo de «de dónde sale cada cuenta» de
los asientos automáticos está en [`guia-parametrizacion-cuentas.md`](../guides/guia-parametrizacion-cuentas.md)
**§9** (33 familias, con débito, crédito, fuente y fallback). Las otras fuentes:

- **Artículo** (inventario, COGS, ingreso, compras, devoluciones, contrapartidas, WIP, merma,
  revalorización, descuentos…): en la ficha del artículo y su **«Fijar Cuenta de Mayor según»**
  (artículo/grupo/almacén); el mapeo **no** es respaldo en una línea de artículo.
- **Socio** (CxC, CxP, anticipos) y **variantes por moneda**: en la ficha del socio → mapeo como
  respaldo.
- **Indicador de impuesto** (IVA débito/crédito): en el indicador → mapeo como respaldo.
- **Cuenta de tránsito / clearing de gastos de importación (T1212)**: en **Compras → Precios de
  Entrega → Tipos de Gasto**, campo **«Cuenta de tránsito / clearing (opcional)»** (cuenta de
  balance `ASSET`/`LIABILITY`, de detalle, distinta de la cuenta de gasto del tipo). Si se configura,
  la FCP/FRC del gasto de servicio debita clearing, el PDE lo acredita y la NC/devolución de servicio
  también lo usa; sin configurarla, el comportamiento es el actual. Detalle:
  [cap. 07 §9.6](07-compras.md#96-cuenta-de-tránsito--clearing-del-gasto-de-importación-t1212) y
  [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) §7.e.
- **Cuenta de provisión de costos estimados de importación (T1216)**: en el mismo maestro de
  **Tipos de Gasto de Importación**, campo **«Cuenta de provisión de costos estimados (opcional)»**:
  una cuenta de **pasivo (`LIABILITY`)**, activa, de detalle, no bloqueada y **distinta** de la
  cuenta de gasto y de la de tránsito/clearing. Si se define, el tipo puede usarse en los costos
  estimados capturados en la **Recepción de Compra**: al confirmar se devenga **Dr Inventario/COGS ·
  Cr Provisión** y el PDE final la regulariza. Sin ella, el tipo no se ofrece para estimados. Ver
  **§2.8** y [cap. 07 §9.7](07-compras.md#97-costos-estimados-de-importación-provisión-pde-final-variación-pl-plantillas-y-pedido-de-compra-t1216--t1217).
- **Apertura y cierre de ejercicio (T1213, E1/E2)**: las 5 filas de **Apertura / Saldos Iniciales**
  (`OPENING_BALANCE`) y **Cierre de Ejercicio** (`YEAR_CLOSING`) de la pestaña **General** —cuentas
  de patrimonio `EQUITY`— con fallback legado por código; ver **§2.4**. Ya **no** son códigos fijos.
- **Cuentas de maestros** (banco, categorías de activo, tipos de retención, tipos de gasto,
  indicadores de impuesto, socios, recursos): la tarjeta de **cobertura** (§2.5) muestra cuáles
  faltan y con qué criterio. Desde **T1214** los maestros principales (categorías de activo, cuentas
  bancarias, tipos de retención y la contrapartida del alta de activo) **validan la cuenta al
  guardar** (existe, activa, no bloqueada, de detalle, naturaleza esperada) y el asiento manual
  valida sus líneas; ver **§2.6**. Los huecos **E6–E8/E10–E17** (incluido el **reporte de saldo de clearing**)
  se resolvieron en **T1215**, y la **provisión estimada** de importación se implementó en su
  primera versión en **T1216** (§2.8).

### 2.4 Apertura de saldos y cierre de ejercicio: dónde se configuran (T1213)

Las últimas cuentas que eran **fijas** en el motor ya se configuran como **Mapeos contables**. Están
en la pestaña **General** de **Configuración → Mapeos contables** (`/account-mappings`), en los
documentos **Apertura / Saldos Iniciales** y **Cierre de Ejercicio**:

| Documento | Rol | Qué cuenta es | Cuenta por defecto (y legada) |
|---|---|---|---|
| **Apertura / Saldos Iniciales** (`OPENING_BALANCE`) | Saldos iniciales de inventario | contrapartida **Cr** de la carga de saldos iniciales de inventario | `3.1.4.01.001` Saldos Iniciales |
| **Apertura / Saldos Iniciales** | Utilidad / resultado acumulado | resultado **> 0** (Cr) de la apertura de ejercicio; si hay pérdida y no hay cuenta de pérdida, **fallback** (Dr) | `3.1.3.02.001` Utilidad Acumulada |
| **Apertura / Saldos Iniciales** | Pérdida acumulada | resultado **< 0** (Dr) de la apertura de ejercicio | `3.1.3.02.002` Pérdida Acumulada |
| **Cierre de Ejercicio** (`YEAR_CLOSING`) | Utilidad / resultado acumulado | **Cr** del cierre (ganancia); se exige siempre, también con resultado 0 | `3.1.3.02.001` Utilidad Acumulada |
| **Cierre de Ejercicio** | Pérdida acumulada | **Dr** del cierre (pérdida) | `3.1.3.02.002` Pérdida Acumulada |

**Cómo se elige la cuenta:** primero manda el **mapeo activo** de la fila; si no hay fila activa
(no existe o está desactivada), el motor usa la cuenta del **código legado** de la tabla
(compatibilidad con empresas ya configuradas); si tampoco existe, responde **400** con un mensaje
que nombra la fila, el código legado y **Configuración → Mapeos contables**. La cuenta debe ser
**patrimonio (`EQUITY`)**, estar **activa**, **no bloqueada** y ser **de detalle**.

- **Empresa existente:** si no tiene las 5 filas, sigue funcionando con los códigos legados; la
  cobertura las muestra como **«Con cuenta legada»**. Puede crear la fila a mano en **General**
  (los 5 roles aparecen como placeholder), o correr **Generar maestros base** / `ensure-defaults`
  (crea solo las que faltan) o **Restaurar Defaults** (crea las faltantes y devuelve las existentes
  a su cuenta por defecto; es destructivo y pide confirmación).
- **Empresa nueva:** recibe las 5 filas en la plantilla de mapeos.
- **Qué no cambia:** la apertura de inventario sigue debitando **Inventario** por la cuenta del
  artículo/almacén; el balance, el período, la idempotencia y las exclusiones del cierre siguen
  igual. El **clearing** de importación (cap. 07 §9.6) es otra pieza; la **provisión estimada** y
  el **reporte de saldo de clearing** se implementaron después (T1216 y T1215; §2.8 y §2.7).

**Si ve un error 400 al abrir saldos o generar la apertura/cierre:** el mensaje nombra la fila
(p. ej. `OPENING_BALANCE / RETAINED_EARNINGS`) y el código legado; vaya a **Mapeos contables →
General**, cree o corrija la fila con una cuenta `EQUITY` activa, de detalle y no bloqueada, o cree
la cuenta legada en el plan. La pata del resultado de la apertura ya **no se omite en silencio**:
si falta cuenta, el error es ese 400 accionable (no un «no balancea»).

### 2.5 «Cobertura de parametrización»: cómo leerla y crear lo que falta (T1213, E4)

En **Configuración → Mapeos contables**, arriba del listado, hay una tarjeta **«Cobertura de
parametrización»** de **solo lectura**. Se carga aparte (no bloquea la lista ni el guardado; si
falla o tarda, la pantalla sigue funcionando y la tarjeta se oculta o muestra «Cargando cobertura
de parametrización…»).

- **Roles por documento:** *Roles esperados*, *Mapeados*, *Con cuenta legada*, *Faltan por mapear*
  y *Requieren mapeo*. **«Faltan por mapear»** cuenta solo los roles que **solo** se resuelven por
  mapeo (banco, caja, IVA, redondeos, retención, apertura/cierre…). Los roles de **artículo**,
  **socio** o **indicador de impuesto** no se cuentan como faltantes: tienen su propio maestro.
- **Documentos con roles faltantes:** cada uno con documento, rol, estado (*Sin mapeo*, *Mapeo
  inactivo*, *Cuenta inválida*) y botón **«Ver en <pestaña>»** que lleva a la pestaña donde se
  configura (General para apertura/cierre, activos fijos, precio de entrega, extractos, comisiones y
  notas de débito). Allí el rol sin fila aparece como **placeholder con selector**: elija la cuenta
  y cree el mapeo.
- **Cuentas en maestros:** cuántas fichas activas tienen su cuenta y cuántas faltan, con ejemplos y
  enlace al maestro: **cuentas bancarias**, **categorías de activo fijo** (las tres cuentas
  obligatorias), **tipos de retención** (cuenta de retención practicada; la sufrida es opcional),
  **tipos de gasto de importación** (cuenta de gasto; cuántos tienen *clearing*), **indicadores de
  impuesto** (los gravados exigen sus dos cuentas), **socios** (cuentas genéricas CxC/CxP; las
  variantes M/N–M/E no se evalúan) y **recursos de producción** (al menos un componente de costo
  activo). La tarjeta **no corrige** el maestro: abra su pantalla y complete la cuenta; después
  recargue la cobertura.
- **Documentos completos:** desde T1213, **todos** los documentos del catálogo tienen tarjeta y
  placeholder creable (antes, activos fijos, precio de entrega, extracto, comisiones, notas de
  débito y apertura/cierre solo aparecían si ya tenían fila). Las etiquetas vienen del catálogo del
  backend.

> **Límite honesto:** la cobertura **informa** y no corrige; desde **T1214** (§2.6) los maestros
> principales **sí validan la cuenta al guardar** y los asientos validan sus líneas. Ver guía de
> parametrización **§2.6/§2.7/§2.8/§10** y
> [`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) **§7.f** (T1213) y **§7.g**
> (T1214).

### 2.6 Validación de cuentas en maestros y asientos (T1214, E3/E9)

Desde **T1214**, al **guardar** una cuenta en un maestro o una línea de asiento manual, el sistema
valida que la cuenta **exista en la empresa**, sea **de detalle** (imputable), esté **activa**, **no
bloqueada** y —donde corresponde— sea de la **naturaleza** esperada. Si no, responde **400** con un
mensaje que nombra el maestro/campo (o el asiento y la línea), la cuenta y el motivo: la cuenta no se
guarda/el asiento no se crea.

| Dónde | Cuenta que exige |
|---|---|
| **Categoría de activo fijo**: cuenta del activo / depreciación acumulada / gasto por depreciación | `ASSET` / `ASSET` (contra-activo) / `EXPENSE` o `COST` |
| Categoría de activo fijo: ganancia / pérdida por baja (opcionales) | `INCOME` / `EXPENSE` o `COST` |
| **Cuenta bancaria** (cuenta contable vinculada) | `ASSET` o `LIABILITY` (línea de crédito/sobregiro) |
| **Tipo de retención**: cuenta de retención practicada / retención sufrida (opcional) | `LIABILITY` / `ASSET` |
| **Alta de activo fijo**: contrapartida capturada (`contraAccountId`, opcional) | cualquier cuenta imputable (CxP, banco/caja o aporte), sin restringir naturaleza |
| **Asiento manual** (`POST/PATCH /journal-entries`): líneas y contra-cuentas | cualquier cuenta imputable (sin exigir naturaleza); también al guardar un **borrador** |
| **Asientos automáticos** que persisten por el motor (activos fijos, extractos, conciliación, FX, landed costs, anticipos…): líneas y contra-cuentas | cualquier cuenta imputable; también en borrador (un extracto con cuenta inactiva da 400 y queda en borrador) |

- En una **edición parcial** de categoría de activo solo se validan los campos enviados; las cuentas
  obligatorias no se pueden vaciar; las opcionales (`disposalGain/Loss`) se limpian con `null`. En
  cuenta bancaria, dejar `accountId` vacío no se valida (se usa el default del mapeo
  `INCOMING_PAYMENT/BANK` o se limpia el vínculo); en retenciones, si no se envía cuenta se conserva
  el default del mapeo.
- **No se valida** aquí la **moneda** de la cuenta respecto de la línea ni `requiresPartner`; la
  moneda sigue su propia validación. El **indicador de impuesto** al guardar (E13) sí valida sus dos
  cuentas **desde T1215** (§2.7): la de ventas debe ser `LIABILITY` (impuesto por pagar) y la de
  compras `ASSET` (crédito fiscal). Los **mapeos** siguen con el aviso de naturaleza (se pueden
  guardar; el motor valida al postear).
- Los maestros **ya guardados** con una cuenta inválida no se migran: al editarlos se validan y al
  postear el asiento se rechaza la cuenta.

**Si aparece un 400:** lea el mensaje, abra el maestro/campo o la línea del asiento y elija una
cuenta **activa, de detalle, no bloqueada, de la empresa** y de la naturaleza que pide la tabla. Si
la cuenta estaba inactiva/bloqueada, actívela o desbloquéela en el plan; si es agrupadora, use una
hoja; si es de otra empresa, no corresponde.

### 2.7 Conciliar el clearing: informe «Saldos de tránsito / clearing» (T1215, C7/E17)

**Dónde.** **Informes → Reportes → «Saldos de tránsito / clearing»** (`/reports/landed-cost-clearing`;
permiso `reports:view`) y, para el detalle de la pantalla y el CSV, el
[cap. 11 §5.7](11-contabilidad-y-reportes.md#57-saldos-de-tránsito--clearing-t1215-c7e17).

**Para qué sirve.** Cuando un tipo de gasto de importación tiene **cuenta de tránsito/clearing**
(cap. 07 §9.6), la FCP/FRC del gasto **debita** la cuenta de tránsito y el Precio de Entrega la
**acredita** al capitalizar. El informe responde **cuánto está facturado y aún no capitalizado** por
cuenta, con su saldo inicial, débitos (FCP/FRC), créditos (PDE/NC/devolución) y movimientos con
saldo corrido.

**Cómo leer el resultado:**

- **Saldo deudor** (`Pendiente`) = gastos de importación **facturados pendientes de capitalizar**
  (FCP/FRC de servicio que entraron al clearing y aún no tienen PDE, netos de NC). Es el saldo que
  debe quedar en **cero** cuando se aplica el PDE.
- **Saldo acreedor** (`Sobre-aplicado`) = se acreditó más de lo que se debitó: revíselo (PDE sobre
  una FCP histórica que debitó gasto, NC duplicada, asiento manual).
- **`Cuadrado`** = saldo ≈ 0: la cuenta quedó conciliada.
- **Contra el mayor:** el saldo final por cuenta debe coincidir con el **Mayor General** de esa
  cuenta a la misma **fecha contable** (`postingDate`) y con los mismos filtros de sucursal/proyecto.
  El informe solo cuenta asientos **reportables** (posteados, sin reversas ni cancelaciones); los
  asientos manuales en la cuenta aparecen como `Otro` y suman.
- **Filtros:** **Desde/Hasta** (días del tenant; por fecha contable, no por fecha del documento) y
  **Sucursal**; por API, también una **cuenta histórica** (`clearingAccountId`) y un proyecto
  (`projectId`). Si se quitó el clearing de **todos** los tipos, la cuenta deja de descubrirse: hay
  que consultarla pasando `clearingAccountId`.

**Qué NO es.** No genera asientos, G2 ni provisión; no es un estado financiero; los importes están en
**moneda base**; la lista de movimientos tiene un tope de **2000** (el resumen y los conteos son del
total real; si se trunca, se avisa). La **provisión estimada** de costos se implementó en su primera
versión en **T1216** (§2.8): la misma pantalla suma la sección **«Provisiones de costos estimados»**;
la propuesta histórica de T1215 quedó en `docs/plans/plan-parametrizacion-contable.md` §9 y el
diseño final en §10.

**Otras validaciones nuevas de T1215 (hardening P2).** Al guardar o postear dejan de aceptarse
cuentas inválidas en: **ajuste de inventario** (la cuenta capturada del decremento debe ser
`COST`/`EXPENSE`; la del incremento `COST`/`EXPENSE`/`INCOME`/`EQUITY`; si no, se usa la determinada;
moneda incompatible → 400), **ensamblaje** (cuenta capturada `ASSET` y moneda de la orden),
**revalorización G2** (aumento `INCOME`, disminución `EXPENSE`/`COST`, con moneda), **extracto
bancario** (cuenta del banco `ASSET`/`LIABILITY`, ITF `EXPENSE` con mapeo activo, contrapartidas
imputables), **ajuste de conciliación** (también en borrador), **cobros/pagos a cuenta** (cuenta
legacy y líneas), **indicador de impuesto al guardar** (ventas `LIABILITY`, compras `ASSET`) y
**diferencia de cambio global** (ganancia `INCOME`, pérdida `EXPENSE`/`COST`, histórico
`INCOME`/`EXPENSE`). Detalle completo y mensajes: `guia-parametrizacion-cuentas.md` §2.9 y
`plan-parametrizacion-contable.md` §8.4.

### 2.8 Provisión de costos estimados de importación: variación P&L, plantillas y Pedido de Compra (T1216 · T1217)

**Qué es.** Cuando el costo de importación (flete, seguro, aduana, agente…) se conoce **al recibir**
la mercadería pero la factura real llega después, puede **devengar** ese costo estimado contra una
**cuenta de provisión** (pasivo). Al confirmar la **Recepción de Compra (FRC)** con los costos
estimados capturados, el sistema crea y aplica un **PDE estimado** en la misma transacción del stock
y del asiento de recepción: **Dr Inventario + Dr COGS / Cr Provisión**. El **PDE final** con los
costos reales regulariza el estimado: en **modo estándar** (ningún tipo con cuenta de variación P&L)
lo anula y aplica el real (**provisión 0**, **clearing 0**, **Inventario/COGS al costo real**); en
**modo variación** (todos los tipos con cuenta de variación P&L) el estimado queda **`SETTLED`**, el
**Inventario/COGS queda al estimado** y la diferencia real−estimado va a **resultado** en un asiento
único. Es **opt-in por tipo de gasto**: sin cuenta de provisión, el tipo no admite estimados y nada
cambia en el circuito actual. **T1217** agrega la variación P&L, las **plantillas** por tipo, los
costos estimados en el **Pedido de Compra** (copia a la recepción), el **PDE estimado manual desde
FCP directa** (`apply-estimate`), el **reporte con filtros/CSV/historial** y **F4 con variación**.

**Cuenta: `LandedCostType.accrualAccountId`.** Se configura en **Compras → Precios de Entrega →
Tipos de Gasto** (`/landed-cost-types`), campo **«Cuenta de provisión de costos estimados
(opcional)»** (el selector solo ofrece cuentas `LIABILITY` activas). Requisitos (el API responde
**400** nombrando la causa): existe en la empresa, está **activa**, **no bloqueada**, es **de
detalle**, naturaleza **`LIABILITY`**, y es **distinta** de la cuenta de gasto (`accountId`) y de la
de tránsito/clearing (`clearingAccountId`). `null` = sin estimados para ese tipo (sin default, seed
ni backfill). El **CSV** de tipos no transporta la cuenta: conserva la provisión configurada y los
códigos nuevos nacen sin ella.

**Cuenta de variación P&L: `LandedCostType.varianceAccountId` (opcional, T1217).** Mismo lugar,
campo **«Cuenta de variación P&L (opcional)»**; el selector solo ofrece cuentas **`EXPENSE`/`COST`
activas**. Requisitos: existe, activa, no bloqueada, de detalle, de resultado (EXPENSE/COST) y
**distinta** de gasto, clearing y provisión. **Política homogénea:** si **todos** los tipos del
estimado la tienen → **modo variación**; si **ninguno** → **modo estándar** (T1216); si la mezcla →
**400** «Los tipos de un costo estimado deben usar la misma política de variación: todos con cuenta
de variación P&L o todos sin ella. Tipos con variación: <codes>; sin variación: <codes>.». La cuenta
se guarda como **snapshot** en cada línea del estimado. `null`/ausente = sin variación.

**Plantilla: `LandedCostType.estimateDefaultMode` / `estimateDefaultValue` (T1217).** Campo
**«Plantilla de costo estimado»**: `NONE` (sin plantilla), `FIXED` (importe fijo en la moneda del
documento; > 0 y ≤ 9.999.999.999,99) o `PERCENT_VALUE` (% del valor de la mercadería; > 0, ≤ 100,
hasta 4 decimales). Solo es una **precarga**: en la recepción y en el Pedido de Compra el botón
**«Agregar costos sugeridos»** agrega una línea por tipo activo con provisión y plantilla que no esté
ya cargado (`FIXED` = el valor; `PERCENT_VALUE` = `round((%/100) × subtotal de mercadería, 2)`),
editable/borrable; el backend no calcula plantillas ni contabiliza por ellas. `NONE` limpia el
valor. El CSV del maestro no transporta la plantilla ni la variación.

**Pedido de Compra (T1217).** La sección **«Costos estimados de importación»** del pedido guarda
`PurchaseOrderEstimatedCost` (mismos tipos activos con provisión, importe > 0, cota 50): es
**planificación**, no contabiliza ni valoriza stock. Al crear la **recepción desde el pedido** (uno o
varios), si la recepción no trae su propia lista, los costos estimados se **copian como borrador
editable** (misma moneda → mismo importe; moneda distinta → por `amountBase` y la tasa de la
recepción). No se copia en recepciones desde cotización múltiple ni reserva.

**Asientos (ejemplo sin IVA: mercadería 10 u @ 100 = 1.000; flete estimado 300; real 420).**

| Momento | Asiento | Efecto |
|---|---|---|
| **Confirmar la recepción** | Dr Inventario 1.000 / Cr GRIR (o ALLOCATION) 1.000 | asiento normal de la recepción |
| **PDE estimado** (misma tx; `isEstimate=true`, `status=APPLIED`) | **Dr Inventario 300** (+ Dr COGS si vendido) / **Cr Provisión 300** (`accrualAccountId`) | inventario 1.300 (10 u @ 130); totalCost 1.300 |
| **FCP real del flete** (420) | Con clearing: **Dr clearing 420** / Cr CxP (+ IVA). Sin clearing: Dr cuenta de gasto 420 / Cr CxP (+ IVA) | **no cancela la provisión**; son dos puentes distintos |
| **Aplicar el PDE final** (`isEstimate=false`, `estimateId`) | 1) anula el estimado: **Dr Provisión 300 / Cr Inventario-COGS 300** · 2) aplica el real: **Dr Inventario 420** (+ Dr COGS) / **Cr clearing 420** (o Cr gasto) | provisión **0**, clearing **0**, Inventario **1.420** (10 u @ 142); el estimado queda `CANCELLED` con motivo `Reemplazado por el PDE final <CODE>` |
| **Real menor** (300 → 180) | 1) Dr Provisión 300 / Cr Inventario 300 · 2) Dr Inventario 180 / Cr clearing 180 | Inventario **1.180** (118/u), provisión y clearing 0; la diferencia ajusta Inventario/COGS, **no** resultado |
| **Modo variación — real mayor** (todos los tipos con `varianceAccountId`; estimado 150, real 180) | **Asiento único:** **Dr Provisión 150 + Dr Variación P&L 30 / Cr clearing (o gasto real) 180** | inventario/COGS **al estimado** (1.150; 115/u); provisión y clearing 0; **variación P&L +30**; el estimado queda **`SETTLED`** («Estimado regularizado»), `varianceTotal=30` |
| **Modo variación — real menor** (estimado 150, real 120) | **Dr Provisión 150 / Cr Variación P&L 30 / Cr clearing 120** | inventario **al estimado** (1.150); **variación −30**; estimado `SETTLED` |
| **Anular el PDE final en modo variación** (motivo) | reversa **solo** del asiento único de regularización | el estimado `SETTLED` vuelve a **`APPLIED`** (vigente); sin tocar stock/recepción/factura ni D8; el final queda `CANCELLED` |
| **Anular un estimado `SETTLED`** | **400** «El Precio de Entrega estimado <CODE> ya fue regularizado por el PDE final <FINAL>; anule primero el PDE final.» | primero se anula el PDE final (el estimado vuelve a `APPLIED`); luego el estimado |
| **Anular el estimado** (manual, motivo; `APPLIED`) | **Dr Provisión 300 / Cr Inventario-COGS 300** (+ reclasificación D8 si parte vendida) | revierte devengo y valoración (Inventario vuelve a 1.000); el estimado queda **Estimado anulado** (`CANCELLED`) y sale del reporte |
| **Recepción sin estimado / FCP directa sin `apply-estimate` / PDE manual** | flujo actual | sin PDE estimado ni provisión; la FCP directa puede originar un estimado manual con **«Aplicar estimado»** (`apply-estimate`: gastos estimados manuales, sin traza a factura real) |

**Estados y cómo se ve.**

- El **estimado** es un `LandedCost` con `isEstimate=true`; nace `DRAFT` y queda **`APPLIED`** en la
  misma transacción (nunca queda borrador suelto) —automático al confirmar la recepción o manual con
  **«Aplicar estimado»** (`apply-estimate`) sobre un DRAFT de recepción o FCP directa—. La UI lo
  rotula **«Estimado»** (o **«Estimado anulado»** si `CANCELLED`; **«Estimado regularizado»** si
  `SETTLED`) aunque por dentro esté Aplicado; el banner del detalle dice «Estimado devengado: Dr
  Inventario / Cr Provisión. Se regulariza al aplicar el PDE final con los costos reales…». El
  **PDE final** (`isEstimate=false`) guarda **`estimateId`** (id del estimado; se escribe al aplicar,
  no en el borrador) y muestra «Reemplaza al PDE estimado #<id>» (en modo variación: «quedó
  regularizado (no anulado)» y la variación con signo; banner «Regularizado en modo variación:
  inventario al estimado y diferencia a cuentas de variación P&L»).
- El estimado `APPLIED` **no es editable**; se **anula** con el mismo flujo que un PDE (acción
  **Anular**, motivo obligatorio): revierte el asiento (original `CANCELLED` + espejo `REVERSAL`) y
  devuelve el costo. **Anular la recepción mientras el estimado está Aplicado sigue bloqueado**
  («…tiene el Precio de Entrega PDE-… aplicado. Anule primero el Precio de Entrega.»): primero se
  anula el estimado. Si el apply final falla, todo hace rollback y el estimado sigue vigente.
  **T1217:** un estimado `SETTLED` **no se anula** mientras su PDE final siga vigente (**400**
  «…ya fue regularizado por el PDE final <FINAL>; anule primero el PDE final.»); anular el **PDE
  final en modo variación** revierte **solo** su asiento de regularización y devuelve el estimado a
  `APPLIED` (sin tocar stock ni la factura).
- Un **solo** estimado vigente por **origen** (recepción **o** FCP directa; un segundo devengo o
  `apply-estimate` → 400). El enum suma **`SETTLED`** (T1217) para el estimado regularizado en modo
  variación; el modo (`varianceMode`) es homogéneo: todos los tipos con cuenta de variación o
  ninguno (mezcla → 400).
- **Reporte:** en **Informes → Reportes → «Saldos de tránsito / clearing»** la sección
  **«Provisiones de costos estimados»** lista los PDE estimados vigentes y el total pendiente, con
  **filtros de Tipo de gasto y Proyecto**, **origen** FCP directa, badge «Modo variación», **CSV
  propio** y el **historial «Estimado vs real (regularizados)»** (`settled[]`, estándar y
  variación); por API `GET /reports/landed-cost-provisions`. El informe **F4 «Importación por
  proyecto»** excluye los estimados (`isEstimate=true`, también `SETTLED`) y publica
  `varianceTotal` con `expenseTotalBase = capitalizedTotal + cogsTotal + varianceTotal`. Ver
  [cap. 11 §5.7](11-contabilidad-y-reportes.md#57-saldos-de-tránsito--clearing-t1215-c7e17).

**Errores típicos.**

| Síntoma | Causa | Solución |
|---|---|---|
| **400** «El tipo de gasto X — Y no tiene cuenta de provisión de costos estimados configurada…» al crear/confirmar la recepción | se capturó un costo estimado con un tipo sin `accrualAccountId` | configure la **Cuenta de provisión de costos estimados** en el tipo (LIABILITY, distinta de gasto y clearing) o quite el costo estimado; no queda recepción ni stock ni asiento |
| **400** «La cuenta de provisión de costos estimados no puede ser la misma que la cuenta de gasto / de tránsito/clearing» o «…debe ser una cuenta de pasivo (LIABILITY)» | la cuenta elegida no cumple el rol de provisión | elija una cuenta `LIABILITY` activa, de detalle, no bloqueada y distinta de gasto y clearing, o deje la provisión vacía |
| **400** «…está inactivo…» / «…no existe o no pertenece a la empresa» al crear la recepción | el tipo del costo estimado está inactivo o es de otro tenant | use un tipo activo de la empresa; la recepción no se crea |
| «No se puede cancelar la recepción porque tiene el Precio de Entrega PDE-… aplicado. Anule primero el Precio de Entrega.» con un PDE **Estimado** | el costo estimado está devengado (`APPLIED`) y rige la guarda existente | anule primero el **PDE estimado** (motivo obligatorio) y luego la recepción; o aplique el PDE final que lo reemplaza |
| La **provisión** no baja al registrar la FCP real | la FCP real debita clearing o gasto; la provisión se cancela con el **PDE final** (o anulando el estimado) | aplique el PDE final con los costos reales; o anule el estimado con motivo |
| El informe de provisiones no muestra el estimado | ya fue regularizado por el PDE final (`SETTLED` en modo variación, `CANCELLED` en estándar) o anulado, o los filtros no lo alcanzan | es lo esperado: en pendientes solo se publican los vigentes (`isEstimate=true`, `APPLIED`); en modo variación aparece en **«Estimado vs real (regularizados)»**; revise filtros y estado |
| **400** «La cuenta de variación P&L … debe ser de resultado de gasto o costo (EXPENSE o COST)» / «…no puede ser la misma que la cuenta de gasto / de tránsito/clearing / de provisión…» | la cuenta de variación elegida no cumple el rol (T1217) | elija una cuenta `EXPENSE`/`COST` activa, de detalle, no bloqueada y distinta de gasto, clearing y provisión; o deje la variación vacía (modo estándar) |
| **400** «Los tipos de un costo estimado deben usar la misma política de variación: …» | el estimado mezcla tipos con y sin `varianceAccountId` (T1217) | dé cuenta de variación a **todos** los tipos del estimado o quítela a todos; no hay política mixta |
| **400** «El Precio de Entrega estimado <CODE> ya fue regularizado por el PDE final <FINAL>; anule primero el PDE final.» | intentó anular un estimado `SETTLED` (modo variación, T1217) | anule primero el PDE final (devuelve el estimado a `APPLIED`); luego el estimado |
| **400** «En modo variación, el PDE final solo puede regularizar tipos ya estimados; faltan tipos o hay tipos nuevos: …» | el PDE final en modo variación trae una línea sin tipo o un tipo no estimado (T1217) | complete el tipo de cada gasto del final y use solo tipos ya estimados (los ausentes = real 0) |
| **400** «La línea de gasto N está trazada a una factura real (…): un estimado no puede estar vinculado a una factura real…» al pulsar «Aplicar estimado» | el DRAFT tiene gastos traídos de facturas reales (T1217) | quite la traza o use «Aplicar costeo»; para el estimado cargue gastos manuales sin traza a factura |
| **400** «El origen del Precio de Entrega ya tiene un costo estimado vigente (…): no se puede aplicar otro estimado sobre el mismo origen.» | ya hay un estimado `APPLIED` para esa recepción/FCP (T1217) | use el vigente o anúlelo con motivo antes de aplicar otro |
| **400** «El tipo de gasto X — Y no tiene cuenta de provisión…» / «La plantilla de costo estimado … requiere…» / «El pedido de compra admite como máximo 50 costos estimados…» | gasto sin provisión, plantilla fuera de rango o exceso de líneas estimadas en el pedido (T1217) | configure la provisión o quite el gasto; corrija la plantilla (`FIXED` > 0 y ≤ 9.999.999.999,99; `%` > 0, ≤ 100 y ≤ 4 decimales) o pase a `NONE`; máx. 50 líneas estimadas |

**Límites vigentes.** **La política de variación es homogénea** (todos los tipos con cuenta de
variación → modo variación; ninguno → modo estándar; mezcla → 400); **no hay IVA ni tributos
estimados** ni diferencia de cambio estimada; **no hay G2 automática** (en modo variación el
inventario/COGS queda al estimado y la diferencia va a resultado; si se quiere ajustar existencia,
G2 manual); **un solo estimado vigente por origen**; en la recepción los estimados se capturan solo
al crear (una guardada es solo lectura); en el **Pedido de Compra** son planificación (no
contabilizan ni mueven stock) y se copian a la recepción del pedido (no a multi-cotización ni
reserva); **el CSV del maestro no transporta cuentas (provisión/variación) ni plantilla**; el
**reporte no pagina** ni tiene detalle por línea del final; **no hay Playwright nuevo**; un período
cerrado en el PDE final hace rollback total. Detalle contable completo:
[`ACCOUNTING_ENTRIES_GUIDE.md`](../guides/ACCOUNTING_ENTRIES_GUIDE.md) **§7.i–§7.j**; plan
[`plan-parametrizacion-contable.md`](../plans/plan-parametrizacion-contable.md) **§10–§10.11**
(límites vigentes §10.10).

### Errores típicos

| Síntoma | Causa | Solución |
|---------|-------|----------|
| Un documento confirmado genera error de cuenta | El concepto no tiene cuenta y el artículo tampoco la aporta. | Revisar la consulta «¿De dónde sale esta cuenta?» y completar el mapeo o la cuenta del artículo. |
| El asiento usa una cuenta inesperada | El artículo declara un nivel de determinación distinto (grupo o almacén) que gana al mapeo. | Revisar la pestaña **Almacenes y cuentas** del artículo y la cascada de la consulta. |
| El checklist marca «Plan de cuentas y mapeos» en rojo | Faltan cuentas o mapeos. | Usar **Completar / regenerar** en Parametrización o completar los mapeos a mano. |
| **400** al guardar un tipo de gasto por la cuenta de tránsito/clearing (misma cuenta que gasto, inactiva/agrupadora, naturaleza que no es `ASSET`/`LIABILITY`, ruteo ambiguo) | El clearing es una cuenta de **balance** distinta de la de gasto; dos tipos activos con la misma cuenta de gasto deben usar la misma cuenta de tránsito (o ninguno) | Corrija la cuenta o el tipo (cap. 07 §9.6/§13; guía de parametrización §2.5) |
| **400** al guardar un tipo de gasto por la **cuenta de provisión** (`accrualAccountId`) | Debe ser una cuenta de **pasivo (`LIABILITY`)** activa, de detalle, no bloqueada y **distinta** de la de gasto y de la de tránsito/clearing (T1216) | Elija una cuenta `LIABILITY` distinta o deje la provisión vacía; §2.8 y guía de parametrización §2.10 |
| **400** al crear/confirmar una recepción con costos estimados («…no tiene cuenta de provisión de costos estimados configurada…», «…está inactivo…») | El tipo del costo estimado no tiene `accrualAccountId`, está inactivo o es de otro tenant; la recepción se revierte entera (T1216) | Configure la cuenta de provisión en el tipo o quite el costo estimado; §2.8 y cap. 07 §9.7 |
| El **PDE estimado** figura como **«Estimado»** y su asiento acredita una **Provisión**; la **recepción no se puede anular** | Es lo esperado (T1216): el costo estimado se devengó con Dr Inventario/COGS · Cr Provisión y la guarda de anulación de recepción con PDE aplicado sigue vigente | Anule primero el **PDE estimado** (motivo obligatorio) o aplique el **PDE final** con los costos reales (anula el estimado, deja `estimateId`, provisión y clearing en 0, Inv/COGS reales); §2.8 |
| **400** al abrir saldos iniciales o al generar la apertura/cierre nombrando `OPENING_BALANCE`/`YEAR_CLOSING` | falta la fila activa y la cuenta legada, o el mapeo/cuenta legada apunta a una cuenta inactiva, bloqueada, agrupadora o que no es `EQUITY` | cree/corrija la fila en **Mapeos contables → General** (Apertura / Saldos Iniciales, Cierre de Ejercicio) o la cuenta legada (`3.1.4.01.001`, `3.1.3.02.001/002`) — §2.4 |
| La tarjeta **«Cobertura de parametrización»** no aparece o muestra faltantes | es solo lectura; si el backend no trae los campos o la llamada falla, se oculta; los faltantes de maestros son reales | recargue; si persiste, revise conexión/versión del backend. Corrija los roles faltantes con **«Ver en <pestaña>»** y los maestros desde su enlace — §2.5 |
| **400** al guardar una categoría de activo, cuenta bancaria o tipo de retención (o la contrapartida de un alta) nombrando la cuenta | la cuenta no existe en la empresa, es agrupadora, está inactiva/bloqueada o no es de la naturaleza esperada (`ASSET`/`LIABILITY`/`EXPENSE` o `COST`/`INCOME`) | elija una cuenta **imputable, activa y no bloqueada** de la naturaleza que pide el maestro — §2.6 |
| **400** al crear/editar un asiento manual o al postear un extracto, con «El asiento manual …, línea N» | la línea o su contra-cuenta usa una cuenta agrupadora, inactiva, bloqueada, ajena o inexistente | corrija la línea; el borrador tampoco admite una cuenta inválida — §2.6 |
| **400** al guardar un **indicador de impuesto** nombrando «El indicador de impuesto «…» (campo salesAccountId/purchaseAccountId)» | la cuenta de ventas no es `LIABILITY` (impuesto por pagar) o la de compras no es `ASSET` (crédito fiscal), o no es imputable/activa/no bloqueada (T1215 E13) | elija una cuenta de **pasivo** para ventas (p. ej. IVA débito) y de **activo** para compras (IVA crédito), de detalle, activa y no bloqueada. Los indicadores exentos sin cuentas no se validan — §2.7 y §4 |
| **400** en un **ajuste de inventario** por la cuenta capturada de un decremento | la cuenta capturada no es `COST`/`EXPENSE` (rol `INVENTORY_OFFSET_EXIT`) o no admite la moneda del ajuste (T1215 E6) | deje la cuenta vacía para usar la determinada o elija una cuenta de costo/gasto de la moneda correcta; una capturada de otra naturaleza se ignora y se usa la determinada — §2.7 |
| **400** en **ensamblaje** o **revalorización G2** por la cuenta capturada | el ensamblaje espera `ASSET` (`INVENTORY`); G2 espera `INCOME` en el aumento y `EXPENSE`/`COST` en la disminución; además la moneda debe ser la del documento (T1215 E7/E8) | use la cuenta de la naturaleza correcta o deje vacía la capturada para que determine el motor; verifique la moneda de la cuenta — §2.7 |
| **400** al postear un **extracto bancario** («La línea N del extracto … (campo accountId)», banco, ITF o mapeo inactivo) | la cuenta capturada no es imputable/activa/no bloqueada; la cuenta del banco no es `ASSET`/`LIABILITY`; el cargo ITF no tiene mapeo activo `BANK_STATEMENT / FINANCIAL_TRANSACTION_TAX` o su cuenta no es `EXPENSE` (T1215 E10) | corrija la línea o el mapeo ITF; el extracto sigue en **Borrador** y no se escribe ningún asiento — §2.7 |
| **400** al generar un **ajuste de conciliación** («La línea N del ajuste de conciliación #… (campo accountId)») | la cuenta de la línea no existe en la empresa, es agrupadora, está inactiva o bloqueada (T1215 E11) | elija una cuenta imputable, activa y no bloqueada; tampoco se guarda un borrador con una cuenta inválida — §2.7 |
| **400** en un **cobro o pago a cuenta** («El cobro/pago a cuenta … (campo accountId)» o «La línea N del cobro/pago a cuenta…») | la cuenta legacy o una línea de `accountLines` no existe en la empresa, es agrupadora, está inactiva o bloqueada (T1215 E12) | use cuentas imputables, activas y no bloqueadas; la naturaleza es libre (puede abonar ingreso, gasto, activo o pasivo) — §2.7 |
| **400** en **revaluación/remediación de diferencia de cambio** por la cuenta de ganancia o pérdida | la cuenta configurada (mapeo `EXCHANGE_GAIN`/`EXCHANGE_LOSS`, clave de Ajustes o mapeo histórico `EXCHANGE_DIFFERENCE`) no es imputable/activa/no bloqueada o no tiene la naturaleza esperada: ganancia `INCOME`, pérdida `EXPENSE`/`COST` (histórico `INCOME`/`EXPENSE`) (T1215 E14) | corrija la cuenta en **Mapeos contables** (o en Ajustes legacy); el mensaje nombra el origen y la naturaleza esperada — §2.7 y §6 |

---

## 3. Generar maestros base

Desde **Administración → Configuración → Centro de configuración**, el botón **Generar maestros base** crea de una sola vez, para el país configurado:

- monedas,
- indicadores de impuesto,
- unidades de medida,
- condiciones de pago,
- grupo y lista de precios por defecto,
- la **sucursal con su almacén**,
- y el **plan de cuentas y mapeos** estándar del país.

Se usa en una **empresa nueva**. En una empresa ya configurada (como UAT2) **no debe pulsarse**: no es un botón de «actualizar», es una carga inicial. Si lo hace por error, revise el checklist y los maestros creados antes de continuar.

**Resultado esperado:** el checklist pasa a **OK** en los pasos de maestros base, plan de cuentas y mapeos.

---

## 4. Impuestos (IVA, exento, tasa cero e IVA sin)

**Ruta:** `Administración → Maestros → Indicadores de Impuesto` (URL `/tax-indicators`).

El listado muestra **Código**, **Nombre**, **Tasa**, **Tipo**, **Descripción**, **Default** y **Estado**. En UAT2 existen **4 indicadores activos**:

| Código | Nombre | Tasa | Uso en el entorno |
|--------|--------|------|-------------------|
| `IVA13SIN` | IVA 13% SIN | 13% | IVA 13% **incluido** (SIN por dentro): costo = bruto − bruto × tasa. Es el **Default**. |
| `IVA13` | IVA 13% | 13% | Impuesto al Valor Agregado 13% incluido (Bolivia). |
| `EXENTO` | Exento | 0% | Artículos o servicios exentos de IVA. |
| `TASA_CERO` | Tasa Cero (Exportaciones) | 0% | Exportaciones: tasa cero de IVA con crédito fiscal (Art. 11 Ley 843, DS 21530 Arts. 42–46). |

![Indicadores de impuesto](img/38-impuestos.png)

### Crear un indicador de impuesto

1. Pulse **+ Nuevo Indicador**.
2. Complete **Código**, **Nombre** y **Tasa de impuesto (%)** (`0` = exento; `13` para el IVA boliviano).
3. Defina **IVA incluido en el precio**: activo = el precio ya incluye el IVA (se extrae); inactivo = el IVA se suma al precio (modo SIN).
4. Elija el **Método de cálculo**:
   - **Estándar SAP:** neto = bruto / (1 + tasa).
   - **Bolivia SIN:** neto = bruto × (1 − tasa). Solo aplica si «IVA incluido» está activo.
5. Marque **Indicador por defecto** si debe aplicarse a artículos y documentos sin indicador asignado (solo uno).
6. Elija el **Tipo de impuesto** (IVA, IT, IUE, RC-IVA, Exento, Tasa cero), complete **Descripción** y, si corresponde, **Vigente desde / Vigente hasta**.
7. En **CUENTAS CONTABLES** asigne la **Cuenta de ventas (Débito Fiscal)** y la **Cuenta de compras (Crédito Fiscal)**. Son las cuentas que se usarán al generar asientos con este indicador. Desde **T1215**, al guardar se validan: ventas debe ser una cuenta de **pasivo** (`LIABILITY`: impuesto por pagar, p. ej. IVA débito, IT, ICE) y compras una de **activo** (`ASSET`: crédito fiscal), ambas de detalle, activas y no bloqueadas; si no, el alta/edición responde **400** con «El indicador de impuesto «CÓDIGO» (campo salesAccountId|purchaseAccountId)». Los indicadores **exentos** sin cuentas no se validan; `null` limpia la cuenta y no se valida. Un cambio que no toca cuentas no revalida las existentes.
8. Pulse **Crear indicador**.

![Nuevo indicador de impuesto](img/39-impuesto-nuevo.png)

### Cómo se relaciona con artículos y socios

- Cada **artículo** tiene **Sujeto a IVA** y **Indicador de impuesto \***. Un artículo exento debe declarar un indicador de tasa 0 (`EXENTO`, `TASA_CERO` o «NO SUJETO»).
- Cada **partner** tiene su **indicador de impuesto por defecto**, que se pre-asigna en las líneas de los documentos (capítulo 4).
- El sistema **hereda** el indicador al crear documentos; no hace falta escribirlo línea por línea.

### Errores típicos

| Síntoma | Causa | Solución |
|---------|-------|----------|
| Un artículo exento rechaza el guardado | Tiene «Sujeto a IVA» apagado pero un indicador con tasa distinta de 0. | Asignar `EXENTO`, `TASA_CERO` o un indicador de tasa 0. |
| El IVA se calcula «hacia adentro» cuando no corresponde | Está activo **IVA incluido en el precio**. | Revisar el indicador y el método de cálculo del documento. |
| Un documento sale con el impuesto equivocado | El partner o el artículo tienen otro indicador por defecto. | Revisar el indicador del artículo y la pestaña **Fiscal** del partner. |

---

## 5. Retenciones (IT y RC-IVA)

**Ruta:** `Administración → Maestros → Tipos de Retención` (URL `/withholding-taxes`).

Configura los impuestos que se **retienen** (RC-IVA, IUE, IT) con su porcentaje y las cuentas contables del **pasivo** (cuando la empresa retiene) y del **activo** (retención sufrida en cobros). El listado muestra **Código**, **Nombre**, **Porcentaje**, **Cuenta contable**, **Retención sufrida**, **Origen** y **Estado**.

En UAT2: `IT-3 — IT 3%` (3,00%, cuenta #185, retención sufrida #139) y `RC-IVA-13 — RC-IVA 13%` (13,00%, cuenta #183, retención sufrida #141), ambos de **origen Propio**.

![Tipos de retención](img/40-retenciones.png)

### Crear un tipo de retención

1. Pulse **+ Nuevo Tipo de Retención**.
2. Complete **Código \***, **Nombre \*** y **Porcentaje (%) \*** (entre 0 y 100, hasta 2 decimales; `0 %` = sin retención).
3. Elija el **País** (opcional).
4. En **CUENTAS CONTABLES**:
   - **Cuenta contable (retenemos):** cuenta del pasivo (impuesto por pagar) cuando la empresa retiene en compras y pagos.
   - **Cuenta del activo (nos retienen):** cuenta de la retención sufrida por cobrar. Si queda vacía, el cobro usa la cuenta genérica del mapeo contable.
5. Deje **Tipo activo** encendido para ofrecerlo al registrar retenciones.
6. Pulse **Crear tipo de retención**.

![Nuevo tipo de retención](img/41-retencion-nueva.png)

> **Nota:** los tipos de retención **de sistema** no se pueden eliminar ni cambiar de definición; solo se editan sus cuentas.

### Dónde se usan

- En la pestaña **Fiscal** del socio: **«Sujeto a retención»** activa la gestión de retenciones (RC-IVA / IT) para ese socio.
- En **compras, pagos y cobros**, el documento permite aplicar la retención; el asiento usa las cuentas del tipo.
- En **Informes → Retenciones Sufridas / Practicadas** se consultan los reportes.

### Errores típicos

| Síntoma | Causa | Solución |
|---------|-------|----------|
| El tipo de retención no aparece al registrarlo | Está inactivo. | Activar **Tipo activo**. |
| La retención no genera el asiento esperado | El tipo no tiene cuenta de pasivo o de activo configurada. | Completar las cuentas del tipo. |
| No puedo eliminar un tipo | Es un tipo de sistema. | Solo se editan sus cuentas; desactivarlo si ya no se usa. |

---

## 6. Diferencia de cambio

La diferencia de cambio aparece en tres lugares que conviene entender juntos:

### 6.1 Cuentas de diferencia de cambio

En **Administración → Configuración → Parametrización**, sección **CONTABILIDAD**:

- **Cuenta ganancia por diferencia de cambio:** cuenta donde el motor registra las ganancias por fluctuación. Si queda vacía, usa el mapeo **«Diferencia de cambio — ganancia»** de Mapeos contables.
- **Cuenta pérdida por diferencia de cambio:** ídem para las pérdidas; si queda vacía, usa el mapeo **«Diferencia de cambio — pérdida»**.
- **Diferencia de cambio automática en asientos manuales:** activado, al guardar un asiento manual multi-moneda cuyo desbalance provenga de tipos de cambio, el sistema **agrega la línea de diferencia** contra la cuenta que corresponda. Desactivado (default): el comportamiento es estricto y la línea se agrega a mano.

![Parametrización: contabilidad y cuentas de diferencia de cambio](img/42-configuracion-contabilidad.png)

### 6.2 Mapeo por rol contable

En **Finanzas → Mapeos Contables**, el rol **«Diferencia de cambio»** tiene sus cuentas de ganancia y pérdida por concepto. Esta es la fuente que se usa cuando las cuentas de la parametrización están vacías.

> **Validación (T1215, E14).** Al revaluar o remediar, las cuentas de ganancia y pérdida se validan
> con el validador central: **ganancia → `INCOME`**, **pérdida → `EXPENSE` o `COST`**, y el mapeo
> histórico `EXCHANGE_DIFFERENCE` admite `INCOME` o `EXPENSE`. Una cuenta agrupadora, inactiva,
> bloqueada, de otra empresa o de la naturaleza equivocada responde **400** con el origen (mapeo del
> signo, clave legacy de Ajustes o mapeo histórico) y la naturaleza esperada. La precedencia no
> cambia: mapeo del signo (`EXCHANGE_GAIN`/`EXCHANGE_LOSS`) → claves de Ajustes → mapeo histórico.

### 6.3 Checklist

El Centro de configuración incluye el paso **«Cuentas de diferencia de cambio»** (recomendado): «Cuentas de ganancia/pérdida por tipo de cambio (se usan en la revaluación y en la diferencia de cambio automática de asientos y cobros/pagos en M/E)». Si aparece en rojo, complete las cuentas.

![Checklist con los pasos contables](img/15-checklist-empresa.png)

> **En resumen:** para que la diferencia de cambio se contabilice sola, deben existir las cuentas (en Parametrización o en los mapeos) y, para asientos manuales multi-moneda, estar activo el interruptor correspondiente.

---

## 7. Verificación rápida del módulo contable

Antes de dar por cerrada la configuración contable:

1. **Centro de configuración** → todos los pasos de **Contabilidad** en **OK**.
2. **Mapeos Contables** → la consulta «¿De dónde sale esta cuenta?» devuelve una cuenta para un artículo vendible.
3. **Indicadores de Impuesto** → los 4 indicadores activos y con sus cuentas de débito/crédito fiscal.
4. **Tipos de Retención** → IT-3 y RC-IVA-13 activos y con sus dos cuentas.
5. **Años Fiscales** → la gestión vigente tiene períodos activos que cubren la fecha de hoy.
6. Emitir un documento de prueba en un entorno de pruebas y verificar el asiento generado.
7. **Cobertura de parametrización** (Mapeos contables): *Faltan por mapear* en 0 (o justificado) y
   los maestros con cuentas obligatorias completos; las 5 filas de **Apertura / Saldos Iniciales** y
   **Cierre de Ejercicio** tienen una cuenta `EQUITY` válida —o el plan conserva los códigos legados—.
8. **Maestros y asientos (T1214):** las cuentas de categorías de activo, cuentas bancarias, tipos de
   retención y la contrapartida del alta son imputables, activas, no bloqueadas y de la naturaleza
   correcta; un asiento manual de prueba con una cuenta agrupadora/inactiva es rechazado.

> **Nota de verificación:** en este manual no se crearon ni modificaron cuentas, impuestos, retenciones ni asientos. Las capturas muestran la configuración real de UAT2 en modo consulta.
