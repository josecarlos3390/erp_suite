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
- **Cuentas de maestros** (banco, categorías de activo, tipos de retención, recursos) y **códigos
  fijos** (apertura de inventario, resultado del cierre): son los **huecos E1–E4/E6–E15** de la
  auditoría T1212; **no** todos están parametrizados todavía (ver guía §10). La **provisión
  estimada** de importación sigue pendiente.

### Errores típicos

| Síntoma | Causa | Solución |
|---------|-------|----------|
| Un documento confirmado genera error de cuenta | El concepto no tiene cuenta y el artículo tampoco la aporta. | Revisar la consulta «¿De dónde sale esta cuenta?» y completar el mapeo o la cuenta del artículo. |
| El asiento usa una cuenta inesperada | El artículo declara un nivel de determinación distinto (grupo o almacén) que gana al mapeo. | Revisar la pestaña **Almacenes y cuentas** del artículo y la cascada de la consulta. |
| El checklist marca «Plan de cuentas y mapeos» en rojo | Faltan cuentas o mapeos. | Usar **Completar / regenerar** en Parametrización o completar los mapeos a mano. |
| **400** al guardar un tipo de gasto por la cuenta de tránsito/clearing (misma cuenta que gasto, inactiva/agrupadora, naturaleza que no es `ASSET`/`LIABILITY`, ruteo ambiguo) | El clearing es una cuenta de **balance** distinta de la de gasto; dos tipos activos con la misma cuenta de gasto deben usar la misma cuenta de tránsito (o ninguno) | Corrija la cuenta o el tipo (cap. 07 §9.6/§13; guía de parametrización §2.5) |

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
7. En **CUENTAS CONTABLES** asigne la **Cuenta de ventas (Débito Fiscal)** y la **Cuenta de compras (Crédito Fiscal)**. Son las cuentas que se usarán al generar asientos con este indicador.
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

> **Nota de verificación:** en este manual no se crearon ni modificaron cuentas, impuestos, retenciones ni asientos. Las capturas muestran la configuración real de UAT2 en modo consulta.
