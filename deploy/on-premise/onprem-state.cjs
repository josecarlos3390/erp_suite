#!/usr/bin/env node
'use strict';

/**
 * Estado del seed de ejemplo del paquete on-premise (Cliente B).
 *
 * Vive en la propia base (`_onprem_state`) y no en un fichero del host: un
 * backup/restore se lleva el marcador consigo, así que restaurar un dump no
 * vuelve a sembrar ni, al revés, un contenedor nuevo sobre la misma base
 * repite el seed.
 *
 * Comandos (los usa `backend-entrypoint.sh`):
 *   seed-needed  → imprime `seed` o `skip` por stdout (los avisos van a stderr)
 *   seed-done    → marca `example_seed=done` tras un seed correcto
 *   status       → imprime el estado en JSON (diagnóstico)
 *
 * Por qué existe esta guarda: `prisma/seed.ts` empieza con
 * `cleanTransactions(prisma)`, que BORRA documentos, movimientos, asientos y
 * stock. Ejecutarlo en cada arranque/update destruiría los datos del cliente.
 * Reglas:
 *   - sin marcador, SEED_EXAMPLE=true y base sin empresas → marca
 *     `in_progress` y pide seed (si el seed falla, el siguiente arranque
 *     reintenta: `in_progress` sigue pidiendo seed);
 *   - sin marcador y base CON empresas → NO siembra; marca `skipped-existing-data`
 *     (protege datos reales de un .env al que se le puso SEED_EXAMPLE=true
 *     después);
 *   - con marcador `done`/`skipped-existing-data` → no vuelve a sembrar;
 *   - SEED_EXAMPLE distinto de true → no siembra (salvo `in_progress`, que se
 *     registra pero no se reintenta; el operador decide).
 *
 * Requiere `pg` (está en el node_modules del backend) y `DATABASE_URL`.
 * Se monta en /app/onprem/ para que `require('pg')` resuelva /app/node_modules.
 */

const { Client } = require('pg');

const STATE_TABLE = '"_onprem_state"';
const SEED_KEY = 'example_seed';
const TRUE_VALUES = new Set(['true', '1', 'yes', 'si', 'sí']);

function log(...args) {
  console.error('[onprem-state]', ...args);
}

async function withClient(fn) {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error('DATABASE_URL no está definida en el entorno del contenedor');
  }
  const client = new Client({ connectionString });
  await client.connect();
  try {
    return await fn(client);
  } finally {
    await client.end();
  }
}

async function ensureTable(client) {
  await client.query(
    `CREATE TABLE IF NOT EXISTS ${STATE_TABLE} (
       key text PRIMARY KEY,
       value text NOT NULL,
       updated_at timestamptz NOT NULL DEFAULT now()
     )`,
  );
}

async function readMarker(client) {
  await ensureTable(client);
  const r = await client.query(
    `SELECT value FROM ${STATE_TABLE} WHERE key = $1`,
    [SEED_KEY],
  );
  return r.rowCount > 0 ? r.rows[0].value : null;
}

async function writeMarker(client, value) {
  await ensureTable(client);
  await client.query(
    `INSERT INTO ${STATE_TABLE} (key, value) VALUES ($1, $2)
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`,
    [SEED_KEY, value],
  );
  log(`marcador ${SEED_KEY}=${value}`);
}

function seedEnabled() {
  return TRUE_VALUES.has((process.env.SEED_EXAMPLE ?? 'true').trim().toLowerCase());
}

async function seedNeeded(client) {
  const marker = await readMarker(client);
  const enabled = seedEnabled();

  if (marker === 'done') {
    log('seed omitido: ya se sembró en esta base (example_seed=done)');
    return false;
  }
  if (marker === 'skipped-existing-data') {
    log('seed omitido: la base ya tenía empresas cuando se instaló');
    return false;
  }
  if (!enabled) {
    log('seed omitido: SEED_EXAMPLE no es true');
    return false;
  }
  if (marker === 'in_progress') {
    log('seed pendiente de una ejecución anterior (example_seed=in_progress): reintentando');
    return true;
  }

  const tenants = await client.query('SELECT count(*)::int AS n FROM "Tenant"');
  const n = tenants.rows[0].n;
  if (n > 0) {
    log(
      `la base ya tiene ${n} empresa(s): NO se ejecuta el seed para no borrar ` +
        'transacciones; se marca skipped-existing-data',
    );
    await writeMarker(client, 'skipped-existing-data');
    return false;
  }

  // Marcar ANTES de sembrar: si el seed muere a mitad, el siguiente arranque
  // ve `in_progress` y lo reintenta (el seed es idempotente por upserts).
  await writeMarker(client, 'in_progress');
  return true;
}

async function main() {
  const cmd = process.argv[2];
  if (!cmd) {
    log('uso: onprem-state.cjs <seed-needed|seed-done|status>');
    process.exitCode = 2;
    return;
  }
  await withClient(async (client) => {
    if (cmd === 'seed-needed') {
      const needed = await seedNeeded(client);
      process.stdout.write(needed ? 'seed\n' : 'skip\n');
      return;
    }
    if (cmd === 'seed-done') {
      await writeMarker(client, 'done');
      return;
    }
    if (cmd === 'status') {
      await ensureTable(client);
      const r = await client.query(
        `SELECT key, value, updated_at FROM ${STATE_TABLE} ORDER BY key`,
      );
      process.stdout.write(`${JSON.stringify(r.rows, null, 2)}\n`);
      return;
    }
    log(`comando desconocido: ${cmd}`);
    process.exitCode = 2;
  });
}

main().catch((err) => {
  log(`ERROR: ${err && err.stack ? err.stack : err}`);
  process.exit(1);
});
