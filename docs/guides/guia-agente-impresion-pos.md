# Guía del agente local de impresión POS (ESC/POS y cajón)

> **Para quién es esta guía:** para administración, soporte o quien instala y mantiene las cajas.
> Explica cómo instalar y operar el **agente local de impresión** del POS, cómo configurar la
> terminal para imprimir en una impresora **ESC/POS** (rollo 58/80 mm) y abrir el **cajón**, y
> cuándo conviene seguir imprimiendo por **PDF/driver** desde el navegador.
>
> **Alcance.** Incremento **2.4 «Impresión y cajón»** de la **Fase 2** del POS (T1192). La
> operación del cajero está en la [guía rápida del cajero](guia-cajero-pos.md) y el detalle del
> capítulo en [13 · POS](../user-manual/13-pos.md) (§5.13). **La impresión y el cajón no generan
> asiento contable, no cambian importes, IVA, stock ni arqueo**; el detalle está en
> [`ACCOUNTING_ENTRIES_GUIDE.md`](ACCOUNTING_ENTRIES_GUIDE.md) y en
> [`FLUJOS_DOCUMENTOS.md`](FLUJOS_DOCUMENTOS.md).

---

## 1. Qué es y cuándo usarlo

El POS tiene **dos transportes de impresión por terminal** (`PosTerminal.printTransport`):

| Transporte | Qué hace | Cuándo usarlo |
|---|---|---|
| **`BROWSER`** (**por defecto**) | Genera un **PDF** y lo abre en el navegador; el PDF se envía a la impresora por el **driver del sistema** (USB, Bluetooth o red). Sirve para **cualquier impresora** y para **carta**, **media carta** y **rollo** | Impresora de red o de escritorio ya instalada en el sistema, **Zebra que solo hable ZPL** (por su driver), carta/media carta, o cuando no se usa impresora térmica ESC/POS |
| **`AGENT`** | El POS pide al backend **bytes ESC/POS en crudo** (rollo **58** u **80** mm) y los envía al **agente local** (`pos-print-agent/`), que los manda a la impresora y abre el **cajón** | Impresora térmica **compatible ESC/POS** de rollo 58/80 mm, con o sin cajón, para tener ticket/X/Z rápidos y **apertura de cajón** desde el POS |

La regla de transporte es una sola:

- Se imprime por el **agente** solo cuando la terminal tiene **`printTransport = AGENT`**, el
  **formato efectivo es `rollo`** y el documento es **ticket**, **Corte X**, **Cierre Z** o
  **prueba de impresión** (`test`).
- **Carta** y **media carta** salen **siempre por PDF/navegador**, aunque el transporte sea
  `AGENT`: el agente solo habla ESC/POS de rollo.
- Si el **agente no está disponible o falla**, el POS **no bloquea** la venta ni la operación: se
  abre el **PDF equivalente** por navegador y se avisa con
  **«No se pudo imprimir en la impresora: se abrió el PDF para imprimir.»**.
- La **venta nunca se bloquea** por la impresora ni por el cajón.

**Qué NO hace el agente:** no implementa **ZPL** (Zebra nativa), no imprime carta/media carta, no
guarda una cola **persistente** de trabajos ni reintenta automáticamente, no se autentica y **no
debe exponerse fuera de la PC de caja** (§11). El **ticket no se imprime solo** al cobrar: se imprime con el
botón existente; el **cajón sí** se abre automáticamente en cada cobro si la terminal lo tiene
configurado (§9).

---

## 2. Requisitos

- **Node.js ≥ 18** en la PC de caja (el agente **no tiene dependencias**: no requiere `npm install`).
- **Windows** o **Linux/macOS**. En **Windows** el spool RAW usa `win-raw-print.ps1` vía
  **Windows PowerShell 5.1** (`powershell.exe`, de serie; `Get-Printer` y el P/Invoke a winspool);
  PowerShell 7 (`pwsh`) sirve si se indica con `POS_AGENT_POWERSHELL`. En **Linux/macOS** se usan
  `lp`/`lpstat` (cliente CUPS; el servicio CUPS debe estar activo).
- La **impresora** instalada y visible para el sistema operativo (nombre tal como lo lista el
  sistema; por ejemplo `POS-80`), compatible con **ESC/POS** y rollo **58** u **80** mm.
- El **cajón** (si se usa) conectado a la impresora (habitualmente por el conector RJ11/RJ12 de la
  impresora) y la impresora compatible con el pulso ESC/POS de apertura.
- Un **puerto local libre** (por defecto **17890**) en la PC de caja, y el agente corriendo en la
  **misma PC** desde la que se usa el POS (o en una dirección alcanzable solo desde la red interna;
  ver §11).
- El **origen del navegador** que abre el POS permitido en el agente (§4): UAT suele ser
  `http://localhost:4200` y on-prem `http://localhost:4300` / `https://localhost:8443`.

---

## 3. Instalación y puesta en marcha

El agente vive en la carpeta **`pos-print-agent/`** de la raíz del repositorio:

| Fichero | Para qué |
|---|---|
| `agent.mjs` | Servidor HTTP local (Node, ESM, sin dependencias) |
| `win-raw-print.ps1` | Envío **RAW** al spool de Windows (winspool: `OpenPrinter`/`StartDocPrinter("RAW")`/`WritePrinter`/`EndDocPrinter`/`ClosePrinter`; `-Copies N` hace **N trabajos RAW en una sola invocación**) |
| `start-agent.cmd` | Arranque en Windows con doble clic (lanza el agente con Node) |
| `package.json` | `"type": "module"` y scripts `start` y `test` |
| `test/agent.test.mjs` | Pruebas `node --test` (sin hardware: usan `--dry-run`) |
| `README.md` | Guía detallada del agente (instalación, API, seguridad, spool real y solución de problemas) |
| `.gitignore` | Ignora `jobs/`, `node_modules/` y `*.log` (los `.bin` del emulador no se versionan) |
| `.gitattributes` | Conserva CRLF en `*.cmd` y `*.ps1` (scripts de Windows) |

**Pasos**

1. Copie la carpeta **`pos-print-agent/`** a la PC de caja (por ejemplo `C:\pos-print-agent\`). No
   hace falta copiar el resto del repositorio ni ejecutar `npm install`.
2. Verifique que **Node** está en el `PATH` (`node --version` ⇒ `v18` o superior).
3. Instale la impresora en el sistema operativo y compruebe su nombre exacto:
   - Windows: **Configuración → Impresoras y escáneres** (o `Get-Printer` en PowerShell).
   - Linux/macOS: `lpstat -a`.
4. Arranque el agente:
   - **Windows:** doble clic en `start-agent.cmd` (o ejecútelo desde una consola).
   - **Manual / Linux / macOS:** `node agent.mjs` (desde la carpeta `pos-print-agent/`).
   - Para dejarlo corriendo en la caja, use el mecanismo de arranque de su sistema (Programador
     de tareas / servicio) apuntando al mismo comando. El agente **no instala** el servicio por sí
     mismo; escribe en la consola y no requiere ventana abierta si se ejecuta como tarea/servicio.
5. Compruebe que responde: abra `http://127.0.0.1:17890/health` en el navegador de la caja o use
   `curl` (§7). Debe devolver `ok: true`.
6. En el POS, configure la terminal (§6) y use **«Probar impresión»** antes de operar el turno.

> **Sin hardware en el repositorio:** el repositorio no incluye impresora ni cajón. Use
> `--dry-run` para verificar el agente y el POS sin hardware (§5). El **spool real no se probó sin
> hardware**; valide la impresora y el cajón en la caja real.

**Opciones de arranque**

| Opción | Variable de entorno | Valor por defecto | Qué hace |
|---|---|---|---|
| `--host <ip\|nombre>` | `HOST` | `127.0.0.1` | Interfaz en la que escucha. Si no es loopback avisa por `stderr` (no hay autenticación). Mantenga `127.0.0.1` salvo necesidad justificada (§11) |
| `--port <puerto>` | `PORT` | `17890` | Puerto local del agente (entero 0..65535) |
| `--dry-run` | `POS_AGENT_DRY_RUN=1` | desactivado | **Emulador**: no toca impresoras; escribe cada trabajo en archivos `.bin` (§5). Valores verdaderos: `1`, `true`, `yes`, `on`, `y`, `si`, `sí`; `--no-dry-run` lo apaga |
| `--jobs-dir <ruta>` | `POS_AGENT_JOBS_DIR` | `%TEMP%\pos-print-agent\jobs` (Windows) / `$TMPDIR/pos-print-agent/jobs` (Linux/macOS) | Carpeta donde `--dry-run` deja los `.bin` |
| `--allow-origin <lista>` | `POS_AGENT_ALLOWED_ORIGINS` | lista de §4 (separada por comas) | **Amplía** los orígenes permitidos (se **suman** a los seis por defecto; se puede repetir y aceptar comas). `*` solo de forma explícita |
| `--mock-printers <lista>` | `POS_AGENT_MOCK_PRINTERS` | `POS-80,Zebra ZD421,Impresora Carta` | Impresoras simuladas que devuelve `/printers` en `--dry-run` (en `--dry-run`, `/print` acepta cualquier nombre) |
| `--help`, `-h` / `--version`, `-V` | — | — | Ayuda / versión (`pos-print-agent 1.0.0`) |

> **Avanzado:** `POS_AGENT_POWERSHELL` permite indicar otro ejecutable de PowerShell para el
> spool RAW de Windows (por defecto `powershell.exe`). La bandera de línea de comandos manda
> sobre la variable de entorno.

> La **URL del agente** que usa el POS se configura **en la terminal** (`printAgentUrl`), por
> defecto **`http://127.0.0.1:17890`**. Si cambia el puerto o el host del agente, actualice esa URL
> en la terminal.

---

## 4. Orígenes CORS

El agente solo acepta peticiones de los **orígenes permitidos** (esquema + host + puerto exactos):

| Entorno | Orígenes que debe permitir |
|---|---|
| **UAT** (frontend en `:4200`) | `http://localhost:4200` y `http://127.0.0.1:4200` |
| **On-prem** (frontend en `:4300` / `:8443`) | `http://localhost:4300`, `http://127.0.0.1:4300`, `https://localhost:8443` y `https://127.0.0.1:8443` |

La lista **por defecto** ya incluye los seis orígenes anteriores:

```text
http://localhost:4200, http://127.0.0.1:4200,
http://localhost:4300, http://127.0.0.1:4300,
https://localhost:8443, https://127.0.0.1:8443
```

- Para **añadir** orígenes: `node agent.mjs --allow-origin "http://localhost:4200,http://127.0.0.1:4200"`
  (o `POS_AGENT_ALLOWED_ORIGINS`). La bandera **suma** a los seis orígenes por defecto; se puede
  repetir y aceptar comas. **No hay opción para restringir la lista**: los seis orígenes por
  defecto siempre están permitidos y `--allow-origin` solo agrega. Use `*` únicamente si se pide
  de forma explícita y justificada.
- **No se usa `*`** salvo pedido explícito y justificado: el agente no pide credenciales y su única
  barrera es el **localhost** y esta lista de orígenes.
- El agente responde con `Access-Control-Allow-Origin` **eco** del origen permitido y
  `Vary: Origin`. Si el `Origin` no está permitido responde **403**
  `{ "ok": false, "error": "Origen no permitido" }`, sin cabecera de permiso.
- El **preflight** `OPTIONS` sobre una ruta conocida responde **204** con
  `Access-Control-Allow-Methods: GET, POST, OPTIONS`, `Access-Control-Allow-Headers: Content-Type`
  y `Access-Control-Max-Age: 600` (y `Access-Control-Allow-Private-Network: true` si el preflight
  lo pide). `OPTIONS` sobre ruta desconocida → **404**. Las peticiones **sin** cabecera `Origin`
  (por ejemplo `curl` o procesos locales) se atienden.
- Si el navegador muestra un error de CORS al usar el agente, revise que el origen exacto de la
  barra de direcciones (esquema, host y puerto) esté en la lista permitida.

> **On-prem con HTTPS (`https://localhost:8443`):** el agente habla `http://` en localhost; el
> navegador puede bloquear la petición desde una página `https` por **contenido mixto** según su
> política. Es un límite/verificación pendiente de la puesta en marcha on-prem; si ocurre, use el
> POS por `http://` en la caja o valide la política del navegador (ver §11 y §12).

---

## 5. Modo emulador (`--dry-run`)

El **emulador** sirve para verificar la instalación, la configuración de la terminal y los flujos
del POS **sin impresora ni cajón**:

```powershell
# Windows (PowerShell), desde la carpeta del agente
node agent.mjs --dry-run --jobs-dir "$env:TEMP\pos24-agent-jobs"
```

```bash
# Linux/macOS
node agent.mjs --dry-run --jobs-dir /tmp/pos24-agent-jobs
```

En `--dry-run`:

- **No** se toca ninguna impresora; `/printers` devuelve las impresoras simuladas de
  `--mock-printers` (`POS-80`, `Zebra ZD421`, `Impresora Carta` por defecto).
- Cada `POST /print` escribe **un `.bin` por copia** en la carpeta de trabajos: la copia 1 como
  `<timestamp>-<jobName>.bin` —`<timestamp>` es UTC con formato `YYYYMMDD-HHmmss-SSS`— (con
  `jobName` ausente se usa `print`) y las copias 2..N como
  `<timestamp>-<jobName>-copia2.bin`, `-copia3.bin`, etc. El nombre se sanea a `[A-Za-z0-9._-]`
  (espacios/acentos → `-`, sin `..`; máx. 80 en archivo y 120 de entrada); si dos trabajos caen en
  el mismo milisegundo, el segundo lleva `-2` antes de `.bin`. Responde `ok: true` con
  `files` (rutas absolutas), `bytesByFile` (bytes por archivo), `bytes` (bytes por copia),
  `totalBytes` y `sha256`.
- Cada `POST /drawer` escribe `<timestamp>-drawer.bin` (los **5 bytes** del pulso) y responde
  `pulseHex: "1b700019fa"`.
- La respuesta de `/health` trae `dryRun: true`.

Así se comprueba de punta a punta —sin hardware— que el POS manda lo que espera el backend:
por ejemplo, que el archivo del cajón contenga exactamente `1b700019fa` y que el ticket contenga
el código de la factura impreso en ESC/POS (en ASCII, sin acentos). **Atención al nombre:** el POS
no manda `jobName`, así que en `--dry-run` el ticket/X/Z/prueba del POS queda como
`<timestamp>-print.bin` (o `-copia2.bin`, etc.), y el cajón como `<timestamp>-drawer.bin`.

> Los `.bin` del emulador son **evidencia de prueba**: no se versionan (`jobs/` está ignorado) y
> no sustituyen la validación con la impresora real.

---

## 6. Configurar la terminal POS

**Dónde:** `Ventas → Punto de venta → Terminales POS` (`/pos-terminals`) → **Editar** el terminal
→ sección **Configuración de venta e impresión** (formato de impresión) y sección **Impresión y
cajón** (transporte, impresora, impresora del cajón, URL del agente, ancho del rollo, copias y
cajón). Son los mismos campos que acepta la API de `pos-terminals`:

| Campo (formulario) | Campo API | Valores / defecto | Qué hace |
|---|---|---|---|
| **Formato de impresión** | `printFormat` | **Por defecto (rollo)**, **Rollo**, **Carta**, **Media carta**; `null` ⇒ `ROLLO` | Formato del **ticket**, del **Corte X / Cierre Z**, de la **cotización** y del **pedido** del POS. `CARTA` ⇒ PDF carta; `MEDIA_CARTA` ⇒ PDF media carta; `ROLLO` ⇒ rollo (ESC/POS si el transporte es `AGENT`) |
| **Transporte de impresión** | `printTransport` | **Navegador / PDF (driver del sistema)** (por defecto) o **Agente local (ESC/POS)** (`BROWSER` / `AGENT`) | Quien imprime el rollo: PDF por el navegador o bytes ESC/POS por el agente local |
| **Impresora (nombre en el sistema)** | `printerName` | opcional; vacío = predeterminada del sistema | Impresora a la que el agente manda el ticket/X/Z. Nombre exacto del sistema (`/printers` lo lista). Vacío ⇒ impresora predeterminada |
| **Impresora del cajón (opcional)** | `drawerPrinterName` | opcional; vacío = la misma | Impresora a la que el agente manda el pulso del cajón. Vacío ⇒ se usa `printerName` (o la predeterminada) |
| **URL del agente local** | `printAgentUrl` | por defecto `http://127.0.0.1:17890` | Dirección del agente que usa el POS. Debe ser `http://` o `https://`; vacío ⇒ `null` y el backend usa `http://127.0.0.1:17890` |
| **Ancho del rollo** | `paperWidth` | **80 mm** (por defecto) o **58 mm**; `null` ⇒ 80 | Solo aplica al **rollo ESC/POS** del agente (58 mm = 32 columnas; 80 mm = 48). El **PDF rollo** sigue en 80 mm |
| **Copias** | `printCopies` | **1** por defecto; entero **1..3** | Copias que se piden al agente en el rollo ESC/POS (el agente admite 1..5 por petición; la terminal limita a 1..3) |
| **La terminal tiene cajón** | `drawerEnabled` | desactivado por defecto | Habilita el **cajón**: muestra **«Abrir cajón»** en el POS y permite la apertura automática en cada cobro |
| **Abrir el cajón en cada cobro** | `drawerOnEverySale` | **activado** por defecto | Con cajón habilitado, abre el cajón automáticamente al completar cada venta. Deshabilitado si el cajón no está habilitado; el botón manual sigue funcionando |

- **Precedencia y valores por defecto:** si la terminal no configura nada, se comporta como antes:
  transporte **`BROWSER`**, formato **`ROLLO`**, ancho efectivo **80**, copias **1**, sin cajón. La
  **URL del agente** por defecto es `http://127.0.0.1:17890`.
- **Validaciones del servidor** (mismos literales en el formulario y en la API):
  - **«El transporte de impresión debe ser "BROWSER" o "AGENT".»**
  - **«El formato de impresión debe ser "ROLLO", "CARTA" o "MEDIA_CARTA".»**
  - **«El ancho de papel debe ser 58 u 80 mm.»**
  - **«Las copias deben ser un entero entre 1 y 3.»**
  - **«El nombre de la impresora no puede superar los 100 caracteres.»** (igual para la impresora
    del cajón)
  - **«La URL del agente de impresión debe ser http(s) válida.»**; si supera 200 caracteres,
    **«La URL del agente de impresión no puede superar los 200 caracteres.»** (vacío ⇒ `null`)
- **«Probar impresión»:** botón del formulario de la terminal (en edición). Envía una
  **prueba** (`POST /pos/print-jobs` con `kind: 'test'` y el `terminalId`): si el transporte es
  `AGENT` y el formato es rollo, la manda al agente; si falla, reintenta en modo navegador
  (`forceBrowser: true`) y abre el PDF de prueba. Los avisos son **«Prueba de impresión enviada»**
  o **«No se pudo imprimir en la impresora: se abrió el PDF para imprimir.»** (si el backend falla
  y tampoco sale el PDF forzado: **«No se pudo probar la impresión: <motivo>»**). El botón está en
  la pantalla de edición de la terminal (`pos:edit`; crear exige `pos:create`; **no** aparece en
  alta ni en vista de solo lectura), y el trabajo `POST /pos/print-jobs` exige `pos:create` +
  terminal accesible (§12 del capítulo 13).
- **«Cambiar de transporte»:** al pasar de `BROWSER` a `AGENT` conviene pulsar **«Probar
  impresión»** y verificar `/printers`; al revés, `BROWSER` sigue funcionando sin agente.

> **La terminal no imprime cartas por ESC/POS.** Con `printTransport = AGENT` y
> `printFormat = CARTA` o `MEDIA_CARTA`, el ticket/X/Z salen por **PDF/navegador**; el agente
> queda solo para el rollo y el cajón. Si necesita Zebra por driver, use `BROWSER` (§10).

---

## 7. Verificación del agente (endpoints)

Rutas del agente (todas en `http://127.0.0.1:17890` por defecto). Las respuestas son JSON
(`Content-Type: application/json; charset=utf-8`, `Cache-Control: no-store`); los errores también:
`{ "ok": false, "error": "..." }`. Códigos: **400** petición inválida, **404** ruta no encontrada
(`Ruta no encontrada`), **405** método no permitido (`Método no permitido`, con cabecera `Allow`,
por ejemplo `GET /print`) y **500** fallo del sistema/impresora. El **400** cubre la validación,
incluido el **cuerpo > 2 MiB**. La ruta tolera `/health/` y `//health` y la query se ignora.
**Timeouts:** petición 15 s, cabeceras 10 s, spool 20 s (en Windows cubre la invocación completa
de `-Copies`; en Linux/macOS, cada `lp`) y `/printers` 10 s. El POS corta la llamada al agente a
**8 s** y cae al PDF.

| Método y ruta | Para qué | Respuesta (`ok: true`) |
|---|---|---|
| `GET /health` | Saber si el agente está vivo y con qué configuración | `{ok, name: "pos-print-agent", version, dryRun, platform, port, allowedOrigins}` |
| `GET /printers` | Listar impresoras que ve el agente (en `--dry-run`, las simuladas) | `{ok, printers: [...], dryRun}` |
| `POST /print` | Enviar bytes ESC/POS en crudo | `{ok, dryRun, printerName, copies, bytes, totalBytes, sha256}` y, en `--dry-run`, `files: [...]` y `bytesByFile: [...]` |
| `POST /drawer` | Abrir el cajón (pulso ESC/POS) | `{ok, dryRun, printerName, bytes: 5, pulseHex: "1b700019fa"}` |

**1) Salud y estado**

```powershell
curl.exe -s http://127.0.0.1:17890/health
```

Ejemplo de respuesta (los valores de `version`, `platform`, `port` y `allowedOrigins` son los de su
instalación):

```json
{"ok":true,"name":"pos-print-agent","version":"1.0.0","dryRun":false,"platform":"win32","port":17890,"allowedOrigins":["http://localhost:4200","http://127.0.0.1:4200","http://localhost:4300","http://127.0.0.1:4300","https://localhost:8443","https://127.0.0.1:8443"]}
```

`platform` es `win32`, `linux` o `darwin`. La versión de esta entrega es **`1.0.0`**.

**2) Impresoras**

```powershell
curl.exe -s http://127.0.0.1:17890/printers
```

Use el **nombre exacto** que devuelve esta lista en **Impresora (nombre en el sistema)** de la
terminal. En `--dry-run` verá `POS-80`, `Zebra ZD421` e `Impresora Carta` (o las de
`--mock-printers`). En modo real la lista sale de `Get-Printer` (Windows) o `lpstat -a`
(Linux/macOS); si el sistema falla, responde **500**
`No se pudo obtener la lista de impresoras: <detalle>`.

**3) Impresión (`/print`)**

Cuerpo: `{ "printerName": "POS-80" | null, "dataBase64": "<bytes ESC/POS en base64>", "copies": 1, "jobName": "..." }`.

- `dataBase64` es **obligatorio** y no puede estar vacío; se decodifica a **≤ 512 KiB**.
- `copies` es un entero **1..5** (por defecto **1**); la terminal pide **1..3** (`printCopies`).
- El cuerpo HTTP completo no puede superar **2 MiB** (si no, **400**
  `El cuerpo de la solicitud supera el límite de 2 MiB.`); si los datos decodificados superan
  **512 KiB**, **400** `Los datos decodificados superan el límite de 512 KiB (recibidos N bytes).`.
- `printerName` vacío o ausente ⇒ impresora **predeterminada** (en el emulador, la primera de
  `--mock-printers`, `POS-80`); `jobName` opcional (≤ 120; por defecto `print`); `printerName`
  ≤ 200 caracteres (si no, **400** `El nombre de la impresora no puede superar los 200
  caracteres.`).
- En **`--dry-run`** escribe un `.bin` por copia y responde:
  `{ "ok": true, "dryRun": true, "printerName": "POS-80", "copies": 1, "bytes": <n>, "totalBytes": <n>,
  "sha256": "<hex>", "bytesByFile": [<n>], "files": ["<ruta absoluta>.bin"] }`. `bytes` es el
  tamaño de **una copia**; `totalBytes` es `bytes × copies`.
- En modo real: en **Windows** las N copias van en **una sola invocación** de `win-raw-print.ps1`
  (`-Copies N`; cada copia es un trabajo RAW independiente, `OpenPrinter`/`StartDocPrinter("RAW")`/
  `WritePrinter`/`EndDocPrinter`/`ClosePrinter`); en **Linux/macOS**, un
  `lp -d <nombre> -o raw <tmp>` (o `lp -o raw`) **por copia**. Así se evita arrancar PowerShell
  (~3 s) una vez por copia y superar el timeout de 8 s del POS. Responde
  `{ "ok": true, "dryRun": false, "printerName": "<nombre o null>", "copies": 1, "bytes": <n>,
  "totalBytes": <n>, "sha256": "<hex>" }`. `printerName: null` significa impresora predeterminada.
- **Errores de validación (400):** JSON inválido → `El cuerpo debe ser JSON válido.`; cuerpo no
  objeto → `El cuerpo debe ser un objeto JSON.`; falta `dataBase64` → `Falta el campo "dataBase64".`;
  tipo → `El campo "dataBase64" debe ser una cadena de texto en base64.`; vacío → `El campo
  "dataBase64" está vacío.`; base64 inválido → `El campo "dataBase64" no contiene base64 válido.`;
  `printerName` no cadena → `El nombre de la impresora debe ser una cadena de texto.`; caracteres
  de control → `El nombre de la impresora contiene caracteres no válidos.`; `copies` inválido →
  `Las copias deben ser un entero entre 1 y 5.`; `jobName` no cadena → `El nombre del trabajo
  (jobName) debe ser una cadena de texto.`; `jobName` > 120 → `El nombre del trabajo (jobName) no
  puede superar los 120 caracteres.`.
- **Errores del spool (500):** `No se pudo imprimir en la impresora "NOMBRE": <detalle>` o
  `No se pudo imprimir en la impresora predeterminada: <detalle>`. Con más de una copia, el
  `<detalle>` empieza por `copia i de N: ` (por ejemplo `No se pudo imprimir en la impresora
  "POS-80": win-raw-print: no se pudo enviar a la impresora 'POS-80': copia 2 de 3: …`); el texto
  de `win-raw-print.ps1` empieza por `win-raw-print: ` (códigos: 0 ok, 2 archivo/argumentos, 3
  sin impresora predeterminada, 4 `OpenPrinter`, 5 `StartDocPrinter`, 6 `WritePrinter`, 7
  `EndDocPrinter`, 1 inesperado). `-Copies` admite 1..100 (el agente manda 1..5); `-Copies 0` ⇒
  código 2.

La vía normal es el botón **«Probar impresión»** de la terminal o **«Imprimir ticket»** del POS:
el backend arma los bytes con el ancho y las copias configurados. Para una sonda manual con
`curl`, un contenido ESC/POS mínimo válido es el inicializador `1B 40` (en base64, `G0A=`).

> **PowerShell 5.1:** el JSON **inline** con comillas simples (`-d '{"printerName":...}'`) no
> llega bien a `curl.exe` desde PowerShell 5.1 (se pierden las comillas internas y el agente
> responde `El cuerpo debe ser JSON válido.`). Use un **archivo** con `--data-binary "@archivo"`:

```powershell
# payload-print.json: {"printerName":"POS-80","dataBase64":"G0A=","copies":1,"jobName":"prueba"}
curl.exe -sS -X POST http://127.0.0.1:17890/print `
  -H "Content-Type: application/json" --data-binary "@payload-print.json"
```

> En `cmd.exe` o bash el inline `-d '{"printerName":"POS-80",...}'` sí funciona; en PowerShell
> 5.1 use el archivo.

**4) Cajón (`/drawer`)**

Cuerpo: `{ "printerName": "POS-80" | null, "pulseMs": 50 }`. Ambos campos son opcionales:
`printerName` vacío ⇒ predeterminada (en el emulador, la primera mock; en real, `null`); `pulseMs`
es un entero **20..200** (si no se envía, **50**: 50 ms de encendido y 500 ms de apagado). El
pulso es `ESC p m t1 t2` = `1B 70 00 t1 t2` con `t1 = round(pulseMs/2)` y `t2 = 250` (`0xFA`):
`20 → 1b70000afa`, `50 → 1b700019fa`, `100 → 1b700032fa`, `200 → 1b700064fa`.

```powershell
# payload-drawer.json: {"printerName":"POS-80"}
curl.exe -sS -X POST http://127.0.0.1:17890/drawer `
  -H "Content-Type: application/json" --data-binary "@payload-drawer.json"
```

Respuesta esperada:

```json
{"ok":true,"dryRun":true,"printerName":"POS-80","bytes":5,"pulseHex":"1b700019fa"}
```

El pulso es el estándar ESC/POS **`1B 70 00 19 FA`** (5 bytes), el mismo que registra el emulador
en `<timestamp>-drawer.bin`. La apertura real se comprueba en el cajón físico; el agente informa
al navegador del resultado del spool, pero **el backend audita la apertura ordenada** (§9).
Errores: `pulseMs` fuera de rango → `El pulso del cajón (pulseMs) debe estar entre 20 y 200 ms.`
(no número: `El pulso del cajón (pulseMs) debe ser un número entre 20 y 200 ms.`); si el spool
falla → **500** `No se pudo abrir el cajón en la impresora "NOMBRE": <detalle>` o `No se pudo
abrir el cajón en la impresora predeterminada: <detalle>`.

**5) Verificación desde el POS (recomendada antes del turno)**

1. Con la terminal en `AGENT` y el agente en `--dry-run` (o con la impresora real), pulse
   **«Probar impresión»** en el formulario del terminal.
2. En `--dry-run`, compruebe que apareció un `.bin` en la carpeta de trabajos y que su contenido
   corresponde a la prueba.
3. Cobre una venta de prueba (o use una venta existente) y verifique el **toast** y el archivo del
   ticket; si la terminal tiene cajón, verifique el archivo del pulso y la apertura física.
4. Con caja abierta, pulse **«Abrir cajón»** y verifique otro pulso (apertura manual).

---

## 8. Ticket, Corte X y Cierre Z (contenido y ESC/POS)

El **backend** arma el contenido y decide el modo; el frontend solo lo entrega:

- **`POST /pos/print-jobs`** (`pos:create` + terminal accesible) recibe
  `{ terminalId, kind: 'ticket'|'corte-x'|'cierre-z'|'test', invoiceId?, sessionId?, format?, forceBrowser? }`.
  - `format` omitido ⇒ el **formato de impresión de la terminal** (`null` ⇒ `rollo`).
  - `forceBrowser: true` ⇒ siempre PDF/navegador.
  - **Modo `agent`**: solo si `!forceBrowser` **y** `printTransport = AGENT` **y** formato efectivo
    `rollo` (y el `kind` es `ticket`, `corte-x`, `cierre-z` o `test`). Devuelve
    `bytesBase64` (ESC/POS), `mime: "application/octet-stream"` y un nombre
    `ticket-<código>.escpos` / `corte-x-<idSesión>.escpos` / `cierre-z-<idSesión>.escpos` /
    `prueba-<código terminal>.escpos`.
  - **Modo `browser`**: devuelve `pdfBase64` y un nombre
    `ticket-<código>.pdf` / `corte-x-<idSesión>.pdf` / `cierre-z-<idSesión>.pdf` /
    `prueba-<código terminal>.pdf` con el **mismo generador de datos** y los builders de PDF existentes
    (se agrega **media carta**; `carta` sigue siendo Letter y `rollo` sigue en 80 mm).
  - Respuesta común: `{ mode, kind, format, paperWidth: 58|80, copies, printerName, agentUrl,
    mime, filename, bytesBase64?, pdfBase64? }`. `agentUrl` es `printAgentUrl` de la terminal o
    **`http://127.0.0.1:17890`**.
- **El contenido es el mismo del PDF** (un solo generador de datos). El **ticket** incluye empresa
  (nombre, NIT, dirección/teléfono si hay), «TICKET / FACTURA POS», código, fecha/hora del tenant,
  cliente, líneas (cantidad × nombre, importe; descuentos si aplican), `Subtotal`, `IVA`, `TOTAL`,
  `Propina` y `Total a pagar` solo si `tipAmount > 0`, medios de pago y `¡Gracias!`. El **Corte X**
  y el **Cierre Z** incluyen empresa, título (`CORTE X` / `CIERRE Z`), terminal/cajero/sesión y
  fechas, apertura, ventas (`totalSales`), efectivo imputado, propinas (`tipsTotal`/`cashTips` si
  > 0), desglose por método, movimientos por tipo y neto, esperado/contado/diferencia y, en el Z,
  cierre y —si aplica— quién cerró (`Cerró:`). La **prueba** dice «PRUEBA DE IMPRESIÓN» (en
  ESC/POS, `PRUEBA DE IMPRESION`) e incluye terminal/código, fecha/hora, formato/ancho/copias y
  línea de corte.
- **ESC/POS (rollo):** inicialización `1B 40`; **texto ASCII** (los acentos, `ñ` y `—` se
  transliteran; el PDF conserva los acentos); negrita `1B 45 01/00`; alineación `1B 61 00/01/02`;
  **58 mm = 32 columnas** y **80 mm = 48**; salto de línea `\n`; avance `1B 64 03`; **corte**
  `1D 56 42 00` (o `1D 56 41 00`).
- **Copias:** el backend devuelve `copies` (1..3 desde la terminal) y el POS las pasa al agente
  (`POST <agentUrl>/print` con `{ printerName, dataBase64, copies }`); el agente hace una copia
  por cada una (`1..5`): en **Windows**, las N copias en **una sola invocación** de
  `win-raw-print.ps1` (`-Copies N`); en **Linux/macOS**, un `lp` por copia.
- **Ticket:** el botón **Imprimir ticket** (en **¡Venta Exitosa!**) y **Ver/Imprimir** de la
  factura/reserva usan `kind: 'ticket'`. En modo `agent` el POS llama al agente y muestra
  **«Ticket enviado a la impresora»**; si el agente falla, reintenta con `forceBrowser: true` y
  abre el PDF con el aviso de fallback. En modo `browser` abre el PDF (blob) en una pestaña.
- **Corte X / Cierre Z:** usan `kind: 'corte-x'` / `'cierre-z'` con el formato de la terminal;
  `corte-x` exige `sessionId` y una sesión **abierta** del POS de la terminal (si no está abierta,
  **409** `El Corte X requiere una sesión abierta.`); `cierre-z` exige `sessionId` y una sesión
  **cerrada** (si no, **409** `El cierre Z requiere una sesión cerrada.`). Si falta `sessionId`:
  **400** `La sesión (sessionId) es obligatoria para imprimir el Corte X.` / `… el Cierre Z.`.
  Si el agente falla, se abre el **PDF equivalente** y se avisa. La reimpresión del Z conserva su
  sello (§8.5 del capítulo 13); el formato no altera importes ni sello.
- **Cotización / pedido del POS:** su **Imprimir** usa el formato de la terminal mapeado a
  `format=rollo|carta|media-carta` en `GET /pos/sales-docs/:type/:id/pdf` y **sigue por
  navegador** (PDF/driver); no pasa por el agente.
- **La impresión no cambia importes, IVA, stock ni arqueo**; el ticket/X/Z muestran los mismos
  datos que el PDF existente. La **propina** se imprime aparte como en §5.12.

---

## 9. Cajón: automático y manual

**Configuración en la terminal:** **La terminal tiene cajón** (`drawerEnabled`, desactivado por
defecto) y **Abrir el cajón en cada cobro** (`drawerOnEverySale`, activado por defecto; se
deshabilita si no hay cajón). **Impresora del cajón** (`drawerPrinterName`) es opcional: si está
vacía, el pulso va a `printerName` o a la impresora predeterminada.

> **El cajón va siempre por el agente local**, aunque el **transporte de impresión** de la
> terminal sea **`BROWSER`** (PDF/driver): el navegador no puede mandar el pulso ESC/POS. Si la
> terminal tiene cajón, el POS llama a `printAgentUrl` para `/drawer`; el transporte solo decide
> cómo se imprime el ticket/X/Z.

**Apertura automática (en cada cobro).** Tras **`POST /pos`** exitoso, si la terminal tiene
`drawerEnabled` **y** `drawerOnEverySale`, el POS llama a `POST /pos/drawer/open` con
`{ terminalId, source: 'sale', invoiceId }` y luego manda el pulso al agente. **No bloquea la venta
ni el diálogo de éxito**: si falla, se conserva el éxito y se muestra **«No se pudo abrir el
cajón: <motivo>»**. El cajón se abre **en cada cobro** (según la configuración), no solo en
efectivo.

**Apertura manual.** El botón **«Abrir cajón»** aparece en la cabecera/barra del POS cuando la
terminal activa tiene `drawerEnabled`; si no hay sesión abierta queda deshabilitado con el tooltip
**«Abre la caja para abrir el cajón»**. Llama a `POST /pos/drawer/open` con
`{ terminalId, source: 'manual' }` y luego al agente. Avisos: **«Cajón abierto»** o
**«No se pudo abrir el cajón: <motivo>»**; no bloquea nada. Sin cajón configurado el botón no se
muestra.

**`POST /pos/drawer/open`** (`pos:create`, terminal accesible). Cuerpo:
`{ terminalId, source?: 'manual'|'sale', invoiceId?: number }` (`source` por defecto `manual`).

| Situación | Respuesta |
|---|---|
| La terminal no tiene cajón (`drawerEnabled = false`) | **400** `La terminal no tiene cajón configurado.` |
| El usuario no tiene sesión **OPEN** en la terminal | **409** `Abre la caja para abrir el cajón.` |
| `source = 'sale'` con `drawerOnEverySale = false` | **400** `La terminal no abre el cajón automáticamente en cada cobro.` |
| `source = 'sale'` sin `invoiceId`, o factura que no es del POS de la terminal en la sesión abierta | **404** `La factura no es una factura del POS de esta terminal.` |

Respuesta: `{ ok: true, source, sessionId, invoiceId, printerName, drawerPrinterName, agentUrl, pulseMs: 50 }`.
El POS manda al agente `POST /drawer` con `{ printerName: drawerPrinterName ?? printerName }`.

**Auditoría.** Cada apertura ordenada queda en `AuditLog` como **`POS_DRAWER_OPEN`**, acción
**`CREATE`**, `entityId = invoiceId ?? 0`, con `changes.after: { terminalId, terminalCode,
sessionId, source, invoiceId, printerName, drawerPrinterName }` (`changes.kind:
'document-change'`, `changes.before: null`, `changes.fields`) y motivo en **`changes.reason`**:
**`Apertura de cajón por cobro`** (`source = 'sale'`) o **`Apertura manual de cajón`**
(`source = 'manual'`). Se audita la **apertura ordenada por el backend** (la intención); el éxito
físico del pulso lo reporta el agente al navegador y **no se audita aparte**. Si el agente falla
después de auditar, la intención queda registrada y el POS avisa del error.

**Errores típicos del cajón:** se documentan en §12 y en el capítulo 13 (§13). El cajón no
genera asiento ni movimiento de caja: es un periférico, no un documento.

---

## 10. Zebra/ZPL vs ESC/POS y el cajón

- **El agente habla ESC/POS, no ZPL.** Una **Zebra que solo hable ZPL** (por ejemplo modelos de
  etiquetas) se imprime por **`BROWSER`**: PDF rollo por el **driver del sistema** (o del
  fabricante). No hay implementación de ZPL en 2.4; se declara como límite y se evaluará si el
  hardware real lo exige.
- **Zebra con soporte ESC/POS** (o modo emulación) puede usarse con el agente; confirme el modelo
  y su documentación antes de configurar `AGENT`.
- **Cajón:** requiere una impresora **compatible con el pulso ESC/POS** (`1B 70 00 19 FA`) o la
  opción del driver. Si el cajón está conectado a una **Zebra ZPL**, el pulso ESC/POS del agente
  **no lo abrirá**; en ese caso use la opción del driver o valide con el hardware real si el cajón
  se abre por `BROWSER`.
- **Recomendación para una caja con Zebra de etiquetas + ticket térmico:** deje el ticket y el
  cajón en la térmica ESC/POS (`AGENT`) y las etiquetas por su driver/flujo aparte; o todo por
  `BROWSER` si la Zebra imprime el rollo correctamente por su driver. Verifique **«Probar
  impresión»** y una venta real antes de operar.

---

## 11. Seguridad

- **Solo localhost:** el agente escucha en **`127.0.0.1`** por defecto. No lo exponga a Internet ni
  abra el puerto en el firewall salvo una red interna controlada y con decisión explícita. Si usa
  `--host` con una dirección que no es loopback, el agente avisa por `stderr` (no hay
  autenticación).
- **Sin credenciales:** el agente **no pide autenticación** (está pensado para la misma PC de
  caja). Por eso su única barrera es el bind local y la lista de **orígenes CORS**; no use `*`
  salvo pedido explícito y justificado, y no lo corra en una máquina compartida o expuesta.
- **Sin TLS propio:** el agente sirve `http://`. En on-prem con el POS en `https://…:8443`, el
  navegador puede bloquear la llamada a `http://127.0.0.1:17890` por **contenido mixto** según su
  política (ver §4 y §12); es una limitación a verificar en la puesta en marcha on-prem.
- **Orígenes exactos:** permita solo los orígenes reales del frontend (UAT `:4200`; on-prem
  `:4300`/`:8443`, §4). Un origen no listado recibe **403** `Origen no permitido`.
- **HTTPS del frontend on-prem:** si el POS se sirve por `https://…:8443`, ese es el origen que
  debe permitir el agente; la URL del agente en la terminal suele ser `http://127.0.0.1:17890`
  (tráfico local), pero el navegador puede bloquearla por **contenido mixto** (§4).
- **Datos:** el agente recibe **bytes base64** del ticket y los manda a la impresora; no guarda
  base de datos ni credenciales. No registra el contenido del ticket (solo metadatos). En
  `--dry-run` los trabajos quedan en la carpeta de `--jobs-dir` como `.bin` (datos del
  ticket/cajón): ubíquela en una carpeta local controlada y limpie los archivos de prueba cuando
  termine.
- **Límites de tamaño:** el agente valida el cuerpo (≤ 2 MiB) y `dataBase64` (≤ 512 KiB
  decodificados), `copies` 1..5 y `pulseMs` 20..200, y responde errores JSON.
- **Ejecución:** corra el agente con un usuario de la caja y permisos mínimos; no ejecute scripts
  ni binarios descargados de terceros. `win-raw-print.ps1` se usa solo desde el agente.
- **CORS no es autenticación:** no asuma que el agente está protegido por CORS frente a otro
  proceso local; manténgalo en la PC del POS.

---

## 12. Solución de problemas

| Síntoma | Causa probable | Qué hacer |
|---|---|---|
| El POS muestra **«No se pudo imprimir en la impresora: se abrió el PDF para imprimir.»** | El agente no está corriendo, la URL/puerto no coincide, el origen no está permitido o la impresora falló | Verifique `/health` y `/printers`; revise `printAgentUrl` en la terminal; permita el origen exacto (§4); vea la consola del agente; si persiste, imprima el PDF (el flujo no se bloquea) |
| **«No se pudo abrir el cajón: <motivo>»** al cobrar o pulsar **«Abrir cajón»**. El `<motivo>` puede ser el mensaje del backend (`La terminal no tiene cajón configurado.`, `Abre la caja para abrir el cajón.`, `La terminal no abre el cajón automáticamente en cada cobro.`, `La factura no es una factura del POS de esta terminal.`) o del agente (`No se pudo conectar con el agente de impresión.`, `El agente de impresión no respondió en 8 s.`, `El agente de impresión respondió con un error (HTTP N).`) | Agente caído, impresora del cajón mal configurada, cajón no conectado o pulso no soportado | Revise `/drawer` en `--dry-run`, la impresora del cajón y `drawerPrinterName`; valide el hardware (§10). La venta queda completada |
| El botón **«Abrir cajón»** no aparece | La terminal activa no tiene `drawerEnabled` | Active **La terminal tiene cajón** en **Terminales POS** (y guarde) |
| **«Abrir cajón»** está deshabilitado con «Abre la caja para abrir el cajón» | No hay sesión **OPEN** en la terminal | Abra caja (§3 del capítulo 13) |
| **400** `La terminal no tiene cajón configurado.` | Se abrió el cajón por API/terminal sin `drawerEnabled` | Habilite el cajón en la terminal |
| **409** `Abre la caja para abrir el cajón.` | No hay sesión abierta del usuario en la terminal | Abra caja; el cajón automático/manual exige sesión abierta |
| **400** `La terminal no abre el cajón automáticamente en cada cobro.` | Se pidió `source: 'sale'` con `drawerOnEverySale = false` | Active **Abrir el cajón en cada cobro** o use la apertura manual |
| **404** `La factura no es una factura del POS de esta terminal.` | La factura no es del POS de la terminal o no pertenece a la sesión abierta | Use la factura correcta de esa terminal/sesión |
| **403** `Origen no permitido` en la consola del navegador | El origen del frontend no está en `--allow-origin`/`POS_AGENT_ALLOWED_ORIGINS` | Agregue el origen exacto (esquema+host+puerto) y reinicie el agente |
| `/health` no responde o `ECONNREFUSED` | El agente no está iniciado, el puerto está ocupado o la URL es otra | Arranque el agente (`start-agent.cmd` o `node agent.mjs`); revise el puerto y `printAgentUrl`; cierre el proceso que ocupe 17890 |
| `/printers` no lista la impresora | Nombre distinto, impresora no instalada o `--dry-run` activo (lista las simuladas) | Use el **nombre exacto** del sistema; instale la impresora; si está en `--dry-run`, verá `POS-80`, `Zebra ZD421`, `Impresora Carta` |
| El archivo del emulador no aparece | `--dry-run` no está activo o la carpeta `--jobs-dir` es otra | Verifique `dryRun` en `/health` y la carpeta de trabajos; use la ruta absoluta de `--jobs-dir` |
| La impresora recibe el trabajo pero no imprime o sale ilegible | Impresora no ESC/POS, ancho distinto (58/80), driver en modo gráfico o papel/atasco | Ajuste **Ancho del rollo** a la impresora; use una ESC/POS real o `BROWSER`; revise la cola de impresión del sistema |
| El agente responde **400** en `/print` | `dataBase64` vacío, base64 inválido o > 512 KiB, `copies` fuera de 1..5, `printerName`/`jobName` inválidos o cuerpo > 2 MiB | Use el flujo del POS; si prueba por `curl`, envíe base64 válido, `copies` 1..5 y nombres válidos (el cuerpo > 2 MiB es **400** `El cuerpo de la solicitud supera el límite de 2 MiB.`) |
| El agente responde **400** en `/drawer` | `pulseMs` fuera de 20..200 | Omita `pulseMs` (50 ms) o use un entero 20..200 |
| El cajón no se abre con una **Zebra ZPL** | La Zebra ZPL no interpreta el pulso ESC/POS | Use una impresora ESC/POS para ticket/cajón o la opción del driver; no hay ZPL en 2.4 (§10) |
| **«Prueba de impresión enviada»** pero no salió nada | La prueba salió en modo navegador (PDF) o la impresora falló | Revise el formato/transporte de la terminal; en `AGENT`+rollo debe usar el agente; mire la consola del agente y `/printers` |
| **«Ticket enviado a la impresora»** y el ticket no contiene acentos | Es el comportamiento esperado del ESC/POS: el rollo es ASCII (transliterado); el PDF conserva acentos | Use `BROWSER`/PDF si necesita acentos; el contenido es el mismo |
| **`start-agent.cmd`** se cierra con `[pos-print-agent] No se encontro Node.js en el PATH.` | Node no está en el `PATH` de esa consola | Instale **Node.js ≥ 18**, abra una consola nueva y compruebe `node --version`; o ejecute `node agent.mjs` desde la carpeta |
| El agente responde **405** `Método no permitido` | Se llamó a una ruta con el método equivocado (por ejemplo `GET /print`) | Use `GET` para `/health` y `/printers`, `POST` para `/print` y `/drawer` |
| El agente responde **400** `El cuerpo de la solicitud supera el límite de 2 MiB.` | El cuerpo HTTP es demasiado grande | Use el flujo del POS; el ticket/X/Z reales van muy por debajo del límite |
| El agente responde **404** `Ruta no encontrada` | URL mal escrita (`/printt`, `/healthz`, etc.) | Revise la ruta; el agente tolera `/health/` y `//health`, no otros alias |
| En on-prem con `https://…:8443`, el navegador bloquea la llamada al agente (contenido mixto) | El POS está en HTTPS y el agente en `http://127.0.0.1:17890`; la política del navegador puede bloquearlo | Verificación pendiente on-prem; use el POS por `http://` en la caja, valide la política del navegador o imprima por `BROWSER` (PDF/driver) |
| `--host 0.0.0.0` muestra un aviso por `stderr` | El agente escucha fuera de loopback y no tiene autenticación | Mantenga `127.0.0.1`; si expone en red interna, hágalo con decisión explícita y firewall (§11) |
| `win-raw-print` falla con código 3/4/5/6/7 | Sin impresora predeterminada (3), `OpenPrinter` (4), `StartDocPrinter` (5), `WritePrinter` (6) o `EndDocPrinter` (7) | Compruebe el nombre de la impresora (`/printers`), que esté instalada y disponible; vea el detalle que devuelve el agente en el **500** |
| Los `.bin` del emulador no tienen el nombre que esperaba | El POS no manda `jobName` y el emulador usa `print` | El ticket/X/Z/prueba quedan como `<timestamp>-print.bin` (copias `-copia2.bin`, …) y el cajón como `<timestamp>-drawer.bin`; `--dry-run`/`--help` muestran las opciones |
| La venta se bloqueó por impresora/cajón | No debería: ambos fallan sin bloquear la venta | Revise que el error se muestre como aviso; si la venta no se completó por otro motivo, vea el capítulo 13 §13 |
| El formato **Media carta** no sale por el agente | Es el comportamiento esperado: carta/media carta siempre van por PDF/navegador | Use `BROWSER` para media carta; el agente solo imprime rollo 58/80 |

---

## 13. Límites declarados

- **Sin hardware en el repositorio:** el repo no incluye impresora ni cajón; las pruebas del agente
  se hacen con `--dry-run` y **el spool real no se probó sin hardware**. La validación con la
  impresora y el cajón reales es responsabilidad de la puesta en marcha.
- **Sin TLS ni autenticación en el agente:** escucha en `http://127.0.0.1` por defecto, con
  allowlist CORS; `--host` fuera de loopback solo con aviso. En on-prem HTTPS puede aplicar el
  bloqueo de **contenido mixto** del navegador (verificación pendiente).
- **Solo ESC/POS de rollo 58/80 mm:** el agente no imprime carta ni media carta (esas siempre van
  por PDF/navegador), no implementa **ZPL** y no cambia el formato del PDF rollo (sigue en 80 mm).
- **Cajón:** solo con `drawerEnabled`; requiere una impresora compatible con el pulso ESC/POS (o
  la opción del driver). Si el cajón está conectado a una Zebra ZPL, el pulso ESC/POS no lo abre.
- **Sin cola persistente ni reintentos:** si el agente o la impresora fallan, el POS **no
  reintenta** la impresión; cae al **PDF** y avisa. El agente serializa los spools en orden (un
  trabajo a la vez, copias en orden), pero **no persiste trabajos ni consulta el estado de la
  cola**; no hay impresión parcial ni reimpresión automática. El agente **no instala** un servicio
  de Windows ni un demonio systemd: el arranque automático lo configura el administrador (tarea
  programada, servicio o equivalente).
- **Sin auto-impresión del ticket al cobrar:** el ticket se imprime con el botón; el **cajón** sí
  es automático según `drawerOnEverySale`.
- **Auditoría:** se audita la apertura ordenada (`POS_DRAWER_OPEN`); el éxito físico del pulso lo
  reporta el agente al navegador y no se audita aparte.
- **Un agente por PC de caja:** un `printAgentUrl` por terminal; no hay balanceo entre agentes ni
  enrutamiento por tipo de documento (más allá de `printerName` y `drawerPrinterName`).
- **Sin credenciales y sin cifrado propio del agente:** está pensado para `127.0.0.1` y orígenes
  permitidos. No lo exponga a la red abierta.
- **Imprenta y contabilidad:** imprimir o abrir el cajón **no genera asiento contable, no cambia
  importes/IVA/stock/arqueo** y no crea documentos comerciales; el detalle está en
  [`ACCOUNTING_ENTRIES_GUIDE.md`](ACCOUNTING_ENTRIES_GUIDE.md) y
  [`FLUJOS_DOCUMENTOS.md`](FLUJOS_DOCUMENTOS.md).

---

## 14. Referencias

- **Manual del POS (impresión y cajón, configuración de terminal, permisos, errores y límites):**
  [cap. 13 · POS](../user-manual/13-pos.md)
  ([§5.13 Impresión y cajón](../user-manual/13-pos.md#513-impresión-y-cajón-incremento-24-de-fase-2),
  [§2 Terminales POS](../user-manual/13-pos.md#2-terminales-pos)).
- **Guía del cajero:** [«Imprimir y abrir el cajón»](guia-cajero-pos.md#410-imprimir-y-abrir-el-cajón)
  y [guía rápida del cajero](guia-cajero-pos.md).
- **Tesorería (Corte X/Z, arqueo y cajón):** [cap. 10 §5](../user-manual/10-tesoreria.md#5-caja-y-pos).
- **Usuarios, roles y permisos:** [cap. 05](../user-manual/05-usuarios-roles-permisos.md).
- **Ventas (formatos de PDF y ticket):** [cap. 06 §13](../user-manual/06-ventas.md#13-pdf-e-impresión).
- **Contabilidad (sin asiento por impresión/cajón):** [`ACCOUNTING_ENTRIES_GUIDE.md`](ACCOUNTING_ENTRIES_GUIDE.md).
- **Flujos de documentos:** [`FLUJOS_DOCUMENTOS.md`](FLUJOS_DOCUMENTOS.md).
- **Plan de Fase 2:** [`docs/plans/plan-pos-fase2.md`](../plans/plan-pos-fase2.md) (§2.4).
