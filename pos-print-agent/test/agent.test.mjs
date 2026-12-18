/**
 * Pruebas del agente local de impresión POS (`node --test` desde pos-print-agent/).
 *
 * - Helpers puros: pulso de cajón, base64, validaciones, CORS, parseArgs, nombres de archivo.
 * - HTTP real: servidor en `127.0.0.1:0` (puerto efímero), modo `--dry-run` y carpeta de trabajos
 *   temporal; se leen los `.bin` escritos y se comparan byte a byte. SIN hardware ni impresoras.
 * - No se prueba el spool real (winspool / lp): requiere una impresora; se documenta como límite y
 *   la evidencia manual valida solo las rutas de error (impresora inexistente) y GET /printers.
 *
 * Ejecutar: `npm test` o `node --test` dentro de `pos-print-agent/`.
 */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

import {
  AGENT_NAME,
  AGENT_VERSION,
  AgentError,
  DEFAULT_ALLOWED_ORIGINS,
  DEFAULT_HOST,
  DEFAULT_MOCK_PRINTERS,
  DEFAULT_PORT,
  DRAWER_PULSE_DEFAULT_MS,
  MAX_BODY_BYTES,
  MAX_COPIES,
  MAX_PRINT_BYTES,
  MAX_PRINTER_NAME_LENGTH,
  buildDrawerPulse,
  canonicalizeOrigin,
  decodeBase64Strict,
  isOriginAllowed,
  jobBaseName,
  makeTimestamp,
  normalizeAllowedOrigins,
  normalizeCopies,
  normalizeDrawerRequest,
  normalizeMockPrinters,
  normalizePort,
  normalizePrintRequest,
  normalizePrinterName,
  normalizePulseMs,
  parseArgs,
  sanitizeJobName,
  startAgent,
} from '../agent.mjs';

// ─────────────────────────────────────────────────────────────────────────────
// Utilidades de prueba
// ─────────────────────────────────────────────────────────────────────────────

const silentLogger = { info() {}, error() {} };

/** Trabajo ESC/POS de ejemplo: ESC @ (init) + "HOLA\n" + GS V B 0 (corte). */
const SAMPLE = Buffer.from([0x1b, 0x40, 0x48, 0x4f, 0x4c, 0x41, 0x0a, 0x1d, 0x56, 0x42, 0x00]);
const SAMPLE_B64 = SAMPLE.toString('base64');
const SAMPLE_SHA = createHash('sha256').update(SAMPLE).digest('hex');
/** Pulso de cajón por defecto: ESC p 0 25 250 = 1B 70 00 19 FA (50 ms on, 500 ms off). */
const DEFAULT_PULSE = Buffer.from([0x1b, 0x70, 0x00, 0x19, 0xfa]);
const DEFAULT_PULSE_HEX = '1b700019fa';

const packageJson = JSON.parse(
  fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'package.json'), 'utf8'),
);

let testRoot;
let jobsDir;
let agent;
let baseUrl;

function listJobs(dir = jobsDir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((name) => name.endsWith('.bin')).sort();
}

/**
 * Cliente HTTP mínimo con `node:http` (no `fetch`): permite cabeceras `Origin` y cuerpos grandes sin
 * peculiaridades del cliente, y devuelve el cuerpo crudo para comprobar bytes/JSON.
 */
function httpCall(targetBase, { method = 'GET', path: requestPath = '/', headers = {}, body = null } = {}) {
  return new Promise((resolve, reject) => {
    const target = new URL(targetBase);
    let payload = null;
    if (body !== null && body !== undefined) {
      payload = Buffer.isBuffer(body) ? body : Buffer.from(typeof body === 'string' ? body : JSON.stringify(body), 'utf8');
    }
    const reqHeaders = { ...headers };
    const hasHeader = (name) => Object.keys(reqHeaders).some((key) => key.toLowerCase() === name);
    if (payload !== null) {
      if (!hasHeader('content-length')) reqHeaders['Content-Length'] = String(payload.length);
      if (!hasHeader('content-type')) reqHeaders['Content-Type'] = 'application/json';
    }
    const req = http.request(
      { hostname: target.hostname, port: target.port, path: requestPath, method, headers: reqHeaders },
      (res) => {
        const chunks = [];
        res.on('data', (chunk) => chunks.push(chunk));
        res.on('end', () => {
          const raw = Buffer.concat(chunks);
          let json = null;
          if (raw.length > 0) {
            try {
              json = JSON.parse(raw.toString('utf8'));
            } catch {
              json = null;
            }
          }
          resolve({ status: res.statusCode, headers: res.headers, body: raw, json });
        });
      },
    );
    req.on('error', reject);
    if (payload !== null) req.write(payload);
    req.end();
  });
}

function expectJson(res, status, label = '') {
  assert.equal(res.status, status, `${label}: status HTTP`);
  assert.equal(res.headers['content-type'], 'application/json; charset=utf-8', `${label}: content-type JSON`);
  assert.ok(res.json !== null && typeof res.json === 'object', `${label}: cuerpo JSON parseable`);
  return res.json;
}

function expectError(res, status, pattern, label = '') {
  const json = expectJson(res, status, label);
  assert.equal(json.ok, false, `${label}: ok=false`);
  assert.equal(typeof json.error, 'string', `${label}: error es cadena`);
  assert.ok(json.error.length > 0, `${label}: error no vacío`);
  if (pattern) assert.match(json.error, pattern, `${label}: mensaje`);
  return json;
}

async function withAgent(options, fn) {
  const instance = await startAgent({
    host: '127.0.0.1',
    port: 0,
    dryRun: true,
    logger: silentLogger,
    ...options,
  });
  try {
    return await fn(instance, `http://127.0.0.1:${instance.port}`);
  } finally {
    await instance.close();
  }
}

function readJob(filePath) {
  return fs.readFileSync(filePath);
}

function jobNameOf(filePath) {
  return path.basename(filePath);
}

before(async () => {
  testRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'pos-print-agent-test-'));
  jobsDir = path.join(testRoot, 'jobs');
  agent = await startAgent({
    host: '127.0.0.1',
    port: 0,
    dryRun: true,
    jobsDir,
    logger: silentLogger,
  });
  baseUrl = `http://127.0.0.1:${agent.port}`;
});

after(async () => {
  if (agent) await agent.close();
  if (testRoot) fs.rmSync(testRoot, { recursive: true, force: true });
});

// ─────────────────────────────────────────────────────────────────────────────
// Constantes y helpers puros
// ─────────────────────────────────────────────────────────────────────────────

test('constantes del contrato: nombre, versión, puerto, límites y orígenes', () => {
  assert.equal(AGENT_NAME, 'pos-print-agent');
  assert.equal(AGENT_VERSION, packageJson.version, 'AGENT_VERSION coincide con package.json');
  assert.equal(packageJson.type, 'module');
  assert.equal(packageJson.engines.node, '>=18');
  assert.equal(packageJson.dependencies, undefined, 'sin dependencias');
  assert.equal(DEFAULT_HOST, '127.0.0.1');
  assert.equal(DEFAULT_PORT, 17890);
  assert.equal(MAX_BODY_BYTES, 2 * 1024 * 1024, 'body 2 MiB');
  assert.equal(MAX_PRINT_BYTES, 512 * 1024, 'payload 512 KiB');
  assert.equal(MAX_COPIES, 5);
  assert.equal(MAX_PRINTER_NAME_LENGTH, 200);
  assert.equal(DRAWER_PULSE_DEFAULT_MS, 50);
  assert.deepEqual(DEFAULT_ALLOWED_ORIGINS, [
    'http://localhost:4200',
    'http://127.0.0.1:4200',
    'http://localhost:4300',
    'http://127.0.0.1:4300',
    'https://localhost:8443',
    'https://127.0.0.1:8443',
  ]);
  assert.deepEqual(DEFAULT_MOCK_PRINTERS, ['POS-80', 'Zebra ZD421', 'Impresora Carta']);
});

test('buildDrawerPulse: default 50 ms -> 1B 70 00 19 FA (5 bytes)', () => {
  const pulse = buildDrawerPulse();
  assert.equal(pulse.length, 5);
  assert.equal(pulse.toString('hex'), DEFAULT_PULSE_HEX);
  assert.deepEqual([...pulse], [0x1b, 0x70, 0x00, 0x19, 0xfa]);
  assert.equal(buildDrawerPulse(DRAWER_PULSE_DEFAULT_MS).toString('hex'), DEFAULT_PULSE_HEX);
  assert.equal(buildDrawerPulse(undefined).toString('hex'), DEFAULT_PULSE_HEX);
});

test('buildDrawerPulse: t1 = round(pulseMs / 2) y t2 = 250 (0xFA)', () => {
  const cases = [
    [20, '1b70000afa'], // t1 = 10 = 0x0A
    [21, '1b70000bfa'], // t1 = round(10.5) = 11 = 0x0B
    [49, '1b700019fa'], // t1 = round(24.5) = 25 = 0x19 (mismo pulso que 50)
    [50, '1b700019fa'], // t1 = 25 = 0x19
    [51, '1b70001afa'], // t1 = round(25.5) = 26 = 0x1A
    [100, '1b700032fa'], // t1 = 50 = 0x32
    [200, '1b700064fa'], // t1 = 100 = 0x64
  ];
  for (const [ms, expectedHex] of cases) {
    const pulse = buildDrawerPulse(ms);
    assert.equal(pulse.length, 5, `pulseMs=${ms}: 5 bytes`);
    assert.equal(pulse.toString('hex'), expectedHex, `pulseMs=${ms}`);
    assert.equal(pulse[0], 0x1b, `pulseMs=${ms}: ESC`);
    assert.equal(pulse[1], 0x70, `pulseMs=${ms}: p`);
    assert.equal(pulse[2], 0x00, `pulseMs=${ms}: pin 2`);
    assert.equal(pulse[4], 0xfa, `pulseMs=${ms}: t2 fijo 250`);
  }
});

test('pulseMs fuera de 20..200 o no numérico -> error 400', () => {
  for (const bad of [19, 201, 0, -5, 19.9, 200.1, '50', NaN, Infinity, {}, [], true]) {
    assert.throws(
      () => buildDrawerPulse(bad),
      (err) => {
        assert.ok(err instanceof AgentError, `pulseMs=${String(bad)}: AgentError`);
        assert.equal(err.status, 400);
        assert.match(err.message, /20 y 200/);
        return true;
      },
      `pulseMs=${String(bad)} debe fallar`,
    );
  }
});

test('normalizeCopies: default 1; enteros 1..5; rechaza 0, 6, decimales, cadenas y NaN', () => {
  assert.equal(normalizeCopies(undefined), 1);
  assert.equal(normalizeCopies(null), 1);
  for (let copies = 1; copies <= MAX_COPIES; copies += 1) {
    assert.equal(normalizeCopies(copies), copies);
  }
  for (const bad of [0, 6, -1, 1.5, 2.0001, '2', '1', NaN, Infinity, true, [], {}]) {
    assert.throws(
      () => normalizeCopies(bad),
      (err) => {
        assert.ok(err instanceof AgentError, `copies=${String(bad)}: AgentError`);
        assert.equal(err.status, 400);
        assert.match(err.message, /entero entre 1 y 5/);
        return true;
      },
      `copies=${String(bad)} debe fallar`,
    );
  }
});

test('normalizePrinterName: vacío/null = predeterminada; recorta; límite 200; sin controles', () => {
  assert.equal(normalizePrinterName(undefined), null);
  assert.equal(normalizePrinterName(null), null);
  assert.equal(normalizePrinterName(''), null);
  assert.equal(normalizePrinterName('    '), null);
  assert.equal(normalizePrinterName(' POS-80 '), 'POS-80');
  assert.equal(normalizePrinterName('Impresora Cárcel'), 'Impresora Cárcel');
  assert.equal(normalizePrinterName('x'.repeat(200)), 'x'.repeat(200));
  assert.throws(
    () => normalizePrinterName('x'.repeat(201)),
    (err) => err instanceof AgentError && err.status === 400 && /200 caracteres/.test(err.message),
  );
  for (const bad of ['POS\u0000', 'POS\n80', 'POS\t80', 'POS\u007f', 123, true, [], {}]) {
    assert.throws(
      () => normalizePrinterName(bad),
      (err) => err instanceof AgentError && err.status === 400,
      `printerName=${JSON.stringify(bad)} debe fallar`,
    );
  }
});

test('decodeBase64Strict: decodifica exacto, tolera relleno ausente y recorta extremos', () => {
  const decoded = decodeBase64Strict(SAMPLE_B64);
  assert.ok(decoded.equals(SAMPLE), 'bytes exactos');
  assert.equal(decoded.length, SAMPLE.length);
  assert.equal(decodeBase64Strict(`  ${SAMPLE_B64}\n`).toString('hex'), SAMPLE.toString('hex'));
  // "AQI=" sin el '=' final -> "AQI" (2 bytes: 01 02)
  assert.deepEqual([...decodeBase64Strict('AQI')], [0x01, 0x02]);
  assert.deepEqual([...decodeBase64Strict('AQI=')], [0x01, 0x02]);
  assert.deepEqual([...decodeBase64Strict('AQ==')], [0x01]);
  assert.deepEqual([...decodeBase64Strict('AQ')], [0x01]);
  assert.deepEqual([...decodeBase64Strict('AAAA')], [0, 0, 0]);
});

test('decodeBase64Strict: rechaza vacío, caracteres ajenos, relleno mal puesto y tipos', () => {
  for (const bad of ['', '   ', '\n\t', 'no es base64', 'no es base64!!!', 'abc$', '====', 'A', 'AA=A', 'AA=', 'AAAA==', 'AAA===', 'a-b_', 'AQID\nAQID']) {
    assert.throws(
      () => decodeBase64Strict(bad),
      (err) => err instanceof AgentError && err.status === 400,
      `base64 inválido: ${JSON.stringify(bad)}`,
    );
  }
  for (const bad of [123, true, null, undefined, [], {}]) {
    assert.throws(
      () => decodeBase64Strict(bad),
      (err) => err instanceof AgentError && err.status === 400 && /cadena de texto en base64/.test(err.message),
      `tipo inválido: ${JSON.stringify(bad)}`,
    );
  }
  assert.throws(
    () => decodeBase64Strict(''),
    (err) => err instanceof AgentError && /está vacío/.test(err.message),
  );
  assert.throws(
    () => decodeBase64Strict('no es base64!!!'),
    (err) => err instanceof AgentError && /no contiene base64 válido/.test(err.message),
  );
});

test('decodeBase64Strict: 512 KiB exactos se aceptan; 512 KiB + 1 byte se rechazan', () => {
  const max = Buffer.alloc(MAX_PRINT_BYTES, 0x41);
  const decoded = decodeBase64Strict(max.toString('base64'));
  assert.equal(decoded.length, MAX_PRINT_BYTES);
  assert.ok(decoded.equals(max));
  const tooBig = Buffer.alloc(MAX_PRINT_BYTES + 1, 0x41);
  assert.throws(
    () => decodeBase64Strict(tooBig.toString('base64')),
    (err) =>
      err instanceof AgentError &&
      err.status === 400 &&
      /superan el límite de 512 KiB \(recibidos 524289 bytes\)/.test(err.message),
  );
});

test('sanitizeJobName: seguro para archivo, sin traversal, máx 80 en archivo y 120 de entrada', () => {
  assert.equal(sanitizeJobName(undefined), 'print');
  assert.equal(sanitizeJobName(null), 'print');
  assert.equal(sanitizeJobName(''), 'print');
  assert.equal(sanitizeJobName('   '), 'print');
  assert.equal(sanitizeJobName('ticket-FVE-1'), 'ticket-FVE-1');
  assert.equal(sanitizeJobName('ticket FVE 1'), 'ticket-FVE-1');
  assert.equal(sanitizeJobName('ticket/2026'), 'ticket-2026');
  assert.equal(sanitizeJobName('../../etc/passwd'), 'etc-passwd');
  assert.equal(sanitizeJobName('..'), 'print');
  assert.equal(sanitizeJobName('...'), 'print');
  assert.equal(sanitizeJobName('---'), 'print');
  assert.equal(sanitizeJobName('a'.repeat(120)), 'a'.repeat(80));
  assert.equal(sanitizeJobName('a'.repeat(80)).length, 80);
  for (const raw of ['../../etc/passwd', 'C:\\Windows\\system32', 'a/b\\c', '..\\..\\x', 'ticket con ñ y acentos']) {
    const safe = sanitizeJobName(raw);
    assert.doesNotMatch(safe, /[/\\]/, `sin separadores: ${raw}`);
    assert.doesNotMatch(safe, /^\./, `sin punto inicial: ${raw}`);
    assert.doesNotMatch(safe, /\.\./, `sin "..": ${raw}`);
    assert.ok(safe.length > 0 && safe.length <= 80, `longitud: ${raw}`);
    assert.match(safe, /^[A-Za-z0-9._-]+$/, `alfabeto: ${raw}`);
  }
  assert.throws(
    () => sanitizeJobName('a'.repeat(121)),
    (err) => err instanceof AgentError && err.status === 400 && /120 caracteres/.test(err.message),
  );
  assert.throws(
    () => sanitizeJobName(123),
    (err) => err instanceof AgentError && err.status === 400 && /cadena de texto/.test(err.message),
  );
});

test('makeTimestamp y jobBaseName: UTC ordenable; copia 1 sin sufijo, copias 2..N con -copiaN', () => {
  assert.equal(makeTimestamp(new Date('2026-12-18T10:49:02.123Z')), '20261218-104902-123');
  assert.match(makeTimestamp(), /^\d{8}-\d{6}-\d{3}$/);
  const ts = '20261218-104902-123';
  assert.equal(jobBaseName(ts, 'print', 0), '20261218-104902-123-print');
  assert.equal(jobBaseName(ts, 'ticket-FVE-1', 0), '20261218-104902-123-ticket-FVE-1');
  assert.equal(jobBaseName(ts, 'ticket-FVE-1', 1), '20261218-104902-123-ticket-FVE-1-copia2');
  assert.equal(jobBaseName(ts, 'ticket-FVE-1', 2), '20261218-104902-123-ticket-FVE-1-copia3');
});

test('normalizePrintRequest: mínimos, completos, defaults y errores de validación', () => {
  const minimal = normalizePrintRequest({ dataBase64: SAMPLE_B64 });
  assert.equal(minimal.printerName, null);
  assert.equal(minimal.copies, 1);
  assert.equal(minimal.jobName, 'print');
  assert.equal(minimal.jobNameExplicit, false);
  assert.ok(minimal.data.equals(SAMPLE));

  const full = normalizePrintRequest({
    printerName: ' POS-80 ',
    dataBase64: SAMPLE_B64,
    copies: 3,
    jobName: 'ticket-FVE-1',
  });
  assert.equal(full.printerName, 'POS-80');
  assert.equal(full.copies, 3);
  assert.equal(full.jobName, 'ticket-FVE-1');
  assert.equal(full.jobNameExplicit, true);
  assert.ok(full.data.equals(SAMPLE));

  const blankJob = normalizePrintRequest({ dataBase64: SAMPLE_B64, jobName: '   ', copies: null, printerName: null });
  assert.equal(blankJob.jobName, 'print');
  assert.equal(blankJob.jobNameExplicit, false);
  assert.equal(blankJob.copies, 1);
  assert.equal(blankJob.printerName, null);

  for (const badBody of [null, undefined, [], 'texto', 123, true]) {
    assert.throws(
      () => normalizePrintRequest(badBody),
      (err) => err instanceof AgentError && err.status === 400 && /objeto JSON/.test(err.message),
      `cuerpo inválido: ${JSON.stringify(badBody)}`,
    );
  }
  assert.throws(
    () => normalizePrintRequest({}),
    (err) => err instanceof AgentError && err.status === 400 && /Falta el campo "dataBase64"/.test(err.message),
  );
  assert.throws(
    () => normalizePrintRequest({ dataBase64: 42 }),
    (err) => err instanceof AgentError && err.status === 400 && /cadena de texto en base64/.test(err.message),
  );
  assert.throws(
    () => normalizePrintRequest({ dataBase64: SAMPLE_B64, copies: 0 }),
    (err) => err instanceof AgentError && err.status === 400 && /entero entre 1 y 5/.test(err.message),
  );
  assert.throws(
    () => normalizePrintRequest({ dataBase64: SAMPLE_B64, printerName: 42 }),
    (err) => err instanceof AgentError && err.status === 400,
  );
  assert.throws(
    () => normalizePrintRequest({ dataBase64: SAMPLE_B64, jobName: 42 }),
    (err) => err instanceof AgentError && err.status === 400 && /cadena de texto/.test(err.message),
  );
});

test('normalizeDrawerRequest: defaults pulseMs=50 y printerName=null; valida rango y tipos', () => {
  assert.deepEqual(normalizeDrawerRequest({}), { printerName: null, pulseMs: 50 });
  assert.deepEqual(normalizeDrawerRequest({ printerName: ' CAJON ', pulseMs: 100 }), {
    printerName: 'CAJON',
    pulseMs: 100,
  });
  assert.deepEqual(normalizeDrawerRequest({ printerName: null, pulseMs: null }), {
    printerName: null,
    pulseMs: 50,
  });
  for (const bad of [{ pulseMs: 19 }, { pulseMs: 201 }, { pulseMs: '50' }, { pulseMs: NaN }, { pulseMs: {} }]) {
    assert.throws(
      () => normalizeDrawerRequest(bad),
      (err) => err instanceof AgentError && err.status === 400 && /20 y 200/.test(err.message),
      `pulseMs inválido: ${JSON.stringify(bad)}`,
    );
  }
  assert.throws(
    () => normalizeDrawerRequest({ printerName: 'x'.repeat(201) }),
    (err) => err instanceof AgentError && err.status === 400 && /200 caracteres/.test(err.message),
  );
  for (const badBody of [null, [], 'x', 1]) {
    assert.throws(
      () => normalizeDrawerRequest(badBody),
      (err) => err instanceof AgentError && err.status === 400 && /objeto JSON/.test(err.message),
    );
  }
});

test('CORS: canonicalización de orígenes, defaults y wildcard explícito', () => {
  assert.equal(canonicalizeOrigin('http://localhost:4200'), 'http://localhost:4200');
  assert.equal(canonicalizeOrigin('http://localhost:4200/'), 'http://localhost:4200');
  assert.equal(canonicalizeOrigin('HTTP://LOCALHOST:4200'), 'http://localhost:4200');
  assert.equal(canonicalizeOrigin('https://127.0.0.1:8443/pos'), 'https://127.0.0.1:8443');
  assert.equal(canonicalizeOrigin('null'), null);
  assert.equal(canonicalizeOrigin('no-es-url'), null);
  assert.equal(canonicalizeOrigin('ftp://localhost:4200'), null);
  assert.equal(canonicalizeOrigin('http://usuario:clave@localhost:4200'), null);

  for (const origin of DEFAULT_ALLOWED_ORIGINS) {
    assert.equal(isOriginAllowed(origin, DEFAULT_ALLOWED_ORIGINS), true, `permitido: ${origin}`);
  }
  for (const origin of [
    'http://evil.example',
    'http://localhost:3000',
    'http://localhost:4201',
    'https://localhost:4200',
    'http://localhost:4200.evil.example',
    'http://localhost:4200@evil.example',
    'null',
    '',
  ]) {
    assert.equal(isOriginAllowed(origin, DEFAULT_ALLOWED_ORIGINS), false, `denegado: ${origin}`);
  }
  assert.equal(isOriginAllowed('http://cualquiera.example', ['*']), true, 'wildcard explícito');
  assert.equal(isOriginAllowed('null', ['*']), true, 'wildcard explícito cubre null');

  assert.deepEqual(normalizeAllowedOrigins(['http://localhost:4200/', 'http://localhost:4200', 'https://pos.local:8443']), [
    'http://localhost:4200',
    'https://pos.local:8443',
  ]);
  assert.deepEqual(normalizeAllowedOrigins('http://a.example:4200, http://b.example:4300'), [
    'http://a.example:4200',
    'http://b.example:4300',
  ]);
  assert.deepEqual(normalizeAllowedOrigins([]), []);
  assert.deepEqual(normalizeAllowedOrigins(['*', 'http://localhost:4200']), ['*']);
  assert.throws(
    () => normalizeAllowedOrigins(['no-es-origen']),
    (err) => err instanceof AgentError && err.status === 400 && /Origen CORS no válido/.test(err.message),
  );
  assert.deepEqual(normalizeMockPrinters('A, B , A'), ['A', 'B']);
  assert.deepEqual(normalizeMockPrinters(''), ['POS-80', 'Zebra ZD421', 'Impresora Carta']);
});

test('normalizePort: default 17890; entero 0..65535; rechaza texto, negativo y fuera de rango', () => {
  assert.equal(normalizePort(undefined), 17890);
  assert.equal(normalizePort(''), 17890);
  assert.equal(normalizePort(0), 0);
  assert.equal(normalizePort('17895'), 17895);
  assert.equal(normalizePort(' 17896 '), 17896);
  assert.equal(normalizePort('65535'), 65535);
  for (const bad of ['abc', '18e3', '-1', '65536', 70000, 1.5, '1.5', NaN, true]) {
    assert.throws(
      () => normalizePort(bad),
      (err) => err instanceof AgentError && err.status === 400 && /0 y 65535/.test(err.message),
      `puerto inválido: ${JSON.stringify(bad)}`,
    );
  }
});

test('parseArgs: defaults, banderas, entorno, precedencia y errores', () => {
  const defaults = parseArgs([], {});
  assert.equal(defaults.help, false);
  assert.equal(defaults.host, '127.0.0.1');
  assert.equal(defaults.port, 17890);
  assert.equal(defaults.dryRun, false);
  assert.deepEqual(defaults.allowedOrigins, [...DEFAULT_ALLOWED_ORIGINS]);
  assert.deepEqual(defaults.mockPrinters, [...DEFAULT_MOCK_PRINTERS]);
  assert.equal(defaults.jobsDir, path.join(os.tmpdir(), 'pos-print-agent', 'jobs'));

  const cli = parseArgs(
    [
      '--port',
      '17895',
      '--host',
      '127.0.0.1',
      '--dry-run',
      '--jobs-dir',
      testRoot,
      '--allow-origin',
      'http://localhost:4400,http://localhost:4401',
      '--allow-origin=http://localhost:4402',
      '--mock-printers',
      'Caja, POS-58',
    ],
    {},
  );
  assert.equal(cli.port, 17895);
  assert.equal(cli.host, '127.0.0.1');
  assert.equal(cli.dryRun, true);
  assert.equal(cli.jobsDir, path.resolve(testRoot));
  assert.deepEqual(cli.allowedOrigins, [
    ...DEFAULT_ALLOWED_ORIGINS,
    'http://localhost:4400',
    'http://localhost:4401',
    'http://localhost:4402',
  ]);
  assert.deepEqual(cli.mockPrinters, ['Caja', 'POS-58']);

  const fromEnv = parseArgs([], {
    PORT: '18001',
    HOST: '127.0.0.1',
    POS_AGENT_DRY_RUN: '1',
    POS_AGENT_JOBS_DIR: testRoot,
    POS_AGENT_ALLOWED_ORIGINS: 'http://localhost:4400, http://localhost:4401',
    POS_AGENT_MOCK_PRINTERS: 'M1,M2',
  });
  assert.equal(fromEnv.port, 18001);
  assert.equal(fromEnv.dryRun, true);
  assert.equal(fromEnv.jobsDir, path.resolve(testRoot));
  assert.deepEqual(fromEnv.allowedOrigins, [...DEFAULT_ALLOWED_ORIGINS, 'http://localhost:4400', 'http://localhost:4401']);
  assert.deepEqual(fromEnv.mockPrinters, ['M1', 'M2']);

  // La bandera manda sobre el entorno; --allow-origin SUMA a los del entorno.
  const override = parseArgs(['--port', '18002', '--no-dry-run', '--allow-origin', 'http://localhost:4402'], {
    PORT: '18001',
    POS_AGENT_DRY_RUN: 'true',
    POS_AGENT_ALLOWED_ORIGINS: 'http://localhost:4400',
  });
  assert.equal(override.port, 18002);
  assert.equal(override.dryRun, false);
  assert.deepEqual(override.allowedOrigins, [...DEFAULT_ALLOWED_ORIGINS, 'http://localhost:4400', 'http://localhost:4402']);

  assert.equal(parseArgs([], { POS_AGENT_DRY_RUN: '0' }).dryRun, false);
  assert.equal(parseArgs([], { POS_AGENT_DRY_RUN: 'yes' }).dryRun, true);
  assert.deepEqual(parseArgs(['--allow-origin', '*'], {}).allowedOrigins, ['*']);
  assert.deepEqual(parseArgs(['--help'], {}), { help: true });
  assert.deepEqual(parseArgs(['-h'], {}), { help: true });
  assert.deepEqual(parseArgs(['--version'], {}), { version: true });
  assert.deepEqual(parseArgs(['-V'], {}), { version: true });
  assert.equal(parseArgs(['--help', '--foo'], {}).help, true, '--help gana aunque haya otra bandera');

  for (const [argv, env, pattern] of [
    [['--port'], {}, /Falta el valor de --port/],
    [['--port', 'abc'], {}, /Puerto no válido/],
    [['--port', '70000'], {}, /0 y 65535/],
    [['--foo'], {}, /Opción desconocida: --foo/],
    [['posicional'], {}, /Argumento no reconocido: posicional/],
    [['--allow-origin'], {}, /Falta el valor de --allow-origin/],
    [['--allow-origin', ',,'], {}, /Falta un origen válido/],
    [['--allow-origin', 'no-es-origen'], {}, /Origen CORS no válido/],
    [['--jobs-dir'], {}, /Falta el valor de --jobs-dir/],
    [[], { POS_AGENT_DRY_RUN: 'quizas' }, /Valor no válido para POS_AGENT_DRY_RUN/],
    [[], { PORT: 'abc' }, /Puerto no válido/],
  ]) {
    assert.throws(
      () => parseArgs(argv, env),
      (err) => err instanceof AgentError && err.status === 400 && pattern.test(err.message),
      `parseArgs(${JSON.stringify(argv)}, ${JSON.stringify(env)}) debe fallar con ${pattern}`,
    );
  }
});

test('startAgent rechaza configuración inválida sin abrir el puerto', async () => {
  await assert.rejects(
    () => startAgent({ host: '127.0.0.1', port: 70000, dryRun: true, logger: silentLogger }),
    (err) => err instanceof AgentError && /0 y 65535/.test(err.message),
  );
  await assert.rejects(
    () => startAgent({ host: '127.0.0.1', port: 0, dryRun: true, allowedOrigins: ['no-es-origen'], logger: silentLogger }),
    (err) => err instanceof AgentError && /Origen CORS no válido/.test(err.message),
  );
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /health
// ─────────────────────────────────────────────────────────────────────────────

test('GET /health: 200 con configuración efectiva (dry-run, puerto real, orígenes)', async () => {
  const res = await httpCall(baseUrl, { path: '/health' });
  const json = expectJson(res, 200, 'health');
  assert.deepEqual(Object.keys(json).sort(), ['allowedOrigins', 'dryRun', 'name', 'ok', 'platform', 'port', 'version']);
  assert.equal(json.ok, true);
  assert.equal(json.name, 'pos-print-agent');
  assert.equal(json.version, packageJson.version);
  assert.equal(json.dryRun, true);
  assert.equal(json.platform, process.platform);
  assert.equal(json.port, agent.port);
  assert.ok(agent.port > 0 && agent.port !== 17890, 'puerto efímero real');
  assert.deepEqual(json.allowedOrigins, [...DEFAULT_ALLOWED_ORIGINS]);
  assert.equal(res.headers['cache-control'], 'no-store');
  assert.equal(res.headers['x-content-type-options'], 'nosniff');
  assert.match(String(res.headers.vary || ''), /Origin/);
  assert.equal(res.headers['access-control-allow-origin'], undefined, 'sin Origin no se emite ACAO');
});

test('GET /health: mode real (dryRun=false) responde sin tocar impresoras', async () => {
  await withAgent({ dryRun: false, jobsDir: path.join(testRoot, 'jobs-real-health') }, async (realAgent, realBase) => {
    const json = expectJson(await httpCall(realBase, { path: '/health' }), 200, 'health real');
    assert.equal(json.dryRun, false);
    assert.equal(json.port, realAgent.port);
    assert.deepEqual(json.allowedOrigins, [...DEFAULT_ALLOWED_ORIGINS]);
  });
});

test('GET /health: tolera barra final, doble barra y query', async () => {
  for (const requestPath of ['/health/', '//health', '/health?x=1', '/health/?x=1']) {
    const json = expectJson(await httpCall(baseUrl, { path: requestPath }), 200, `health ${requestPath}`);
    assert.equal(json.ok, true);
    assert.equal(json.name, 'pos-print-agent');
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// CORS
// ─────────────────────────────────────────────────────────────────────────────

test('CORS: origen permitido -> eco exacto + Vary: Origin', async () => {
  for (const origin of [
    'http://localhost:4200',
    'http://127.0.0.1:4200',
    'http://localhost:4300',
    'http://127.0.0.1:4300',
    'https://localhost:8443',
    'https://127.0.0.1:8443',
  ]) {
    const res = await httpCall(baseUrl, { path: '/health', headers: { Origin: origin } });
    expectJson(res, 200, `CORS permitido ${origin}`);
    assert.equal(res.headers['access-control-allow-origin'], origin, `eco de ${origin}`);
    assert.match(String(res.headers.vary || ''), /Origin/);
  }
});

test('CORS: origen no permitido -> 403 {ok:false,error:"Origen no permitido"} sin ACAO', async () => {
  for (const origin of [
    'http://evil.example',
    'http://localhost:3000',
    'http://localhost:4201',
    'https://localhost:4200',
    'http://localhost:4200.evil.example',
    'http://localhost:4200@evil.example',
    'null',
  ]) {
    const res = await httpCall(baseUrl, { path: '/health', headers: { Origin: origin } });
    const json = expectError(res, 403, /^Origen no permitido$/, `CORS denegado ${origin}`);
    assert.deepEqual(json, { ok: false, error: 'Origen no permitido' });
    assert.equal(res.headers['access-control-allow-origin'], undefined, `sin ACAO para ${origin}`);
    assert.match(String(res.headers.vary || ''), /Origin/);
  }
});

test('CORS: origen no permitido en POST /print -> 403 y NO escribe trabajos', async () => {
  const beforeCount = listJobs().length;
  const res = await httpCall(baseUrl, {
    method: 'POST',
    path: '/print',
    headers: { Origin: 'http://evil.example' },
    body: { dataBase64: SAMPLE_B64 },
  });
  expectError(res, 403, /^Origen no permitido$/, 'POST denegado');
  assert.equal(listJobs().length, beforeCount, 'sin archivos nuevos');
});

test('CORS: preflight OPTIONS permitido -> 204 con métodos, cabeceras y max-age', async () => {
  for (const requestPath of ['/health', '/printers', '/print', '/drawer']) {
    const res = await httpCall(baseUrl, {
      method: 'OPTIONS',
      path: requestPath,
      headers: {
        Origin: 'http://localhost:4200',
        'Access-Control-Request-Method': 'POST',
        'Access-Control-Request-Headers': 'content-type',
      },
    });
    assert.equal(res.status, 204, `preflight ${requestPath}`);
    assert.equal(res.body.length, 0, `preflight ${requestPath}: sin cuerpo`);
    assert.equal(res.headers['access-control-allow-origin'], 'http://localhost:4200');
    assert.equal(res.headers['access-control-allow-methods'], 'GET, POST, OPTIONS');
    assert.equal(res.headers['access-control-allow-headers'], 'Content-Type');
    assert.equal(res.headers['access-control-max-age'], '600');
    assert.match(String(res.headers.vary || ''), /Origin/);
  }
});

test('CORS: preflight con Access-Control-Request-Private-Network responde la cabecera PNA', async () => {
  const res = await httpCall(baseUrl, {
    method: 'OPTIONS',
    path: '/print',
    headers: {
      Origin: 'https://localhost:8443',
      'Access-Control-Request-Method': 'POST',
      'Access-Control-Request-Headers': 'content-type',
      'Access-Control-Request-Private-Network': 'true',
    },
  });
  assert.equal(res.status, 204);
  assert.equal(res.headers['access-control-allow-origin'], 'https://localhost:8443');
  assert.equal(res.headers['access-control-allow-private-network'], 'true');
});

test('CORS: preflight de origen no permitido -> 403 JSON sin ACAO', async () => {
  const res = await httpCall(baseUrl, {
    method: 'OPTIONS',
    path: '/print',
    headers: { Origin: 'http://evil.example', 'Access-Control-Request-Method': 'POST' },
  });
  expectError(res, 403, /^Origen no permitido$/, 'preflight denegado');
  assert.deepEqual(res.json, { ok: false, error: 'Origen no permitido' });
  assert.equal(res.headers['access-control-allow-origin'], undefined);
});

test('CORS: --allow-origin AMPLÍA los defaults y rechaza el origen vecino; --mock-printers manda', async () => {
  const customJobs = path.join(testRoot, 'jobs-custom-origin');
  const parsed = parseArgs(
    ['--dry-run', '--allow-origin', 'http://localhost:4400', '--mock-printers', 'Caja, POS-58'],
    {},
  );
  await withAgent({ ...parsed, jobsDir: customJobs }, async (_customAgent, customBase) => {
    const allowed = await httpCall(customBase, {
      path: '/health',
      headers: { Origin: 'http://localhost:4400' },
    });
    expectJson(allowed, 200, 'origen ampliado');
    assert.equal(allowed.headers['access-control-allow-origin'], 'http://localhost:4400');

    const stillDefault = await httpCall(customBase, {
      path: '/health',
      headers: { Origin: 'http://localhost:4200' },
    });
    expectJson(stillDefault, 200, 'default sigue permitido');
    assert.equal(stillDefault.headers['access-control-allow-origin'], 'http://localhost:4200');

    const denied = await httpCall(customBase, {
      path: '/health',
      headers: { Origin: 'http://localhost:4401' },
    });
    expectError(denied, 403, /^Origen no permitido$/, 'origen vecino no ampliado');

    const printers = expectJson(await httpCall(customBase, { path: '/printers' }), 200, 'printers mock custom');
    assert.deepEqual(printers.printers, ['Caja', 'POS-58']);
    assert.equal(printers.dryRun, true);
  });
});

test('CORS: wildcard explícito "*" -> ACAO "*" y allowedOrigins ["*"]', async () => {
  await withAgent({ allowedOrigins: ['*'], jobsDir: path.join(testRoot, 'jobs-wildcard') }, async (_a, wildBase) => {
    const health = expectJson(await httpCall(wildBase, { path: '/health', headers: { Origin: 'http://cualquiera.example' } }), 200, 'wildcard health');
    assert.equal(health.allowedOrigins[0], '*');
    const res = await httpCall(wildBase, { path: '/health', headers: { Origin: 'http://cualquiera.example' } });
    assert.equal(res.headers['access-control-allow-origin'], '*');
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /printers
// ─────────────────────────────────────────────────────────────────────────────

test('GET /printers en dry-run: mock por defecto, sin tocar el sistema', async () => {
  const res = await httpCall(baseUrl, { path: '/printers' });
  const json = expectJson(res, 200, 'printers');
  assert.deepEqual(json, {
    ok: true,
    printers: ['POS-80', 'Zebra ZD421', 'Impresora Carta'],
    dryRun: true,
  });
  const withOrigin = await httpCall(baseUrl, { path: '/printers', headers: { Origin: 'http://localhost:4200' } });
  expectJson(withOrigin, 200, 'printers con Origin');
  assert.equal(withOrigin.headers['access-control-allow-origin'], 'http://localhost:4200');
});

// ─────────────────────────────────────────────────────────────────────────────
// POST /print (dry-run)
// ─────────────────────────────────────────────────────────────────────────────

test('POST /print dry-run: bytes exactos en un .bin, respuesta completa y sha256', async () => {
  const beforeCount = listJobs().length;
  const res = await httpCall(baseUrl, {
    method: 'POST',
    path: '/print',
    body: { dataBase64: SAMPLE_B64 },
  });
  const json = expectJson(res, 200, 'print default');
  assert.equal(json.ok, true);
  assert.equal(json.dryRun, true);
  assert.equal(json.printerName, 'POS-80', 'sin printerName -> primera impresora simulada');
  assert.equal(json.copies, 1);
  assert.equal(json.bytes, SAMPLE.length);
  assert.equal(json.totalBytes, SAMPLE.length);
  assert.equal(json.sha256, SAMPLE_SHA);
  assert.deepEqual(json.bytesByFile, [SAMPLE.length]);
  assert.ok(Array.isArray(json.files));
  assert.equal(json.files.length, 1);
  const filePath = json.files[0];
  assert.equal(path.dirname(filePath), jobsDir, 'archivo dentro de --jobs-dir');
  assert.match(jobNameOf(filePath), /^\d{8}-\d{6}-\d{3}-print\.bin$/);
  assert.ok(readJob(filePath).equals(SAMPLE), 'contenido .bin == bytes enviados');
  assert.equal(listJobs().length, beforeCount + 1);
});

test('POST /print dry-run: copies=3 -> 3 archivos (copia 1 sin sufijo; -copia2, -copia3), bytes repetidos', async () => {
  const beforeCount = listJobs().length;
  const res = await httpCall(baseUrl, {
    method: 'POST',
    path: '/print',
    body: { printerName: 'POS-80', dataBase64: SAMPLE_B64, copies: 3, jobName: 'ticket-FVE-1' },
  });
  const json = expectJson(res, 200, 'print copies 3');
  assert.equal(json.ok, true);
  assert.equal(json.dryRun, true);
  assert.equal(json.printerName, 'POS-80');
  assert.equal(json.copies, 3);
  assert.equal(json.bytes, SAMPLE.length);
  assert.equal(json.totalBytes, SAMPLE.length * 3);
  assert.equal(json.sha256, SAMPLE_SHA);
  assert.deepEqual(json.bytesByFile, [SAMPLE.length, SAMPLE.length, SAMPLE.length]);
  assert.equal(json.files.length, 3);
  assert.equal(listJobs().length, beforeCount + 3);

  const names = json.files.map(jobNameOf);
  assert.match(names[0], /^\d{8}-\d{6}-\d{3}-ticket-FVE-1\.bin$/);
  assert.match(names[1], /^\d{8}-\d{6}-\d{3}-ticket-FVE-1-copia2\.bin$/);
  assert.match(names[2], /^\d{8}-\d{6}-\d{3}-ticket-FVE-1-copia3\.bin$/);
  const stamp = names[0].slice(0, 18);
  assert.equal(names[1].slice(0, 18), stamp, 'las copias comparten marca de tiempo');
  assert.equal(names[2].slice(0, 18), stamp);
  for (const filePath of json.files) {
    assert.equal(path.dirname(filePath), jobsDir, 'dentro de jobsDir');
    assert.ok(readJob(filePath).equals(SAMPLE), `contenido de ${path.basename(filePath)}`);
  }
});

test('POST /print dry-run: copies=5 (máximo) y copies=2', async () => {
  const beforeCount = listJobs().length;
  const five = expectJson(
    await httpCall(baseUrl, {
      method: 'POST',
      path: '/print',
      body: { dataBase64: SAMPLE_B64, copies: 5, jobName: 'max' },
    }),
    200,
    'print copies 5',
  );
  assert.equal(five.copies, 5);
  assert.equal(five.files.length, 5);
  assert.equal(five.totalBytes, SAMPLE.length * 5);
  assert.equal(listJobs().length, beforeCount + 5);

  const two = expectJson(
    await httpCall(baseUrl, {
      method: 'POST',
      path: '/print',
      body: { dataBase64: SAMPLE_B64, copies: 2, jobName: 'dos' },
    }),
    200,
    'print copies 2',
  );
  assert.equal(two.copies, 2);
  assert.equal(two.files.length, 2);
  assert.match(jobNameOf(two.files[1]), /-dos-copia2\.bin$/);
  assert.equal(listJobs().length, beforeCount + 7);
});

test('POST /print dry-run: jobName con path traversal se sanea y el archivo queda dentro de jobsDir', async () => {
  const res = await httpCall(baseUrl, {
    method: 'POST',
    path: '/print',
    body: { dataBase64: SAMPLE_B64, jobName: '../../evil ticket' },
  });
  const json = expectJson(res, 200, 'print jobName raro');
  assert.equal(json.files.length, 1);
  const filePath = json.files[0];
  assert.equal(path.dirname(filePath), jobsDir);
  assert.match(jobNameOf(filePath), /-\S*evil-ticket\.bin$/);
  assert.doesNotMatch(jobNameOf(filePath), /\.\.|[/\\]/);
  assert.ok(fs.existsSync(filePath));
  assert.ok(readJob(filePath).equals(SAMPLE));
  assert.ok(!json.files.some((item) => item.includes('..')), 'ninguna ruta con ..');
});

test('POST /print dry-run: peticiones simultáneas no se pisan (nombres únicos)', async () => {
  const before = new Set(listJobs());
  const responses = await Promise.all(
    [0, 1, 2, 3].map(() =>
      httpCall(baseUrl, {
        method: 'POST',
        path: '/print',
        body: { dataBase64: SAMPLE_B64, jobName: 'paralelo' },
      }),
    ),
  );
  const files = responses.map((res) => {
    const json = expectJson(res, 200, 'print concurrente');
    assert.equal(json.files.length, 1);
    return json.files[0];
  });
  assert.equal(new Set(files).size, 4, 'cuatro rutas distintas');
  for (const filePath of files) {
    assert.equal(path.dirname(filePath), jobsDir);
    assert.ok(fs.existsSync(filePath));
    assert.ok(readJob(filePath).equals(SAMPLE));
  }
  const after = listJobs();
  assert.equal(after.length, before.size + 4);
  for (const name of after) {
    if (!before.has(name)) assert.match(name, /-paralelo(-\d+)?\.bin$/);
  }
});

test('POST /print dry-run: errores 400 validados antes de escribir (sin archivos nuevos)', async () => {
  const beforeCount = listJobs().length;
  const tooBigPayload = Buffer.alloc(MAX_PRINT_BYTES + 1, 0x41).toString('base64');
  const cases = [
    [{}, /Falta el campo "dataBase64"/],
    [{ dataBase64: '' }, /El campo "dataBase64" está vacío/],
    [{ dataBase64: '   ' }, /El campo "dataBase64" está vacío/],
    [{ dataBase64: 'no es base64!!!' }, /no contiene base64 válido/],
    [{ dataBase64: 'no es base64' }, /no contiene base64 válido/],
    [{ dataBase64: '====' }, /no contiene base64 válido/],
    [{ dataBase64: 123 }, /cadena de texto en base64/],
    [{ dataBase64: tooBigPayload }, /superan el límite de 512 KiB \(recibidos 524289 bytes\)/],
    [{ dataBase64: SAMPLE_B64, copies: 0 }, /Las copias deben ser un entero entre 1 y 5/],
    [{ dataBase64: SAMPLE_B64, copies: 6 }, /Las copias deben ser un entero entre 1 y 5/],
    [{ dataBase64: SAMPLE_B64, copies: 1.5 }, /Las copias deben ser un entero entre 1 y 5/],
    [{ dataBase64: SAMPLE_B64, copies: '2' }, /Las copias deben ser un entero entre 1 y 5/],
    [{ dataBase64: SAMPLE_B64, copies: -1 }, /Las copias deben ser un entero entre 1 y 5/],
    [{ dataBase64: SAMPLE_B64, printerName: 'x'.repeat(MAX_PRINTER_NAME_LENGTH + 1) }, /200 caracteres/],
    [{ dataBase64: SAMPLE_B64, printerName: 42 }, /cadena de texto/],
    [{ dataBase64: SAMPLE_B64, printerName: 'POS\u0000' }, /caracteres no válidos/],
    [{ dataBase64: SAMPLE_B64, jobName: 'x'.repeat(121) }, /120 caracteres/],
    [{ dataBase64: SAMPLE_B64, jobName: 42 }, /cadena de texto/],
  ];
  for (const [body, pattern] of cases) {
    const res = await httpCall(baseUrl, { method: 'POST', path: '/print', body });
    expectError(res, 400, pattern, `print inválido ${JSON.stringify(body).slice(0, 80)}`);
    assert.equal(listJobs().length, beforeCount, `sin archivos tras rechazo: ${pattern}`);
  }
});

test('POST /print: JSON inválido, array, null, string y número -> 400 JSON', async () => {
  const beforeCount = listJobs().length;
  for (const [raw, pattern] of [
    ['{"dataBase64":', /JSON válido/],
    ['[]', /objeto JSON/],
    ['null', /objeto JSON/],
    ['"texto"', /objeto JSON/],
    ['123', /objeto JSON/],
    ['true', /objeto JSON/],
  ]) {
    const res = await httpCall(baseUrl, { method: 'POST', path: '/print', body: raw });
    expectError(res, 400, pattern, `cuerpo crudo ${raw}`);
  }
  assert.equal(listJobs().length, beforeCount);
});

test('POST /print: cuerpo > 2 MiB -> 400 JSON y sin archivos', async () => {
  const beforeCount = listJobs().length;
  const oversized = `{"dataBase64":"${'A'.repeat(MAX_BODY_BYTES)}"}`;
  assert.ok(Buffer.byteLength(oversized) > MAX_BODY_BYTES);
  const res = await httpCall(baseUrl, { method: 'POST', path: '/print', body: oversized });
  const json = expectError(res, 400, /supera el límite de 2 MiB/, 'cuerpo > 2 MiB');
  assert.deepEqual(json, { ok: false, error: 'El cuerpo de la solicitud supera el límite de 2 MiB.' });
  assert.equal(listJobs().length, beforeCount);
});

test('POST /print: con Origin permitido responde 200 con ACAO; con 400 también eco CORS', async () => {
  const okRes = await httpCall(baseUrl, {
    method: 'POST',
    path: '/print',
    headers: { Origin: 'http://localhost:4200' },
    body: { dataBase64: SAMPLE_B64 },
  });
  expectJson(okRes, 200, 'print con Origin permitido');
  assert.equal(okRes.headers['access-control-allow-origin'], 'http://localhost:4200');

  const badRes = await httpCall(baseUrl, {
    method: 'POST',
    path: '/print',
    headers: { Origin: 'http://localhost:4200' },
    body: { dataBase64: 'no es base64!!!' },
  });
  expectError(badRes, 400, /no contiene base64 válido/, 'print inválido con Origin');
  assert.equal(badRes.headers['access-control-allow-origin'], 'http://localhost:4200', 'el navegador debe poder leer el error');
});

test('POST /print: en modo real valida el cuerpo antes de tocar el spool (sin hardware)', async () => {
  await withAgent({ dryRun: false, jobsDir: path.join(testRoot, 'jobs-real-print') }, async (_a, realBase) => {
    const res = await httpCall(realBase, {
      method: 'POST',
      path: '/print',
      body: { dataBase64: 'no es base64!!!' },
    });
    expectError(res, 400, /no contiene base64 válido/, 'real: validación previa al spool');
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// POST /drawer (dry-run)
// ─────────────────────────────────────────────────────────────────────────────

test('POST /drawer dry-run: pulso por defecto 1b700019fa en <ts>-drawer.bin', async () => {
  const before = new Set(listJobs());
  const res = await httpCall(baseUrl, { method: 'POST', path: '/drawer', body: {} });
  const json = expectJson(res, 200, 'drawer default');
  assert.deepEqual(json, {
    ok: true,
    dryRun: true,
    printerName: 'POS-80',
    bytes: 5,
    pulseHex: '1b700019fa',
  });
  const created = listJobs().filter((name) => !before.has(name));
  assert.equal(created.length, 1, 'un archivo nuevo <ts>-drawer.bin');
  assert.match(created[0], /^\d{8}-\d{6}-\d{3}-drawer\.bin$/);
  const filePath = path.join(jobsDir, created[0]);
  assert.ok(readJob(filePath).equals(DEFAULT_PULSE), 'contenido = 1B 70 00 19 FA');
  assert.equal(readJob(filePath).toString('hex'), DEFAULT_PULSE_HEX);
});

test('POST /drawer dry-run: sin cuerpo (Content-Length 0) usa los valores por defecto', async () => {
  const beforeCount = listJobs().length;
  const res = await httpCall(baseUrl, { method: 'POST', path: '/drawer' });
  const json = expectJson(res, 200, 'drawer sin cuerpo');
  assert.equal(json.ok, true);
  assert.equal(json.pulseHex, '1b700019fa');
  assert.equal(json.printerName, 'POS-80');
  assert.equal(listJobs().length, beforeCount + 1);
});

test('POST /drawer dry-run: printerName y pulseMs -> t1=round(ms/2), t2=250; archivo .bin coherente', async () => {
  const cases = [
    [20, '1b70000afa'],
    [49, '1b700019fa'],
    [51, '1b70001afa'],
    [100, '1b700032fa'],
    [200, '1b700064fa'],
  ];
  for (const [pulseMs, expectedHex] of cases) {
    const before = new Set(listJobs());
    const res = await httpCall(baseUrl, {
      method: 'POST',
      path: '/drawer',
      body: { printerName: 'CAJON-1', pulseMs },
    });
    const json = expectJson(res, 200, `drawer pulseMs=${pulseMs}`);
    assert.equal(json.ok, true);
    assert.equal(json.dryRun, true);
    assert.equal(json.printerName, 'CAJON-1');
    assert.equal(json.bytes, 5);
    assert.equal(json.pulseHex, expectedHex, `pulseHex para pulseMs=${pulseMs}`);
    const created = listJobs().filter((name) => !before.has(name));
    assert.equal(created.length, 1, `un archivo para pulseMs=${pulseMs}`);
    assert.match(created[0], /^\d{8}-\d{6}-\d{3}-drawer\.bin$/);
    assert.equal(readJob(path.join(jobsDir, created[0])).toString('hex'), expectedHex);
  }
});

test('POST /drawer dry-run: printerName null/ausente usa la mock; pulseMs null = 50', async () => {
  const res = await httpCall(baseUrl, {
    method: 'POST',
    path: '/drawer',
    body: { printerName: null, pulseMs: null },
  });
  const json = expectJson(res, 200, 'drawer nulls');
  assert.equal(json.printerName, 'POS-80');
  assert.equal(json.pulseHex, '1b700019fa');
  assert.equal(json.bytes, 5);
});

test('POST /drawer: pulseMs fuera de rango, tipos y printerName inválidos -> 400 sin archivos', async () => {
  const beforeCount = listJobs().length;
  const cases = [
    [{ pulseMs: 19 }, /20 y 200/],
    [{ pulseMs: 201 }, /20 y 200/],
    [{ pulseMs: 0 }, /20 y 200/],
    [{ pulseMs: -1 }, /20 y 200/],
    [{ pulseMs: '50' }, /20 y 200/],
    [{ pulseMs: {} }, /20 y 200/],
    [{ pulseMs: true }, /20 y 200/],
    [{ printerName: 'x'.repeat(201) }, /200 caracteres/],
    [{ printerName: 42 }, /cadena de texto/],
    [{ printerName: 'Caja\n1' }, /caracteres no válidos/],
  ];
  for (const [body, pattern] of cases) {
    const res = await httpCall(baseUrl, { method: 'POST', path: '/drawer', body });
    expectError(res, 400, pattern, `drawer inválido ${JSON.stringify(body)}`);
    assert.equal(listJobs().length, beforeCount, `sin archivos tras rechazo: ${pattern}`);
  }
});

test('POST /drawer: JSON inválido y cuerpo no objeto -> 400 JSON', async () => {
  const beforeCount = listJobs().length;
  for (const [raw, pattern] of [
    ['{bad', /JSON válido/],
    ['[]', /objeto JSON/],
    ['null', /objeto JSON/],
    ['"x"', /objeto JSON/],
  ]) {
    const res = await httpCall(baseUrl, { method: 'POST', path: '/drawer', body: raw });
    expectError(res, 400, pattern, `drawer crudo ${raw}`);
  }
  assert.equal(listJobs().length, beforeCount);
});

test('POST /drawer: peticiones simultáneas generan archivos distintos', async () => {
  const before = new Set(listJobs());
  const responses = await Promise.all(
    [0, 1, 2].map(() => httpCall(baseUrl, { method: 'POST', path: '/drawer', body: {} })),
  );
  for (const res of responses) {
    const json = expectJson(res, 200, 'drawer concurrente');
    assert.equal(json.pulseHex, '1b700019fa');
  }
  const created = listJobs().filter((name) => !before.has(name));
  assert.equal(created.length, 3);
  for (const name of created) {
    assert.match(name, /^\d{8}-\d{6}-\d{3}-drawer(-\d+)?\.bin$/);
    assert.ok(readJob(path.join(jobsDir, name)).equals(DEFAULT_PULSE));
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// Rutas desconocidas, métodos y errores JSON
// ─────────────────────────────────────────────────────────────────────────────

test('rutas desconocidas -> 404 JSON {ok:false,error:"Ruta no encontrada"}', async () => {
  for (const [method, requestPath] of [
    ['GET', '/nope'],
    ['GET', '/'],
    ['GET', '/print/extra'],
    ['POST', '/nope'],
    ['GET', '/health/extra'],
    ['DELETE', '/nope'],
  ]) {
    const res = await httpCall(baseUrl, { method, path: requestPath, body: method === 'POST' ? {} : null });
    const json = expectError(res, 404, /^Ruta no encontrada$/, `${method} ${requestPath}`);
    assert.deepEqual(json, { ok: false, error: 'Ruta no encontrada' });
  }
});

test('método no permitido -> 405 JSON con Allow; ruta desconocida con Origin permitido lleva ACAO', async () => {
  for (const [method, requestPath, allow] of [
    ['POST', '/health', 'GET, OPTIONS'],
    ['PATCH', '/printers', 'GET, OPTIONS'],
    ['PUT', '/health', 'GET, OPTIONS'],
    ['GET', '/print', 'POST, OPTIONS'],
    ['GET', '/drawer', 'POST, OPTIONS'],
    ['DELETE', '/drawer', 'POST, OPTIONS'],
    ['POST', '/printers', 'GET, OPTIONS'],
  ]) {
    const res = await httpCall(baseUrl, { method, path: requestPath, body: method === 'POST' ? {} : null });
    expectError(res, 405, /^Método no permitido$/, `${method} ${requestPath}`);
    assert.equal(res.headers.allow, allow, `Allow de ${method} ${requestPath}`);
  }
  const unknownWithOrigin = await httpCall(baseUrl, {
    path: '/nope',
    headers: { Origin: 'http://localhost:4200' },
  });
  expectError(unknownWithOrigin, 404, /^Ruta no encontrada$/, '404 con Origin permitido');
  assert.equal(unknownWithOrigin.headers['access-control-allow-origin'], 'http://localhost:4200');
});

test('OPTIONS en ruta desconocida -> 404 JSON', async () => {
  const res = await httpCall(baseUrl, {
    method: 'OPTIONS',
    path: '/nope',
    headers: { Origin: 'http://localhost:4200', 'Access-Control-Request-Method': 'POST' },
  });
  expectError(res, 404, /^Ruta no encontrada$/, 'OPTIONS ruta desconocida');
  assert.equal(res.headers['access-control-allow-origin'], 'http://localhost:4200');
});

test('errores siempre JSON: content-type, ok:false y error cadena en 400/403/404/405', async () => {
  const oversized = `{"dataBase64":"${'A'.repeat(MAX_BODY_BYTES)}"}`;
  const samples = [
    { method: 'GET', path: '/nope', status: 404 },
    { method: 'GET', path: '/health', headers: { Origin: 'http://evil.example' }, status: 403 },
    { method: 'POST', path: '/health', body: {}, status: 405 },
    { method: 'POST', path: '/print', body: {}, status: 400 },
    { method: 'POST', path: '/drawer', body: { pulseMs: 500 }, status: 400 },
    { method: 'POST', path: '/print', body: oversized, status: 400 },
  ];
  for (const sample of samples) {
    const res = await httpCall(baseUrl, sample);
    expectError(res, sample.status, null, `${sample.method} ${sample.path} -> ${sample.status}`);
  }
});
