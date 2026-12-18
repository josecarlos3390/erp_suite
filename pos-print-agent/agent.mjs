#!/usr/bin/env node
/**
 * pos-print-agent — agente local de impresión POS (Incremento 2.4 «Impresión y cajón»).
 *
 * QUÉ ES. Un servidor HTTP mínimo (Node >= 18, CERO dependencias) que corre en la máquina del POS,
 * escucha SOLO en loopback (127.0.0.1:17890 por defecto) y recibe del navegador (fetch del ERP) los
 * trabajos ya compuestos por el backend:
 *
 *   GET  /health    -> estado y configuración efectiva.
 *   GET  /printers  -> nombres de las impresoras del sistema (Windows: Get-Printer; Linux/macOS: lpstat -a).
 *   POST /print     -> bytes ESC/POS en crudo (dataBase64) al spool RAW del sistema, una vez por copia.
 *   POST /drawer    -> pulso ESC/POS de cajón `1B 70 00 19 FA` (o `pulseMs` 20..200) al spool RAW.
 *
 * EL AGENTE NO COMPONE TICKETS. Los bytes ESC/POS (inicialización, texto, negritas, corte, ancho 58/80)
 * los genera el backend (`pos-print.util.ts`); aquí son opacos: se validan, se escriben en `--dry-run` o
 * se envían en crudo a la impresora. El cajón es la única secuencia que el agente construye.
 *
 * MODOS.
 *   - Real (default): spool RAW del sistema.
 *       Windows: `win-raw-print.ps1` (P/Invoke winspool.drv: OpenPrinter / StartDocPrinter("RAW") /
 *                WritePrinter / EndDocPrinter / ClosePrinter).
 *       Linux/macOS: `lp -d <impresora> -o raw <tmp>` (o `lp -o raw <tmp>` si no se indica impresora).
 *   - Emulador (`--dry-run` / `POS_AGENT_DRY_RUN=1`): NO toca impresoras; escribe un `.bin` por copia
 *     (o `<ts>-drawer.bin`) en `--jobs-dir` y responde igual que el modo real. Es el modo de pruebas
 *     sin hardware y el que usa Playwright.
 *
 * SEGURIDAD. Sin autenticación ni credenciales: la protección es (a) escuchar en 127.0.0.1 y (b) la
 * lista blanca de orígenes CORS. Un origen no permitido recibe 403 `{ok:false,error:'Origen no permitido'}`.
 * Sin `*` salvo que se pida EXPLÍCITAMENTE (`--allow-origin "*"`). `--host` distinto de loopback avisa:
 * el agente no está hecho para exponerse a la red. No se registra el contenido de los trabajos (solo
 * metadatos: impresora, bytes, copias, archivos), porque un ticket puede llevar datos del cliente.
 *
 * LÍMITES. Cuerpo HTTP <= 2 MiB; `dataBase64` decodificado <= 512 KiB; `copies` entero 1..5;
 * `pulseMs` 20..200; `printerName` <= 200 caracteres; `jobName` <= 120 (se sanea a [A-Za-z0-9._-] y
 * máx. 80 en el nombre de archivo). Timeouts: recepción de la petición 15 s, cabeceras 10 s, spool por
 * copia 20 s, consulta de impresoras 10 s.
 *
 * USO. `node agent.mjs [--dry-run] [--port 17890] ...`; `node agent.mjs --help`.
 * Tests: `node --test` (ver test/agent.test.mjs). Este módulo se puede importar sin arrancar el
 * servidor: los helpers puros (buildDrawerPulse, normalizaciones, parseArgs, startAgent) se exportan
 * para las pruebas.
 */

import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';

// ─────────────────────────────────────────────────────────────────────────────
// Constantes públicas
// ─────────────────────────────────────────────────────────────────────────────

export const AGENT_NAME = 'pos-print-agent';
export const AGENT_VERSION = '1.0.0';

export const DEFAULT_HOST = '127.0.0.1';
export const DEFAULT_PORT = 17890;

/** Orígenes por defecto: UAT (:4200), on-prem (:4300 / :8443) — localhost y 127.0.0.1. */
export const DEFAULT_ALLOWED_ORIGINS = Object.freeze([
  'http://localhost:4200',
  'http://127.0.0.1:4200',
  'http://localhost:4300',
  'http://127.0.0.1:4300',
  'https://localhost:8443',
  'https://127.0.0.1:8443',
]);

/** Impresoras simuladas por defecto cuando `--dry-run` no recibe `--mock-printers`. */
export const DEFAULT_MOCK_PRINTERS = Object.freeze(['POS-80', 'Zebra ZD421', 'Impresora Carta']);

export const MAX_BODY_BYTES = 2 * 1024 * 1024; // 2 MiB de cuerpo HTTP
export const MAX_PRINT_BYTES = 512 * 1024; // 512 KiB de datos decodificados
export const MAX_COPIES = 5;
export const MIN_COPIES = 1;

export const MAX_PRINTER_NAME_LENGTH = 200;
export const MAX_JOB_NAME_LENGTH = 120;
export const MAX_JOB_FILE_BASE_LENGTH = 80;

export const DRAWER_PULSE_DEFAULT_MS = 50;
export const DRAWER_PULSE_MIN_MS = 20;
export const DRAWER_PULSE_MAX_MS = 200;
export const DRAWER_PULSE_T2 = 250; // 0xFA: 250 * 2 ms = 500 ms de off (fijo, según contrato)

/** Timeouts por defecto (ms). Se pueden sobreescribir por opciones de `startAgent` en pruebas. */
export const DEFAULT_REQUEST_TIMEOUT_MS = 15_000;
export const DEFAULT_HEADERS_TIMEOUT_MS = 10_000;
export const DEFAULT_KEEPALIVE_TIMEOUT_MS = 5_000;
export const DEFAULT_SPOOL_TIMEOUT_MS = 20_000;
export const DEFAULT_PRINTER_LIST_TIMEOUT_MS = 10_000;

const ROUTES = new Map([
  ['/health', { method: 'GET' }],
  ['/printers', { method: 'GET' }],
  ['/print', { method: 'POST' }],
  ['/drawer', { method: 'POST' }],
]);

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const WIN_RAW_PRINT_SCRIPT = path.join(SCRIPT_DIR, 'win-raw-print.ps1');

// ─────────────────────────────────────────────────────────────────────────────
// Errores
// ─────────────────────────────────────────────────────────────────────────────

/** Error con código HTTP asociado (400 validación —incluido cuerpo > 2 MiB—, 403 CORS, 404, 405, 500). */
export class AgentError extends Error {
  constructor(status, message) {
    super(message);
    this.name = 'AgentError';
    this.status = status;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Helpers puros (sin E/S): se exportan para las pruebas
// ─────────────────────────────────────────────────────────────────────────────

/** Convierte un límite en bytes a texto legible para los mensajes (`2 MiB`, `512 KiB`, ...). */
export function humanBytes(bytes) {
  if (!Number.isFinite(bytes)) return String(bytes);
  if (bytes >= 1024 * 1024 && bytes % (1024 * 1024) === 0) return `${bytes / (1024 * 1024)} MiB`;
  if (bytes >= 1024 && bytes % 1024 === 0) return `${bytes / 1024} KiB`;
  return `${bytes} B`;
}

/**
 * Normaliza un origen a su forma canónica (`scheme://host[:puerto]`, sin barra final ni ruta) o
 * devuelve `null` si no es un origen http(s) utilizable. `Origin: null` (file://, sandbox) no es
 * canónico: solo entra si se permite `*` explícitamente.
 */
export function canonicalizeOrigin(value) {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (trimmed === '' || trimmed === 'null') return null;
  let url;
  try {
    url = new URL(trimmed);
  } catch {
    return null;
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
  if (url.username !== '' || url.password !== '') return null;
  return url.origin;
}

/**
 * Normaliza la lista de orígenes permitidos. Acepta array o cadena separada por comas. Un `*`
 * explícito en cualquier posición activa el comodín (se devuelve `['*']`). Un origen inválido es un
 * error de configuración: no se ignora en silencio.
 */
export function normalizeAllowedOrigins(input) {
  const rawList = Array.isArray(input) ? input : typeof input === 'string' ? input.split(',') : [];
  const result = [];
  for (const raw of rawList) {
    const value = String(raw).trim();
    if (value === '') continue;
    if (value === '*') return ['*'];
    const canonical = canonicalizeOrigin(value);
    if (canonical === null) {
      throw new AgentError(
        400,
        `Origen CORS no válido: "${value}". Use http(s)://host[:puerto] o "*" (comodín explícito).`,
      );
    }
    if (!result.includes(canonical)) result.push(canonical);
  }
  return result;
}

/** ¿El origen (crudo, tal como llega en la cabecera `Origin`) está permitido? */
export function isOriginAllowed(origin, allowedOrigins = DEFAULT_ALLOWED_ORIGINS) {
  if (!Array.isArray(allowedOrigins)) return false;
  if (allowedOrigins.includes('*')) return true;
  const canonical = canonicalizeOrigin(origin);
  return canonical !== null && allowedOrigins.includes(canonical);
}

/** Lista de impresoras simuladas: array o cadena separada por comas; si queda vacía, las de defecto. */
export function normalizeMockPrinters(input) {
  const rawList = Array.isArray(input) ? input : typeof input === 'string' ? input.split(',') : [];
  const result = [];
  for (const raw of rawList) {
    const value = String(raw).trim();
    if (value === '') continue;
    if (!result.includes(value)) result.push(value);
  }
  return result.length > 0 ? result : DEFAULT_MOCK_PRINTERS.slice();
}

/** Valida y normaliza el puerto: entero 0..65535 (0 = puerto efímero, para pruebas). */
export function normalizePort(value, sourceName = '--port/PORT') {
  if (value === undefined || value === null || value === '') return DEFAULT_PORT;
  let parsed;
  if (typeof value === 'number') parsed = value;
  else if (typeof value === 'string' && /^\d+$/.test(value.trim())) parsed = Number(value.trim());
  else {
    throw new AgentError(
      400,
      `Puerto no válido en ${sourceName}: "${value}". Debe ser un entero entre 0 y 65535.`,
    );
  }
  if (!Number.isInteger(parsed) || parsed < 0 || parsed > 65535) {
    throw new AgentError(
      400,
      `Puerto no válido en ${sourceName}: "${value}". Debe ser un entero entre 0 y 65535.`,
    );
  }
  return parsed;
}

/** Valida el host de escucha; vacío/ausente = 127.0.0.1. */
export function normalizeHost(value, sourceName = '--host/HOST') {
  if (value === undefined || value === null || value === '') return DEFAULT_HOST;
  if (typeof value !== 'string') throw new AgentError(400, `Host no válido en ${sourceName}.`);
  const host = value.trim();
  if (host === '') return DEFAULT_HOST;
  if (/[\s\u0000-\u001f\u007f]/.test(host)) {
    throw new AgentError(400, `Host no válido en ${sourceName}: "${value}".`);
  }
  return host;
}

/** ¿Es una dirección de loopback? Se usa solo para avisar si se pide exponer el agente. */
export function isLoopbackHost(host) {
  if (typeof host !== 'string') return false;
  const h = host
    .trim()
    .toLowerCase()
    .replace(/^\[/, '')
    .replace(/\]$/, '');
  return (
    h === 'localhost' ||
    h === '::1' ||
    h === '0:0:0:0:0:0:0:1' ||
    /^127\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(h)
  );
}

/**
 * Valida `printerName`: ausente/null/vacío = impresora predeterminada (null). Si viene, cadena
 * recortada, <= 200 caracteres y sin caracteres de control. No se rechaza por empezar con `-`: los
 * argumentos se pasan a `powershell.exe -File` / `lp` como vector (sin shell), no se concatenan.
 */
export function normalizePrinterName(value) {
  if (value === undefined || value === null) return null;
  if (typeof value !== 'string') {
    throw new AgentError(400, 'El nombre de la impresora debe ser una cadena de texto.');
  }
  const name = value.trim();
  if (name === '') return null;
  if (name.length > MAX_PRINTER_NAME_LENGTH) {
    throw new AgentError(
      400,
      `El nombre de la impresora no puede superar los ${MAX_PRINTER_NAME_LENGTH} caracteres.`,
    );
  }
  if (/[\u0000-\u001f\u007f]/.test(name)) {
    throw new AgentError(400, 'El nombre de la impresora contiene caracteres no válidos.');
  }
  return name;
}

/** Valida `copies`: ausente/null = 1; si viene, entero 1..5 (no se aceptan cadenas ni decimales). */
export function normalizeCopies(value) {
  if (value === undefined || value === null) return 1;
  if (typeof value !== 'number' || !Number.isInteger(value) || value < MIN_COPIES || value > MAX_COPIES) {
    throw new AgentError(400, `Las copias deben ser un entero entre ${MIN_COPIES} y ${MAX_COPIES}.`);
  }
  return value;
}

/** Valida `pulseMs`: ausente/null = 50; si viene, número finito entre 20 y 200 (ms). */
export function normalizePulseMs(value) {
  if (value === undefined || value === null) return DRAWER_PULSE_DEFAULT_MS;
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new AgentError(
      400,
      `El pulso del cajón (pulseMs) debe ser un número entre ${DRAWER_PULSE_MIN_MS} y ${DRAWER_PULSE_MAX_MS} ms.`,
    );
  }
  if (value < DRAWER_PULSE_MIN_MS || value > DRAWER_PULSE_MAX_MS) {
    throw new AgentError(
      400,
      `El pulso del cajón (pulseMs) debe estar entre ${DRAWER_PULSE_MIN_MS} y ${DRAWER_PULSE_MAX_MS} ms.`,
    );
  }
  return value;
}

const BASE64_PATTERN = /^[A-Za-z0-9+/]+={0,2}$/;

/**
 * Decodifica base64 de forma estricta (alfabeto estándar, sin espacios internos; tolera que falte el
 * relleno `=` y recorta espacios en los extremos). Rechaza caracteres ajenos, relleno mal puesto y
 * longitudes imposibles; vacío o > 512 KiB decodificados son error 400.
 */
export function decodeBase64Strict(value) {
  if (typeof value !== 'string') {
    throw new AgentError(400, 'El campo "dataBase64" debe ser una cadena de texto en base64.');
  }
  const trimmed = value.trim();
  if (trimmed === '') throw new AgentError(400, 'El campo "dataBase64" está vacío.');
  if (!BASE64_PATTERN.test(trimmed)) {
    throw new AgentError(400, 'El campo "dataBase64" no contiene base64 válido.');
  }
  const hasPadding = trimmed.includes('=');
  if (hasPadding && trimmed.length % 4 !== 0) {
    throw new AgentError(400, 'El campo "dataBase64" no contiene base64 válido.');
  }
  const remainder = trimmed.length % 4;
  if (remainder === 1) {
    throw new AgentError(400, 'El campo "dataBase64" no contiene base64 válido.');
  }
  const padded = remainder === 0 ? trimmed : trimmed + '='.repeat(4 - remainder);
  const data = Buffer.from(padded, 'base64');
  if (data.length === 0) throw new AgentError(400, 'El campo "dataBase64" está vacío.');
  if (data.length > MAX_PRINT_BYTES) {
    throw new AgentError(
      400,
      `Los datos decodificados superan el límite de ${humanBytes(MAX_PRINT_BYTES)} (recibidos ${data.length} bytes).`,
    );
  }
  return data;
}

/**
 * Sanea `jobName` para usarlo como parte del nombre de archivo: solo [A-Za-z0-9._-], sin puntos ni
 * guiones en los extremos (evita `..` y archivos ocultos), máximo 80 caracteres. Vacío => `print`.
 * No lanza: un nombre raro se sanea; solo un tipo no-cadena es error (lo valida quien llama).
 */
export function sanitizeJobName(value) {
  if (value === undefined || value === null) return 'print';
  if (typeof value !== 'string') {
    throw new AgentError(400, 'El nombre del trabajo (jobName) debe ser una cadena de texto.');
  }
  const trimmed = value.trim();
  if (trimmed === '') return 'print';
  if (trimmed.length > MAX_JOB_NAME_LENGTH) {
    throw new AgentError(
      400,
      `El nombre del trabajo (jobName) no puede superar los ${MAX_JOB_NAME_LENGTH} caracteres.`,
    );
  }
  let safe = trimmed
    .replace(/[^A-Za-z0-9._-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^[-.]+/, '')
    .replace(/[-.]+$/, '');
  if (safe === '') safe = 'print';
  if (safe.length > MAX_JOB_FILE_BASE_LENGTH) {
    safe = safe.slice(0, MAX_JOB_FILE_BASE_LENGTH).replace(/[-.]+$/, '');
  }
  return safe === '' ? 'print' : safe;
}

/**
 * Construye el pulso ESC/POS de apertura de cajón: `ESC p m t1 t2` -> `1B 70 00 t1 t2`.
 *   - m = 0x00 (pin 2 del conector de cajón).
 *   - t1 = round(pulseMs / 2) (unidades de 2 ms; 50 ms => 25 = 0x19).
 *   - t2 = 250 (0xFA): 250 * 2 = 500 ms de off, fijo.
 * Por defecto `pulseMs = 50` => `1B 70 00 19 FA` (`1b700019fa`). `pulseMs` debe estar en 20..200.
 */
export function buildDrawerPulse(pulseMs = DRAWER_PULSE_DEFAULT_MS) {
  const ms = normalizePulseMs(pulseMs);
  const t1 = Math.round(ms / 2);
  return Buffer.from([0x1b, 0x70, 0x00, t1 & 0xff, DRAWER_PULSE_T2]);
}

/** Valida y normaliza el cuerpo de `POST /print`. Devuelve `{printerName, data, copies, jobName, jobNameExplicit}`. */
export function normalizePrintRequest(body) {
  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    throw new AgentError(400, 'El cuerpo debe ser un objeto JSON.');
  }
  if (body.dataBase64 === undefined || body.dataBase64 === null) {
    throw new AgentError(400, 'Falta el campo "dataBase64".');
  }
  if (typeof body.dataBase64 !== 'string') {
    throw new AgentError(400, 'El campo "dataBase64" debe ser una cadena de texto en base64.');
  }
  const data = decodeBase64Strict(body.dataBase64);
  const copies = normalizeCopies(body.copies);
  const printerName = normalizePrinterName(body.printerName);
  const rawJobName = body.jobName;
  if (rawJobName !== undefined && rawJobName !== null && typeof rawJobName !== 'string') {
    throw new AgentError(400, 'El nombre del trabajo (jobName) debe ser una cadena de texto.');
  }
  const jobName = sanitizeJobName(rawJobName);
  const jobNameExplicit = typeof rawJobName === 'string' && rawJobName.trim() !== '';
  return { printerName, data, copies, jobName, jobNameExplicit };
}

/** Valida y normaliza el cuerpo de `POST /drawer`. Devuelve `{printerName, pulseMs}`. */
export function normalizeDrawerRequest(body) {
  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    throw new AgentError(400, 'El cuerpo debe ser un objeto JSON.');
  }
  const printerName = normalizePrinterName(body.printerName);
  const pulseMs = normalizePulseMs(body.pulseMs);
  return { printerName, pulseMs };
}

/** Marca de tiempo UTC ordenable y segura para nombres de archivo: `YYYYMMDD-HHmmss-SSS`. */
export function makeTimestamp(date = new Date()) {
  const iso = date.toISOString(); // 2026-12-18T10:49:02.123Z
  return `${iso.slice(0, 10).replace(/-/g, '')}-${iso.slice(11, 19).replace(/:/g, '')}-${iso.slice(20, 23)}`;
}

/**
 * Nombre base (sin `.bin`) de un trabajo del emulador:
 *   copia 1: `<timestamp>-<jobName>`
 *   copia i: `<timestamp>-<jobName>-copia<i>`  (i >= 2)
 * Así la primera copia conserva la forma `<timestamp>-<jobName>.bin` del contrato y las demás se
 * distinguen sin ambigüedad.
 */
export function jobBaseName(timestamp, jobName, copyIndex = 0) {
  return copyIndex === 0 ? `${timestamp}-${jobName}` : `${timestamp}-${jobName}-copia${copyIndex + 1}`;
}

function splitList(value) {
  if (value === undefined || value === null) return [];
  if (Array.isArray(value)) return value.flatMap((item) => splitList(item));
  if (typeof value !== 'string') return [String(value)];
  return value
    .split(',')
    .map((item) => item.trim())
    .filter((item) => item !== '');
}

function parseBooleanValue(raw, sourceName) {
  if (raw === undefined || raw === null || raw === '') return undefined;
  if (typeof raw === 'boolean') return raw;
  const text = String(raw).trim().toLowerCase();
  if (['1', 'true', 'yes', 'on', 'y', 'si', 'sí'].includes(text)) return true;
  if (['0', 'false', 'no', 'off', 'n'].includes(text)) return false;
  throw new AgentError(
    400,
    `Valor no válido para ${sourceName}: "${raw}". Use 1/true/yes/on o 0/false/no/off.`,
  );
}

const HELP_TEXT = `pos-print-agent — agente local de impresión POS (Node >= 18, sin dependencias)

Uso:
  node agent.mjs [opciones]
  start-agent.cmd [opciones]        (Windows; equivale a "node agent.mjs" con los mismos argumentos)

Opciones (la bandera manda sobre la variable de entorno):
  --port <n>                Puerto TCP (env PORT). Default: ${DEFAULT_PORT}.
  --host <ip|nombre>        Interfaz de escucha (env HOST). Default: ${DEFAULT_HOST} (loopback).
  --dry-run                 Emulador: no toca impresoras; escribe .bin en la carpeta de trabajos
                            (env POS_AGENT_DRY_RUN=1). --no-dry-run lo desactiva.
  --jobs-dir <ruta>         Carpeta de trabajos del emulador (env POS_AGENT_JOBS_DIR).
                            Default: %TEMP%\\pos-print-agent\\jobs (Windows) o
                            $TMPDIR/pos-print-agent/jobs (Linux/macOS).
  --allow-origin <lista>    Orígenes CORS adicionales, separados por comas (env
                            POS_AGENT_ALLOWED_ORIGINS). AMPLÍA los orígenes por defecto; se puede
                            repetir. "*" solo si se escribe explícitamente (no recomendado).
  --mock-printers <lista>   Impresoras simuladas para GET /printers en --dry-run (env
                            POS_AGENT_MOCK_PRINTERS). Default: ${DEFAULT_MOCK_PRINTERS.join(',')}.
  --help, -h                Muestra esta ayuda y termina.
  --version, -V             Muestra la versión y termina.

Rutas:
  GET  /health    -> {ok, name, version, dryRun, platform, port, allowedOrigins}
  GET  /printers  -> {ok, printers, dryRun}
  POST /print     -> {printerName?, dataBase64, copies? (1..5), jobName?}
  POST /drawer    -> {printerName?, pulseMs? (20..200)}
  OPTIONS <ruta>  -> preflight CORS (204).

Orígenes CORS por defecto:
  ${DEFAULT_ALLOWED_ORIGINS.join(', ')}

Límites: cuerpo <= ${humanBytes(MAX_BODY_BYTES)}; dataBase64 <= ${humanBytes(MAX_PRINT_BYTES)} decodificados;
copies entero 1..${MAX_COPIES}; pulseMs ${DRAWER_PULSE_MIN_MS}..${DRAWER_PULSE_MAX_MS}; printerName <= ${MAX_PRINTER_NAME_LENGTH} caracteres.

Seguridad: sin credenciales; escucha en loopback y solo atiende los orígenes CORS permitidos.
No exponga el agente a la red (--host 0.0.0.0) sin firewall ni proxy con autenticación.
`;

/** Texto de `--help`. */
export function usageText() {
  return HELP_TEXT;
}

/**
 * Parsea argumentos de línea de comandos y variables de entorno SIN efectos secundarios.
 * Precedencia: bandera > variable de entorno > defecto. `--allow-origin` amplía los orígenes por
 * defecto (los de la variable de entorno y los de la bandera se suman).
 * Devuelve la configuración normalizada o `{help:true}` / `{version:true}`.
 */
export function parseArgs(argv = [], env = {}) {
  const args = Array.isArray(argv) ? argv.slice() : [];
  if (args.includes('--help') || args.includes('-h')) return { help: true };
  if (args.includes('--version') || args.includes('-V')) return { version: true };

  let cliPort;
  let cliHost;
  let cliJobsDir;
  let cliMockPrinters;
  let cliDryRun;
  const cliOrigins = [];

  for (let i = 0; i < args.length; i += 1) {
    const arg = String(args[i]);
    if (arg === '--dry-run') {
      cliDryRun = true;
      continue;
    }
    if (arg === '--no-dry-run') {
      cliDryRun = false;
      continue;
    }
    let flag = arg;
    let inlineValue;
    if (arg.startsWith('--') && arg.includes('=')) {
      const eq = arg.indexOf('=');
      flag = arg.slice(0, eq);
      inlineValue = arg.slice(eq + 1);
    }
    const takeValue = () => {
      if (inlineValue !== undefined) return inlineValue;
      if (i + 1 >= args.length) throw new AgentError(400, `Falta el valor de ${flag}.`);
      i += 1;
      return String(args[i]);
    };
    switch (flag) {
      case '--port':
        cliPort = takeValue();
        break;
      case '--host':
        cliHost = takeValue();
        break;
      case '--jobs-dir':
        cliJobsDir = takeValue();
        break;
      case '--allow-origin': {
        const value = takeValue();
        const items = splitList(value);
        if (items.length === 0) throw new AgentError(400, 'Falta un origen válido en --allow-origin.');
        cliOrigins.push(...items);
        break;
      }
      case '--mock-printers':
        cliMockPrinters = takeValue();
        break;
      case '--dry-run':
        cliDryRun = parseBooleanValue(inlineValue, '--dry-run');
        break;
      case '--no-dry-run':
        cliDryRun = false;
        break;
      default:
        if (flag.startsWith('-')) throw new AgentError(400, `Opción desconocida: ${arg}.`);
        throw new AgentError(400, `Argumento no reconocido: ${arg}.`);
    }
  }

  const envDryRun = parseBooleanValue(env.POS_AGENT_DRY_RUN, 'POS_AGENT_DRY_RUN');
  const dryRun = cliDryRun !== undefined ? cliDryRun : envDryRun === true;

  const envPort = env.PORT;
  const port = normalizePort(cliPort !== undefined ? cliPort : envPort, cliPort !== undefined ? '--port' : 'PORT');

  const envHost = typeof env.HOST === 'string' && env.HOST.trim() !== '' ? env.HOST : undefined;
  const host = normalizeHost(cliHost !== undefined ? cliHost : envHost, cliHost !== undefined ? '--host' : 'HOST');

  const envJobsDir =
    typeof env.POS_AGENT_JOBS_DIR === 'string' && env.POS_AGENT_JOBS_DIR.trim() !== ''
      ? env.POS_AGENT_JOBS_DIR.trim()
      : undefined;
  const rawJobsDir = cliJobsDir !== undefined ? cliJobsDir : envJobsDir;
  let jobsDir;
  if (rawJobsDir === undefined) jobsDir = defaultJobsDir();
  else {
    if (typeof rawJobsDir !== 'string' || rawJobsDir.trim() === '') {
      throw new AgentError(400, 'La carpeta de trabajos (--jobs-dir) no puede estar vacía.');
    }
    jobsDir = path.resolve(rawJobsDir.trim());
  }

  const envOrigins = splitList(env.POS_AGENT_ALLOWED_ORIGINS);
  const allowedOrigins = normalizeAllowedOrigins([...DEFAULT_ALLOWED_ORIGINS, ...envOrigins, ...cliOrigins]);

  const rawMock =
    cliMockPrinters !== undefined
      ? cliMockPrinters
      : typeof env.POS_AGENT_MOCK_PRINTERS === 'string' && env.POS_AGENT_MOCK_PRINTERS.trim() !== ''
        ? env.POS_AGENT_MOCK_PRINTERS
        : undefined;
  const mockPrinters = normalizeMockPrinters(rawMock === undefined ? DEFAULT_MOCK_PRINTERS : rawMock);

  return { help: false, version: false, host, port, dryRun, jobsDir, allowedOrigins, mockPrinters };
}

/** Carpeta de trabajos por defecto del emulador. */
export function defaultJobsDir() {
  return path.join(os.tmpdir(), AGENT_NAME, 'jobs');
}

/** Crea un logger de consola (stdout para info, stderr para errores). Inyectable en pruebas. */
export function createDefaultLogger() {
  return {
    info: (message) => {
      process.stdout.write(`${message}\n`);
    },
    error: (message) => {
      process.stderr.write(`${message}\n`);
    },
  };
}

function normalizePositiveInt(value, fallback, name) {
  if (value === undefined || value === null) return fallback;
  if (typeof value !== 'number' || !Number.isInteger(value) || value <= 0) {
    throw new AgentError(400, `Valor no válido para ${name}: debe ser un entero positivo de milisegundos.`);
  }
  return value;
}

/** Normaliza la configuración completa del agente. `allowedOrigins` explícito NO se amplía solo. */
export function createAgentConfig(overrides = {}) {
  if (overrides === null || typeof overrides !== 'object' || Array.isArray(overrides)) {
    throw new AgentError(400, 'La configuración del agente debe ser un objeto.');
  }
  const host = normalizeHost(overrides.host, '--host/HOST');
  const port = normalizePort(overrides.port, '--port/PORT');
  const dryRun = overrides.dryRun === undefined ? false : Boolean(overrides.dryRun);

  let jobsDir;
  if (overrides.jobsDir === undefined || overrides.jobsDir === null || overrides.jobsDir === '') {
    jobsDir = defaultJobsDir();
  } else if (typeof overrides.jobsDir !== 'string') {
    throw new AgentError(400, 'La carpeta de trabajos (--jobs-dir) debe ser una ruta de texto.');
  } else {
    jobsDir = path.resolve(overrides.jobsDir);
  }

  const allowedOriginsInput =
    overrides.allowedOrigins === undefined ? DEFAULT_ALLOWED_ORIGINS : overrides.allowedOrigins;
  const allowedOrigins = normalizeAllowedOrigins(allowedOriginsInput);

  const mockInput = overrides.mockPrinters === undefined ? DEFAULT_MOCK_PRINTERS : overrides.mockPrinters;
  const mockPrinters = normalizeMockPrinters(mockInput);

  const requestTimeoutMs = normalizePositiveInt(
    overrides.requestTimeoutMs,
    DEFAULT_REQUEST_TIMEOUT_MS,
    'requestTimeoutMs',
  );
  const headersTimeoutMs = normalizePositiveInt(
    overrides.headersTimeoutMs,
    DEFAULT_HEADERS_TIMEOUT_MS,
    'headersTimeoutMs',
  );
  const keepAliveTimeoutMs = normalizePositiveInt(
    overrides.keepAliveTimeoutMs,
    DEFAULT_KEEPALIVE_TIMEOUT_MS,
    'keepAliveTimeoutMs',
  );
  const spoolTimeoutMs = normalizePositiveInt(
    overrides.spoolTimeoutMs,
    DEFAULT_SPOOL_TIMEOUT_MS,
    'spoolTimeoutMs',
  );
  const printerListTimeoutMs = normalizePositiveInt(
    overrides.printerListTimeoutMs,
    DEFAULT_PRINTER_LIST_TIMEOUT_MS,
    'printerListTimeoutMs',
  );

  let logger;
  if (overrides.logger && typeof overrides.logger.info === 'function' && typeof overrides.logger.error === 'function') {
    logger = overrides.logger;
  } else {
    logger = createDefaultLogger();
  }

  return {
    host,
    port,
    dryRun,
    jobsDir,
    allowedOrigins,
    mockPrinters,
    requestTimeoutMs,
    headersTimeoutMs,
    keepAliveTimeoutMs,
    spoolTimeoutMs,
    printerListTimeoutMs,
    logger,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// E/S del emulador y del spool
// ─────────────────────────────────────────────────────────────────────────────

function ensureJobsDir(jobsDir) {
  try {
    fs.mkdirSync(jobsDir, { recursive: true });
    const stat = fs.statSync(jobsDir);
    if (!stat.isDirectory()) throw new Error('la ruta existe pero no es un directorio');
  } catch (err) {
    throw new AgentError(
      500,
      `No se pudo preparar la carpeta de trabajos "${jobsDir}": ${err && err.message ? err.message : err}`,
    );
  }
}

/**
 * Escribe un `.bin` en la carpeta de trabajos de forma atómica y sin pisar otro archivo: usa
 * `flag: 'wx'`; si ya existe, prueba `<base>-2.bin`, `<base>-3.bin`, ... (mismo milisegundo, dos
 * peticiones simultáneas). Devuelve `{fileName, filePath}`.
 */
export function writeJobFile(jobsDir, baseName, data) {
  fs.mkdirSync(jobsDir, { recursive: true });
  const base = String(baseName).replace(/[/\\]/g, '-').replace(/[\u0000-\u001f\u007f]/g, '-');
  for (let attempt = 0; attempt < 1000; attempt += 1) {
    const suffix = attempt === 0 ? '' : `-${attempt + 1}`;
    const fileName = `${base}${suffix}.bin`;
    const filePath = path.join(jobsDir, fileName);
    try {
      fs.writeFileSync(filePath, data, { flag: 'wx' });
      return { fileName, filePath };
    } catch (err) {
      if (err && err.code === 'EEXIST') continue;
      throw err;
    }
  }
  throw new Error(`no se encontró un nombre libre para el trabajo "${base}"`);
}

function resolvePowershell() {
  const configured = process.env.POS_AGENT_POWERSHELL;
  return configured && configured.trim() !== '' ? configured.trim() : 'powershell.exe';
}

function firstLine(text, maxLength = 300) {
  const line = String(text || '')
    .split(/\r?\n/)
    .map((item) => item.trim())
    .find((item) => item !== '');
  if (!line) return '';
  return line.length > maxLength ? `${line.slice(0, maxLength)}…` : line;
}

function logSafe(value, maxLength = 200) {
  return String(value === undefined || value === null ? '' : value)
    .replace(/[\u0000-\u001f\u007f]/g, '?')
    .slice(0, maxLength);
}

/**
 * Ejecuta un proceso sin shell (vector de argumentos), con timeout y salida acotada. Nunca rechaza:
 * devuelve `{code, stdout, stderr, timedOut, spawnError}` para que quien llama decida el mensaje.
 */
export function runProcess(exe, args, { timeoutMs = DEFAULT_SPOOL_TIMEOUT_MS, env = process.env, maxOutputBytes = 16384 } = {}) {
  return new Promise((resolve) => {
    let settled = false;
    let timer = null;
    let killTimer = null;
    let timedOut = false;
    const outChunks = [];
    const errChunks = [];
    let outBytes = 0;
    let errBytes = 0;

    const finish = (result) => {
      if (settled) return;
      settled = true;
      if (timer) clearTimeout(timer);
      if (killTimer) clearTimeout(killTimer);
      resolve(result);
    };

    let child;
    try {
      child = spawn(exe, args, { env, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
    } catch (err) {
      resolve({ code: -1, stdout: '', stderr: '', timedOut: false, spawnError: err });
      return;
    }

    child.stdout.on('data', (chunk) => {
      if (outBytes < maxOutputBytes) {
        outChunks.push(chunk);
        outBytes += chunk.length;
      }
    });
    child.stderr.on('data', (chunk) => {
      if (errBytes < maxOutputBytes) {
        errChunks.push(chunk);
        errBytes += chunk.length;
      }
    });
    child.on('error', (err) => {
      finish({ code: -1, stdout: '', stderr: '', timedOut: false, spawnError: err });
    });
    child.on('close', (code, signal) => {
      finish({
        code: code === null || code === undefined ? -1 : code,
        stdout: Buffer.concat(outChunks).toString('utf8'),
        stderr: Buffer.concat(errChunks).toString('utf8'),
        timedOut,
        signal: signal || null,
      });
    });

    timer = setTimeout(() => {
      timedOut = true;
      try {
        child.kill('SIGKILL');
      } catch {
        /* el proceso ya terminó o no se puede matar */
      }
      // Si el proceso ignorara la señal, no dejar la petición colgada indefinidamente.
      killTimer = setTimeout(() => {
        finish({ code: -1, stdout: '', stderr: '', timedOut: true, signal: null });
      }, 3000);
      if (typeof killTimer.unref === 'function') killTimer.unref();
    }, timeoutMs);
  });
}

/**
 * Lista las impresoras del sistema. En `--dry-run` devuelve la lista simulada sin tocar el sistema.
 * Windows: `Get-Printer` (módulo PrintManagement) vía PowerShell. Linux/macOS: `lpstat -a`.
 */
export async function listPrinters(config) {
  if (config.dryRun) return config.mockPrinters.slice();

  if (process.platform === 'win32') {
    const exe = resolvePowershell();
    const script =
      '[Console]::OutputEncoding = [System.Text.Encoding]::UTF8; Get-Printer | Select-Object -ExpandProperty Name';
    const result = await runProcess(
      exe,
      ['-NoLogo', '-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command', script],
      { timeoutMs: config.printerListTimeoutMs },
    );
    if (result.spawnError) {
      if (result.spawnError.code === 'ENOENT') {
        throw new AgentError(
          500,
          `No se encontró PowerShell ("${exe}") para listar las impresoras. Instale Windows PowerShell o defina POS_AGENT_POWERSHELL.`,
        );
      }
      throw new AgentError(500, `No se pudo ejecutar PowerShell: ${result.spawnError.message}`);
    }
    if (result.timedOut) {
      throw new AgentError(500, 'Tiempo de espera agotado al consultar las impresoras (Get-Printer).');
    }
    if (result.code !== 0) {
      const detail = firstLine(result.stderr) || `PowerShell terminó con código ${result.code}`;
      throw new AgentError(500, `No se pudo obtener la lista de impresoras: ${detail}`);
    }
    return parsePrinterLines(result.stdout);
  }

  const result = await runProcess('lpstat', ['-a'], { timeoutMs: config.printerListTimeoutMs });
  if (result.spawnError) {
    if (result.spawnError.code === 'ENOENT') {
      throw new AgentError(
        500,
        'No se encontró el comando "lpstat"; instale el cliente de CUPS (por ejemplo, "cups-client" en Debian/Ubuntu o "cups" en macOS).',
      );
    }
    throw new AgentError(500, `No se pudo ejecutar lpstat: ${result.spawnError.message}`);
  }
  if (result.timedOut) {
    throw new AgentError(500, 'Tiempo de espera agotado al consultar las impresoras (lpstat -a).');
  }
  if (result.code !== 0) {
    const combined = `${result.stderr}\n${result.stdout}`;
    if (/no destinations added/i.test(combined)) return [];
    const detail = firstLine(result.stderr) || firstLine(result.stdout) || `lpstat terminó con código ${result.code}`;
    throw new AgentError(500, `No se pudo obtener la lista de impresoras: ${detail}`);
  }
  const names = [];
  for (const line of parsePrinterLines(result.stdout)) {
    const name = line.split(/\s+/)[0];
    if (name && !names.includes(name)) names.push(name);
  }
  return names;
}

function parsePrinterLines(text) {
  const names = [];
  for (const rawLine of String(text || '').replace(/^\uFEFF/, '').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (line === '') continue;
    if (!names.includes(line)) names.push(line);
  }
  return names;
}

function spoolErrorDetail(result, fallbackName) {
  if (result.timedOut) return 'tiempo de espera agotado al enviar el trabajo a la impresora.';
  if (result.code !== 0) {
    const detail = firstLine(result.stderr) || firstLine(result.stdout);
    return detail || `${fallbackName} terminó con código ${result.code}.`;
  }
  return '';
}

/**
 * Envía `data` en crudo (RAW) a la impresora `copies` veces (default 1).
 *   - Windows: UNA invocación de `win-raw-print.ps1` con `-Copies N`; el script hace N trabajos RAW
 *     independientes (StartDocPrinter/WritePrinter/EndDocPrinter por copia). Motivo: arrancar
 *     PowerShell + compilar el P/Invoke cuesta ~3–5 s por proceso; una invocación por copia superaría
 *     el timeout de 8 s del navegador con 2–3 copias.
 *   - Linux/macOS: un `lp -d <impresora> -o raw <tmp>` por copia (o `lp -o raw <tmp>`).
 * `printerName` null/'' => impresora predeterminada del sistema. El archivo temporal se crea en
 * `os.tmpdir()/pos-print-agent/` y se borra siempre en `finally`. Lanza Error con detalle legible si
 * falla (quien llama añade el contexto y el código HTTP 500); si falla una copia, el detalle empieza
 * por `copia X de Y: ` cuando hay más de una.
 */
export async function spoolRaw({ printerName, data, jobName, copies = 1, config }) {
  const tmpDir = path.join(os.tmpdir(), AGENT_NAME);
  let tmpFile = null;
  try {
    fs.mkdirSync(tmpDir, { recursive: true });
    tmpFile = path.join(tmpDir, `spool-${process.pid}-${Date.now()}-${randomBytes(6).toString('hex')}.bin`);
    fs.writeFileSync(tmpFile, data);

    if (process.platform === 'win32') {
      if (!fs.existsSync(WIN_RAW_PRINT_SCRIPT)) {
        throw new Error(`no se encontró el script de spool RAW "${WIN_RAW_PRINT_SCRIPT}".`);
      }
      const exe = resolvePowershell();
      const args = [
        '-NoLogo',
        '-NoProfile',
        '-NonInteractive',
        '-ExecutionPolicy',
        'Bypass',
        '-File',
        WIN_RAW_PRINT_SCRIPT,
        '-FilePath',
        tmpFile,
      ];
      if (printerName) args.push('-PrinterName', printerName);
      if (jobName) args.push('-JobName', jobName);
      if (copies > 1) args.push('-Copies', String(copies));
      const result = await runProcess(exe, args, { timeoutMs: config.spoolTimeoutMs });
      if (result.spawnError) {
        if (result.spawnError.code === 'ENOENT') {
          throw new Error(
            `no se encontró PowerShell ("${exe}"); es necesario para el spool RAW en Windows (o defina POS_AGENT_POWERSHELL).`,
          );
        }
        throw new Error(`no se pudo ejecutar PowerShell: ${result.spawnError.message}`);
      }
      if (result.timedOut || result.code !== 0) {
        throw new Error(spoolErrorDetail(result, 'win-raw-print.ps1'));
      }
      return;
    }

    // Linux / macOS: CUPS. `-o raw` evita los filtros del driver y entrega los bytes tal cual.
    for (let copy = 1; copy <= copies; copy += 1) {
      const args = printerName ? ['-d', printerName, '-o', 'raw', tmpFile] : ['-o', 'raw', tmpFile];
      const result = await runProcess('lp', args, { timeoutMs: config.spoolTimeoutMs });
      if (result.spawnError) {
        if (result.spawnError.code === 'ENOENT') {
          throw new Error(
            'no se encontró el comando "lp"; instale el cliente de CUPS (por ejemplo, "cups-client" en Debian/Ubuntu o "cups" en macOS).',
          );
        }
        throw new Error(`no se pudo ejecutar lp: ${result.spawnError.message}`);
      }
      if (result.timedOut || result.code !== 0) {
        const detail = spoolErrorDetail(result, 'lp');
        throw new Error(copies > 1 ? `copia ${copy} de ${copies}: ${detail}` : detail);
      }
    }
  } finally {
    if (tmpFile) {
      try {
        fs.unlinkSync(tmpFile);
      } catch {
        /* el temporal ya no existe o no se pudo borrar: no es motivo para fallar el trabajo */
      }
    }
  }
}

function enqueueSpool(state, task) {
  const run = state.spoolQueue.then(task, task);
  state.spoolQueue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

// ─────────────────────────────────────────────────────────────────────────────
// HTTP: CORS, cuerpo, respuestas
// ─────────────────────────────────────────────────────────────────────────────

function requestPathname(req) {
  let raw = String(req.url || '/');
  const queryIndex = raw.indexOf('?');
  if (queryIndex !== -1) raw = raw.slice(0, queryIndex);
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(raw)) {
    try {
      raw = new URL(raw).pathname;
    } catch {
      raw = '/';
    }
  }
  let normalized = raw.replace(/\/{2,}/g, '/');
  if (normalized.length > 1) normalized = normalized.replace(/\/+$/, '');
  return normalized === '' ? '/' : normalized;
}

/**
 * Aplica CORS a la respuesta. Devuelve `{allowed, origin}`; si el `Origin` viene y no está permitido,
 * quien llama responde 403 JSON. Sin `Origin` (curl, procesos locales) se atiende: CORS es una
 * defensa del navegador, no autenticación.
 */
function applyCors(req, res, config) {
  res.setHeader('Vary', 'Origin');
  const rawOrigin = req.headers.origin;
  if (rawOrigin === undefined) return { allowed: true, origin: null, wildcard: false };
  const canonical = canonicalizeOrigin(rawOrigin);
  if (canonical === null || !isOriginAllowed(canonical, config.allowedOrigins)) {
    return { allowed: false, origin: canonical || null, wildcard: false };
  }
  const wildcard = config.allowedOrigins.includes('*');
  res.setHeader('Access-Control-Allow-Origin', wildcard ? '*' : canonical);
  return { allowed: true, origin: canonical, wildcard };
}

function sendJson(res, status, payload) {
  if (res.writableEnded || res.destroyed) return;
  const body = Buffer.from(JSON.stringify(payload), 'utf8');
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Content-Length', String(body.length));
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.end(body);
}

function sendPreflight(req, res) {
  res.statusCode = 204;
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Max-Age', '600');
  // Chrome Private Network Access: un preflight desde una página pública/segura hacia loopback puede
  // pedir esta cabecera; responderla no concede nada por sí sola (el origen sigue en la lista blanca).
  if (req.headers['access-control-request-private-network'] === 'true') {
    res.setHeader('Access-Control-Allow-Private-Network', 'true');
  }
  res.end();
}

function readBody(req, config) {
  const maxBytes = MAX_BODY_BYTES;
  return new Promise((resolve, reject) => {
    let settled = false;
    let size = 0;
    let exceeded = false;
    const chunks = [];
    const settle = (fn, value) => {
      if (settled) return;
      settled = true;
      fn(value);
    };
    req.on('data', (chunk) => {
      if (settled) return;
      size += chunk.length;
      if (size > maxBytes) {
        exceeded = true;
        chunks.length = 0;
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (exceeded) {
        settle(
          reject,
          new AgentError(400, `El cuerpo de la solicitud supera el límite de ${humanBytes(maxBytes)}.`),
        );
        return;
      }
      settle(resolve, Buffer.concat(chunks));
    });
    req.on('error', () => {
      settle(reject, new AgentError(400, 'No se pudo leer el cuerpo de la solicitud.'));
    });
    req.on('aborted', () => {
      settle(reject, new AgentError(400, 'La solicitud se canceló antes de completarse.'));
    });
  });
}

function parseJsonBody(raw) {
  const text = raw.toString('utf8').replace(/^\uFEFF/, '');
  if (text.trim() === '') return {};
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new AgentError(400, 'El cuerpo debe ser JSON válido.');
  }
  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new AgentError(400, 'El cuerpo debe ser un objeto JSON.');
  }
  return parsed;
}

// ─────────────────────────────────────────────────────────────────────────────
// Rutas
// ─────────────────────────────────────────────────────────────────────────────

function handleHealth(req, res, config, state) {
  sendJson(res, 200, {
    ok: true,
    name: AGENT_NAME,
    version: AGENT_VERSION,
    dryRun: config.dryRun,
    platform: process.platform,
    port: state.port,
    allowedOrigins: config.allowedOrigins.slice(),
  });
}

async function handlePrinters(req, res, config) {
  let printers;
  try {
    printers = await listPrinters(config);
  } catch (err) {
    if (err instanceof AgentError) throw err;
    throw new AgentError(500, `No se pudo obtener la lista de impresoras: ${err && err.message ? err.message : err}`);
  }
  res.agentDetail = `${printers.length} impresora(s)`;
  sendJson(res, 200, { ok: true, printers, dryRun: config.dryRun });
}

async function handlePrint(req, res, config, state, body) {
  const request = normalizePrintRequest(body);
  const { data, copies, printerName } = request;

  if (config.dryRun) {
    const effectivePrinter = printerName || config.mockPrinters[0] || 'POS-80';
    const timestamp = makeTimestamp();
    const files = [];
    const bytesByFile = [];
    let firstError = null;
    for (let i = 0; i < copies; i += 1) {
      try {
        const written = writeJobFile(config.jobsDir, jobBaseName(timestamp, request.jobName, i), data);
        files.push(written.filePath);
        bytesByFile.push(data.length);
      } catch (err) {
        firstError = err;
        break;
      }
    }
    if (firstError) {
      throw new AgentError(
        500,
        `No se pudo escribir el trabajo en la carpeta de jobs "${config.jobsDir}": ${
          firstError && firstError.message ? firstError.message : firstError
        }`,
      );
    }
    res.agentDetail = `impresora=${logSafe(effectivePrinter)} bytes=${data.length} copias=${copies} archivos=${files.length}`;
    sendJson(res, 200, {
      ok: true,
      dryRun: true,
      printerName: effectivePrinter,
      copies,
      bytes: data.length,
      totalBytes: data.length * copies,
      sha256: sha256Hex(data),
      bytesByFile,
      files,
    });
    return;
  }

  const effectivePrinter = printerName;
  const spoolJobName = request.jobNameExplicit ? request.jobName : 'POS print';
  const printerLabel = effectivePrinter
    ? ` en la impresora "${effectivePrinter}"`
    : ' en la impresora predeterminada';
  try {
    // Windows: una sola invocación de PowerShell para todas las copias (cada copia es un trabajo RAW
    // independiente dentro de win-raw-print.ps1). Linux/macOS: un `lp` por copia. Ver spoolRaw().
    await enqueueSpool(state, () =>
      spoolRaw({ printerName: effectivePrinter, data, jobName: spoolJobName, copies, config }),
    );
  } catch (err) {
    const detail = err && err.message ? err.message : String(err);
    throw new AgentError(500, `No se pudo imprimir${printerLabel}: ${detail}`);
  }
  res.agentDetail = `impresora=${logSafe(effectivePrinter || 'predeterminada')} bytes=${data.length} copias=${copies}`;
  sendJson(res, 200, {
    ok: true,
    dryRun: false,
    printerName: effectivePrinter,
    copies,
    bytes: data.length,
    totalBytes: data.length * copies,
    sha256: sha256Hex(data),
  });
}

async function handleDrawer(req, res, config, state, body) {
  const request = normalizeDrawerRequest(body);
  const pulse = buildDrawerPulse(request.pulseMs);
  const pulseHex = pulse.toString('hex');
  const { printerName } = request;

  if (config.dryRun) {
    const effectivePrinter = printerName || config.mockPrinters[0] || 'POS-80';
    const timestamp = makeTimestamp();
    try {
      writeJobFile(config.jobsDir, `${timestamp}-drawer`, pulse);
    } catch (err) {
      throw new AgentError(
        500,
        `No se pudo escribir el pulso del cajón en la carpeta de jobs "${config.jobsDir}": ${
          err && err.message ? err.message : err
        }`,
      );
    }
    res.agentDetail = `impresora=${logSafe(effectivePrinter)} pulso=${pulseHex} (${pulse.length} B)`;
    sendJson(res, 200, {
      ok: true,
      dryRun: true,
      printerName: effectivePrinter,
      bytes: pulse.length,
      pulseHex,
    });
    return;
  }

  const printerLabel = printerName
    ? ` en la impresora "${printerName}"`
    : ' en la impresora predeterminada';
  try {
    await enqueueSpool(state, () =>
      spoolRaw({ printerName, data: pulse, jobName: 'POS drawer', config }),
    );
  } catch (err) {
    const detail = err && err.message ? err.message : String(err);
    throw new AgentError(500, `No se pudo abrir el cajón${printerLabel}: ${detail}`);
  }
  res.agentDetail = `impresora=${logSafe(printerName || 'predeterminada')} pulso=${pulseHex} (${pulse.length} B)`;
  sendJson(res, 200, {
    ok: true,
    dryRun: false,
    printerName,
    bytes: pulse.length,
    pulseHex,
  });
}

function sha256Hex(buffer) {
  return createHash('sha256').update(buffer).digest('hex');
}

// ─────────────────────────────────────────────────────────────────────────────
// Despacho HTTP
// ─────────────────────────────────────────────────────────────────────────────

async function handleRequest(req, res, config, state) {
  const method = String(req.method || 'GET').toUpperCase();
  const pathname = requestPathname(req);
  const startedAt = Date.now();

  res.on('error', () => {
    /* el cliente cortó la conexión: no hay nada que responder */
  });
  res.on('finish', () => {
    const detail = res.agentDetail ? ` · ${res.agentDetail}` : '';
    config.logger.info(
      `[${new Date().toISOString()}] ${method} ${pathname} -> ${res.statusCode} (${Date.now() - startedAt} ms)${detail}`,
    );
  });

  const cors = applyCors(req, res, config);
  if (!cors.allowed) {
    res.agentDetail = `origen no permitido: ${logSafe(req.headers.origin)}`;
    sendJson(res, 403, { ok: false, error: 'Origen no permitido' });
    return;
  }

  if (method === 'OPTIONS') {
    if (!ROUTES.has(pathname)) {
      sendJson(res, 404, { ok: false, error: 'Ruta no encontrada' });
      return;
    }
    sendPreflight(req, res);
    return;
  }

  const route = ROUTES.get(pathname);
  if (!route) {
    sendJson(res, 404, { ok: false, error: 'Ruta no encontrada' });
    return;
  }
  if (method !== route.method) {
    res.setHeader('Allow', `${route.method}, OPTIONS`);
    sendJson(res, 405, { ok: false, error: 'Método no permitido' });
    return;
  }

  if (method === 'GET') {
    req.resume();
    if (pathname === '/health') {
      handleHealth(req, res, config, state);
    } else {
      await handlePrinters(req, res, config);
    }
    return;
  }

  let raw;
  try {
    raw = await readBody(req, config);
  } catch (err) {
    if (err instanceof AgentError) throw err;
    throw new AgentError(400, 'No se pudo leer el cuerpo de la solicitud.');
  }
  const body = parseJsonBody(raw);
  if (pathname === '/print') {
    await handlePrint(req, res, config, state, body);
  } else {
    await handleDrawer(req, res, config, state, body);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Arranque y parada
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Crea y arranca el agente HTTP. Opciones: `{host, port, dryRun, jobsDir, allowedOrigins,
 * mockPrinters, logger, ...timeouts}`. Con `port: 0` toma un puerto efímero y `agent.port` expone el
 * real (lo usan las pruebas). Devuelve `{server, config, port, url, close()}`.
 */
export async function startAgent(overrides = {}) {
  const config = createAgentConfig(overrides);
  if (config.dryRun) ensureJobsDir(config.jobsDir);

  const state = { port: config.port, spoolQueue: Promise.resolve() };

  const server = http.createServer((req, res) => {
    handleRequest(req, res, config, state).catch((err) => {
      const status = err instanceof AgentError ? err.status : 500;
      const message = err instanceof AgentError ? err.message : 'Error interno del agente.';
      if (!(err instanceof AgentError)) {
        config.logger.error(
          `[pos-print-agent] error no controlado: ${err && err.stack ? err.stack : String(err)}`,
        );
      }
      if (res.writableEnded || res.destroyed) return;
      if (res.headersSent) {
        try {
          res.destroy();
        } catch {
          /* nada que hacer */
        }
        return;
      }
      try {
        sendJson(res, status, { ok: false, error: message });
      } catch {
        try {
          res.destroy();
        } catch {
          /* nada que hacer */
        }
      }
    });
  });

  server.requestTimeout = config.requestTimeoutMs;
  server.headersTimeout = config.headersTimeoutMs;
  server.keepAliveTimeout = config.keepAliveTimeoutMs;

  // HTTP mal formado: responder JSON en vez del 400 en texto plano de Node.
  server.on('clientError', (err, socket) => {
    if (!socket || socket.destroyed) return;
    if (err && err.code === 'ECONNRESET') {
      socket.destroy();
      return;
    }
    if (!socket.writable) {
      socket.destroy();
      return;
    }
    const body = JSON.stringify({ ok: false, error: 'Solicitud HTTP no válida.' });
    const response = [
      'HTTP/1.1 400 Bad Request',
      'Content-Type: application/json; charset=utf-8',
      `Content-Length: ${Buffer.byteLength(body)}`,
      'Connection: close',
      '',
      body,
    ].join('\r\n');
    try {
      socket.end(response);
    } catch {
      socket.destroy();
    }
  });

  await new Promise((resolve, reject) => {
    const onError = (err) => {
      server.off('listening', onListening);
      reject(err);
    };
    const onListening = () => {
      server.off('error', onError);
      resolve();
    };
    server.once('error', onError);
    server.once('listening', onListening);
    server.listen(config.port, config.host);
  });

  const address = server.address();
  const port = address && typeof address === 'object' ? address.port : config.port;
  state.port = port;
  const displayHost = config.host.includes(':') ? `[${config.host}]` : config.host;
  const url = `http://${displayHost}:${port}`;

  config.logger.info(`[pos-print-agent] ${AGENT_NAME} v${AGENT_VERSION} — escuchando en ${url}`);
  if (config.dryRun) {
    config.logger.info(`[pos-print-agent] modo EMULADOR (--dry-run): los trabajos se escriben en ${config.jobsDir}`);
    config.logger.info(`[pos-print-agent] impresoras simuladas: ${config.mockPrinters.join(', ')}`);
  } else {
    config.logger.info('[pos-print-agent] modo IMPRESIÓN REAL: spool RAW del sistema (sin emulador)');
  }
  config.logger.info(`[pos-print-agent] orígenes CORS permitidos: ${config.allowedOrigins.join(', ')}`);

  const agent = {
    server,
    config,
    port,
    url,
    async close() {
      await new Promise((resolve) => {
        if (!server.listening) {
          resolve();
          return;
        }
        server.close(() => resolve());
        if (typeof server.closeAllConnections === 'function') server.closeAllConnections();
        else if (typeof server.closeIdleConnections === 'function') server.closeIdleConnections();
      });
    },
  };
  return agent;
}

/**
 * Punto de entrada de la CLI. Devuelve el código de salida (0 ok; 2 configuración/argumentos;
 * 1 error de arranque). Con el servidor en marcha, el proceso queda vivo hasta SIGINT/SIGTERM.
 */
export async function main(argv = process.argv.slice(2), env = process.env) {
  let parsed;
  try {
    parsed = parseArgs(argv, env);
  } catch (err) {
    process.stderr.write(`pos-print-agent: ${err && err.message ? err.message : err}\n`);
    return 2;
  }
  if (parsed.help) {
    process.stdout.write(usageText());
    return 0;
  }
  if (parsed.version) {
    process.stdout.write(`${AGENT_NAME} ${AGENT_VERSION}\n`);
    return 0;
  }
  if (!isLoopbackHost(parsed.host)) {
    process.stderr.write(
      `pos-print-agent: aviso: "${parsed.host}" no es loopback; el agente NO tiene autenticación. Escuche solo en redes de confianza y proteja el puerto con firewall/proxy.\n`,
    );
  }

  let agent;
  try {
    agent = await startAgent(parsed);
  } catch (err) {
    if (err && err.code === 'EADDRINUSE') {
      process.stderr.write(
        `pos-print-agent: no se pudo iniciar: el puerto ${parsed.port} ya está en uso. ¿Hay otro agente en marcha? Use --port o cierre el proceso que lo ocupa.\n`,
      );
    } else if (err && err.code === 'EACCES') {
      process.stderr.write(`pos-print-agent: no se pudo iniciar: permiso denegado para escuchar en ${parsed.host}:${parsed.port}.\n`);
    } else {
      process.stderr.write(`pos-print-agent: no se pudo iniciar: ${err && err.message ? err.message : err}\n`);
    }
    return 1;
  }

  let closing = false;
  const shutdown = (signal) => {
    if (closing) return;
    closing = true;
    process.stdout.write(`\n[pos-print-agent] ${signal} recibido; cerrando...\n`);
    const force = setTimeout(() => process.exit(0), 3000);
    if (typeof force.unref === 'function') force.unref();
    agent.close().then(
      () => process.exit(0),
      () => process.exit(0),
    );
  };
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  return 0;
}

// Solo arranca si se ejecuta como programa principal (`node agent.mjs`), nunca al importarlo en tests.
const IS_MAIN = (() => {
  if (!process.argv[1]) return false;
  try {
    const self = fs.realpathSync(fileURLToPath(import.meta.url));
    const entry = fs.realpathSync(path.resolve(process.argv[1]));
    return process.platform === 'win32' ? self.toLowerCase() === entry.toLowerCase() : self === entry;
  } catch {
    return false;
  }
})();

if (IS_MAIN) {
  main().then(
    (code) => {
      if (code !== 0) process.exitCode = code;
    },
    (err) => {
      process.stderr.write(`pos-print-agent: error fatal: ${err && err.stack ? err.stack : err}\n`);
      process.exitCode = 1;
    },
  );
}
