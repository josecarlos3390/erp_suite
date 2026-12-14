# ERP Suite — paquete ON-PREMISE (Cliente B)

Instalación **en el servidor del cliente** del ERP completo: frontend Angular +
API NestJS + PostgreSQL 16, todo con Docker Compose en un solo host, con datos
de ejemplo, backup/restore, actualización y operación diaria.

> **Estado de este lote (2026-12-14).** Paquete probado de verdad en local con
> Docker (proyecto `erp-onprem`, puertos 4300/3200/55432) e instalado desde
> cero. La evidencia —comandos, tiempos, capturas y hashes— está en
> [`EVIDENCIA-INSTALACION.md`](EVIDENCIA-INSTALACION.md). El runbook operativo
> para el cliente está en `docs/plans/runbook-onpremise.md` (repo raíz).

---

## 1. Arquitectura

```
                      navegador (LAN / Internet)
                                 │  http(s)://erp.cliente.com
                                 ▼
                 ┌───────────────────────────────┐
                 │  reverse proxy con TLS         │  ← opcional pero RECOMENDADO
                 │  (Caddy / nginx / Traefik)     │    (ver §6; no va incluido)
                 └───────────────┬───────────────┘
                                 │ 127.0.0.1:4300 (o :80/:443 directo)
                                 ▼
        ┌────────────────────────────────────────────────────┐
        │  frontend  (nginx:1.27-alpine)  →  :80             │
        │   /            → app Angular (CSR, index.csr.html) │
        │   /api/...     → backend:3000/...  (quita /api)    │
        │   /api-docs    → Swagger UI                        │
        │   /health      → health del backend                │
        │   /healthz     → health de nginx                   │
        └───────────────────────┬────────────────────────────┘
                                │ red interna Docker (erp-net)
                                ▼
        ┌────────────────────────────────────────────────────┐
        │  backend  (NestJS, node:22-slim)  →  :3000         │
        │   entrypoint: migrate deploy → SQL manuales →      │
        │               seed (solo 1ª vez) → node dist/main  │
        └───────────────────────┬────────────────────────────┘
                                │ red interna Docker (erp-net)
                                ▼
        ┌────────────────────────────────────────────────────┐
        │  db  (postgres:16-alpine)  →  :5432                │
        │   volumen con nombre: erp-onprem_pgdata            │
        └────────────────────────────────────────────────────┘
```

**Decisiones y por qué.**

- **El frontend es nginx estático (CSR), no el servidor SSR de Node.** El
  despliegue de producción de Vercel ya sirve `dist/erp-frontend/browser` con
  `index.csr.html`; on-premise usa el **mismo build y el mismo modo de render**
  (no se estrena comportamiento en el cliente). nginx aporta además proxy
  reverso, compresión, caché de estáticos y healthcheck propio, con menos
  memoria y menos piezas que actualizar que un proceso Node extra.
- **La URL del API es relativa (`/api`) y la resuelve nginx.** El build
  on-premise (`npm run build:onprem`, configuración `onprem` de `angular.json`)
  sustituye `environment.ts` por `environment.onprem.ts` (`apiUrl: '/api'`).
  nginx publica el backend (que sirve en la raíz: `/auth`, `/items`, …) bajo
  `/api/` y le quita el prefijo. Consecuencias:
  - **mismo origen** → sin CORS y sin cookies de terceros; las cookies HttpOnly
    y el `XSRF-TOKEN` viajan por el mismo origen que la app;
  - **el mismo build sirve para cualquier dominio/puerto** del cliente: cambiar
    `FRONTEND_URL` no obliga a reconstruir la imagen;
  - no se tocó `environment.prod.ts` (Vercel → Railway) ni `environment.ts`
    (UAT/dev), así que **el build de Vercel y el UAT siguen igual**.
- **El backend no se publica a la LAN**: su puerto se ata a `127.0.0.1:3200`
  (solo loopback del host) y la base a `127.0.0.1:55432`. El único puerto para
  usuarios es el del frontend. nginx reenvía `X-Forwarded-For` y el backend
  activa `TRUST_PROXY=true` (`app.set('trust proxy', 1)`): el limitador por IP
  (login 5/min, endpoints públicos) cuenta **por cliente real**, no por la IP
  del contenedor de nginx.
- **La base interna es PostgreSQL 16 sin TLS, en la red de Docker.** El adapter
  de Prisma 7 (`backend-erp/src/prisma/prisma-client.factory.ts`) activa TLS
  para hosts que no sean `localhost`/`127.0.0.1`; como aquí el host es `db` y
  PostgreSQL no habla TLS, la `DATABASE_URL` derivada lleva
  **`sslmode=disable`** (sin eso, el arranque muere con *«The server does not
  support SSL connections»*). El tráfico DB↔backend no sale del host. Si el
  cliente usa una base externa con TLS, definí `DATABASE_URL` en `.env` **sin**
  `sslmode=disable`.
- **El entrypoint del backend reutiliza la imagen existente** (`backend-erp/Dockerfile`
  + `scripts/start-prod.sh`): el paquete monta `backend-entrypoint.sh` y
  `onprem-state.cjs` en `/app/onprem/` (read-only). Hace `prisma migrate deploy`
  + SQL manuales (`--best-effort`) como `start-prod.sh`, añade el **seed de
  ejemplo solo en la primera instalación** y arranca `node dist/main.js`.
- **El seed nunca se re-ejecuta.** `prisma/seed.ts` empieza con
  `cleanTransactions()` (borra documentos/movimientos/asientos/stock). El
  marcador vive en la base (`_onprem_state`, `example_seed=done|in_progress|skipped-existing-data`),
  no en un fichero: un backup/restore se lo lleva consigo. `update.sh`,
  `docker compose restart` y `restore.sh` **no** siembran.

### Puertos y nombres

| Recurso | Dentro de Docker | Publicado en el host | Para qué |
|---|---|---|---|
| frontend (nginx) | `frontend:80` | `0.0.0.0:4300` (`FRONTEND_PORT`) | **único puerto para usuarios** |
| backend (NestJS) | `backend:3000` | `127.0.0.1:3200` (`BACKEND_PORT`) | diagnóstico/health directo |
| PostgreSQL 16 | `db:5432` | `127.0.0.1:55432` (`DB_PORT`) | diagnóstico/administración |
| volumen de datos | — | `erp-onprem_pgdata` | persistencia (sobrevive a `down`) |
| red | `erp-onprem_erp-net` | — | aislamiento del stack |
| proyecto Compose | `erp-onprem` | — | no colisiona con `erp_db`, `:3000`, `:4200` |

Los tres puertos son configurables en `.env`. El proyecto Compose y el volumen
son independientes de cualquier otro stack de la máquina.

---

## 2. Requisitos

**Servidor (cliente):**

- Linux x86_64 o arm64 (recomendado Ubuntu 22.04/24.04 LTS o Debian 12), o
  Windows Server con Docker Desktop (menos habitual; ver §5).
- Docker Engine 24+ con el plugin **Docker Compose v2** (`docker compose version`).
  Probado con Docker 29.4.0 y Compose v5.1.2.
- Mínimo: 2 vCPU, 4 GB RAM, 20 GB de disco libre. Recomendado: 4 vCPU, 8 GB RAM
  y 40 GB (el build de Angular es el paso más pesado; el runtime es ligero).
- Acceso a Internet **durante la instalación/actualización** para bajar imágenes
  base (`node`, `nginx`, `postgres`) y dependencias npm. En runtime no necesita
  Internet salvo que se activen correo (Resend) o biblioteca de medios (R2).
- Un nombre DNS + TLS para el acceso de usuarios (ver §6). Sin TLS, el ERP
  solo debe usarse en localhost/pruebas.
- `curl` o `wget` y `sha256sum`/`shasum` en el host (los usan los scripts;
  están en cualquier Linux habitual). `openssl` para generar secretos
  (`install.sh` cae a `/dev/urandom` si falta).

**Puerto:** el frontend escucha en `4300` por defecto (`FRONTEND_BIND=0.0.0.0`).
Si el cliente ya tiene un reverse proxy en 80/443, éste apunta a
`127.0.0.1:4300` y el 4300 puede quedar cerrado en el firewall.

**Estructura del paquete.** El `docker-compose.yml` construye dos imágenes a
partir de los repos fuente, que deben estar a dos niveles del paquete (como en
el monorepo `erp_suite/`):

```
erp_suite/
├── deploy/on-premise/        ← este directorio (compose, .env, scripts, README)
├── backend-erp/              ← contexto de build del backend (Dockerfile incluido)
└── erp-frontend/             ← contexto de build del frontend (Dockerfile + onprem/nginx.conf)
```

Si el cliente recibe otra disposición, definí `BACKEND_CONTEXT` y
`FRONTEND_CONTEXT` en `.env` (rutas relativas a `deploy/on-premise/`).

---

## 3. Estructura de `deploy/on-premise/`

| Fichero | Para qué |
|---|---|
| `docker-compose.yml` | servicios `db`, `backend`, `frontend`, red, volumen, healthchecks |
| `.env.example` | plantilla de configuración (secretos, URL pública, seed, retención) |
| `install.sh` | instalación desde cero: genera `.env`, build, up, health, verificación |
| `install.ps1` | envoltorio Windows (Git Bash) de `install.sh` |
| `update.sh` | backup previo + rebuild + `up -d` + health + comparación de conteos |
| `backup.sh` | `pg_dump` con fecha, SHA-256 y retención |
| `restore.sh` | verificación SHA, confirmación, backup de seguridad, DROP+CREATE+`pg_restore`, health |
| `backend-entrypoint.sh` | migraciones + SQL manuales + seed 1ª vez + arranque API |
| `onprem-state.cjs` | marcador `_onprem_state` del seed (vive en la base) |
| `EVIDENCIA-INSTALACION.md` | evidencia medida del lote (fecha, commit, comandos, tiempos, capturas) |

Directorios generados en runtime (ignorados por git): `.env`, `backups/`.

---

## 4. Instalación paso a paso (Linux)

```bash
# 1) Copiar el paquete al servidor y entrar al directorio
cd /opt/erp_suite/deploy/on-premise

# 2) (Opcional) Revisar y editar la configuración; install.sh genera .env si no existe.
#    Si el cliente tiene dominio: pasá --url con el origen EXACTO (sin barra final).
bash install.sh --url https://erp.miempresa.com

# Lo que hace install.sh:
#   - comprueba Docker/Compose;
#   - si no hay .env, lo crea desde .env.example con POSTGRES_PASSWORD y JWT_SECRET
#     aleatorios; FRONTEND_URL = --url (o http://localhost:4300 por defecto);
#   - docker compose up -d --build;
#   - espera /health (backend con Prisma) y /healthz (nginx);
#   - verifica que la empresa de ejemplo 'default' aparece en /api/tenants/active.
```

Sin argumentos (prueba local): `bash install.sh --yes` usa
`FRONTEND_URL=http://localhost:4300` y los puertos por defecto.

**Tiempos medidos (2026-12-14, ver evidencia):** en un host de 12 vCPU / 16 GB
con Docker Desktop y **caché de build fría**, la construcción de las dos imágenes
tardó **≈ 6 min 20 s** (frontend: `npm ci` 84 s + build Angular 66 s; backend:
`npm ci` 159 s + `prisma generate` + `nest build` 130 s; exportación de capas
~32 s). Con la caché caliente (segunda instalación/actualización sin cambios de
código), `install.sh` completó **68 s** de punta a punta: `docker compose up`
58 s (migraciones 14 s + seed 26 s + arranque), health 1 s y verificación 2 s.
En un servidor de 2 vCPU, con caché fría, prever 15–25 min; el seed mide ~26 s
en este host.

**Al terminar**, `install.sh` imprime las URLs y credenciales:

- ERP: `http://localhost:4300` (o la URL pública)
- Swagger: `http://localhost:4300/api-docs`
- Health: `http://localhost:4300/health`
- Empresa de ejemplo: **`default`** (nombre «Empresa Principal»)
- Usuario: **`admin`** / **`admin123`**

> **Cambiá `admin123` en el primer acceso** (Usuarios → admin). Es una
> credencial de ejemplo, pública en la documentación del repo.

**Comprobaciones rápidas** (sustituí `HOST`/puerto):

```bash
curl -fsS http://127.0.0.1:4300/healthz                     # ok
curl -fsS http://127.0.0.1:4300/health                      # {"status":"ok","info":{"prisma":{"status":"up"},...}}
curl -fsS http://127.0.0.1:4300/api/tenants/active          # [{"slug":"default","name":"Empresa Principal",...}]
curl -fsS http://127.0.0.1:3200/health                      # health directo del backend (loopback)
docker compose ps                                           # 3 servicios healthy
docker compose logs --tail=80 backend                       # migraciones + seed + arranque
```

**Fallo típico de la primera instalación:** si el seed o las migraciones fallan,
el backend no llega a escuchar en `:3000`, `docker compose up`/`install.sh`
espera y termina mostrando los logs del backend. El arranque es reintentable:
el contenedor reinicia (`restart: unless-stopped`) y el entrypoint vuelve a
correr migraciones (idempotentes) y el seed (si quedó `in_progress`). Revisá
`docker compose logs backend`.

---

## 5. Windows (desarrollo / pruebas)

El servidor del cliente debe ser Linux. Para probar el paquete en un Windows
con Docker Desktop se usa **Git Bash** (viene con Git for Windows) y el
envoltorio `install.ps1`, que ejecuta el mismo `install.sh`:

```powershell
cd deploy\on-premise
powershell -ExecutionPolicy Bypass -File .\install.ps1 -Url http://localhost:4300 -Yes
```

El resto de scripts se ejecutan desde Git Bash en ese directorio:

```bash
bash backup.sh
bash update.sh
bash restore.sh --latest
```

> En Windows, Docker Desktop debe estar arrancado antes. Los binds montados
> (`backend-entrypoint.sh`, `onprem-state.cjs`) funcionan con Docker Desktop;
> los scripts `.sh` deben conservar finales de línea **LF**.

---

## 6. TLS y reverse proxy (obligatorio para producción)

El backend, en `NODE_ENV=production`, emite las cookies de sesión con
`Secure; SameSite=None`. En `http://localhost` Chrome acepta cookies `Secure`
(por eso la prueba local funciona), pero **un navegador en `http://192.168.x.x`
no las aceptará**. La app tiene un respaldo (JWT en `sessionStorage` +
`Authorization: Bearer`, y el CSRF se salta con Bearer), así que puede operar
sin cookies, pero **no es la configuración prevista**: la sesión no sobrevive
igual, se pierde la protección por cookie HttpOnly y el `XSRF-TOKEN` no se
emite. **Para usuarios reales, publicá el ERP por HTTPS.**

Dos opciones habituales, ambas delante de `127.0.0.1:4300`:

**A. Caddy (TLS automático con Let's Encrypt):**

```caddy
erp.miempresa.com {
    reverse_proxy 127.0.0.1:4300
}
```

**B. nginx con certificados (propios o de Let's Encrypt/certbot):**

```nginx
server {
    listen 80;
    server_name erp.miempresa.com;
    return 301 https://$host$request_uri;
}
server {
    listen 443 ssl http2;
    server_name erp.miempresa.com;
    ssl_certificate     /etc/ssl/erp/fullchain.pem;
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

Con reverse proxy externo, en `.env`:

```ini
FRONTEND_URL=https://erp.miempresa.com   # origen exacto; sin barra final
FRONTEND_BIND=127.0.0.1                  # el 4300 ya no se expone a la LAN
```

y aplicá con `bash update.sh` (recrea el frontend y el backend con la nueva
`FRONTEND_URL`; no toca datos).

- Firewall: abrir **solo 80/443** (o el 4300 si no hay proxy). 3200 y 55432 ya
  están en loopback; no abrirlos.
- El nginx interno reenvía `X-Forwarded-For`; el backend confía en un salto
  (`TRUST_PROXY=true`) para que el límite de login (5/min) sea por IP real.
- `FRONTEND_URL` debe coincidir con el origen del navegador (CORS). Si el
  cliente entra por dos nombres (p. ej. IP y dominio), usá el dominio; el
  mismo origen a través de nginx funciona igual, pero el preflight CORS de
  otro origen sería rechazado.

---

## 7. Consola super-admin (opcional)

El paquete on-premise **no usa** la consola super-admin (es de la plataforma).
Si el cliente la necesita, se habilita con `SUPERADMIN_USERNAME` +
`SUPERADMIN_PASSWORD_HASH` en `.env` (hash bcrypt, nunca la clave en claro):

```bash
# Generar un hash bcrypt usando el propio contenedor del backend:
docker compose run --rm --no-deps backend \
  node -e "console.log(require('bcryptjs').hashSync(process.argv[1], 10))" 'CLAVE_FUERTE'
# Pegar el hash en SUPERADMIN_PASSWORD_HASH=... del .env y: bash update.sh
```

Vacío = login super-admin deshabilitado (el resto del ERP funciona normal). No
se configura por defecto.

---

## 8. Operación diaria

```bash
cd /opt/erp_suite/deploy/on-premise

docker compose ps                       # estado + health de los 3 servicios
docker compose logs -f backend          # logs en vivo (o --tail=200)
docker compose logs --tail=100 frontend
docker compose restart backend          # reinicio sin perder datos
docker compose down                     # parar el stack (EL VOLUMEN SE CONSERVA)
docker compose up -d                    # volver a levantar
docker compose stop frontend            # mantenimiento (la API sigue viva)
```

- **No uses `docker compose down -v`**: borra el volumen `erp-onprem_pgdata`
  (pérdida total de datos). Tampoco `docker volume rm erp-onprem_pgdata`.
- **Reinicio del host**: los contenedores tienen `restart: unless-stopped` y
  Docker arranca con el sistema; comprobá `docker compose ps` y `/health`.
- **Health**: `GET /health` (a través del frontend o en `127.0.0.1:3200`) debe
  devolver `status: ok` con `prisma: up`. `/health/live` solo dice si el
  proceso vive. `/healthz` es de nginx.
- **Logs**: rotación por Docker (`max-size=10m`, `max-file=5` por servicio).
- **Disco**: `docker system df`; borrá dumps viejos (los controla la retención)
  y, si hace falta, imágenes viejas (`docker image prune`, **no** `-a` sin
  querer perder la versión anterior para rollback).
- **Usuarios/permisos**: se administran desde la UI (Usuarios, Roles). No hay
  que tocar la base para crear usuarios.
- **Super-admin**: opcional (§7).

---

## 9. Backup y restore

### 9.1 Backup

```bash
bash backup.sh                    # dump ahora → backups/erp-onprem-AAAAMMDD-HHMMSS.dump
bash backup.sh --label manual     # sufijo en el nombre
bash backup.sh --keep 30          # retención puntual (por defecto BACKUP_KEEP=14)
```

- `pg_dump --format=custom` dentro del contenedor `db`; **no hace falta parar
  la app** (snapshot consistente).
- Genera `erp-onprem-<fecha>[-label].dump` + `.sha256` en `backups/`.
- Retención: conserva los últimos `BACKUP_KEEP` (14) dumps y borra los más
  antiguos con su `.sha256`.
- **No** incluye `.env`: guardá una copia de los secretos aparte (gestor de
  contraseñas). Sin `JWT_SECRET`/`POSTGRES_PASSWORD` originales, un restore en
  un host nuevo necesita regenerarlos; el dump se restaura igual.
- **Copiá los dumps fuera del servidor** (`rsync`, S3, NAS del cliente). Un
  backup en el mismo disco no protege de un fallo de disco/ransomware.
- Cron sugerido (02:00 diario, hora del servidor):

  ```cron
  0 2 * * * cd /opt/erp_suite/deploy/on-premise && bash backup.sh >> backups/cron.log 2>&1
  ```

  Ajustá la ruta. Verificá que `backups/cron.log` crece y que hay dumps nuevos.

- **RPO** (pérdida máxima de datos) = intervalo entre backups. Con el cron
  diario, **≤ 24 h**; antes de cada `update.sh` se hace un backup automático
  (`pre-update`), así que una actualización no amplía la ventana.

### 9.2 Restore

```bash
# Restaurar el dump más reciente (pide confirmación escribiendo RESTORE):
bash restore.sh

# Restaurar uno concreto:
bash restore.sh --file backups/erp-onprem-20261214-120000-pre-update.dump

# Automatización/runbook (sin preguntas; hace backup de seguridad por defecto):
bash restore.sh --latest --yes
```

`--latest` elige el dump más reciente **que no sea `*-pre-restore.dump`**: los backups de
seguridad que crea un restore anterior no se re-eligen solos (si no, un segundo
`restore.sh --latest` podría volver a la base que se acababa de descartar). Para restaurar un
`pre-restore` concreto, pasalo con `--file` (la ruta se imprime si un restore falla).

Flujo: verifica SHA-256 → confirmación → **backup de seguridad de la base
actual** (`pre-restore`) → para backend/frontend → `DROP DATABASE ... WITH
(FORCE)` + `CREATE DATABASE` + `pg_restore` → `docker compose up -d` →
migraciones idempotentes (el seed **no** se repite) → health → compara conteos
de `Tenant`, `User`, `Item`, `Partner`, `SaleInvoice` antes/después.

Si `pg_restore` falla, el backend queda **parado** a propósito y se imprime la
ruta del backup de seguridad para volver atrás:

```bash
bash restore.sh --file backups/erp-onprem-...-pre-restore.dump --yes --no-safety-backup
```

**Ensayá el restore antes de producción** (en una copia o en el propio
servidor antes de abrir a usuarios). Tiempos medidos el 2026-12-14 en local
(host de 12 vCPU/16 GB, SSD, base de ejemplo): dump **1,6 MB**; `backup.sh`
**2 s**; `restore.sh --latest --yes` completo **50 s** (incluye backup de
seguridad de 2 s, DROP/CREATE, `pg_restore`, reinicio de backend/frontend,
migraciones y health). **RTO medido ≈ 50 s** para este dataset; a añadir el
tiempo de detección y decisión. Con la base real del cliente, el tiempo crece
con el tamaño del dump y la velocidad del disco: **medilo con un ensayo real**
en el servidor antes de prometer un RTO. El ensayo de este lote verificó:
`FVE-1` (total 250,00) y el nombre del socio restaurados tras corromperlos, y
el seed **no** se re-ejecutó (`example_seed=done`).

Nota: un restore deja la base en el estado del dump; los documentos creados
después se pierden (es lo esperado). Si solo querés recuperar un dato puntual,
restaurá en una base aparte (no hay script para eso; ver limitaciones).

---

## 10. Actualización y rollback

### 10.1 Actualización

1. **Conseguí el código nuevo**: `git pull` en `backend-erp/` y `erp-frontend/`
   (o reemplazá los directorios por la versión entregada) y actualizá
   `deploy/on-premise/` (scripts/compose).
2. **Subí `ERPNET_VERSION` en `.env`** (p. ej. `2026.12.14-cliente-b` →
   `2027.01.15-cliente-b`). La imagen nueva queda etiquetada con la versión y
   la anterior se conserva para rollback.
3. Ejecutá:

   ```bash
   bash update.sh            # backup pre-update + build + up -d + migraciones + health
   bash update.sh --skip-backup   # solo si acabás de respaldar
   bash update.sh --pull          # además refresca imágenes base (node/nginx/postgres)
   ```

`update.sh` imprime los conteos de tablas clave antes/después. Las migraciones
(`prisma migrate deploy`) y los SQL manuales son idempotentes; **el seed no se
repite** (marcador `_onprem_state`), así que los documentos del cliente quedan.

**Ventana de indisponibilidad:** `up -d` recrea backend/frontend; dura unos
segundos a decenas de segundos (más lo que tarde la migración). Hacelo en
horario de baja actividad.

### 10.2 Rollback

- **Solo aplicación (sin cambios de esquema incompatibles):** volvé a la
  etiqueta anterior en `.env` (`ERPNET_VERSION=<anterior>`) y corré
  `docker compose up -d` **sin `--build`**: usa la imagen anterior que quedó en
  el host. Si el esquema ya migró, puede no ser compatible hacia atrás.
- **Con datos/esquema:** restaurá el dump `pre-update` que hizo `update.sh`:
  `bash restore.sh --file backups/erp-onprem-...-pre-update.dump --yes` y
  volvé a la versión anterior de imágenes/código.
- Guardá el `ERPNET_VERSION` anterior y los dumps `pre-update` hasta validar la
  nueva versión.

---

## 11. Solución de problemas

| Síntoma | Causa probable | Qué hacer |
|---|---|---|
| `install.sh` se queda esperando health | seed/migración falló o tarda | `docker compose logs --tail=120 backend`; corregir y `bash install.sh` / `docker compose up -d` |
| `502` en `/api/...` | backend caído o nginx con IP vieja | `docker compose ps`; `docker compose logs backend`; nginx resuelve `backend` por DNS de Docker, pero si recreaste el backend a mano: `docker compose restart frontend` |
| Login responde 429 | 5 intentos/min por IP | esperar ~1 min; con `TRUST_PROXY=true` el límite es por IP real |
| Login no persiste / cookie rechazada | acceso por `http://IP` (no localhost) sin TLS | publicar por HTTPS (§6) o probar en `http://localhost:4300` |
| `No se pudo cargar la lista de empresas` | backend no responde / `/api/tenants/active` falla | `curl http://127.0.0.1:4300/api/tenants/active`; logs del backend |
| `permission denied` en `install.sh` | falta bit de ejecución | usar `bash install.sh` (no `./install.sh`) |
| `docker compose` dice puerto ocupado | 4300/3200/55432 usados | cambiar `FRONTEND_PORT`/`BACKEND_PORT`/`DB_PORT` en `.env` y `bash update.sh` |
| `pg_dump`/`restore` no encuentra la base | stack parado | `docker compose up -d`; `bash backup.sh` exige `db` corriendo |
| El seed no aparece en una base existente | `_onprem_state` o empresas ya presentes | normal: no se re-siembra para no borrar datos; consultá `node /app/onprem/onprem-state.cjs status` dentro del backend o `SELECT * FROM "_onprem_state"` |
| Disco lleno | dumps/logs/imágenes | `docker system df`, revisar `backups/`, ajustar `BACKUP_KEEP` |

---

## 12. Seguridad y secretos

- `.env` contiene `POSTGRES_PASSWORD`, `JWT_SECRET` y (si se usa) el hash
  super-admin. Está en `.gitignore`; permisos `600`; **no** se versiona ni se
  envía por chat. Respaldalo en un gestor de contraseñas.
- Cambiá `admin123` en el primer acceso. El usuario `admin` del seed es
  `ADMIN` con `*:*`; usá cuentas nominales para el día a día.
- El puerto de PostgreSQL y el del backend solo escuchan en `127.0.0.1`.
- TLS obligatorio para usuarios reales (§6); firewall cerrado salvo 80/443.
- Endurecimiento del host (fuera del alcance del paquete): actualizaciones del
  SO, SSH por clave y sin root, fail2ban, backups offsite cifrados, monitoreo,
  acceso físico, política de parches de imágenes Docker (`update.sh --pull`).
- La consola super-admin no se usa en on-premise; no la expongas sin necesidad.

---

## 13. Checklist de puesta en producción

- [ ] Servidor Linux con Docker + Compose v2; 4+ GB RAM y 20+ GB libres.
- [ ] DNS `erp.miempresa.com` apuntando al servidor; TLS configurado (§6).
- [ ] `.env` editado: `FRONTEND_URL` = origen exacto (`https://…`),
      `FRONTEND_BIND=127.0.0.1` si hay reverse proxy, secretos aleatorios,
      `SUPERADMIN_PASSWORD_HASH` vacío (o configurado a conciencia).
- [ ] `bash install.sh --url https://erp.miempresa.com` termina con health OK.
- [ ] Login real por HTTPS con `admin`; **cambio de contraseña** de `admin`.
- [ ] Empresa de ejemplo revisada/renombrada o `SEED_EXAMPLE=false` en una
      instalación limpia para datos reales (decidir antes de instalar).
- [ ] Backup manual ejecutado (`bash backup.sh`) + copia **offsite** verificada.
- [ ] **Ensayo de restore** hecho y cron diario configurado.
- [ ] Firewall: solo 80/443 (o 4300) expuesto; 3200/55432 cerrados.
- [ ] Reinicio del servidor probado: el stack vuelve solo y `/health` da OK.
- [ ] `update.sh` probado en un entorno de staging o con backup reciente.
- [ ] Responsable del cliente informado: qué es un backup, dónde vive y a
      quién avisar.

---

## 14. Limitaciones declaradas (lo que queda para el servidor del cliente)

- **TLS no va incluido**: se resuelve en el reverse proxy del cliente (§6).
  El paquete no genera certificados ni configura Let's Encrypt.
- **Un solo host, sin HA ni réplica**: PostgreSQL y la app comparten servidor.
  Un fallo del host = indisponibilidad hasta restaurar (RTO medido en local,
  ver evidencia). Para HA haría falta otra arquitectura (fuera de este lote).
- **Backup offsite y cifrado**: `backup.sh` deja el dump en disco; copiarlo
  fuera y cifrarlo es responsabilidad de operación. El dump no va cifrado.
- **El seed de ejemplo es de demostración**: empresa, artículos, socios y
  `admin/admin123`. Para datos reales, o se limpia/ajusta desde la UI, o se
  instala con `SEED_EXAMPLE=false` y se provisiona la empresa/usuario por los
  medios del producto (no hay asistente de provisión en este lote).
- **No incluye el storefront** (Next.js) ni integraciones de correo/R2: el
  paquete es el ERP (frontend + API + PostgreSQL). Las variables `RESEND_*`,
  `R2_*` y `STOREFRONT_PUBLIC_URL` se pasan si el cliente las contrata.
- **Consola super-admin**: no forma parte del alcance on-premise; se deja
  deshabilitada por defecto.
- **Restore granular**: `restore.sh` reemplaza la base completa; no hay
  restauración selectiva de un documento. Para eso, restaurar en una base
  aparte (no automatizado aquí).
- **Actualización de código**: `update.sh` no hace `git pull`; el operador
  actualiza los directorios fuentes (o reemplaza el paquete) y luego ejecuta
  `update.sh`. Empaquetado offline con `docker save/load` (imágenes preconstruidas)
  no se probó en este lote; el modelo probado es build en el servidor con
  acceso a npm/Docker Hub.
- **Rendimiento**: no se hizo prueba de carga en el servidor on-premise; el
  build Angular y el seed son los pasos lentos de la instalación. El runtime
  medido en local arranca en segundos (ver evidencia).
- **Windows**: probado como host de desarrollo con Docker Desktop + Git Bash;
  el destino recomendado es Linux.

---

## 15. Evidencia y runbook

- [`EVIDENCIA-INSTALACION.md`](EVIDENCIA-INSTALACION.md): fecha, commits,
  comandos, salidas, tiempos, tamaños, hashes, capturas y resultados de
  backup/restore/update/reinicio.
- Copia de la evidencia y capturas: `erp-frontend/test-results/onpremise/`
  (ignorado por git) y `%TEMP%\onpremise\` en la máquina de pruebas.
- Runbook operativo (checklist del servidor del cliente):
  `docs/plans/runbook-onpremise.md` en la raíz del monorepo.
