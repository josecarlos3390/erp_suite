# Runbook — ERP Suite ON-PREMISE (Cliente B)

> **Para quién:** quien instala, opera, actualiza y respalda el ERP en el servidor del cliente.
> **Paquete:** `deploy/on-premise/` del repo raíz (`erp_suite`). **Guía detallada:**
> `deploy/on-premise/README.md`. **Evidencia medida del lote (2026-12-14):**
> `deploy/on-premise/EVIDENCIA-INSTALACION.md`.
> **Alcance:** frontend Angular + API NestJS + PostgreSQL 16 con Docker Compose en un host.
> **No incluye:** TLS gestionado, storefront, consola super-admin, alta disponibilidad.

Puertos por defecto: **4300** frontend (único expuesto a usuarios), **3200** backend y
**55432** PostgreSQL (solo `127.0.0.1`). Proyecto Compose, volumen y red: `erp-onprem`,
`erp-onprem_pgdata`, `erp-onprem_erp-net`. **No** usar `:3000`/`:4200` ni `erp_db` (son del
UAT/desarrollo).

---

## 0. Resumen en una página

| Operación | Comando (desde `deploy/on-premise/`) | Tiempo medido* |
|---|---|---|
| Instalar desde cero | `bash install.sh --url https://erp.miempresa.com` | 68 s con caché / ~6 min 20 s build en frío + seed 26 s |
| Ver estado | `docker compose ps` · `curl -fsS http://127.0.0.1:4300/health` | < 1 s |
| Backup | `bash backup.sh` | 2 s (1,6 MB) |
| Restore | `bash restore.sh --latest --yes` | 50 s (incluye backup de seguridad) |
| Actualizar | `bash update.sh` | 89 s con rebuild de frontend; ~10–20 s si solo cambia una variable |
| Reiniciar | `docker compose down && docker compose up -d` | 3,2 s + 12,9 s (conserva el volumen) |
| Parar | `docker compose -p erp-onprem down` (**sin `-v`**) | 3 s |

\* Medido en local (12 vCPU/16 GB, SSD, base de ejemplo de 1,6 MB). En el servidor del cliente
medir en el ensayo: el RTO de restore crece con el tamaño de la base.

**Credenciales de ejemplo:** empresa `default` («Empresa Principal») · usuario `admin` /
`admin123`. **Cambiar la contraseña en el primer acceso.**

---

## 1. Antes de instalar (checklist del servidor)

- [ ] Linux x86_64/arm64 (Ubuntu 22.04/24.04 LTS o Debian 12 recomendado), Docker Engine 24+
      y plugin **Docker Compose v2** (`docker compose version`).
- [ ] 2 vCPU / 4 GB RAM / 20 GB libres mínimo (recomendado 4 vCPU / 8 GB / 40 GB).
- [ ] Acceso a Internet durante la instalación (Docker Hub + npm) **o** imágenes preconstruidas
      cargadas (no automatizado en este lote).
- [ ] Paquete completo en el servidor con la disposición del monorepo:
      `deploy/on-premise/`, `backend-erp/`, `erp-frontend/` (o `BACKEND_CONTEXT` /
      `FRONTEND_CONTEXT` en `.env`).
- [ ] **DNS** `erp.miempresa.com` → IP del servidor.
- [ ] **TLS** decidido: Caddy/nginx/Traefik delante de `127.0.0.1:4300` (ver §3). Sin TLS, solo
      `http://localhost` es una prueba válida; no exponer a usuarios por `http://IP`.
- [ ] **Firewall:** abrir solo 80/443 (o 4300 si no hay proxy). **No** abrir 3200 ni 55432.
- [ ] **Secretos:** `POSTGRES_PASSWORD` y `JWT_SECRET` aleatorios (`install.sh` los genera si
      no hay `.env`); guardar una copia de `.env` en el gestor de contraseñas del cliente.
- [ ] **Decisión de datos:** `SEED_EXAMPLE=true` (empresa/`admin` de ejemplo, recomendado para
      demo/arranque) o `false` (base vacía para provisión propia). **No** cambiar a `true` una
      base con datos reales: el seed nunca se re-ejecuta si hay empresas/marcador, pero la
      decisión debe tomarse antes de instalar.
      Si el cliente ya tiene datos reales, instalar con `SEED_EXAMPLE=false` y provisionar.
- [ ] **Backups:** destino offsite definido (NAS/rsync/S3 del cliente), responsable y horario.
- [ ] **Ventana de instalación** acordada (la primera vez tarda minutos; el update tiene una
      ventana corta de segundos a decenas de segundos).
- [ ] Confirmar que en el servidor **no** se usan los puertos 4300/3200/55432 por otro servicio
      (`ss -ltnp | grep -E ':(4300|3200|55432)\b'`).

---

## 2. Instalación

```bash
sudo mkdir -p /opt/erp_suite && sudo chown "$USER" /opt/erp_suite
# copiar deploy/on-premise + backend-erp + erp-frontend (rsync/scp/git)
cd /opt/erp_suite/deploy/on-premise
bash install.sh --url https://erp.miempresa.com
```

`install.sh`:

1. comprueba Docker/Compose;
2. crea `.env` desde `.env.example` con `POSTGRES_PASSWORD` y `JWT_SECRET` aleatorios (si no
   existe; si existe **no lo toca**) y `FRONTEND_URL` = `--url`;
3. `docker compose up -d --build`;
4. espera `/health` (backend con Prisma) y `/healthz` (nginx);
5. verifica que la empresa `default` aparece en `GET /api/tenants/active`.

**Salida esperada (final):**

```
  ✓ docker compose up terminó a los 58s
  ✓ backend y frontend sanos a los 1s
  ✓ empresa de ejemplo 'default' visible en GET /api/tenants/active
 ERP ON-PREMISE instalado y sano en 60s
```

Si falla, `install.sh` imprime `docker compose ps` y las últimas líneas de backend/frontend.
Guía de síntomas: README §11. Causas vistas en el ensayo: `DATABASE_URL` sin `sslmode=disable`
para la base interna (ya viene en el compose) y un `set` de nginx fuera del `server` (ya
corregido en `onprem/nginx.conf`).

**Windows (pruebas):** `powershell -ExecutionPolicy Bypass -File .\install.ps1 -Url http://localhost:4300 -Yes`
(requiere Git Bash). El servidor del cliente debe ser Linux.

### 2.1 Verificación post-instalación (obligatoria)

```bash
curl -fsS http://127.0.0.1:4300/healthz        # ok
curl -fsS http://127.0.0.1:4300/health         # {"status":"ok","info":{"prisma":{"status":"up"},...}}
curl -fsS http://127.0.0.1:4300/api/tenants/active   # [{"slug":"default",...}]
docker compose ps                              # 3 servicios healthy
docker compose logs --tail=80 backend          # migraciones + seed (si 1ª vez) + arranque
```

- [ ] Abrir `https://erp.miempresa.com` en un navegador: carga la lista de empresas.
- [ ] Entrar como `admin/admin123` (empresa «Empresa Principal»).
- [ ] **Cambiar la contraseña de `admin`** (Administración → Usuarios).
- [ ] Cargar un listado (`Artículos`, `Partners`) y abrir una ficha.
- [ ] Crear una operación mínima (p. ej. una Factura de Venta manual con un servicio) y verla
      en el listado.
- [ ] Consola del navegador (F12): **0 errores**; en la pestaña Red, las llamadas van a
      `/api/...` del mismo dominio (ninguna a `railway.app`).
- [ ] Reiniciar el servidor (o `docker compose down && docker compose up -d`) y comprobar que
      el stack vuelve solo, `/health` = OK y los datos siguen.

---

## 3. TLS / reverse proxy (producción)

El backend emite cookies `Secure; SameSite=None`. En `http://localhost` Chromium las acepta;
en `http://IP` **no** (y la app tendría que caer al respaldo Bearer). **Publicar por HTTPS.**

**Caddy (recomendado, TLS automático):**

```caddy
erp.miempresa.com {
    reverse_proxy 127.0.0.1:4300
}
```

**nginx con certificados:**

```nginx
server { listen 80; server_name erp.miempresa.com; return 301 https://$host$request_uri; }
server {
    listen 443 ssl http2; server_name erp.miempresa.com;
    ssl_certificate /etc/ssl/erp/fullchain.pem;
    ssl_certificate_key /etc/ssl/erp/privkey.pem;
    location / {
        proxy_pass http://127.0.0.1:4300;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 180s;
        client_max_body_size 64m;
    }
}
```

Con reverse proxy externo, en `.env`: `FRONTEND_URL=https://erp.miempresa.com` y
`FRONTEND_BIND=127.0.0.1`; aplicar con `bash update.sh` (sin pérdida de datos). El nginx interno
reenvía `X-Forwarded-For` y el backend tiene `TRUST_PROXY=true`: el límite de login (5/min) y
los endpoints públicos se cuentan **por IP real del cliente**, no por la IP de nginx
(comprobado con dos contenedores de la red: A 401×5→429, B 401).

- [ ] Certificado válido y renovación automática (Caddy/certbot) verificada.
- [ ] `http://` redirige a `https://`.
- [ ] `FRONTEND_URL` = origen exacto del navegador (sin barra final).
- [ ] Firewall: solo 80/443; 4300 en loopback si hay proxy; 3200/55432 cerrados.
- [ ] Consola super-admin deshabilitada (`SUPERADMIN_PASSWORD_HASH=` vacío) salvo necesidad
      explícita; si se usa, hash bcrypt (README §7), nunca la clave en claro.

---

## 4. Operación diaria

```bash
cd /opt/erp_suite/deploy/on-premise
docker compose ps                     # estado/health
docker compose logs -f backend        # logs en vivo (Ctrl-C para salir)
docker compose logs --tail=200 frontend
docker compose restart backend        # reinicio sin perder datos
docker compose down                   # parar (el volumen SE CONSERVA)
docker compose up -d                  # levantar
```

- **NUNCA `docker compose down -v`** ni `docker volume rm erp-onprem_pgdata`: borra los datos.
- **Health:** `/health` (Prisma+memoria+disco) vía `http://127.0.0.1:4300/health`; `/healthz`
  solo nginx; `/health/live` solo proceso. Monitorizar `/health` cada 1–5 min.
- **Logs:** rotación Docker `10m × 5` por servicio. Para ver el entrypoint:
  `docker compose logs backend | grep '\[onprem\]'`.
- **Disco:** `docker system df`; los dumps los poda la retención (`BACKUP_KEEP`); imágenes
  viejas: `docker image prune` (**no** `-a` si querés conservar la versión anterior para
  rollback). No borrar `erp-onprem-backend:<versión anterior>` hasta validar la nueva.
- **Usuarios/permisos:** desde la UI (Administración). No tocar la base.
- **Super-admin:** opcional; ver README §7.
- **Seed:** no se re-ejecuta solo. Si alguna vez hay que re-sembrar una base de demo, es una
  operación destructiva (borra transacciones) y **no** está automatizada en el paquete: hacer
  backup, y ejecutar `npx prisma db seed` dentro del backend solo con decisión explícita.

---

## 5. Backup

```bash
bash backup.sh                    # dump ahora → backups/erp-onprem-AAAAMMDD-HHMMSS.dump (+ .sha256)
bash backup.sh --label manual     # sufijo
bash backup.sh --keep 30          # retención puntual (por defecto BACKUP_KEEP=14)
```

- `pg_dump --format=custom` dentro de `db`; **no** requiere parar la app.
- Guarda dump + SHA-256; retención de los últimos `BACKUP_KEEP` (14).
- **No** incluye `.env`: guardar los secretos aparte.
- **Offsite obligatorio:** copiar `backups/*.dump` + `.sha256` fuera del servidor (rsync/S3/NAS
  del cliente). Un backup en el mismo disco no sirve ante fallo de disco/ransomware.

**Cron sugerido (diario 02:00, hora del servidor):**

```cron
0 2 * * * cd /opt/erp_suite/deploy/on-premise && bash backup.sh >> backups/cron.log 2>&1
```

Verificar al día siguiente: hay dump nuevo, `backups/cron.log` sin errores, y la copia offsite
se actualizó.

**RPO:** intervalo entre backups (≤ 24 h con el cron diario); además hay backup automático
`pre-update` antes de cada actualización y `pre-restore` antes de cada restore.

---

## 6. Restore (procedimiento)

**Cuándo:** corrupción, borrado accidental, migración fallida, servidor perdido con backup
offsite.

1. **Avisar** y, si es posible, parar escrituras de usuarios (o bajar el frontend: `docker
   compose stop frontend`).
2. Identificar el dump correcto: `ls -lt backups/*.dump`. Verificar integridad:
   `(cd backups && sha256sum -c <nombre>.dump.sha256)`.
   `--latest` ignora los `*-pre-restore.dump` (backups de seguridad de restores anteriores);
   si querés restaurar uno de ellos, pasalo con `--file`.
3. Ejecutar:

   ```bash
   bash restore.sh --file backups/<dump>.dump        # pide escribir RESTORE
   # o, sin preguntas (runbook/automatización):
   bash restore.sh --latest --yes
   ```

   El script: verifica SHA-256 → pide confirmación → hace **backup de seguridad** de la base
   actual → para backend/frontend → `DROP DATABASE … WITH (FORCE)` + `CREATE DATABASE` →
   `pg_restore` → `docker compose up -d` → migraciones idempotentes (**no** siembra) → health →
   compara conteos (`Tenant`, `User`, `Item`, `Partner`, `SaleInvoice`).
4. **Verificar tras el restore:**
   - `docker compose ps` (3 healthy) y `curl -fsS http://127.0.0.1:4300/health`;
   - login real por HTTPS, abrir el listado de facturas y una ficha; confirmar el dato que se
     quería recuperar;
   - `docker compose logs backend | grep -E '\[onprem\]|Seed'` → `Seed omitido`, migraciones
     sin pendientes.
5. Si `pg_restore` falla: el backend queda **parado** a propósito y se imprime el backup de
   seguridad. Volver atrás con
   `bash restore.sh --file backups/<…>-pre-restore.dump --yes --no-safety-backup` y escalar.
6. Registrar en el parte: dump restaurado (nombre/SHA), hora, duración, verificación y causa.

**RTO medido en local (base de ejemplo 1,6 MB): 50 s** de restore completo (incluye 2 s de
backup de seguridad, parada, restore, arranque, migraciones y health). Con la base real, medir
en el ensayo; el RTO a prometer = tiempo medido + detección/decisión.

**Ensayar el restore antes de producción** (o en una copia): backup → corromper un dato →
restore → verificar. En el lote del 2026-12-14 se hizo: se renombró un socio y se puso total
9999 a `FVE-1`, el restore devolvió nombre y total 250,00, `FVE-1` presente y `example_seed=done`.

Notas:

- Un restore deja la base en el estado del dump: se pierden los documentos posteriores.
- Un dump alterado se rechaza por SHA-256 (probado); no usar `--skip-verify` salvo dump externo
  confiable sin `.sha256`.
- `restore.sh` sin `--yes` en modo no interactivo aborta sin tocar nada (probado).
- **No hay restore selectivo** de un documento: restaurar en una base aparte (no automatizado).

---

## 7. Actualización

1. **Backup manual previo** (opcional; `update.sh` lo hace solo): `bash backup.sh --label
   pre-update`.
2. Traer el código nuevo: `git pull` en `backend-erp/` y `erp-frontend/` (o reemplazar los
   directorios por la versión entregada) y actualizar `deploy/on-premise/`.
3. **Subir `ERPNET_VERSION`** en `.env` (p. ej. `2026.12.14-cliente-b` → `2027.01.15-cliente-b`)
   para etiquetar la imagen nueva y conservar la anterior.
4. Ejecutar:

   ```bash
   bash update.sh             # backup pre-update + build + up -d + migraciones + health
   bash update.sh --skip-backup   # solo si acabás de respaldar
   bash update.sh --pull          # además refresca imágenes base (node/nginx/postgres)
   ```

5. **Verificar:** salida con `Conteos de tablas clave idénticos`; `docker compose ps` con la
   etiqueta nueva; `/health`; login; una factura y un listado; logs con `Seed omitido`.
   Hacerlo en horario de baja actividad: `up -d` recrea backend/frontend (segundos a decenas
   de segundos; medido: 89 s con rebuild real de frontend, ~10–20 s si solo cambia una
   variable).

**Rollback:**

- **Solo app (sin cambio de esquema incompatible):** volver `ERPNET_VERSION` a la etiqueta
  anterior en `.env` y `docker compose up -d` **sin `--build`** (la imagen anterior está en el
  host). Validar login y una operación.
- **Con datos/esquema:** `bash restore.sh --file backups/…-pre-update.dump --yes` y volver
  código/imágenes a la versión anterior. Guardar el `ERPNET_VERSION` anterior y los dumps
  `pre-update` hasta validar la nueva versión (y su copia offsite).
- No reescribir historia publicada ni usar `--force`; si algo salió mal, se corrige con un
  commit nuevo y se restaura el backup si hace falta.

---

## 8. Incidentes frecuentes

| Síntoma | Diagnóstico | Acción |
|---|---|---|
| `/health` no responde o 503 | backend caído/arrancando | `docker compose ps`; `docker compose logs --tail=120 backend`; si murió por config, corregir y `docker compose up -d` |
| 502 en `/api/...` | backend caído o nginx con IP vieja | `docker compose ps`; reiniciar frontend: `docker compose restart frontend` |
| Login 429 | 5 intentos/min de esa IP | esperar ~1 min; el límite es por IP real del cliente (`TRUST_PROXY=true`) |
| Login no persiste / cookie rechazada | acceso por `http://IP` sin TLS | publicar por HTTPS (§3); probar en `http://localhost:4300` |
| «No se pudo cargar la lista de empresas» | backend no responde | `curl http://127.0.0.1:4300/api/tenants/active`; logs backend |
| El seed no aparece en base existente | marcador/basura previa | normal: no se re-siembra para no borrar datos; consultar `_onprem_state` |
| Disco lleno | dumps/logs/imágenes | `docker system df`; revisar `backups/`; ajustar `BACKUP_KEEP`; podar imágenes viejas con cuidado |
| `docker compose` dice puerto ocupado | 4300/3200/55432 en uso | cambiar puerto en `.env` y `bash update.sh` |
| Restore falló | dump corrupto o error de DB | leer el error; el backend queda parado; restaurar el `pre-restore` (§6.5) y escalar |

**Escalar a desarrollo** con: hora, `docker compose ps`, `docker compose logs --tail=200
backend frontend`, `curl -fsS http://127.0.0.1:4300/health`, dump si aplica, y el `X-Request-Id`
de la respuesta de error (si la hay). No enviar `.env` ni secretos por canales abiertos.

---

## 9. Checklist de puesta en producción

- [ ] Servidor Linux con Docker + Compose v2; recursos y disco verificados.
- [ ] DNS + TLS funcionando; `http://` redirige a `https://`; `FRONTEND_URL` exacto.
- [ ] `.env` completo: `FRONTEND_URL`, `FRONTEND_BIND=127.0.0.1` si hay proxy, secretos
      aleatorios, `SUPERADMIN_PASSWORD_HASH=` vacío (o configurado a conciencia), `SEED_EXAMPLE`
      decidido. Copia de `.env` en gestor de contraseñas.
- [ ] `bash install.sh --url https://…` termina con health OK y `default` visible (si seed).
- [ ] Login real por HTTPS; **cambio de contraseña de `admin`**; cuentas nominales creadas.
- [ ] Operación mínima hecha (listado + maestro + factura) y datos verificados; consola sin
      errores; red solo contra el propio dominio (`/api/...`).
- [ ] `bash backup.sh` ejecutado; **copia offsite** verificada; cron diario configurado y
      probado al día siguiente.
- [ ] **Ensayo de restore** hecho y documentado (RTO medido con la base real).
- [ ] Reinicio del servidor probado: el stack vuelve solo, `/health` OK, datos intactos.
- [ ] `update.sh` ensayado en staging o con backup reciente; `ERPNET_VERSION` anterior y dump
      `pre-update` conservados.
- [ ] Firewall: solo 80/443 (o 4300); 3200/55432 en loopback; SSH endurecido; SO actualizado.
- [ ] Responsable del cliente informado: qué es un backup, dónde vive, a quién avisar, ventana
      de mantenimiento y RPO/RTO acordados.
- [ ] Evidencia de instalación y este runbook archivados con el cliente.

---

## 10. Referencias

- `deploy/on-premise/README.md` — guía completa (arquitectura, TLS, operación, troubleshooting,
  limitaciones).
- `deploy/on-premise/EVIDENCIA-INSTALACION.md` — evidencia medida (2026-12-14): comandos,
  tiempos, hashes, capturas, backup/restore/update/reinicio y defectos encontrados.
- `deploy/on-premise/.env.example` — todas las variables documentadas.
- `erp-frontend/test-results/onpremise/` — logs, capturas y `e2e-summary.json` del ensayo.
