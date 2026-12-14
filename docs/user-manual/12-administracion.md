# 12 · Administración: respaldo, cierre e importación

> **Tomo 2 — Operación y reportes.** Este capítulo reúne las tareas de administración que un usuario
> responsable (administrador del sistema o del tenant) necesita para operar con seguridad: **respaldo y
> restauración** de la base de datos, **cierre de gestión** (año fiscal), **carga masiva/importación**
> de datos, **buenas prácticas de operación** y la **rutina de cierre mensual**.
>
> Todas las pantallas fueron verificadas en UAT2. La **restauración** se documenta como
> **procedimiento técnico** (no existe botón de restore en la interfaz), y el **backup desde consola**
> requiere el **panel de super-administración**, que no es un usuario del tenant.

---

## 1. Antes de empezar

### 1.1 Roles y permisos

| Tarea | Quién | Dónde |
|-------|-------|-------|
| Parametrización, empresa, series, usuarios y roles | Administrador del tenant (`settings`, `users`, `roles`, `document-series`) | **Administración** (cap. 02 y 05) |
| Reportes y cierre de períodos | Contador/administrador (`reports:view`, `fiscal-years:view`) | **Informes / Finanzas** (cap. 11) |
| **Backup desde consola** | **Super-administrador** (`superadmin` + permiso `admin:manage`) | **Panel de super-administración** (`/super-admin`) |
| **Restore** | Administrador de base de datos / soporte | Procedimiento técnico (§2.2) |
| Carga masiva | Usuario con `bulk-upload` | **Carga Masiva** |
| **Dar de baja un activo fijo** | Usuario con `fixed-assets:write` | **Finanzas → Activos Fijos** (menú de la fila) |

> **Importante.** El **backup/restore** no se hace desde la pantalla normal del tenant. El botón
> **Generar backup ahora** existe en el panel de **super-administración**, al que se entra con
> credenciales de super-admin (distintas de las del tenant). Si usted es administrador del tenant y no
> tiene esas credenciales, solicite el respaldo a soporte o ejecute el procedimiento de consola (§2.1)
> en el servidor.

### 1.2 Qué se respalda

Toda la base de datos PostgreSQL del ERP: tenants, maestros, documentos, stock, contabilidad, usuarios,
auditoría, etc. El respaldo es un **dump completo** (formato `pg_dump`). El ERP **no** guarda los
archivos adjuntos dentro de la base: si usa adjuntos/documentos, respalde también la carpeta de
almacenamiento configurada.

---

## 2. Respaldo y restauración

### 2.1 Generar un respaldo

**Opción A — desde el panel de super-administración**

1. Entre en `/super-admin` con las credenciales de super-administrador.
2. Localice la sección **«Backup de base de datos»**.
3. Pulse **«Generar backup ahora»**. La pantalla ejecuta el script de respaldo del servidor y muestra:
   **Archivo**, **Tamaño** y **Ruta** del dump generado.
4. Descargue/copie el archivo desde la ruta indicada a un almacenamiento externo (fuera del servidor).
   Un backup que solo vive en el mismo disco **no** es un backup.

**Opción B — desde la consola del servidor (backend)**

```bash
cd backend-erp
npm run backup:db
```

- Variables opcionales: `BACKUP_DIR` (carpeta destino), `BACKUP_KEEP_DAILY` (por defecto 7) y
  `BACKUP_KEEP_WEEKLY` (por defecto 4). La retención borra los respaldos diarios/semanales más
  antiguos.
- El script usa las herramientas de PostgreSQL de la versión del servidor y deja el archivo `.dump` en
  la carpeta de respaldos configurada.

**Buenas prácticas de respaldo:**

- Programe un **respaldo diario automático** y uno **manual antes** de cualquier migración, actualización
  o cambio masivo.
- Mantenga **7 respaldos diarios + 4 semanales** fuera del servidor.
- **Pruebe la restauración** al menos una vez al mes en una base de prueba: un dump que nunca se
  restauró **no** es un backup verificado.
- Registre fecha, hora, tamaño y responsable de cada respaldo.

### 2.2 Restaurar un respaldo (procedimiento técnico)

> **Advertencia.** La restauración **reemplaza** los objetos de la base destino (`--clean
> --if-exists`). Es una operación **destructiva** que debe ejecutar solo el administrador de base de
> datos, con el sistema detenido y **después de respaldar** la base actual.

1. **Detenga la aplicación** (backend y frontend) para que no haya escrituras durante la restauración.
2. **Respalde la base actual** (aunque esté «rota»): `npm run backup:db`.
3. Verifique que `DATABASE_URL` del `.env` apunta a la base que quiere restaurar y que el archivo
   `.dump` corresponde a la versión/año correctos.
4. Ejecute:

   ```bash
   cd backend-erp
   # Windows (PowerShell)
   $env:BACKUP_FILE = "backups/erp-backup-AAAA-MM-DD_HH-mm-ss.dump"
   npm run restore:db
   # Linux/Mac
   BACKUP_FILE=backups/erp-backup-AAAA-MM-DD_HH-mm-ss.dump npm run restore:db
   ```

5. El script pide **confirmación** antes de limpiar y restaurar (por el `--clean`). Confirme solo si
   está seguro de la base destino.
6. Al terminar, arranque el sistema y verifique:
   - `/health` responde **200** con `prisma: up`;
   - puede iniciar sesión y ver sus documentos;
   - los saldos principales (balance, stock valorizado) coinciden con lo esperado.

**Recomendación:** restaure **primero en una base de prueba** (`erp_test` u otra) y valide la huella de
datos (conteos y totales) antes de tocar la base de producción. Si el restore falla, **no** reintente
sobre la base productiva sin restaurar el respaldo previo.

> El detalle operativo completo (orden de migraciones, `prisma migrate deploy`, rollback y go/no-go)
> está en el **runbook de puesta en marcha**: [`../plans/runbook-go-live.md`](../plans/runbook-go-live.md).

---

## 3. Cierre de gestión (año fiscal)

El **cierre de gestión** se hace en **Finanzas → Años Fiscales**:

1. Verifique que **todos** los documentos del año estén posteados (cap. 11, checklist mensual).
2. Abra el año fiscal (**Ver detalle**) y revise los **12 períodos**: ninguno debe quedar con
   documentos pendientes.
3. Genere el **asiento de cierre** (**Generar asiento de cierre**) y revise su cuadrado.
4. Ejecute **Cerrar gestión**. El año queda cerrado; los períodos cerrados **no admiten** asientos con
   fecha dentro de ellos.
5. Emita los **estados financieros** del cierre (Balance General, Estado de Resultados, Libro IVA,
   retenciones) y archívelos con el acta de cierre.

> **Antes de cerrar:** descargue los reportes que necesite. Un período cerrado se consulta, pero no se
> corrige sin reapertura (decisión del administrador). Programe el cierre en un horario sin operación.

---

## 4. Importación y carga masiva

**Carga Masiva** permite dar de alta datos en lote sin digitar uno por uno. Disponible para:

| Módulo | Pantalla | Plantilla |
|--------|----------|-----------|
| Artículos | **Carga Masiva → Artículos** | `plantilla-articulos.xlsx` |
| Partners (clientes/proveedores) | **Carga Masiva → Partners** | Sí |
| Stock inicial | **Carga Masiva → Stock inicial** | Sí |
| Unidades de medida | **Carga Masiva → Unidades de medida** | Sí |
| Grupos de artículos | **Carga Masiva → Grupos de artículos** | Sí |
| Indicadores de impuesto | **Carga Masiva → Indicadores de impuesto** | Sí |
| Plan de cuentas | **Carga Masiva → Plan de cuentas** | Sí |
| Precios de lista | **Carga Masiva → Precios de lista** | Sí |

Procedimiento general:

1. Abra la pantalla del módulo en **Carga Masiva**.
2. Revise la sección **«Columnas esperadas»** (cada campo indica si es **Requerido** u **Opcional** y
   un ejemplo).
3. Pulse **Descargar plantilla** y complete el archivo **sin cambiar los encabezados**.
4. Cargue el archivo con el selector y envíelo. El sistema informa el resultado de la importación; si
   hay filas con error, corríjalas y vuelva a importar.
5. Verifique una muestra en la pantalla del maestro (por ejemplo **Artículos**) antes de operar con los
   datos importados.

![Carga masiva de artículos](img/12-carga-masiva.png)

Además de la carga masiva, hay **importaciones puntuales** en otras pantallas:

- **Asientos contables → 📄 Importar CSV** (líneas del asiento).
- **Extractos bancarios → Importar** (CSV/Excel).
- **Tasas de cambio → Importar serie / Asignación masiva**.

> **Consejo.** Importe primero los catálogos (unidades, grupos, impuestos, cuentas), después los
> artículos/partners y al final el **stock inicial**. Cada importación depende de que existan los
> maestros que referencia.

---

## 5. Otras tareas de administración

### 5.1 Parametrización y perfil de la empresa

- **Administración → Configuración → Parametrización**: moneda base/secundaria, locale, zona horaria,
  contabilidad, numeración, correo, etc. (cap. 02).
- **Perfil de la empresa**: nombre, logo y datos fiscales que salen en los PDF.
- **Series de numeración**: correlativos por tipo de documento y asignación por usuario.
- **Usuarios, roles y permisos**: altas, sucursal por defecto y matriz de permisos (cap. 05).
- **Cuentas de la baja de activos fijos**: la **cuenta de ganancia** y la **cuenta de pérdida**
  por baja se definen en la categoría del activo (**Categorías de Activos → Cuenta de ganancia en
  baja / Cuenta de pérdida en baja**). Si la categoría no las tiene, el sistema busca el respaldo
  en **Configuración → Mapeos contables** (`FIXED_ASSET / DISPOSAL_GAIN` y
  `FIXED_ASSET / DISPOSAL_LOSS`). Sin una de las dos, la baja que genera esa ganancia o pérdida
  responde **400** con el camino a configurar; la pantalla muestra ese mensaje y no cierra el
  diálogo. La **cuenta de efectivo/banco** de una venta no requiere configuración: se elige en
  el diálogo de baja entre las cuentas de detalle activas y desbloqueadas de Caja o Banco.

![Parametrización del sistema](img/12-parametrizacion.png)

![Perfil de la empresa](img/12-empresa.png)

![Series de numeración](img/12-series.png)

![Usuarios](img/12-usuarios.png)

![Roles de acceso](img/12-roles.png)

### 5.2 Salud del tenant

**Informes → Salud del tenant** mide las invariantes de cierre y muestra, por familia, **esperado,
medido, desvío, alcance y culpable**:

- **INVENTARIO**: pares artículo/almacén con existencia contra kardex, movimientos, lotes y series.
- **CxC / CxP**: facturas contra pagos/créditos, aplicaciones y cuentas por socio.
- **CONTABILIDAD**: asientos descuadrados, asientos por tipo de origen, líneas sin sucursal.
- **CADENAS**: líneas de entrega/pedido/factura, devoluciones, sobre-facturación y notas.

Pulse **Medir ahora**. Es un diagnóstico: si hay desvíos, corríjalos antes del cierre. La misma
medición alimenta los gates del sistema (`audit:invariants`, `audit:tracking`, `audit:reconcile`).

![Salud del tenant](img/12-salud-tenant.png)

### 5.3 Panel de super-administración

El **panel de super-administración** (`/super-admin`), con credenciales propias, permite gestionar
**tenants** (alta, edición, salud), ver el **estado de configuración** de todos los tenants y ejecutar
el **backup de base de datos**. No es parte de la operación diaria del tenant.

---

## 6. Buenas prácticas de operación

1. **Un usuario por persona.** No comparta credenciales; la bitácora identifica a cada usuario y sus
   acciones.
2. **Permisos mínimos.** Asigne a cada rol solo los módulos que necesita (cap. 05). El `ADMIN` tiene
   `*:*`; los roles operativos deben ser acotados.
3. **Sucursal por defecto.** Todo usuario que cree documentos debe tener sucursal asignada. Sin ella no
   puede crear documentos.
4. **Tasa del día.** Cargue la tasa USD → BOB al inicio de la jornada (o programe la asignación masiva
   por rango). Sin tasa no se puede operar.
5. **No dejar borradores.** Los borradores no mueven stock ni contabilidad; revíselos en **Trabajo →
   Borradores** y confírmelos o cancélelos.
6. **Corregir con documentos, no editando.** Anulación, nota de crédito/débito, devolución o
   revalorización: cada corrección deja rastro. Un documento posteado no se edita.
7. **Respaldo antes de cambios masivos.** Carga masiva, migraciones o actualizaciones: respaldo
   verificado primero.
8. **Cierre ordenado.** Primero documentos, después reportes, luego período. No cierre con borradores o
   conciliaciones abiertas.
9. **Revisar la bitácora** ante cualquier diferencia: dice quién, qué y cuándo.
10. **Un solo entorno de capacitación.** Practique en UAT, nunca en producción.

---

## 7. Rutina de cierre mensual (resumen)

| Día | Tarea | Dónde |
|-----|-------|-------|
| 1–25 | Operación normal; documentos confirmados al día | Ventas, Compras, Inventario, Tesorería |
| Últimos días | Conciliaciones bancarias con diferencia 0; anticipos aplicados | Tesorería |
| Últimos días | Toma de inventario y ajustes si hay diferencias | Inventario |
| Cierre | Retenciones practicadas (Cuadra GL) y sufridas (certificados) | Informes |
| Cierre | Libro IVA generado y cuadrado contra el mayor | Informes |
| Cierre | Estados financieros: Balance, Resultados, Flujo | Informes |
| Cierre | **Salud del tenant** sin desvíos | Informes |
| Cierre | **Cerrar el período** en Años Fiscales | Finanzas |
| Cierre | **Backup** del mes verificado + acta de cierre | Super-admin / consola |

### Cierre anual (gestión)

Además de lo mensual: revisar los 12 períodos, generar el asiento de cierre, ejecutar **Cerrar
gestión**, emitir estados financieros del ejercicio y archivar el acta junto con el backup del cierre.

---

## 8. Errores típicos y qué hacer

| Mensaje / síntoma | Causa | Qué hacer |
|-------------------|-------|-----------|
| No veo el botón de backup | Está en el panel de **super-administración**, no en el tenant. | Ingrese en `/super-admin` con credenciales de super-admin o use el procedimiento de consola. |
| «Script de backup no encontrado» | El backup desde consola se ejecutó fuera del directorio del backend o falta el script. | Ejecute `npm run backup:db` dentro de `backend-erp`. |
| El restore falla a mitad | Versión de herramientas/PostgreSQL distinta, archivo corrupto o base con conexiones activas. | Detenga la aplicación, use las herramientas de la versión del servidor y **restaure primero en una base de prueba**; si falla, restaure el backup previo. |
| La aplicación no arranca después del restore | Migraciones pendientes o esquema distinto. | Ejecute las migraciones (`prisma migrate deploy`) antes de arrancar. |
| El cierre no deja continuar | Documentos en borrador, períodos con asientos o diferencias sin resolver. | Complete los checklists de los capítulos 08, 10 y 11 antes de cerrar. |
| La carga masiva rechaza filas | Columnas renombradas, formatos inválidos o maestros referenciados inexistentes. | Descargue la plantilla de nuevo, respete los encabezados y cargue primero los catálogos. |
| El backup ocupa mucho / tarda | Base grande. | Programe el respaldo fuera del horario de operación y verifique el espacio en disco. |
| El dump quedó en el mismo servidor | No se copió a almacenamiento externo. | Copie el archivo fuera del servidor y verifique que se puede restaurar. |

---

## 9. Checklist final de administración

- [ ] Backup diario programado + copia externa + restore de prueba mensual.
- [ ] Usuarios con sucursal y permisos correctos; sin credenciales compartidas.
- [ ] Tasa de cambio cargada (o asignación masiva vigente).
- [ ] Series de numeración activas para todos los tipos de documento del período.
- [ ] Cierre mensual completo (documentos → reportes → salud → período → backup).
- [ ] Cierre anual con asiento de cierre y acta archivada.
- [ ] Importaciones verificadas contra una muestra en los maestros.

---

[← Anterior: 11 · Contabilidad y reportes](11-contabilidad-y-reportes.md) · [Volver al índice del Tomo 2](indice-tomo-2.md)
