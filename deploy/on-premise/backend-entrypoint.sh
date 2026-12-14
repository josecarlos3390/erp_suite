#!/usr/bin/env bash
# ============================================================================
# Entrypoint del backend en el stack ON-PREMISE (Cliente B)
# ============================================================================
# Se monta read-only en /app/onprem/ (ver docker-compose.yml) y sustituye al
# `bash scripts/start-prod.sh` de la imagen: hace lo mismo y añade el seed de
# ejemplo de la PRIMERA instalación.
#
#   1. prisma migrate deploy                  (idempotente; aplica pendientes)
#   2. SQL manuales prisma/manual/            (--best-effort, con tracking)
#   3. seed de ejemplo (solo 1ª instalación)  → `npx prisma db seed`
#   4. node dist/main.js                      (API en :3000)
#
# El seed NO se repite: `prisma/seed.ts` empieza con cleanTransactions() y
# borraría documentos/movimientos del cliente. La decisión la toma
# onprem-state.cjs contra la tabla `_onprem_state` de la propia base:
#   - sin marcador + SEED_EXAMPLE=true + base sin empresas → seed;
#   - base con empresas → no siembra (marca skipped-existing-data);
#   - con marcador done/skipped → no siembra.
# ============================================================================
set -euo pipefail

echo "[onprem] $(date -u +%FT%TZ) — migraciones (prisma migrate deploy)"
npx prisma migrate deploy

echo "[onprem] $(date -u +%FT%TZ) — SQL manuales (prisma/manual/)"
# --best-effort: tolera columnas ya presentes en bases sincronizadas con
# `db push` (mismo criterio que scripts/start-prod.sh y db:recreate).
node scripts/apply-manual-migrations.mjs --best-effort

echo "[onprem] $(date -u +%FT%TZ) — seed de ejemplo (solo primera instalación)"
SEED_DECISION="$(node /app/onprem/onprem-state.cjs seed-needed)"
if [[ "$SEED_DECISION" == "seed" ]]; then
  echo "[onprem] Base sin empresas y SEED_EXAMPLE=true: ejecutando prisma db seed..."
  npx prisma db seed
  node /app/onprem/onprem-state.cjs seed-done
  echo "[onprem] Seed de ejemplo completado y marcado (example_seed=done)."
else
  echo "[onprem] Seed omitido (marcador existente, base con datos o SEED_EXAMPLE=false)."
fi

echo "[onprem] $(date -u +%FT%TZ) — arrancando API en :${PORT:-3000}"
exec node dist/main.js
