# pos-print-agent — agente local de impresión POS

> **POS Fase 2 · Incremento 2.4 «Impresión y cajón» (T1192).**
> Servidor HTTP local, **Node ≥ 18 y sin dependencias**, que imprime **bytes ESC/POS en crudo** (rollo
> 58/80 mm) por el spool RAW del sistema y abre el **cajón** con el pulso ESC/POS. Corre en la máquina
> del POS y escucha **solo en loopback** (`127.0.0.1:17890` por defecto).

Este README es la guía de la carpeta. La guía de usuario del manual vive en
[`docs/guides/guia-agente-impresion-pos.md`](../docs/guides/guia-agente-impresion-pos.md).

---

## 1. Qué es y cómo encaja

El navegador del POS no puede abrir el spooler del sistema ni mandar bytes RAW a una impresora. El
incremento 2.4 parte el trabajo en dos:

1. **Backend ERP**: compone el contenido y genera los **bytes ESC/POS** del ticket, Corte X, Cierre Z o
   prueba (ancho 58/80, negritas, alineación, corte). También decide el modo (`browser` o `agent`) y
   la impresora/copias de la terminal.
2. **Agente local (este paquete)**: recibe esos bytes por HTTP desde el navegador (`fetch`), los
   valida y los entrega **tal cual** al spool RAW del sistema; para el cajón construye el pulso
   `ESC p` de 5 bytes y lo envía por la misma vía.

```
Navegador del POS (Angular)                    Backend ERP
   │  POST /pos/print-jobs  /  POST /pos/drawer/open
   │──────────────────────────────────────────────▶│  compone ESC/POS / decide modo
   │◀── {mode:'agent', bytesBase64, copies,        │
   │     printerName, agentUrl}                     │
   │
   │  fetch(agentUrl + '/print' | '/drawer')        (CORS: solo orígenes permitidos)
   ▼
pos-print-agent   (127.0.0.1:17890, sin credenciales)
   ├─ --dry-run (emulador): escribe <ts>-<job>.bin en --jobs-dir; NO toca impresoras
   └─ real: RAW al spooler
        ├─ Windows: win-raw-print.ps1 → winspool.drv (OpenPrinter/StartDocPrinter "RAW"/WritePrinter)
        └─ Linux/macOS: lp -d <impresora> -o raw <temporal>
```

**El agente no compone tickets.** Los bytes ESC/POS son opacos para él: los valida (base64, tamaño,
copias), los escribe en el emulador o los manda en crudo. La única secuencia que construye es el
**pulso del cajón** (`1B 70 00 19 FA` por defecto).

### 1.1 Qué hace y qué NO hace

| Sí hace | No hace (límite declarado) |
|---|---|
| `GET /health`, `GET /printers`, `POST /print`, `POST /drawer` (+ `OPTIONS` CORS) | No genera el contenido del ticket ni ESC/POS de texto/corte (lo hace el backend). |
| Escucha en `127.0.0.1:17890` y valida orígenes CORS. | No tiene autenticación, usuarios ni TLS: no está hecho para exponerse a la red. |
| Emulador `--dry-run`: un `.bin` por copia y `<ts>-drawer.bin`. | El emulador no simula una impresora ni valida que la impresora exista. |
| Spool RAW en Windows (winspool P/Invoke) y Linux/macOS (`lp -o raw`). | **No habla ZPL** (Zebra): una Zebra ZPL se imprime por `BROWSER` (PDF/driver). |
| Pulso de cajón ESC/POS `1B 70 00 19 FA` y `pulseMs` 20..200. | No imprime cartas ni media carta (esos formatos van siempre por PDF/navegador). |
| Cola secuencial de spool: un trabajo a la vez, copias en orden. | No reintenta ni consulta el estado de la cola; si el agente falla, el POS abre el PDF. |
| Logs de metadatos (método, ruta, estado, impresora, bytes, copias, archivos). | No registra el contenido de los trabajos (puede llevar datos del cliente). |
| Límites de cuerpo/payload/copias/tiempos. | No instala un servicio de Windows ni un demonio systemd (ver §5). |

El POS **no se bloquea** si el agente no está o falla: el frontend abre el PDF equivalente y avisa
(`No se pudo imprimir en la impresora: se abrió el PDF para imprimir.`). La venta nunca se bloquea por
impresora ni por cajón.

---

## 2. Requisitos

- **Node.js 18 o superior** en el `PATH` de la máquina del POS (probado con **v24.22.3**).
  `node -v` debe responder `v18.x` o mayor. No se necesita `npm install`: el agente no tiene
  dependencias.
- **Windows** 10/11/Server con **Windows PowerShell 5.1** (`powershell.exe`), que está de serie:
  se usa para `Get-Printer` y para `win-raw-print.ps1` (P/Invoke a `winspool.drv`). PowerShell 7
  (`pwsh`) también sirve si se indica con `POS_AGENT_POWERSHELL`.
- **Linux / macOS** con **CUPS**: `lp` y `lpstat` disponibles (paquete `cups-client` en Debian/Ubuntu;
  `cups` en macOS).
- Impresora **compatible ESC/POS** para rollo 58/80 mm y, si se usa cajón, cajón conectado a la
  impresora (conector RJ11/RJ12) o una impresora que acepte el pulso ESC/POS. Para cartas/media
  carta o Zebra ZPL se usa el transporte `BROWSER` (PDF por el driver del sistema), no el agente.
- El usuario que ejecuta el agente debe tener permiso para imprimir en la impresora configurada.
- Nada de permisos de administrador para el modo normal; el puerto `17890` es > 1024.
- No hace falta hardware para probar: `--dry-run` es el emulador.

---

## 3. Instalación (copiar la carpeta)

El agente es una carpeta autocontenida; no hay build ni instalador:

1. Copiar la carpeta `pos-print-agent/` completa a la máquina del POS, por ejemplo:
   `C:\pos-print-agent\` (Windows) o `/opt/pos-print-agent/` (Linux).
   Son necesarios `agent.mjs`, `win-raw-print.ps1` (Windows), `start-agent.cmd` (Windows),
   `package.json` y `README.md`; `test/` es opcional en producción.
2. Copiar **con** `win-raw-print.ps1` en la **misma carpeta** que `agent.mjs`: el agente lo busca
   junto a sí mismo (`__dirname`), no en el directorio de trabajo.
3. Comprobar Node: `node -v` → `v18` o superior. No ejecutar `npm install` (no hay dependencias;
   `package.json` no declara ninguna).
4. Arrancar (ver §4) y comprobar `GET /health` (ver §9).

> El emulador guarda los `.bin` en `%TEMP%\pos-print-agent\jobs` por defecto; si se indique
> `--jobs-dir` con una ruta relativa, se resuelve contra el directorio de trabajo actual.

---

## 4. Arranque

### 4.1 Windows (`start-agent.cmd`)

```bat
cd /d C:\pos-print-agent
rem impresion real en 127.0.0.1:17890
start-agent.cmd
rem emulador (escribe .bin, no toca impresoras)
start-agent.cmd --dry-run
rem puerto y carpeta alternos
start-agent.cmd --dry-run --port 17895 --jobs-dir "%TEMP%\pos24-agent-jobs"
rem opciones y version
start-agent.cmd --help
start-agent.cmd --version
```

`start-agent.cmd` hace `cd` a su carpeta, comprueba que `node` esté en el `PATH` (si no, muestra un
error y sale con código 1) y ejecuta `node "%~dp0agent.mjs" %*`: **todos los argumentos se pasan tal
cual**. Las variables de entorno (`PORT`, `POS_AGENT_DRY_RUN`, ...) también funcionan.

Arranque automático en Windows (opcional, no lo instala el agente):

- **Programador de tareas**: tarea “Al iniciar sesión” (o “Al iniciar el sistema” con el usuario que
  tenga acceso a las impresoras), acción `C:\pos-print-agent\start-agent.cmd`, “Iniciar en”
  `C:\pos-print-agent`. Para tener log: `cmd /c "C:\pos-print-agent\start-agent.cmd > C:\pos-print-agent\agent.log 2>&1"`.
- **Acceso directo** en la carpeta Inicio: `start-agent.cmd`. La ventana de consola queda abierta
  mientras el agente corre; `Ctrl+C` lo detiene limpiamente.

> Si se configura otro puerto (`--port` o `PORT`), actualizar **`printAgentUrl`** de la terminal en el
> ERP (por defecto `http://127.0.0.1:17890`).

### 4.2 Linux / macOS

```bash
cd /opt/pos-print-agent
node agent.mjs                                   # real, 127.0.0.1:17890
node agent.mjs --dry-run --port 17895 --jobs-dir "$HOME/pos24-agent-jobs"
node agent.mjs --help
```

Ejemplo de unidad systemd (opcional; ajustar rutas/usuario):

```ini
[Unit]
Description=POS print agent (pos-print-agent)
After=network.target

[Service]
ExecStart=/usr/bin/node /opt/pos-print-agent/agent.mjs
Restart=on-failure
User=pos

[Install]
WantedBy=multi-user.target
```

### 4.3 Salida típica al arrancar

```
[pos-print-agent] pos-print-agent v1.0.0 — escuchando en http://127.0.0.1:17890
[pos-print-agent] modo EMULADOR (--dry-run): los trabajos se escriben en C:\Users\...\Temp\pos-print-agent\jobs
[pos-print-agent] impresoras simuladas: POS-80, Zebra ZD421, Impresora Carta
[pos-print-agent] orígenes CORS permitidos: http://localhost:4200, http://127.0.0.1:4200, http://localhost:4300, http://127.0.0.1:4300, https://localhost:8443, https://127.0.0.1:8443
```

Cada petición deja una línea de log con método, ruta, estado, duración y metadatos (sin el contenido):

```
[2026-12-18T10:58:26.238Z] POST /print -> 200 (5 ms) · impresora=POS-80 bytes=20 copias=3 archivos=3
[2026-12-18T10:58:26.911Z] POST /drawer -> 200 (3 ms) · impresora=POS-80 pulso=1b700019fa (5 B)
```

`Ctrl+C` (`SIGINT`) o `SIGTERM` cierran el servidor. Si el puerto está ocupado, el proceso sale con
código 1 y un mensaje claro.

---

## 5. Opciones y variables de entorno

**Precedencia:** bandera de línea de comandos **>** variable de entorno **>** valor por defecto.
Los flags con valor aceptan `--flag valor` o `--flag=valor`. `--allow-origin` se puede repetir y
acepta listas separadas por comas; **amplía** los orígenes por defecto (los del entorno y los de la
bandera se suman). `--help`/`-h` y `--version`/`-V` imprimen y terminan sin arrancar el servidor.

| Bandera | Variable de entorno | Default | Descripción |
|---|---|---|---|
| `--port <n>` | `PORT` | `17890` | Puerto TCP (entero 0..65535; `0` = puerto efímero, para pruebas). |
| `--host <ip\|nombre>` | `HOST` | `127.0.0.1` | Interfaz de escucha. Si no es loopback, avisa por stderr (no hay autenticación). |
| `--dry-run` | `POS_AGENT_DRY_RUN` (`1/true/yes/on/y/si/sí`; falso: `0/false/no/off/n`) | `false` | Emulador: no toca impresoras; escribe `.bin` en `--jobs-dir`. `--no-dry-run` lo desactiva. |
| `--jobs-dir <ruta>` | `POS_AGENT_JOBS_DIR` | `%TEMP%\pos-print-agent\jobs` (Windows) / `$TMPDIR/pos-print-agent/jobs` | Carpeta de trabajos del emulador. Se crea si no existe (en `--dry-run`). |
| `--allow-origin <lista>` | `POS_AGENT_ALLOWED_ORIGINS` | los 6 de §8.1 | Orígenes CORS **adicionales** (coma). `*` solo si se escribe explícitamente. |
| `--mock-printers <lista>` | `POS_AGENT_MOCK_PRINTERS` | `POS-80,Zebra ZD421,Impresora Carta` | Lista que devuelve `GET /printers` en `--dry-run`. |
| `--help`, `-h` | — | — | Muestra la ayuda y sale 0. |
| `--version`, `-V` | — | — | Muestra `pos-print-agent 1.0.0` y sale 0. |

Avanzado (no forma parte del contrato, documentado para equipos con PowerShell fuera del `PATH`):
`POS_AGENT_POWERSHELL` permite indicar el ejecutable de PowerShell (por defecto `powershell.exe`).

Ejemplos:

```bat
start-agent.cmd --allow-origin "http://192.168.1.50:4300" --allow-origin "http://192.168.1.50:8443"
set POS_AGENT_ALLOWED_ORIGINS=http://192.168.1.50:4300,http://192.168.1.50:8443
set POS_AGENT_DRY_RUN=1
set POS_AGENT_JOBS_DIR=%TEMP%\pos24-agent-jobs
```

```bash
POS_AGENT_DRY_RUN=1 POS_AGENT_JOBS_DIR=/tmp/pos24-agent-jobs node agent.mjs --port 17895
node agent.mjs --allow-origin "http://192.168.1.50:4300,https://192.168.1.50:8443"
```

`--allow-origin "*"` activa el comodín (responde `Access-Control-Allow-Origin: *` y `allowedOrigins:
["*"]`). **No es recomendable** y nunca es el default: cualquier página web podría llamar al agente
desde el navegador del POS. Usarlo solo en una red aislada y de forma temporal.

---

## 6. Configuración de la terminal en el ERP

El agente obedece lo que el POS le manda; la configuración vive en la **terminal** (pantalla de
terminales del POS, campos de `PosTerminal`; permiso de configuración `pos-terminals:update`).
Relación con el agente:

| Campo de la terminal | Valores | Efecto en el agente |
|---|---|---|
| `printTransport` | `BROWSER` (default) / `AGENT` | `AGENT` = el POS llama al agente. `BROWSER` = PDF al driver del navegador; el agente no se usa. |
| `printFormat` | `ROLLO` / `CARTA` / `MEDIA_CARTA` (null → `ROLLO`) | **Modo agente solo si el formato efectivo es `rollo`** (y el documento es ticket / Corte X / Cierre Z / prueba). Carta y media carta van **siempre** por PDF/navegador aunque el transporte sea `AGENT`. |
| `printerName` | nombre exacto del sistema (ver `GET /printers`), opcional | Se envía como `printerName` en `/print` y `/drawer`. **Vacío = impresora predeterminada** del sistema. En la terminal admite hasta 100 caracteres; el agente acepta hasta 200. |
| `drawerPrinterName` | opcional | El POS lo prefiere para `/drawer` (`drawerPrinterName ?? printerName`). Vacío = la misma impresora del ticket. |
| `printAgentUrl` | URL `http(s)` (default `http://127.0.0.1:17890`) | Base de las llamadas del navegador: `<printAgentUrl>/print` y `<printAgentUrl>/drawer`. Si se cambia `--port`, actualizar esto. |
| `paperWidth` | `58` / `80` (default efectivo 80) | **Solo rollo ESC/POS**: el backend genera el ticket a 32 columnas (58 mm) o 48 (80 mm). El agente no altera los bytes. El PDF de rollo sigue a 80 mm. |
| `printCopies` | entero `1..3` (default efectivo 1) | El POS lo manda como `copies`; el agente acepta `1..5` (§7.4). |
| `drawerEnabled` | `false` (default) / `true` | Si es `false`, el POS no muestra “Abrir cajón” ni llama a `/drawer`. El agente no conoce este campo. |
| `drawerOnEverySale` | `true` (default) / `false` | Si hay cajón y está en `true`, el POS llama a `/drawer` tras cada cobro; el botón manual “Abrir cajón” llama siempre que haya cajón. |

Reglas de flujo que dependen del agente:

- **Ticket / Corte X / Cierre Z / prueba** con `printTransport = AGENT` y formato `rollo` → el backend
  responde `mode: 'agent'` con `bytesBase64`; el POS hace `POST <printAgentUrl>/print` y, si va bien,
  avisa `Ticket enviado a la impresora` (o el equivalente). Si el agente falla o no está, el POS
  re-consulta `forceBrowser: true` y abre el PDF + aviso; **no bloquea**.
- **Cajón**: `POST /pos/drawer/open` (manual o `source:'sale'` tras el cobro) → el POS llama a
  `POST <printAgentUrl>/drawer` con `{printerName: drawerPrinterName ?? printerName}`. Si falla,
  toast `No se pudo abrir el cajón: <motivo>`; la venta ya cobrada no se revierte.
- **“Probar impresión”** (en la pantalla de terminal, en edición): usa `POST /pos/print-jobs
  {kind:'test', terminalId}`; con `agent` manda el ticket de prueba al agente; si falla, cae a
  `forceBrowser: true`.
- **Cotización / pedido / carta / media carta / Zebra ZPL**: siempre PDF/navegador (no pasan por el
  agente), aunque el transporte sea `AGENT`.
- **Auditoría**: la apertura de cajón ordenada por el backend se audita (`AuditLog`
  `POS_DRAWER_OPEN`); el éxito físico del pulso lo reporta el agente al navegador y no se audita
  aparte.

---

## 7. API HTTP

Todas las respuestas son **JSON UTF-8** (`Content-Type: application/json; charset=utf-8`), con
`Cache-Control: no-store` y `X-Content-Type-Options: nosniff`. Los errores son
`{"ok":false,"error":"<mensaje>"}`; el éxito siempre lleva `"ok":true`. No hay credenciales.
Las rutas se comparan sin distinguir barra final ni barras repetidas (`/health/` y `//health` son
`/health`), y la query string se ignora (`/health?x=1`). Método no permitido → **405** con cabecera
`Allow` (`GET, OPTIONS` o `POST, OPTIONS`). Ruta desconocida → **404** `{"ok":false,"error":"Ruta no
encontrada"}`. Los errores HTTP mal formados responden `400` JSON
(`{"ok":false,"error":"Solicitud HTTP no válida."}`).

Base: `http://127.0.0.1:17890` (o el `--host`/`--port` configurados).

### 7.1 `GET /health`

```json
{
  "ok": true,
  "name": "pos-print-agent",
  "version": "1.0.0",
  "dryRun": true,
  "platform": "win32",
  "port": 17890,
  "allowedOrigins": [
    "http://localhost:4200",
    "http://127.0.0.1:4200",
    "http://localhost:4300",
    "http://127.0.0.1:4300",
    "https://localhost:8443",
    "https://127.0.0.1:8443"
  ]
}
```

`dryRun` refleja el modo; `port` es el puerto real escuchando (útil con `--port 0`);
`allowedOrigins` es la lista efectiva (o `["*"]` si se pidió el comodín). No requiere cabecera
`Origin` (curl). Con un `Origin` no permitido responde 403.

### 7.2 `GET /printers`

```json
{ "ok": true, "printers": ["POS-80", "Zebra ZD421", "Impresora Carta"], "dryRun": true }
```

- `--dry-run`: devuelve `--mock-printers` (default `POS-80,Zebra ZD421,Impresora Carta`). El orden se
  conserva y se eliminan duplicados.
- Windows real: `Get-Printer | Select-Object -ExpandProperty Name` vía `powershell.exe` (nombres
  exactos que hay que usar en `printerName`).
- Linux/macOS real: `lpstat -a` (primer token de cada línea). Si `lpstat` responde “No destinations
  added” se devuelve lista vacía.
- Si la consulta falla: **500** `{"ok":false,"error":"No se pudo obtener la lista de impresoras:
  <detalle>"}` (o `No se encontró PowerShell ...`, `No se encontró el comando "lpstat" ...`).

### 7.3 `POST /print`

Cuerpo:

```json
{
  "printerName": "POS-80",
  "dataBase64": "G0BQT1MtMjQgUFJVRUJBCh1WQgA=",
  "copies": 1,
  "jobName": "ticket-FVE-1"
}
```

| Campo | Tipo | Obligatorio | Reglas |
|---|---|---|---|
| `printerName` | string \| null | no | Vacío/null/ausente = impresora predeterminada. Recortado; ≤ 200 caracteres; sin caracteres de control. En `--dry-run` vacío se resuelve a la primera impresora simulada (`POS-80`). |
| `dataBase64` | string | **sí** | Base64 estándar (`[A-Za-z0-9+/]`, `=` final opcional si la longitud ya es múltiplo de 4; se tolera que falte el relleno y se recortan espacios en los extremos). No vacío; **≤ 512 KiB decodificados**. No se admite base64 URL-safe ni espacios internos ni un data-URI. |
| `copies` | número | no | Entero **1..5** (default 1; `null` = 1). No se aceptan cadenas ni decimales. |
| `jobName` | string | no | Nombre del trabajo (default `print`). Se sanea a `[A-Za-z0-9._-]` (espacios, acentos y separadores → `-`; sin `..` ni punto/guion inicial; máx. 80 en el nombre de archivo; 120 de entrada). |

**Dry-run** (`--dry-run`): escribe **un `.bin` por copia** en `--jobs-dir` y responde:

```json
{
  "ok": true,
  "dryRun": true,
  "printerName": "POS-80",
  "copies": 3,
  "bytes": 20,
  "totalBytes": 60,
  "sha256": "64dee1abc0ac0553f6f5d7e48891bee1b4cf99c0972eed8ea4ddf788e1e9d9ef",
  "bytesByFile": [20, 20, 20],
  "files": [
    "C:\\Users\\...\\Temp\\pos-fase24-agent\\dry-run\\jobs\\20261218-105826-233-ticket-POS-24.bin",
    "C:\\Users\\...\\Temp\\pos-fase24-agent\\dry-run\\jobs\\20261218-105826-233-ticket-POS-24-copia2.bin",
    "C:\\Users\\...\\Temp\\pos-fase24-agent\\dry-run\\jobs\\20261218-105826-233-ticket-POS-24-copia3.bin"
  ]
}
```

- `bytes` = bytes del trabajo (una copia); `totalBytes` = `bytes × copies`; `sha256` = SHA-256 del
  payload (hex); `files` = rutas **absolutas** de los `.bin` escritos; `bytesByFile` = tamaño de cada
  archivo (alineado con `files`).
- Nombres: copia 1 → `<YYYYMMDD-HHmmss-SSS>-<jobName>.bin`; copias 2..N →
  `<ts>-<jobName>-copia2.bin`, `-copia3.bin`, ...; `jobName` ausente = `print`
  (`<ts>-print.bin`). La marca de tiempo es **UTC** (`20261218-105826-233` = 2026-12-18 10:58:26.233
  UTC). Si dos trabajos caen en el mismo milisegundo, el segundo añade `-2` (y `-3`, ...) antes de
  `.bin`.
- Si el cliente no manda `jobName` (el POS no lo manda), el archivo del ticket es
  `<ts>-print.bin`; si se quiere un nombre legible, mandar `jobName` (p. ej. el código de la factura).

**Real**: envía el payload en crudo (`RAW`) **una vez por copia**, en orden y en cola (un trabajo a
la vez), y responde:

```json
{
  "ok": true,
  "dryRun": false,
  "printerName": "POS-80",
  "copies": 3,
  "bytes": 20,
  "totalBytes": 60,
  "sha256": "64dee1abc0ac0553f6f5d7e48891bee1b4cf99c0972eed8ea4ddf788e1e9d9ef"
}
```

En modo real `printerName` es el solicitado o **`null`** si se pidió la predeterminada. En Windows
las `N` copias se hacen en **una sola invocación** de `win-raw-print.ps1` (`-Copies N`; cada copia
es un trabajo RAW independiente); en Linux/macOS es un `lp` por copia (§14). Si falla una copia:
**500** `{"ok":false,"error":"No se pudo imprimir en la impresora \"NOMBRE\": <detalle>"}` (o `... en
la impresora predeterminada: ...`); si hay más de una copia, el detalle empieza por `copia i de N:`
(p. ej. `...: win-raw-print: no se pudo enviar a la impresora 'POS-80': copia 2 de 3:
OpenPrinter(...): ...`). Las copias anteriores a `i` ya se enviaron; no hay rollback. El detalle
viene de `win-raw-print.ps1` o de `lp`.

Errores de validación (siempre **400**, antes de escribir/enviar nada):

| Situación | `error` |
|---|---|
| JSON mal formado | `El cuerpo debe ser JSON válido.` |
| Cuerpo no objeto (array, string, número, null) | `El cuerpo debe ser un objeto JSON.` |
| Falta `dataBase64` | `Falta el campo "dataBase64".` |
| `dataBase64` no es cadena | `El campo "dataBase64" debe ser una cadena de texto en base64.` |
| `dataBase64` vacío o solo espacios | `El campo "dataBase64" está vacío.` |
| Base64 inválido (caracteres, relleno, longitud `%4 = 1`) | `El campo "dataBase64" no contiene base64 válido.` |
| Decodificado > 512 KiB | `Los datos decodificados superan el límite de 512 KiB (recibidos N bytes).` |
| `copies` fuera de 1..5 o no entero | `Las copias deben ser un entero entre 1 y 5.` |
| `printerName` no cadena | `El nombre de la impresora debe ser una cadena de texto.` |
| `printerName` > 200 | `El nombre de la impresora no puede superar los 200 caracteres.` |
| `printerName` con controles (`\0`, `\n`, `\t`, ...) | `El nombre de la impresora contiene caracteres no válidos.` |
| `jobName` no cadena | `El nombre del trabajo (jobName) debe ser una cadena de texto.` |
| `jobName` > 120 | `El nombre del trabajo (jobName) no puede superar los 120 caracteres.` |
| Cuerpo > 2 MiB | **400** `El cuerpo de la solicitud supera el límite de 2 MiB.` |

### 7.4 `POST /drawer`

Cuerpo (ambos campos opcionales):

```json
{ "printerName": "POS-80", "pulseMs": 50 }
```

- `printerName`: igual que en `/print`; vacío/null = predeterminada. El POS manda
  `drawerPrinterName ?? printerName`.
- `pulseMs`: número entre **20 y 200** (ms); default **50**; `null`/ausente = 50.
  `t1 = round(pulseMs / 2)` (unidades de 2 ms), `t2 = 250` (`0xFA`, fijo = 500 ms de off),
  `m = 0x00` (pin 2 del cajón). El pulso es `ESC p m t1 t2`:

  | `pulseMs` | `t1` | Bytes del pulso | `pulseHex` |
  |---|---|---|---|
  | 50 (default) | 25 = 0x19 | `1B 70 00 19 FA` | `1b700019fa` |
  | 20 | 10 = 0x0A | `1B 70 00 0A FA` | `1b70000afa` |
  | 21 | 11 = 0x0B | `1B 70 00 0B FA` | `1b70000bfa` |
  | 49 | 25 = 0x19 | `1B 70 00 19 FA` | `1b700019fa` |
  | 51 | 26 = 0x1A | `1B 70 00 1A FA` | `1b70001afa` |
  | 100 | 50 = 0x32 | `1B 70 00 32 FA` | `1b700032fa` |
  | 200 | 100 = 0x64 | `1B 70 00 64 FA` | `1b700064fa` |

- **Dry-run**: escribe `<YYYYMMDD-HHmmss-SSS>-drawer.bin` (5 bytes) en `--jobs-dir` y responde:

  ```json
  { "ok": true, "dryRun": true, "printerName": "POS-80", "bytes": 5, "pulseHex": "1b700019fa" }
  ```

  No devuelve la ruta del archivo: es el `<ts>-drawer.bin` más reciente de la carpeta de trabajos
  (el nombre lleva la marca de tiempo UTC). Si dos aperturas caen en el mismo milisegundo, la
  segunda es `<ts>-drawer-2.bin`.

- **Real**: envía los 5 bytes en crudo a la impresora (misma vía que `/print`) y responde:

  ```json
  { "ok": true, "dryRun": false, "printerName": "POS-80", "bytes": 5, "pulseHex": "1b700019fa" }
  ```

  `printerName` es el solicitado o `null` si es la predeterminada. Si falla: **500**
  `No se pudo abrir el cajón en la impresora "NOMBRE": <detalle>` (o `... en la impresora
  predeterminada: ...`).

Errores de validación (**400**): `pulseMs` fuera de rango → `El pulso del cajón (pulseMs) debe estar
entre 20 y 200 ms.`; no numérico → `El pulso del cajón (pulseMs) debe ser un número entre 20 y 200
ms.`; `printerName` → los mismos mensajes que en `/print`. Cuerpo vacío (`Content-Length: 0`) o `{}`
es válido y usa los defaults.

### 7.5 `OPTIONS` (preflight CORS)

Sobre una ruta conocida (`/health`, `/printers`, `/print`, `/drawer`): **204** sin cuerpo, con
`Access-Control-Allow-Origin` (eco del origen) si está permitido, `Vary: Origin`,
`Access-Control-Allow-Methods: GET, POST, OPTIONS`, `Access-Control-Allow-Headers: Content-Type` y
`Access-Control-Max-Age: 600`. Si el preflight pide `Access-Control-Request-Private-Network: true`
(Chrome Private Network Access), se responde `Access-Control-Allow-Private-Network: true`. Origen no
permitido → **403** `{"ok":false,"error":"Origen no permitido"}`. Ruta desconocida → **404**.

### 7.6 Códigos HTTP

| Código | Cuándo |
|---|---|
| `200` | Petición correcta (`/health`, `/printers`, `/print`, `/drawer`). |
| `204` | Preflight `OPTIONS` correcto. |
| `400` | JSON/validación, **cuerpo > 2 MiB**; también petición HTTP mal formada o cuerpo ilegible. |
| `403` | `Origin` presente y no permitido (`Origen no permitido`). |
| `404` | Ruta desconocida (`Ruta no encontrada`). |
| `405` | Método no permitido (`Método no permitido`; cabecera `Allow`). |
| `408` | Timeout de recepción de la petición (lo emite Node; sin cuerpo JSON). |
| `500` | Fallo de spool, de `GET /printers`, de escritura de jobs o error interno (`Error interno del agente.`). |

### 7.7 Límites y timeouts

| Límite | Valor | Respuesta |
|---|---|---|
| Cuerpo HTTP | 2 MiB (`2 097 152` B) | 400 |
| `dataBase64` decodificado | 512 KiB (`524 288` B) | 400 |
| `copies` | entero 1..5 | 400 |
| `pulseMs` | 20..200 | 400 |
| `printerName` | 200 caracteres (sin controles) | 400 |
| `jobName` | 120 de entrada; 80 en el nombre de archivo | 400 / recorte |
| Recepción de la petición | 15 s | 408 (Node) |
| Cabeceras | 10 s | cierre/408 |
| Keep-alive | 5 s | — |
| Spool (invocación de PowerShell en Windows —todas las copias—; cada `lp` en Linux/macOS) | 20 s | 500 con detalle |
| `GET /printers` (`Get-Printer`/`lpstat`) | 10 s | 500 con detalle |
| Salida capturada de procesos | 16 KiB por flujo | se trunca |

Los timeouts son configurables por opciones de `startAgent()` (pruebas/avanzado):
`requestTimeoutMs`, `headersTimeoutMs`, `keepAliveTimeoutMs`, `spoolTimeoutMs`,
`printerListTimeoutMs`.

---

## 8. CORS y orígenes permitidos

### 8.1 Orígenes por defecto

- `http://localhost:4200` y `http://127.0.0.1:4200` (UAT / desarrollo del frontend)
- `http://localhost:4300` y `http://127.0.0.1:4300` (on-prem, origen HTTP)
- `https://localhost:8443` y `https://127.0.0.1:8443` (on-prem, origen HTTPS)

Se comparan por **origen canónico** (`scheme://host[:puerto]`, sin barra final ni ruta, host en
minúsculas): `http://localhost:4200/` normaliza a `http://localhost:4200`. El `Origin` entrante
también se canonicaliza; `Origin: null` (file://, sandbox) **no** está permitido salvo comodín.

### 8.2 Reglas

- Origen permitido → `Access-Control-Allow-Origin: <origen>` (eco exacto) y `Vary: Origin`.
- Origen no permitido (o `null` mal formado) → **403** `{"ok":false,"error":"Origen no permitido"}`,
  sin `Access-Control-Allow-Origin`; no se procesa la petición (en `POST /print` **no se escribe
  ningún trabajo**). El navegador no podrá leer ese 403 (es lo esperado); con `curl` sí se ve.
- **Sin cabecera `Origin`** (curl, procesos locales, sondas): se atiende normalmente. CORS es una
  defensa del navegador, no autenticación.
- Los errores 400/404/405/500 de una petición con origen permitido **sí** llevan
  `Access-Control-Allow-Origin`, para que el navegador pueda leer el JSON de error.
- `--allow-origin` / `POS_AGENT_ALLOWED_ORIGINS` **amplían** los defaults; nunca los reemplazan.
- `*` solo si se escribe explícitamente (`--allow-origin "*"`); ver advertencia en §5.

### 8.3 UAT y on-prem

- **UAT** (frontend en `http://localhost:4200` o `http://127.0.0.1:4200`): los defaults alcanzan; no
  hace falta configurar nada. Si el frontend se sirve en otro host/puerto (p. ej. `:3000` o una IP de
  la LAN), agregarlo con `--allow-origin`.
- **On-prem** (`http://localhost:4300` / `https://localhost:8443`): los defaults incluyen ambos.
  Si el POS entra por una IP o un nombre de red (p. ej. `http://192.168.1.50:4300`), agregar ese
  origen exacto; `--allow-origin` acepta varios valores (repetir la bandera o separar por comas).
- **Contenido mixto (on-prem HTTPS)**: una página `https://localhost:8443` que llama a
  `http://127.0.0.1:17890` depende de la política del navegador sobre loopback como origen
  potencialmente seguro. En Chrome/Firefox actuales `http://127.0.0.1`/`http://localhost` suelen
  permitirse desde HTTPS; si el navegador del POS lo bloquea, usar la terminal desde el origen HTTP
  de on-prem (`http://localhost:4300`) o evaluar TLS en el agente (no incluido en 2.4). **Verificar
  en el equipo real**; el arnés Playwright del incremento corre sobre UAT HTTP.
- El agente responde el preflight de Private Network Access si el navegador lo pide (§7.5).

### 8.4 Qué protege y qué no

CORS + loopback impiden que una página web cualquiera del navegador del POS use el agente (incluido
DNS rebinding: el `Origin` sigue siendo el del sitio atacante y no está en la lista). **No** impiden
que un proceso local llame al agente: cualquier programa de la máquina puede hacerlo, y cualquier
origen de la lista (cualquier página servida en `http://localhost:4200`, por ejemplo) puede imprimir.
Es el modelo de confianza de un agente local de una estación de caja; ver §15.

---

## 9. Verificación con `curl`

> En **Windows PowerShell 5.1** usar `curl.exe` (no `Invoke-WebRequest`: no entrega el cuerpo de las
> respuestas de error). Para JSON con comillas, mandar el cuerpo desde un archivo con
> `--data-binary "@archivo.json"`: evita los problemas de comillas de PowerShell. En `cmd.exe`,
> `curl.exe` funciona igual. En bash/Linux/macOS, `curl` normal.

### 9.1 `health` y `printers`

```bat
curl.exe -sS http://127.0.0.1:17890/health
curl.exe -sS http://127.0.0.1:17890/printers
```

Esperado (dry-run): `{"ok":true,"name":"pos-print-agent","version":"1.0.0","dryRun":true,...}` y
`{"ok":true,"printers":["POS-80","Zebra ZD421","Impresora Carta"],"dryRun":true}`.

### 9.2 `print` (dry-run)

Crear `payload-print.json` (el `dataBase64` es `ESC @` + `POS-24 PRUEBA\n` + `GS V B 0`, 20 bytes):

```json
{"printerName":"POS-80","dataBase64":"G0BQT1MtMjQgUFJVRUJBCh1WQgA=","copies":1,"jobName":"prueba"}
```

```bat
curl.exe -sS -H "Content-Type: application/json" --data-binary "@payload-print.json" http://127.0.0.1:17890/print
```

Esperado:

```json
{"ok":true,"dryRun":true,"printerName":"POS-80","copies":1,"bytes":20,"totalBytes":20,"sha256":"64dee1abc0ac0553f6f5d7e48891bee1b4cf99c0972eed8ea4ddf788e1e9d9ef","bytesByFile":[20],"files":["C:\\...\\jobs\\20261218-111142-006-print.bin"]}
```

Comprobar el archivo (el nombre real está en `files`; puede variar la marca de tiempo):

```powershell
# Windows PowerShell 5.1
Format-Hex .\jobs\20261218-111142-006-print.bin
# o con Node, en cualquier sistema:
node -e "const fs=require('node:fs'); console.log(fs.readFileSync(process.argv[1]).toString('hex'))" .\jobs\20261218-111142-006-print.bin
```

Debe dar `1b40504f532d3234205052554542410a1d564200` (en `Format-Hex`, los bytes
`1B 40 50 4F 53 2D 32 34 20 50 52 55 45 42 41 0A 1D 56 42 00`).

Con `copies: 3` y `jobName: "ticket-POS-24"` se escriben tres `.bin`:
`<ts>-ticket-POS-24.bin`, `<ts>-ticket-POS-24-copia2.bin`, `<ts>-ticket-POS-24-copia3.bin`, los tres
con los mismos bytes; la respuesta trae `copies: 3`, `totalBytes: 60`, `bytesByFile: [20,20,20]` y
`files` con las tres rutas.

### 9.3 `drawer` (dry-run)

`payload-drawer.json`: `{"printerName":"POS-80"}`

```bat
curl.exe -sS -H "Content-Type: application/json" --data-binary "@payload-drawer.json" http://127.0.0.1:17890/drawer
```

Esperado: `{"ok":true,"dryRun":true,"printerName":"POS-80","bytes":5,"pulseHex":"1b700019fa"}` y un
`<ts>-drawer.bin` de 5 bytes `1b700019fa`. Con `{"printerName":"CAJON-1","pulseMs":100}` →
`pulseHex: "1b700032fa"` y `1b700032fa` en el `.bin`.

```powershell
Format-Hex .\jobs\20261218-111142-798-drawer.bin
# 1B 70 00 19 FA
```

### 9.4 CORS con `curl`

```bat
rem permitido: 200 + Access-Control-Allow-Origin: http://localhost:4200
curl.exe -sS -D - -o NUL -H "Origin: http://localhost:4200" http://127.0.0.1:17890/health
rem denegado: 403 {"ok":false,"error":"Origen no permitido"} y sin Access-Control-Allow-Origin
curl.exe -sS -i -H "Origin: http://evil.example" http://127.0.0.1:17890/health
rem preflight: 204 + Allow-Methods/Allow-Headers/Max-Age
curl.exe -sS -i -X OPTIONS -H "Origin: http://localhost:4200" -H "Access-Control-Request-Method: POST" -H "Access-Control-Request-Headers: content-type" http://127.0.0.1:17890/print
```

Para probar `--allow-origin`: arrancar con
`--allow-origin "http://localhost:4400"`; `Origin: http://localhost:4400` → 200 con eco;
`Origin: http://localhost:4401` → 403. Los defaults (`http://localhost:4200`, ...) siguen permitidos.

### 9.5 Errores rápidos

```bat
rem payload-bad.json contiene: {"dataBase64":"no es base64!!!"}
curl.exe -sS -i -H "Content-Type: application/json" --data-binary "@payload-bad.json" http://127.0.0.1:17890/print
rem 400 {"ok":false,"error":"El campo \"dataBase64\" no contiene base64 válido."}

curl.exe -sS -i http://127.0.0.1:17890/nope
rem 404 {"ok":false,"error":"Ruta no encontrada"}

curl.exe -sS -i -X POST -H "Content-Type: application/json" --data-binary "@payload-empty.json" http://127.0.0.1:17890/health
rem (payload-empty.json = {}) 405 {"ok":false,"error":"Método no permitido"} + Allow: GET, OPTIONS
```

> En PowerShell 5.1 usar siempre archivos (`--data-binary "@archivo"`), no JSON inline con comillas:
> PowerShell 5.1 no escapa las comillas internas al pasar argumentos a programas nativos. En
> `cmd.exe` y en bash, `-d '{"printerName":"POS-80"}'` funciona.

---

## 10. Modo emulador (`--dry-run`)

`--dry-run` (o `POS_AGENT_DRY_RUN=1`) es el **emulador** del incremento 2.4: sustituye a la impresora y
al cajón por archivos en disco.

- **No toca impresoras**: no ejecuta `Get-Printer`, `win-raw-print.ps1`, `lp` ni `lpstat`. No abre el
  cajón. Es seguro en cualquier máquina.
- `GET /printers` devuelve `--mock-printers` (default `POS-80,Zebra ZD421,Impresora Carta`).
- `POST /print`: escribe un `.bin` por copia en `--jobs-dir` (default `%TEMP%\pos-print-agent\jobs`;
  se crea al arrancar). Nombres: `<ts>-<jobName>.bin` / `<ts>-<jobName>-copiaN.bin` (§7.3).
  Acepta cualquier `printerName` (no valida que exista en las mock).
- `POST /drawer`: escribe `<ts>-drawer.bin` con el pulso de 5 bytes.
- Las respuestas son las de §7.3/§7.4 con `dryRun: true`; `printerName` vacío se resuelve a la primera
  impresora simulada (`POS-80`), porque el emulador no tiene predeterminada del sistema.
- **No es un emulador de impresora**: no interpreta ESC/POS ni dibuja el ticket; solo guarda los
  bytes. Para ver el resultado, inspeccionar el `.bin` (hex) o enviarlo a una impresora real.
- **Uso en pruebas**: el arnés Playwright del root arranca el agente con `--dry-run` y `--jobs-dir`
  apuntando a `%TEMP%\pos24-agent-jobs` (env `POS24_AGENT_JOBS`) y valida que aparezcan
  `*drawer*.bin` con `1b700019fa` y el `.bin` del ticket con el código de la factura. En el puerto
  por defecto `17890` no hay que tocar `printAgentUrl`; si se usa un puerto alterno (p. ej. `17895`
  en las pruebas de este incremento), arrancar con `--dry-run --port 17895 --jobs-dir "..."`
  y apuntar `printAgentUrl`/`POS_AGENT_URL` a ese puerto. La evidencia local del incremento usó
  `17895` para no chocar con el `17890` del root.
- Los `.bin` del emulador **no** se versionan: `jobs/` está en `.gitignore`; por defecto caen en
  `%TEMP%`, no en la carpeta del agente.

---

## 11. ESC/POS: qué genera el backend y qué hace el agente

- **Backend**: compone el ticket/Corte X/Cierre Z/prueba y emite bytes ESC/POS: init `1B 40`, texto
  ASCII (translitera acentos; el PDF conserva acentos), negrita `1B 45 01/00`, alineación
  `1B 61 00/01/02`, `\n`, avance `1B 64 03`, **corte** `1D 56 42 00` (o `1D 56 41 00`); 58 mm = 32
  columnas, 80 mm = 48. Los tests de esos bytes viven en el backend (`pos-print.util.ts`,
  `pos-print.service.ts`), no aquí.
- **Agente**: recibe `dataBase64`, valida y lo entrega **byte a byte** sin recomponer, sin cambiar
  codificación y sin tocar el ancho. El payload es opaco; el agente no lo interpreta.
- **Cajón**: es la única secuencia que el agente construye: `ESC p m t1 t2` (§7.4).
- La **muestra** usada en la evidencia: `1B 40` + `POS-24 PRUEBA\n` + `1D 56 42 00` =
  `1b40504f532d3234205052554542410a1d564200` (20 bytes,
  base64 `G0BQT1MtMjQgUFJVRUJBCh1WQgA=`).

---

## 12. Zebra/ZPL vs ESC/POS (límite declarado)

- El agente habla **ESC/POS** (impresoras de recibos, 58/80 mm). **No implementa ZPL** ni lenguajes de
  etiquetas/impresoras Zebra.
- Una **Zebra que solo hable ZPL** debe imprimirse por **`BROWSER`**: PDF de rollo por el driver del
  sistema (el navegador/driver de Zebra lo convierte). La Zebra puede aparecer en `GET /printers`,
  pero mandarle ESC/POS por RAW produciría basura o nada: no hacerlo.
- **Cajón**: el pulso `1B 70 00 19 FA` solo lo entiende una impresora/cajón compatible ESC/POS. Si el
  cajón está conectado a una Zebra que solo habla ZPL, el pulso ESC/POS **no lo abrirá**; usar la
  opción del driver o hardware compatible. Validar con hardware real.
- **Formatos**: el agente solo imprime **rollo** (ESC/POS). **Carta** y **media carta** van siempre
  por **PDF/navegador** aunque `printTransport = AGENT` (el backend decide `mode: 'browser'`).
- **ZPL en 2.4**: no se implementa; siguiente paso si el hardware lo exige (declarado en el contrato).
- **Validación pendiente**: no hay equipo de impresión en el incremento. El spool real está
  implementado (winspool P/Invoke / `lp -o raw`) y se validaron sus rutas de error y `Get-Printer`,
  pero **no se imprimió en una impresora física** (ver §18).

---

## 13. Cajón

- **Configuración**: `drawerEnabled` (default `false`, “sin cajón”) y `drawerOnEverySale` (default
  `true`). Con cajón habilitado, el POS abre el cajón **en cada cobro** si `drawerOnEverySale` y
  **siempre** con el botón manual “Abrir cajón”; sin cajón, el botón no se muestra y no se abre.
- **Impresora del cajón**: `drawerPrinterName ?? printerName`; si ambos están vacíos, la
  predeterminada del sistema. El pulso va por la misma vía RAW que el ticket.
- **Pulso**: `1B 70 00 19 FA` por defecto (pin 2, 50 ms on, 500 ms off); `pulseMs` 20..200 →
  `t1 = round(pulseMs / 2)`, `t2 = 250` (§7.4).
- **Auditoría**: el backend audita **la intención** de apertura (`AuditLog` `POS_DRAWER_OPEN`,
  `source: 'sale' | 'manual'`, `invoiceId`, sesión, terminal, motivo). El **éxito físico** del pulso
  lo reporta el agente al navegador (respuesta 200); no se audita aparte. Si el agente falla, el
  backend ya auditó la orden y el POS muestra el error; la venta no se revierte.
- **Fallos**: si `/drawer` responde error (cajón desconectado, impresora inválida, timeout), el POS
  muestra `No se pudo abrir el cajón: <motivo>` y sigue. Revisar cableado del cajón (RJ11/RJ12),
  impresora ESC/POS, `drawerPrinterName` y que la impresora esté encendida.
- **Prueba manual en real** (con hardware; PowerShell 5.1): crear `payload-drawer.json` con
  `{"printerName":"POS-80"}` y ejecutar
  `curl.exe -sS -H "Content-Type: application/json" --data-binary "@payload-drawer.json" http://127.0.0.1:17890/drawer`
  (en bash: `curl -sS -H 'Content-Type: application/json' -d '{"printerName":"POS-80"}' http://127.0.0.1:17890/drawer`).

---

## 14. Spool real (sin emulador)

### 14.1 Windows: `win-raw-print.ps1`

El agente lo invoca **una vez por `/print`** (con `-Copies N` si hay varias copias; cada copia es un
trabajo RAW independiente dentro del mismo proceso) y **una vez por `/drawer`**:

```text
powershell.exe -NoLogo -NoProfile -NonInteractive -ExecutionPolicy Bypass -File <carpeta>\win-raw-print.ps1 -FilePath <temporal.bin> [-PrinterName <nombre>] [-JobName <nombre>] [-Copies <n>]
```

**Por qué una sola invocación:** arrancar PowerShell y compilar el P/Invoke (`Add-Type`) cuesta
~2,7–5,5 s por proceso en la máquina de evidencia; invocar PowerShell una vez por copia superaría el
timeout de 8 s del `agentPost` del frontend con 2–3 copias. Medido con 3 copias: **3,4 s** en una
invocación (1 copia: 2,8 s), dentro del margen. En Linux/macOS `lp` es rápido y se invoca una vez por
copia.

- **Bytes RAW** vía P/Invoke a `winspool.drv`: `OpenPrinterW` → `StartDocPrinterW` (nivel 1,
  `pDataType = "RAW"`) → `WritePrinter` → `EndDocPrinter` → `ClosePrinter`. Sin filtros del driver.
  El struct `DOC_INFO_1` lleva `pDocName` (nombre en la cola), `pOutputFile = null` y `pDataType =
  "RAW"`.
- **Impresora predeterminada**: si `-PrinterName` está vacío, la resuelve con
  `Get-CimInstance Win32_Printer -Filter "Default=TRUE"` (primer resultado). Si no hay predeterminada
  → exit 3.
- El agente crea el temporal en `%TEMP%\pos-print-agent\spool-*.bin` y lo borra siempre (`finally`),
  también si falla.
- `-JobName` (opcional; el agente lo manda si `jobName` venía en el cuerpo): nombre del trabajo en la
  cola de impresión; default `POS Print Agent`.
- `-Copies` (opcional, 1..100; default 1; el agente manda 1..5): repite el ciclo
  `StartDocPrinter`/`WritePrinter`/`EndDocPrinter` por copia dentro del mismo proceso, así cada copia
  es un trabajo RAW independiente. Si falla la copia `k`, se detiene y el stderr dice
  `win-raw-print: no se pudo enviar a la impresora 'X': copia k de N: <detalle>` (con una sola copia
  no lleva prefijo). El agente lo usa para no arrancar PowerShell una vez por copia (§14.1 arriba).
- **Uso manual** (diagnóstico):

  ```powershell
  powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\win-raw-print.ps1 -FilePath .\pulso.bin -PrinterName "POS-80"
  powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\win-raw-print.ps1 -FilePath .\ticket.bin -PrinterName "POS-80" -Copies 3
  ```

  Ojo: no probar la ruta de impresora predeterminada con un archivo real si no se quiere imprimir.

- **Códigos de salida** (el agente los convierte en 500 con el mensaje de stderr):

  | Código | Significado |
  |---|---|
  | 0 | Trabajo(s) enviado(s) al spool. |
  | 2 | Archivo/argumentos: falta `-FilePath`, no existe o está vacío; `-Copies` fuera de 1..100. |
  | 3 | Impresora predeterminada: no se pudo consultar o no hay. |
  | 4 | `OpenPrinter` falló (p. ej. Win32 1801 “El nombre de la impresora no es válido”, 5 acceso denegado). |
  | 5 | `StartDocPrinter` falló. |
  | 6 | `WritePrinter` falló o escribió menos bytes de los esperados. |
  | 7 | `EndDocPrinter` falló. |
  | 1 | Error inesperado (p. ej. `Add-Type` no pudo compilar la llamada nativa). |

  Los errores van por stderr con el prefijo `win-raw-print: `. En éxito escribe una línea
  `win-raw-print: OK impresora=... bytes=... trabajo=...` (y ` copias=N` si `-Copies` > 1) por stdout.

- El script tiene BOM UTF-8 (Windows PowerShell 5.1 lo necesita para leer los acentos) y fija
  `[Console]::OutputEncoding` a UTF-8 para que el agente reciba bien los mensajes por los pipes.
  Funciona con Windows PowerShell 5.1; con PowerShell 7 (`pwsh`) también, si se define
  `POS_AGENT_POWERSHELL=pwsh`.
- No usa `cmd` ni evalúa el nombre de la impresora: los argumentos se pasan como vector al proceso
  (`spawn` sin shell). Un nombre de impresora con espacios o que empiece por `-` viaja como argumento
  de `-File` y lo enlaza PowerShell; no hay inyección de comandos.
- Si la directiva de ejecución o AppLocker bloquea el script, el agente ya pasa
  `-ExecutionPolicy Bypass` por proceso; si una política de máquina lo impide, habilitar el script en
  la política o usar PowerShell 7.

### 14.2 Linux / macOS (CUPS)

- **Listar**: `lpstat -a`; el nombre es el primer token de cada línea. Si el comando no existe → 500
  `No se encontró el comando "lpstat"`.
- **Imprimir**: `lp -d <impresora> -o raw <temporal>` (o `lp -o raw <temporal>` para la
  predeterminada), **una invocación por copia**. `-o raw` evita los filtros del driver y entrega los
  bytes ESC/POS tal cual; la cola debe ser compatible (impresora de recibos o cola raw configurada
  en CUPS). Si falla una copia, el detalle empieza por `copia i de N:` cuando hay más de una.
- El temporal se crea en `$TMPDIR/pos-print-agent/spool-*.bin` y se borra siempre.
- **No probado en este incremento** con CUPS real (la máquina de evidencia es Windows sin `lpstat`);
  implementado según el contrato y declarado en §18.
- Requiere el cliente CUPS (`cups-client`/`cups`); el servicio `cups` debe estar activo.

### 14.3 Cola y concurrencia

- El spool se **serializa** por agente: un trabajo (o un pulso) a la vez; las copias de un mismo
  `/print` van en orden 1..N. Dos peticiones simultáneas no se intercalan entre copias, aunque las
  copias de un trabajo largo pueden esperar a que termine el anterior.
- Un fallo en la copia `i` corta el resto y responde 500; las copias `1..i-1` ya salieron y el
  detalle lo indica (`copia i de N: ...`) cuando hay más de una. En Windows la invocación de
  PowerShell cubre todas las copias; si la copia 2 falla, la 3 no se intenta.
- No hay reintentos automáticos ni consulta del estado de la cola; el POS cae al PDF si el agente
  falla.

---

## 15. Seguridad

Modelo: **agente local de una estación de caja**, sin credenciales.

- **Escucha en `127.0.0.1`** (loopback) por defecto. `--host` permite otro bind, pero el agente
  **no tiene autenticación ni TLS**; si se usa `--host 0.0.0.0` o una IP, avisa por stderr. No
  exponerlo a la red sin firewall/proxy con autenticación; para varias cajas, instalar un agente en
  cada máquina (es lo previsto).
- **CORS por lista blanca**: solo los orígenes permitidos reciben `Access-Control-Allow-Origin`; el
  resto recibe 403 y no se procesa (no se imprimen trabajos). Sin `*` por defecto; `*` solo si se
  escribe explícitamente. La lista blanca se compara por origen canónico (esquema, host y puerto
  exactos), lo que neutraliza DNS rebinding desde una página web (su `Origin` es el del atacante) y
  orígenes “vecinos” (`http://localhost:4201`, `http://localhost:4200.evil.example`, ...).
- **Sin credenciales ni cookies**: no se emiten ni se piden; el navegador llama con `fetch` sin
  credenciales. `*` solo es válido en ese escenario (con `credentials: 'include'` el navegador
  rechazaría `*`).
- **No hay TLS** en el agente: HTTP en loopback. La página HTTPS de on-prem puede llamar a
  `http://127.0.0.1` según la política de contenido mixto del navegador (§8.3); si se necesita TLS
  en el agente, es un cambio fuera de 2.4.
- **Límites**: cuerpo ≤ 2 MiB, payload ≤ 512 KiB, copias 1..5, `pulseMs` 20..200, nombres acotados,
  timeouts de petición/cabeceras/spool/consulta; se drena el cuerpo en exceso sin acumularlo.
- **Sin inyección de shell**: Windows usa `spawn('powershell.exe', [..., '-File', script, ...])` sin
  `shell`; Linux/macOS usa `spawn('lp', ['-d', nombre, '-o', 'raw', temporal])`; el payload viaja en
  archivo temporal, nunca como argumento ni por stdin de shell. `jobName` se sanea para el nombre de
  archivo y `printerName` se valida (sin controles, ≤ 200); un nombre que empieza por `-` no se
  interpreta como opción (lo enlaza PowerShell tras `-File`; en `lp`, va como valor de `-d`).
- **Temporales**: directorio `%TEMP%\pos-print-agent`; nombres aleatorios; borrado en `finally`; no
  quedan `.bin` de spool tras éxito o error (comprobado en la evidencia con impresora inexistente).
- **Privacidad**: los logs solo llevan metadatos (método, ruta, estado, duración, impresora, bytes,
  copias, archivos, `pulseHex`); **nunca** el `dataBase64` ni el contenido del ticket (puede llevar
  nombre del cliente, NIT, importes).
- **Superficie**: cualquier proceso local puede llamar al agente (y cualquier página del origen
  permitido, p. ej. algo servido en `localhost:4200`); no es un control de acceso. No hay endpoint
  para ejecutar comandos ni leer archivos: solo `/health`, `/printers`, `/print`, `/drawer`.
- **Limitación de CORS**: no impide peticiones de procesos locales ni de extensiones del navegador
  con permisos; el modelo de confianza es la máquina del POS.
- **TLS/autenticación**: fuera del alcance de 2.4; no inventar un proxy sin revisar antes la
  configuración de on-prem.

---

## 16. Solución de problemas

| Síntoma | Causa probable | Qué hacer |
|---|---|---|
| El agente no arranca: `no se pudo iniciar: el puerto 17890 ya está en uso` | Otro agente/proceso ocupa el puerto. | `netstat -ano \| findstr :17890` / `Get-NetTCPConnection -LocalPort 17890`; cerrar el proceso o usar `--port 17895` y actualizar `printAgentUrl` de la terminal. |
| `start-agent.cmd`: “No se encontro Node.js en el PATH.” | Node no está en el `PATH` del usuario/servicio. | Instalar Node ≥ 18 o agregar su carpeta al `PATH`; comprobar `node -v`. |
| `--help`/`--version` no aparecen o el `.cmd` sale raro | Se ejecutó con un `node` viejo. | Verificar `node -v` (≥ 18); `POS_AGENT_POWERSHELL` no afecta a esto. |
| `GET /health` responde pero el navegador falla con error de CORS | El `Origin` real no está en la lista. | Ver la consola/red del navegador: el origen debe ser **exacto** (`http` vs `https`, `localhost` vs `127.0.0.1`, puerto). Agregar con `--allow-origin` o `POS_AGENT_ALLOWED_ORIGINS`; reiniciar el agente. |
| El navegador dice `403` / `Origen no permitido` | Origen no permitido; o se sirvió la página desde otro host/puerto. | Igual que arriba. Con `curl.exe -i -H "Origin: <origen>"` se ve el 403 y el cuerpo. |
| `curl` sin `Origin` funciona, navegador no | Es CORS, no el agente. | Revisar el origen exacto y los preflight `OPTIONS` en la pestaña Red. |
| El navegador bloquea la petición desde `https://localhost:8443` | Contenido mixto (HTTP desde HTTPS) o PNA. | Probar desde `http://localhost:4300` o el navegador que permita loopback; ver §8.3. El agente responde PNA si se lo piden. |
| `404 Ruta no encontrada` | Ruta mal escrita o `agentUrl` con path extra (`http://host:17890/api`). | Las rutas son exactas: `/health`, `/printers`, `/print`, `/drawer`; `printAgentUrl` debe ser solo `http://host:puerto` (sin `/api`). |
| `405 Método no permitido` | GET/POST invertido. | `/health` y `/printers` son GET; `/print` y `/drawer` son POST; `OPTIONS` para preflight. |
| `400 El campo "dataBase64" no contiene base64 válido.` | Base64 corrupto (espacios internos, URL-safe, data-URI, `\n`). | Mandar `Buffer.toString('base64')` puro; sin prefijo `data:`; sin saltos de línea. |
| `400 Los datos decodificados superan el límite de 512 KiB` | Ticket demasiado grande. | Es un límite del agente; revisar el tamaño del ESC/POS del backend. |
| `400 Las copias deben ser un entero entre 1 y 5.` | `copies` string/decimal/0/6. | Mandar número entero 1..5 (la terminal admite 1..3). |
| `400 El cuerpo de la solicitud supera el límite de 2 MiB.` | Cuerpo JSON enorme (payload > 512 KiB ya se rechaza antes). | Reducir el trabajo; no subir el límite sin revisar el contrato. El contrato del agente usa 400 para validación y 500 para fallo de spool. |
| `500 No se pudo imprimir en la impresora "X": ... OpenPrinter(...): El nombre de la impresora no es válido (Win32 1801)` | `printerName` no existe o no coincide. | Copiar el nombre **exacto** de `GET /printers` (acentos, mayúsculas, espacios); vacío = predeterminada. Con varias copias el detalle empieza por `copia i de N:`. |
| `500 ... OpenPrinter ... Win32 5` (acceso denegado) | El usuario del agente no puede imprimir en esa impresora. | Dar permiso de impresión al usuario; probar con `Get-Printer` y una impresión manual desde el mismo usuario. |
| `500 No se pudo obtener la lista de impresoras: ... Get-Printer` | El módulo PrintManagement falla, PowerShell no está o la sesión no ve el spooler. | Ejecutar `powershell.exe -NoProfile -Command "Get-Printer"` con el mismo usuario; revisar servicio “Cola de impresión” (`Spooler`); `POS_AGENT_POWERSHELL` si PowerShell no está en el `PATH`. |
| `500 No se encontró PowerShell ("powershell.exe")` | No está en el `PATH` (p. ej. servicio con entorno mínimo). | Definir `POS_AGENT_POWERSHELL=C:\Windows\System32\WindowsPowerShell\v1.0\powershell.exe` (o `pwsh`). |
| `500 ... no se pudo compilar la llamada nativa a winspool.drv` (exit 1) | `Add-Type` bloqueado (política/AppLocker/ConstrainedLanguage) o .NET dañado. | Ejecutar `win-raw-print.ps1` a mano para ver el error; permitir el script/PowerShell; alternativa temporal: transporte `BROWSER` (PDF). |
| `500 ... tiempo de espera agotado` (spool) | La impresora/cola no responde en 20 s (apagada, cola trabada, driver colgado); en Windows el tope cubre la invocación completa (todas las copias), en Linux/macOS cada `lp`. | Revisar la impresora y la cola (`Get-PrintJob`); limpiar trabajos atascados; reintentar. |
| `500 No se pudo abrir el cajón ...` | Impresora/cajón no responde, nombre inválido, cajón no conectado o no ESC/POS. | Revisar §13: cableado, `drawerPrinterName`, que la impresora sea ESC/POS y esté encendida; probar `/drawer` directo. |
| El cajón no se abre pero el ticket sí imprime | Cajón no conectado a la impresora, pin incorrecto o impresora que no reenvía el pulso; o cajón en Zebra ZPL. | Probar pulso con `pulseMs` 20..200; validar con hardware; ver §12/§13. |
| Salen caracteres basura o el ticket sale cortado | Impresora no es ESC/POS (ZPL), driver/filtro de por medio, o ancho 58/80 equivocado. | Usar `BROWSER`/PDF para ZPL; verificar `paperWidth` (58 = 32 columnas, 80 = 48) en la terminal. |
| El ticket no sale y el POS muestra el aviso del PDF | Agente caído, puerto/URL mal, origen no permitido o error de spool. | Ver `GET /health`, logs del agente y pestaña Red; el PDF es el fallback esperado (la venta no se bloquea). |
| En `--dry-run` no aparecen los `.bin` | Se miró otra carpeta o el agente corre en real; el `.cmd` usa su carpeta como cwd. | Revisar `--jobs-dir`/`POS_AGENT_JOBS_DIR` y la línea de arranque (`modo EMULADOR ...`); el root usa `%TEMP%\pos24-agent-jobs`. |
| `node --test` falla por `EADDRINUSE` o permisos | Puerto ocupado/puerta efímera o carpeta temporal sin permiso. | Las pruebas usan puerto `0` y una carpeta temporal propia; cerrar otros procesos o revisar `TEMP`. |
| `lp: command not found` / `No se encontró "lp"` (Linux) | Falta cliente CUPS. | `sudo apt install cups-client` (Debian/Ubuntu) o `cups` (macOS); comprobar `lpstat -a`. |
| `lpstat` no lista impresoras | CUPS sin colas o servicio caído. | Configurar la impresora en CUPS; `systemctl status cups`; `lpstat -a` a mano. |
| `No se pudo escribir el trabajo en la carpeta de jobs` | `--jobs-dir` sin permisos / ruta inválida / antivirus. | Usar una carpeta escribible (p. ej. `%TEMP%\pos24-agent-jobs`); comprobar permisos del usuario que corre el agente. |
| En Windows, la ventana se cierra al fallar | Error de configuración/arranque. | Ejecutar `start-agent.cmd` desde `cmd` o redirigir a un log para leer el mensaje; ver `EADDRINUSE`/`EACCES`. |
| El puerto 17890 no responde desde otra máquina | Es loopback a propósito. | No se expone: instalar el agente en la máquina del POS. Si se fuerza `--host 0.0.0.0`, abrir firewall y asumir el riesgo (sin auth). |

---

## 17. Pruebas

```bash
cd pos-print-agent
node --test            # o: npm test  (el script es "node --test")
```

`test/agent.test.mjs` usa `node:test` + `node:assert/strict`, sin dependencias, y arranca el agente
**real** en `127.0.0.1:0` (puerto efímero), en `--dry-run`, con una carpeta de trabajos temporal que
se borra al final. No toca impresoras ni la carpeta de trabajos por defecto.

Cobertura (50 casos):

- Helpers puros: `buildDrawerPulse` (default `1b700019fa`; `t1=round(ms/2)` para 20, 21, 49, 50, 51,
  100, 200; rechazo de 19/201/no numérico); `normalizeCopies`; `normalizePrinterName`; base64 estricto
  (válido, relleno ausente, inválidos, 512 KiB exactos vs +1); `sanitizeJobName` (traversal, acentos,
  longitudes); `makeTimestamp`/`jobBaseName`; `normalizePrintRequest`; `normalizeDrawerRequest`;
  CORS (canonicalización, defaults, wildcard, ampliación, inválidos); `normalizePort`; `parseArgs`
  (flags, entorno, precedencia, `--allow-origin` acumulativo, errores); configuración inválida de
  `startAgent`.
- HTTP: `/health` (campos exactos, dry-run y real, barra final/doble barra/query); CORS permitido con
  eco y `Vary`, denegado 403 sin ACAO (incluido POST que no escribe), preflight 204 con métodos/
  cabeceras/max-age, PNA, preflight denegado; `--allow-origin` amplía y rechaza el vecino;
  `--mock-printers`; wildcard; `/printers` mock; `/print` dry-run (bytes exactos, `copies` 1/2/3/5,
  nombres, `sha256`, `bytesByFile`, `files`, `jobName` con traversal, concurrencia sin pisarse,
  todos los 400, JSON inválido/array/null, cuerpo > 2 MiB → 400, CORS en 200/400, validación en real
  antes del spool); `/drawer` dry-run (pulso default y tabla de `pulseMs`, archivo, sin cuerpo,
  `printerName`/`pulseMs` null, todos los 400, concurrencia); rutas desconocidas 404; 405 con `Allow`;
  `OPTIONS` desconocido 404; errores siempre JSON.
- **No** se prueba el spool real en `node --test` (requiere impresora). La evidencia manual del
  incremento validó, en Windows: `GET /printers` real (`Get-Printer`), `/print` y `/drawer` con una
  impresora **inexistente** (500 con `OpenPrinter` Win32 1801, sin enviar nada y sin dejar
  temporales), y `win-raw-print.ps1` en sus rutas de error (exit 2/4). Ver §18.

Evidencia local del incremento (máquina de desarrollo, `%TEMP%\pos-fase24-agent\`): logs del agente
dry-run y real, `.bin` de los trabajos, cabeceras/cuerpos de `curl`, `hex.txt` con hex y SHA-256 de
cada `.bin`, salida de `node --test`/`npm test`, probetas de `win-raw-print.ps1`, prueba del wrapper
`start-agent.cmd` y `entorno.txt` (Node/OS/PowerShell/commit). Los puertos de evidencia fueron
`17895` (dry-run), `17896` (real, solo lectura/errores), `17897`/`17898` (wrapper), para no chocar con
el `17890` del root.

---

## 18. Límites declarados y lo que NO se probó

Lo implementado y **probado** en este incremento:

- `agent.mjs`: las 50 pruebas de `node --test` (HTTP real en puerto efímero, dry-run, `.bin`
  byte a byte, CORS, validaciones, límites, errores, concurrencia, `parseArgs`, `--allow-origin`).
- Dry-run manual en `17895` con `curl`: `/health`, `/printers`, `/print` (default y 3 copias),
  `/drawer` (default y `pulseMs: 100`), errores 400/403/404/405 (incluido cuerpo > 2 MiB → 400),
  CORS permitido/denegado/preflight, y verificación de los 7 `.bin` resultantes (hex y SHA-256).
- `--allow-origin` con un origen añadido (`http://localhost:4400` → 200) y uno no permitido
  (`http://localhost:4401` → 403; también `http://evil.example` → 403).
- `win-raw-print.ps1` en Windows PowerShell 5.1: compilación del P/Invoke y rutas de error
  (sin argumentos → 2; archivo inexistente → 2; archivo vacío → 2; impresora inexistente →
  `OpenPrinter` Win32 1801 → 4; `-Copies 3` con impresora inexistente → 4 con `copia 1 de 3:`;
  `-Copies 0` → 2), con mensajes UTF-8 correctos.
- Agente en modo **real** (`17896`), solo lectura/errores: `GET /health` (`dryRun:false`),
  `GET /printers` real (`OneNote (Desktop)`, `Microsoft Print to PDF`, `EPSON M200 Series`,
  `AnyDesk Printer`, `Adobe PDF`), `POST /print` (1 copia y `copies: 3`) y `POST /drawer` con
  impresora inexistente → 500 con detalle de `OpenPrinter`, sin temporales `spool-*.bin` residuales,
  y `POST /print` sin `dataBase64` → 400 antes del spool. Una sola invocación de PowerShell por
  `/print`: **2,8 s** con 1 copia y **3,4 s** con 3 copias (máquina de evidencia), dentro del timeout
  de 8 s del `agentPost`; invocar PowerShell una vez por copia (~3 s cada una) lo habría superado.
- `start-agent.cmd`: `--help`, `--version`, y arranque real del wrapper en `17897`/`17898`
  (`--dry-run`), con `GET /health` y un `/drawer` que escribió `<ts>-drawer.bin` (`1b700019fa`).

**No probado (sin equipo de impresión; declarado):**

- **Impresión física real** (ni rollo ESC/POS, ni corte, ni cajón). El spool Windows está
  implementado y su ruta de error validada hasta `OpenPrinter`, pero **no se ejecutó un trabajo
  completo contra una impresora** en este incremento. Tampoco se probó la ruta de **impresora
  predeterminada** (habría impreso en la predeterminada de la máquina de evidencia), ni que
  `-Copies 3` complete tres trabajos reales (solo se comprobó que el fallo de la primera copia
  informa `copia 1 de 3` sin repetir el arranque de PowerShell).
- **Cajón físico**: no se comprobó que el pulso `1B 70 00 19 FA` abra un cajón real (ni cableado,
  ni pin, ni tiempo). Validar con hardware.
- **Linux/macOS con CUPS**: `lp -o raw` y `lpstat -a` están implementados según el contrato, pero la
  máquina de evidencia no tiene `lp`/`lpstat`; **no se ejecutaron**.
- **Zebra/ZPL**: no soportado; una Zebra ZPL debe ir por `BROWSER` (PDF/driver). No se probó con una
  Zebra.
- **On-prem HTTPS → loopback**: no se probó en navegador real el bloqueo de contenido mixto/PNA
  desde `https://localhost:8443`; el arnés Playwright del incremento corre sobre UAT HTTP. Ver §8.3.
- **Carta / media carta**: no pasan por el agente (siempre PDF/navegador); su prueba es del backend/
  frontend.
- **TLS, autenticación, servicio Windows/systemd instalado, reinicio automático, rotación de logs,
  monitoreo de cola, reintentos, cancelación de trabajos, logos/imágenes en ESC/POS, ZPL, impresión
  directa USB/Bluetooth sin driver**: fuera de 2.4.
- **Copias**: la terminal valida `1..3`; el agente acepta `1..5` (tope del contrato del agente). No se
  probó con hardware qué hace una impresora lenta con 5 copias seguidas (cola secuencial; en Windows
  una invocación cubre todas las copias con tope de 20 s, en Linux/macOS cada `lp` tiene su tope de
  20 s).

---

## 19. Estructura de la carpeta

```text
pos-print-agent/
├─ agent.mjs              servidor HTTP + helpers puros exportados (Node ≥ 18, sin deps)
├─ win-raw-print.ps1      spool RAW Windows (winspool.drv P/Invoke; BOM UTF-8)
├─ start-agent.cmd        arranque Windows: comprueba node y ejecuta agent.mjs con los argumentos (CRLF)
├─ package.json           "type":"module"; scripts start / start:dry-run / test; sin dependencias
├─ .gitignore             jobs/, node_modules/, *.log
├─ .gitattributes         .cmd y .ps1 con eol=crlf (scripts de Windows)
├─ README.md              este documento
└─ test/
   └─ agent.test.mjs      node --test: helpers puros + HTTP real en puerto efímero (dry-run)
```

Archivos locales que **no** se versionan: `jobs/` (emulador), `*.log`, y los temporales de spool en
`%TEMP%\pos-print-agent\`.

---

## 20. Más información

- Guía del manual: [`docs/guides/guia-agente-impresion-pos.md`](../docs/guides/guia-agente-impresion-pos.md)
  (instalación, configuración de terminal, verificación, límites).
- Manual de usuario: [`docs/user-manual/13-pos.md`](../docs/user-manual/13-pos.md) (sección
  «Impresión y cajón»), [`docs/user-manual/10-tesoreria.md`](../docs/user-manual/10-tesoreria.md)
  (Corte X/Z, cajón y auditoría).
- Contrato del incremento 2.4 y decisiones cerradas (documento interno de la entrega): dos
  transportes (`BROWSER`/`AGENT`), formatos `ROLLO`/`CARTA`/`MEDIA_CARTA`, cajón en cada cobro salvo
  configuración, fallback a PDF, permisos sin roles nuevos, límite ZPL.
