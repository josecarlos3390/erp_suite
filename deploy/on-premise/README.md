# ERP Suite — paquete ON-PREMISE (Cliente B)

Instalación **en el servidor del cliente** del ERP completo: frontend Angular +
API NestJS + PostgreSQL 16, todo con Docker Compose en un solo host, con datos
de ejemplo, backup/restore, actualización y operación diaria.

> **Estado de este lote (2026-12-14).** Paquete probado de verdad en local con
> Docker (proyecto `erp-onprem`, puertos 4300/3200/55432) e instalado desde
> cero. La evidencia —comandos, tiempos, capturas y hashes— está en
> [`EVIDENCIA-INSTALACION.md`](EVIDENCIA-INSTALACION.md). El runbook operativo
> para el cliente está en `docs/plans/runbook-onpremise.md` (repo raíz).
>
> **Lote TLS / endurecimiento (mismo 2026-12-14).** El paquete incluye ahora
> **TLS real con Caddy** como overlay (`docker-compose.tls.yml`;
> `TLS_MODE=internal|acme`): HTTPS, redirect HTTP→HTTPS, HSTS, CSP,
> Permissions-Policy y cabeceras de seguridad; `/metrics`, `/api-docs` y
> `/api-json` cerrados en el vhost público; backend no root; secretos fuertes
> generados/validados. Se probó en un **stack aislado** (`erp-onprem-tls`,
> HTTPS 8443 / redirect 8080, proyecto y volúmenes propios) **sin tocar**
> `erp-onprem` (:4300). Evidencia medida en
> [`EVIDENCIA-TLS.md`](EVIDENCIA-TLS.md); el runbook operativo está en
> `docs/plans/runbook-onpremise.md` (repo raíz).
>
> **Cierre credenciales + TLS (2026-12-14, noche).** Sobre el mismo paquete se
> verificó el **código final** (`backend-erp` `ad9dd8be` + `erp-frontend`
> `c125d21a` + fix de bootstrap `(100)`): actualización del stack `:4300` sin
> pérdida de datos, **instalación limpia TLS desde cero** (`install.sh
> --tls=internal`), **primer acceso obligatorio** (`admin/admin123` →
> `/change-password`, política, bloqueo 423, rate-limit por IP), FVE-1 + PDF,
> `update.sh` con Caddy intacto y `backup.sh`/`restore.sh` con overlay. Evidencia
> en [`EVIDENCIA-FINAL-ONPREM.md`](EVIDENCIA-FINAL-ONPREM.md); primer acceso en
> **§4.2**.

---

## 1. Arquitectura

```
                  navegador (LAN / Internet)
                               │  https://erp.cliente.com  (http:// → 301 a https://)
                               ▼
        ┌──────────────────────────────────────────────────────┐
        │  caddy (TLS_MODE=internal|acme; overlay TLS)          │
        │   :443 HTTPS (TLS_HTTPS_PORT)  ·  :80 redirect         │
        │   TLS automático: ACME (dominio real) o CA propia      │
        │   proxy → frontend:80 · quita cabecera Server           │
        └───────────────┬──────────────────────────────────────┘
                        │ red interna Docker (erp-net) · frontend:80
                        ▼
        ┌────────────────────────────────────────────────────┐
        │  frontend  (nginx:1.27-alpine)  →  :80             │
        │   /            → app Angular (CSR, index.csr.html) │
        │   /api/...     → backend:3000/...  (quita /api)    │
        │   /health      → health del backend                │
        │   /healthz     → health de nginx                   │
        │   /metrics · /api-docs · /api-json → 404           │
        │        (diagnóstico solo por loopback al backend)  │
        │   HSTS (si HTTPS) · CSP · Permissions-Policy ·     │
        │   X-Content-Type-Options · X-Frame-Options ·       │
        │   Referrer-Policy · server_tokens off              │
        └───────────────────────┬────────────────────────────┘
                                │ red interna Docker (erp-net)
                                ▼
        ┌────────────────────────────────────────────────────┐
        │  backend  (NestJS, node:22-slim, usuario node)     │
        │   →  :3000 · 127.0.0.1:3200 (loopback)             │
        │   entrypoint: migrate deploy → SQL manuales →      │
        │               seed (solo 1ª vez) → node dist/main  │
        └───────────────────────┬────────────────────────────┘
                                │ red interna Docker (erp-net)
                                ▼
        ┌────────────────────────────────────────────────────┐
        │  db  (postgres:16-alpine)  →  :5432 · 127.0.0.1:55432 │
        │   volumen con nombre: erp-onprem_pgdata            │
        └────────────────────────────────────────────────────┘
```

**Dos modos de entrada** (se eligen con `TLS_MODE` en `.env`):

| Modo | Delante del frontend | Único puerto público | Cuándo |
|---|---|---|---|
| `off` (por defecto) | nada | frontend `0.0.0.0:4300` | pruebas locales, o si el cliente ya tiene un reverse proxy propio con TLS (ver §6.5) |
| `internal` | **Caddy** con CA propia | Caddy `TLS_HTTPS_PORT`/`TLS_HTTP_PORT` (443/80 en prod) | local, IP o LAN sin dominio público; los clientes confían en la CA de Caddy |
| `acme` | **Caddy** con certificado ACME | Caddy 443/80 | dominio real con DNS y 80/443 accesibles desde Internet (Let's Encrypt/ZeroSSL) |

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
- **TLS con Caddy como overlay, no como dependencia del compose base.** El
  `docker-compose.yml` sigue siendo el stack directo de siempre; con
  `TLS_MODE=internal|acme` los scripts añaden `docker-compose.tls.yml`, que
  arranca `caddy` delante de `frontend`. Caddy solo termina TLS, redirige
  HTTP→HTTPS, proxea a `frontend:80` y quita la cabecera `Server`; **las
  cabeceras de seguridad las emite nginx** (una sola definición en
  `onprem/security-headers.conf`, también válida en modo directo). Se eligió
  Caddy por ser el camino con menos piezas: ACME automático (renovación
  incluida), CA interna para local/IP sin certbot, y un único contenedor
  (imagen pineada `caddy:2.10-alpine`) que se actualiza con `update.sh --pull`.
- **En modo TLS el único puerto público es Caddy.** `install.sh --tls` fija
  `FRONTEND_BIND=127.0.0.1` y `validate_env` lo exige: el nginx interno queda
  en loopback (como backend y db), de modo que nadie puede saltarse el TLS
  entrando por `:4300`. El redirect HTTP→HTTPS y los challenges ACME se
  atienden en `TLS_HTTP_PORT`; el HTTPS en `TLS_HTTPS_PORT`.
- **IP real del cliente detrás de Caddy (`realip` + `TRUST_PROXY=true`).**
  Con Caddy→nginx→backend hay dos saltos; `TRUST_PROXY` solo admite `1`
  (un salto). Para que el límite de login (5/min) y los endpoints públicos
  sigan siendo **por cliente**, nginx confía en el `X-Forwarded-For` de Caddy
  solo desde `ONPREM_TRUSTED_PROXY_CIDR` (172.16.0.0/12 por defecto con el
  overlay; 127.0.0.1/32 en modo directo) y reenvía `$remote_addr` como
  `X-Forwarded-For` (sin `$proxy_add_x_forwarded_for`). Verificado con dos
  contenedores con IP distinta: A 5×401→429, B 401.
- **Diagnóstico cerrado en el vhost público.** `/metrics` (sin autenticación en
  el backend), `/api-docs` y `/api-json` devuelven **404** a través de nginx;
  se consultan solo por loopback al backend (`127.0.0.1:3200`). El backend
  sigue publicando `127.0.0.1:3200` para diagnóstico/monitorización local.
- **El backend corre como usuario `node` (uid/gid 1000), no root.** La imagen
  `node:22-slim` ya trae ese usuario; el runtime no escribe en `/app`
  (migraciones y seed solo escriben en PostgreSQL; los scripts del paquete se
  montan read-only). Probado con instalación desde cero (migraciones + seed
  completos) y con `update.sh`. Si una versión futura necesitara escribir en
  `/app`, `BACKEND_USER=0:0` en `.env` lo revierte a root (documentado).
- **Secretos fuertes generados y validados.** `install.sh` genera
  `POSTGRES_PASSWORD` (64 hex) y `JWT_SECRET` (96 hex) si faltan o son de
  ejemplo; conserva los reales existentes. `validate_env` rechaza placeholders,
  `JWT_SECRET` < 48, `POSTGRES_PASSWORD` fuera de `[A-Za-z0-9_-]{24,}`,
  `SUPERADMIN_PASSWORD_HASH` que no sea bcrypt y configuraciones TLS
  incoherentes; `.env` queda en `600` y los secretos nunca se imprimen.

### Puertos y nombres

| Recurso | Dentro de Docker | Publicado en el host (`TLS_MODE=off`) | Publicado con TLS (`internal`/`acme`) | Para qué |
|---|---|---|---|---|
| caddy | `caddy:443` / `caddy:80` | — | `0.0.0.0:443` (`TLS_HTTPS_PORT`) y `0.0.0.0:80` (`TLS_HTTP_PORT`) | **único puerto para usuarios** (HTTPS + redirect) |
| frontend (nginx) | `frontend:80` | `0.0.0.0:4300` (`FRONTEND_PORT`) | `127.0.0.1:4300` (loopback) | modo directo; en TLS solo lo alcanza Caddy |
| backend (NestJS) | `backend:3000` | `127.0.0.1:3200` (`BACKEND_PORT`) | `127.0.0.1:3200` | diagnóstico/health directo; Swagger/metrics por loopback |
| PostgreSQL 16 | `db:5432` | `127.0.0.1:55432` (`DB_PORT`) | `127.0.0.1:55432` | diagnóstico/administración y scripts |
| volúmenes | — | `erp-onprem_pgdata` | + `erp-onprem_caddy_data` (CA/certs/cuenta ACME) y `erp-onprem_caddy_config` | persistencia (sobreviven a `down`) |
| red | `erp-onprem_erp-net` | — | — | aislamiento del stack |
| proyecto Compose | `erp-onprem` | — | — | no colisiona con `erp_db`, `:3000`, `:4200` |

Los puertos son configurables en `.env` (`FRONTEND_PORT`, `BACKEND_PORT`,
`DB_PORT`, `TLS_HTTPS_PORT`, `TLS_HTTP_PORT`). El proyecto Compose, los
volúmenes y la red son independientes de cualquier otro stack de la máquina.
Para pruebas locales se puede levantar un stack TLS aparte con
`ONPREM_ENV_FILE=.env.tls-local` (proyecto `erp-onprem-tls`, p. ej. 8443/8080)
sin tocar el de :4300 (ver §4.1 y `EVIDENCIA-TLS.md`).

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
  base (`node`, `nginx`, `postgres`, `caddy`) y dependencias npm. En runtime no
  necesita Internet salvo que se activen correo (Resend), biblioteca de medios
  (R2) o **renovación ACME** (Caddy la hace sola; requiere 80/443 accesibles).
- **TLS según el modo elegido (§6):**
  - `acme`: un **nombre DNS** (`A`/`AAAA`) apuntando al servidor y puertos
    **80 y 443** accesibles desde Internet. Sin TLS, el ERP solo debe usarse
    en localhost/pruebas.
  - `internal`: no hace falta DNS público ni abrir 80/443 a Internet; los
    clientes deben confiar en la **CA raíz de Caddy** (o aceptar el aviso) y
    el certificado cubre el dominio/IP configurado en `PUBLIC_DOMAIN`.
- `curl` o `wget` y `sha256sum`/`shasum` en el host (los usan los scripts;
  están en cualquier Linux habitual). `openssl` para generar secretos
  (`install.sh` cae a `/dev/urandom` si falta); con TLS conviene `openssl` o
  navegador para verificar el certificado.
- En Windows/Docker Desktop, `curl` de Git Bash usa Schannel y puede fallar la
  revocación al validar la CA interna; la cadena se verifica con `openssl
  s_client -CAfile caddy-root.crt` (ver §6.2 y `EVIDENCIA-TLS.md`).

**Puertos:** en modo directo (`TLS_MODE=off`) el frontend escucha en `4300`
(`FRONTEND_BIND=0.0.0.0`). Con TLS, Caddy publica `443` y `80` (o
`TLS_HTTPS_PORT`/`TLS_HTTP_PORT`) y el frontend queda en `127.0.0.1:4300`. Si el
cliente ya tiene un reverse proxy propio en 80/443, ver §6.5.

**Estructura del paquete.** El `docker-compose.yml` construye dos imágenes a
partir de los repos fuente, que deben estar a dos niveles del paquete (como en
el monorepo `erp_suite/`):

```
erp_suite/
├── deploy/on-premise/        ← este directorio (compose, .env, scripts, README)
├── backend-erp/              ← contexto de build del backend (Dockerfile incluido)
└── erp-frontend/             ← contexto de build del frontend (Dockerfile + onprem/)
```

Si el cliente recibe otra disposición, definí `BACKEND_CONTEXT` y
`FRONTEND_CONTEXT` en `.env` (rutas relativas a `deploy/on-premise/`).

---

## 3. Estructura de `deploy/on-premise/`

| Fichero | Para qué |
|---|---|
| `docker-compose.yml` | servicios `db`, `backend`, `frontend`, red, volumen, healthchecks |
| `docker-compose.tls.yml` | **overlay TLS**: añade `caddy` (443/80), publica solo Caddy y pasa el CIDR de confianza a nginx |
| `caddy/Caddyfile.acme` | vhost HTTPS con certificado automático ACME (dominio real) + redirect |
| `caddy/Caddyfile.internal` | vhost HTTPS con `tls internal` (CA propia de Caddy; local/IP/LAN) + redirect |
| `caddy/common.caddy` | directivas comunes: `reverse_proxy frontend:80`, `-Server`, `X-Real-IP` |
| `.env.example` | plantilla de configuración (secretos, URL pública, seed, retención) |
| `install.sh` | instalación desde cero: genera/repara `.env`, secretos, TLS, build, up, health y verificación HTTPS |
| `install.ps1` | envoltorio Windows (Git Bash) de `install.sh` |
| `update.sh` | backup previo + rebuild + `up -d` (+ overlay TLS) + health/TLS + comparación de conteos |
| `backup.sh` | `pg_dump` con fecha, SHA-256 y retención |
| `restore.sh` | verificación SHA, confirmación, backup de seguridad, DROP+CREATE+`pg_restore`, health |
| `backend-entrypoint.sh` | migraciones + SQL manuales + seed 1ª vez + arranque API |
| `onprem-state.cjs` | marcador `_onprem_state` del seed (vive en la base) |
| `EVIDENCIA-INSTALACION.md` | evidencia medida del lote (fecha, commit, comandos, tiempos, capturas) |
| `EVIDENCIA-TLS.md` | evidencia medida del lote TLS/endurecimiento (cert, headers, cookies, E2E, update) |

Directorios generados en runtime (ignorados por git): `.env`, `backups/`,
`.env.tls-local` (pruebas aisladas) y `caddy-root.crt` si se exporta la CA.

En `erp-frontend/`: `onprem/nginx.conf` (plantilla; `ONPREM_TRUSTED_PROXY_CIDR`),
`onprem/security-headers.conf` (HSTS/CSP/Permissions-Policy/X-*/Referrer-Policy),
`onprem/e2e-tls.mjs` (prueba Playwright del stack TLS) y `Dockerfile` (copia la
plantilla a `/etc/nginx/templates/` y el snippet a `/etc/nginx/snippets/`).

---

## 4. Instalación paso a paso (Linux)

```bash
# 1) Copiar el paquete al servidor y entrar al directorio
cd /opt/erp_suite/deploy/on-premise

# 2) Elegir el modo TLS (recomendado: dominio real con ACME):
bash install.sh --tls=acme --domain erp.miempresa.com --email ops@miempresa.com

#    Local / LAN / IP (CA propia de Caddy, sin dominio público):
# bash install.sh --tls=internal --domain localhost
# bash install.sh --tls=internal --domain 192.168.1.50
#
#    Stack directo (solo pruebas o con reverse proxy externo; ver §6.5):
# bash install.sh --yes
```

**Lo que hace `install.sh`:**

1. comprueba Docker/Compose;
2. crea `.env` desde `.env.example` si no existe (o repara el existente si tiene
   placeholders): genera `POSTGRES_PASSWORD` (64 hex) y `JWT_SECRET` (96 hex)
   **solo si faltan o son de ejemplo**; los secretos reales no se pisan. Deja
   `.env` en `600` y nunca imprime secretos;
3. con `--tls` (o `TLS_MODE` ya puesto en `.env`) fija `PUBLIC_DOMAIN`,
   `TLS_EMAIL`, `TLS_HTTPS_PORT`, `TLS_HTTP_PORT`, calcula `FRONTEND_URL` y
   fuerza `FRONTEND_BIND=127.0.0.1`; valida todo antes de tocar contenedores;
4. `docker compose up -d --build` (con TLS añade `docker-compose.tls.yml` y
   arranca `caddy`);
5. espera `/health` (backend con Prisma) y `/healthz` (nginx); con TLS espera
   además a Caddy y **verifica HTTPS, redirect 301, HSTS, CSP,
   Permissions-Policy y cabeceras X-***;
6. comprueba que la empresa de ejemplo `default` aparece en
   `/api/tenants/active`.

Opciones útiles: `--domain`, `--email`, `--https-port`, `--http-port`,
`--port` (frontend loopback), `--backend-port`, `--db-port`,
`--project-name`, `--no-build`, `--yes`. `bash install.sh --help` lista todo.
`--url` es redundante con TLS (se calcula); si se pasa, debe coincidir con el
vhost.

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

- ERP: `https://erp.miempresa.com` (con TLS) o `http://localhost:4300` (directo)
- Health: `https://erp.miempresa.com/health` (o `http://localhost:4300/health`)
- Swagger / `api-json` / `/metrics`: **cerrados en el vhost público**; por
  loopback al backend: `http://127.0.0.1:3200/api`, `/api-json`, `/metrics`
- Empresa de ejemplo: **`default`** (nombre «Empresa Principal»)
- Usuario: **`admin`** / **`admin123`** (credencial de ejemplo)

> **Primer acceso obligatorio en una instalación con `SEED_EXAMPLE=true`.**
> El seed on-premise corre con `NODE_ENV=production`: `admin`, `vendedor1` y
> `vendedor2` nacen con **`mustChangePassword=true`**. El primer login con
> `admin/admin123` **no entra al Dashboard**: la UI abre `/change-password` y el
> backend responde **403 `PASSWORD_CHANGE_REQUIRED`** a todo lo que no esté en
> la lista blanca (`GET /auth/me`, `PATCH /users/me/password`,
> `POST /auth/refresh-token`, `POST /auth/logout`). La contraseña nueva debe
> cumplir la política (mínimo 10 caracteres, 3 de 4 clases, distinta de
> usuario/correo, no común y no igual a la actual). Hasta cambiarla no se puede
> operar. Paso a paso, códigos y bloqueo por cuenta: **§4.2**.
>
> En un stack **ya existente** que se actualiza con `update.sh`, la migración es
> aditiva (`DEFAULT false`): las filas actuales conservan
> `mustChangePassword=false` y `admin/admin123` entra normal; el admin puede
> forzar el cambio a otros usuarios reseteándoles la contraseña (la nueva nace
> temporal) o cambiar la suya desde **Mi perfil**.

**Comprobaciones rápidas** (sustituí `HOST`/puerto):

```bash
# Con TLS (internal: -k si la CA de Caddy no está en el trust store):
curl -ksS --resolve localhost:8443:127.0.0.1 https://localhost:8443/health
curl -ksS --resolve localhost:8443:127.0.0.1 https://localhost:8443/api/tenants/active
curl -sS -i http://localhost:8080/ | head -5                # 301 → https://localhost:8443/
# Modo directo:
curl -fsS http://127.0.0.1:4300/healthz                     # ok
curl -fsS http://127.0.0.1:4300/health                      # {"status":"ok","info":{"prisma":{"status":"up"},...}}
curl -fsS http://127.0.0.1:4300/api/tenants/active          # [{"slug":"default","name":"Empresa Principal",...}]
# Diagnóstico (solo loopback al backend):
curl -fsS http://127.0.0.1:3200/health                      # health directo
curl -o /dev/null -w '%{http_code}\n' http://127.0.0.1:3200/metrics   # 200 (por loopback)
# Estado (con TLS, añadí -f docker-compose.yml -f docker-compose.tls.yml):
docker compose ps                                           # 3 healthy (directo) · 4 healthy (TLS)
docker compose logs --tail=80 backend                       # migraciones + seed + arranque
```

**Fallo típico de la primera instalación:** si el seed o las migraciones fallan,
el backend no llega a escuchar en `:3000`, `docker compose up`/`install.sh`
espera y termina mostrando los logs del backend. El arranque es reintentable:
el contenedor reinicia (`restart: unless-stopped`) y el entrypoint vuelve a
correr migraciones (idempotentes) y el seed (si quedó `in_progress`). Revisá
`docker compose logs backend`.

---

### 4.1 Prueba local con TLS en puertos propios (sin tocar `:4300`)

Para probar TLS/endurecimiento sin afectar un stack que ya corre en 4300 se
levanta otro proyecto Compose (`erp-onprem-tls`) con su `.env` alternativo,
puertos propios y volúmenes propios. `_lib.sh` respeta `ONPREM_ENV_FILE` y los
scripts eligen el overlay según `TLS_MODE`:

```bash
cd deploy/on-premise

# Imágenes finales (etiqueta ERPNET_VERSION del .env, p. ej. .b.4); si ya
# existen, install.sh las reutiliza. Después:
ONPREM_ENV_FILE=.env.tls-local bash install.sh --no-build --yes \
  --tls=internal --domain localhost --https-port 8443 --http-port 8080 \
  --port 4301 --backend-port 3201 --db-port 55433 --project-name erp-onprem-tls

# Navegador real (Playwright, ignoreHTTPSErrors por la CA interna):
node ../../erp-frontend/onprem/e2e-tls.mjs https://localhost:8443 \
     ../../erp-frontend/test-results/onpremise-tls

# Bajar SOLO el stack de prueba (sin -v si querés conservar la base):
ONPREM_ENV_FILE=.env.tls-local docker compose --env-file .env.tls-local \
  -f docker-compose.yml -f docker-compose.tls.yml -p erp-onprem-tls down
```

>`ONPREM_ENV_FILE` es solo para pruebas/aislamiento; en el servidor del cliente
> se usa el `.env` normal. Detalle completo, salidas y capturas en
> [`EVIDENCIA-TLS.md`](EVIDENCIA-TLS.md) y
> [`EVIDENCIA-FINAL-ONPREM.md`](EVIDENCIA-FINAL-ONPREM.md) (cierre con
> credenciales + TLS + actualización + restore).

---

### 4.2 Primer acceso, política de contraseñas y bloqueo por cuenta

**Flujo del primer acceso en una instalación limpia con seed** (medido; ver
`EVIDENCIA-FINAL-ONPREM.md`):

1. `https://<dominio>` → login (empresa «Empresa Principal») → `admin` /
   `admin123`.
2. `POST /auth/login` → **201** con `user.mustChangePassword=true`; la UI navega
   a **`/change-password`** (ruta de nivel superior, fuera del layout). La sesión
   existe, pero cualquier endpoint fuera de la lista blanca (`GET /auth/me`,
   `PATCH /users/me/password`, `POST /auth/refresh-token`, `POST /auth/logout`)
   responde **403 `PASSWORD_CHANGE_REQUIRED`** — incluidos `/settings`,
   `/currencies`, `/items` y `/users/me`.
3. La pantalla pide contraseña actual + nueva + confirmación y muestra los
   requisitos en vivo. Una contraseña débil (p. ej. `corta123`, `abcdefghij`,
   `Password123!`) se rechaza en la UI (error en el campo y botón deshabilitado)
   y también en la API (`400 PASSWORD_POLICY_VIOLATION` con `message` y
   `errors`).
4. Una contraseña válida se guarda con `PATCH /api/users/me/password` → **200**;
   el backend sube `sessionVersion` (revoca la sesión) y baja
   `mustChangePassword=false`. La UI cierra sesión y vuelve a `/login`.
5. Re-login con la contraseña nueva → **201** con `mustChangePassword=false` →
   Dashboard. La contraseña anterior ya responde **401**.
6. La contraseña nueva se puede cambiar después desde **Mi perfil** (misma
   política); un admin puede resetear la de otro usuario (la que fija el admin
   nace temporal: `mustChangePassword=true`).

**Política** (se aplica a **toda contraseña nueva**; **nunca** al login, así que
los hashes viejos `admin123` siguen entrando hasta que se cambian):

| Regla | Detalle |
|---|---|
| Longitud | **10–72** caracteres (72 = límite de bcrypt) |
| Clases | Al menos **3 de 4**: mayúscula, minúscula, número, símbolo |
| Identidad | No igual al usuario, al correo ni a la parte local del correo |
| Comunes | No en la lista corta de contraseñas comunes (`password123!`, `admin123456`, …) |
| Repetición | No igual a la contraseña actual (se compara contra el hash) |

Aplica en: cambio propio (`PATCH /users/me/password`), alta de usuario,
edición/reset del admin (`PATCH /users`), alta de tenant, reset del panel
super-admin y asistente de sucursal. La UI replica las reglas 1–4 en
`src/app/shared/security/password-policy.ts`; la verdad es el backend, que
responde **400 `PASSWORD_POLICY_VIOLATION`** con `message` (primera violación) y
`errors` (todas). La contraseña de ejemplo (`admin123`) queda por debajo de la
política: por eso el primer acceso obliga a cambiarla.

**Bloqueo por cuenta (`ACCOUNT_LOCKED`, 423):** **10 fallos de login
consecutivos** para el mismo usuario+tenant bloquean la cuenta **15 minutos**. El
10.º fallo y cualquier intento posterior (incluso con la contraseña correcta)
responden **423** con `code: "ACCOUNT_LOCKED"`, `retryAfterSeconds` y
`lockedUntil`. El contador se limpia al entrar bien, al cambiar la contraseña o
con un reset del super-admin; un bloqueo vencido reinicia el contador. Un reset
del admin (`PATCH /users`) fija la contraseña temporal pero **no** levanta un
bloqueo vigente: esperar los 15 min. Para desbloquear antes (diagnóstico en el
host, no sustituye el reset):

```bash
$DC exec db psql -U erp -d erp_onprem -c \
  "UPDATE \"User\" SET \"failedLoginAttempts\"=0, \"lockedUntil\"=NULL WHERE username='admin';"
```

**Dos capas distintas:** el límite del login es **5 intentos/minuto por IP real
del cliente** (429; §6.8) y frena la fuerza bruta distribuida; el bloqueo por
cuenta (423, 10 fallos, 15 min) frena la adivinanza de una cuenta concreta desde
cualquier IP. La consola super-admin (que sí limpia el bloqueo en su reset) está
deshabilitada por defecto en on-premise (§7).

**¿Admin olvidado?** En on-premise no hay consola super-admin por defecto y el
único admin del seed no tiene otro que lo resetee. Si se pierde su contraseña:
restaurar el dump previo al cambio (`restore.sh --file …`) o fijar un hash
bcrypt nuevo en la base (emergencia; mismo generador de §7):

```bash
HASH=$(docker compose run --rm --no-deps backend \
  node -e "console.log(require('bcryptjs').hashSync(process.argv[1], 10))" 'NUEVA_CLAVE_FUERTE')
$DC exec db psql -U erp -d erp_onprem -c \
  "UPDATE \"User\" SET password='$HASH', \"mustChangePassword\"=true, \"failedLoginAttempts\"=0, \"lockedUntil\"=NULL WHERE username='admin';"
```

La clave fijada así es temporal: el siguiente login exige cambiarla por una que
cumpla la política.

**Desarrollo/test:** con `NODE_ENV != production` el seed deja el flag en
`false` (los arneses y `db:recreate` siguen entrando con `admin/admin123` sin
bypass en el producto). `SEED_MUST_CHANGE_PASSWORD=true|false` fuerza el criterio
para pruebas o instalaciones concretas; **no** usar `false` en producción
on-premise.

**Verificación medida del flujo completo** (débil→fuerte→re-login→FVE-1→PDF, con
0 errores de consola, 0 `http://` y 0 CSP), del bloqueo (423), del rate-limit por
IP y del update/restore con TLS: [`EVIDENCIA-FINAL-ONPREM.md`](EVIDENCIA-FINAL-ONPREM.md).

---

## 5. Windows (desarrollo / pruebas)

El servidor del cliente debe ser Linux. Para probar el paquete en un Windows
con Docker Desktop se usa **Git Bash** (viene con Git for Windows) y el
envoltorio `install.ps1`, que ejecuta el mismo `install.sh`:

```powershell
cd deploy\on-premise
# Modo directo (puertos 4300/3200/55432):
powershell -ExecutionPolicy Bypass -File .\install.ps1 -Url http://localhost:4300 -Yes
# TLS local con CA interna (puertos 443/80 o los que pases):
powershell -ExecutionPolicy Bypass -File .\install.ps1 -EnableTls -Domain localhost -Yes
# TLS con dominio real:
powershell -ExecutionPolicy Bypass -File .\install.ps1 -Tls acme `
  -Domain erp.miempresa.com -Email ops@miempresa.com -Yes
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
>
> **Límite medido en Docker Desktop:** los clientes del host llegan a Caddy
> con la IP del gateway de Docker (p. ej. `172.22.0.1`), así que el límite de
> login por IP agrupa a todos los navegadores del host. En Linux (destino del
> cliente) Docker conserva la IP del cliente; la resolución de IP real se
> verificó con dos contenedores de la red (`EVIDENCIA-TLS.md` §9). No es un
> defecto del paquete en Linux; es una limitación de Docker Desktop.
>
> **Permisos de `.env`:** Git Bash sobre NTFS no refleja `chmod 600` (`ls -l`
> muestra `644`); el script lo intenta y no avisa en MINGW/MSYS. En el servidor
> Linux aplica el `600`; no uses un `.env` con permisos abiertos.

---

## 6. TLS y reverse proxy (obligatorio para producción)

### 6.1 Por qué y qué incluye el paquete

El backend, en `NODE_ENV=production`, emite las cookies de sesión con
`Secure; SameSite=None`. En `http://localhost` Chrome acepta cookies `Secure`
(por eso la prueba local directa funciona), pero **un navegador en
`http://192.168.x.x` no las aceptará** y **HSTS se ignora sobre HTTP**. La app
tiene un respaldo (JWT en `sessionStorage` + `Authorization: Bearer`), así que
puede operar sin cookies, pero **no es la configuración prevista**: se pierde
la cookie HttpOnly, el `XSRF-TOKEN` no viaja y la sesión no sobrevive igual.
**Para usuarios reales, publicá el ERP por HTTPS.**

El paquete **sí incluye TLS** (lote 2026-12-14): Caddy como reverse proxy en un
overlay Compose, delante del nginx del frontend. No hace falta instalar certbot
ni un proxy en el host.

| | `TLS_MODE=off` | `TLS_MODE=internal` | `TLS_MODE=acme` |
|---|---|---|---|
| Certificado | — | CA propia de Caddy (`tls internal`) | ACME automático (Let's Encrypt / ZeroSSL) |
| Para | pruebas / reverse proxy externo | localhost, IP o LAN sin dominio público | dominio real con DNS y 80/443 públicos |
| Publica | frontend `0.0.0.0:4300` | Caddy `TLS_HTTPS_PORT` + `TLS_HTTP_PORT` | Caddy 443 + 80 |
| Clientes | — | confiar en la CA de Caddy (o aceptar aviso) | confían sin acción (CA pública) |

En ambos modos TLS: **redirect 301 HTTP→HTTPS**, **HSTS**, **CSP**,
**Permissions-Policy**, `X-Content-Type-Options`, `X-Frame-Options`,
`Referrer-Policy`, `server_tokens off` / sin cabecera `Server`, backend no root,
frontend/backend/db solo en loopback y `/metrics`/`/api-docs`/`/api-json`
cerrados en el vhost público. Verificado en local en `EVIDENCIA-TLS.md`.

### 6.2 Modo `internal` (CA propia de Caddy; local / IP / LAN)

```bash
bash install.sh --tls=internal --domain localhost
# o: --tls=internal --domain 192.168.1.50  (IP fija del servidor en la LAN)
```

- Caddy genera su propia **CA raíz** ("Caddy Local Authority") y un intermedio;
  firma el certificado del vhost con `PUBLIC_DOMAIN` como SAN. La CA raíz y las
  claves viven en el volumen **`erp-onprem_caddy_data`**
  (`/data/caddy/pki/authorities/local/root.crt` dentro del contenedor). El
  certificado hoja de Caddy es de vida corta (**12 h** medido) y **Caddy lo
  renueva solo**; la raíz dura 10 años.
- **Los clientes deben confiar en la CA raíz** (o aceptar el aviso del
  navegador). Exportala y distribúila por un canal seguro:

  ```bash
  # Con los scripts/compose del paquete (overlay TLS):
  docker compose -f docker-compose.yml -f docker-compose.tls.yml \
    cp caddy:/data/caddy/pki/authorities/local/root.crt ./caddy-root.crt
  # o directo por contenedor:
  docker cp erp-onprem-caddy-1:/data/caddy/pki/authorities/local/root.crt ./caddy-root.crt
  ```

  - **Linux (cliente):** `sudo cp caddy-root.crt /usr/local/share/ca-certificates/erp-caddy-root.crt
    && sudo update-ca-certificates` (y reiniciar el navegador; Chromium/Firefox
    pueden tener su propio trust store).
  - **Windows/macOS:** importar el `.crt` como Autoridad de certificación raíz
    de confianza (Certificados → Entidades de certificación raíz de confianza).
  - **Sin confiar en la CA:** el navegador muestra aviso; en pruebas
    automatizadas se usa `ignoreHTTPSErrors: true` (`onprem/e2e-tls.mjs`).
- No abrir 80/443 a Internet en este modo; el certificado es privado.
- **No borres `erp-onprem_caddy_data`** si los clientes ya confían en la CA: si
  se pierde, se genera otra raíz y hay que volver a distribuirla. Hacé copia de
  respaldo del volumen/`root.crt` (no lo incluye `backup.sh`, que solo respalda
  PostgreSQL).
- Verificación de la cadena con OpenSSL (en Git Bash/Windows `curl` usa
  Schannel y puede fallar por revocación con una CA interna):

  ```bash
  openssl s_client -connect localhost:8443 -servername localhost \
    -CAfile caddy-root.crt -verify_return_error </dev/null 2>&1 | grep 'Verify return code'
  ```

### 6.3 Modo `acme` (dominio real; certificado automático)

```bash
bash install.sh --tls=acme --domain erp.miempresa.com --email ops@miempresa.com
```

Requisitos:

- DNS `A`/`AAAA` de `PUBLIC_DOMAIN` apuntando al servidor;
- puertos **80 y 443** accesibles desde Internet (o NAT externo que reenvíe
  80→80 y 443→443 del host). En este modo `validate_env` exige
  `TLS_HTTP_PORT=80` y `TLS_HTTPS_PORT=443`;
- `TLS_EMAIL` con un correo válido (cuenta ACME; para avisos de caducidad).

Caddy obtiene y renueva el certificado **automáticamente** con los challenges
HTTP-01 (puerto 80) y TLS-ALPN-01 (puerto 443); por defecto usa **Let's Encrypt
y, si falla, ZeroSSL** como respaldo. No usa DNS-01 (un comodín `*.dominio`
requeriría un build de Caddy con plugin DNS; no soportado en este paquete).
Certificado, claves y cuenta ACME se guardan en `erp-onprem_caddy_data`: un
`update.sh` o `docker compose down` (sin `-v`) no obliga a reemitir. Caddy
reintenta con backoff si la emisión falla; mirá `logs caddy` y el estado
`healthy` del contenedor. La renovación se hace sola (Caddy renueva con ~30 días
de margen); no hay cron ni certbot.

> `acme` se validó en configuración (`caddy adapt`/`validate`, emisor ACME
> Let's Encrypt + ZeroSSL) pero **no se probó una emisión real** en este lote:
> el entorno local no tiene dominio público ni 80/443 expuestos a Internet.
> Para el primer despliegue real, seguí el ensayo de §13 y mirá `logs caddy`
> hasta ver `certificate obtained successfully`; si querés evitar cuotas de
> Let's Encrypt en pruebas, apuntá `acme_ca` a su staging (ver
> `caddy/Caddyfile.acme` y documentación de Caddy) y luego volvé a producción.

### 6.4 Puertos, redirect y único punto público

- `.env`: `TLS_HTTPS_PORT` (443 en producción; en pruebas locales 8443) y
  `TLS_HTTP_PORT` (80 en producción; 8080 en pruebas). `TLS_BIND=0.0.0.0` (o
  `127.0.0.1` si delante hay otro proxy).
- Caddy escucha por dentro en `80` y en `TLS_HTTPS_PORT`; el redirect se
  declara explícitamente en `Caddyfile.*` (`auto_https disable_redirects`) para
  que conserve el puerto en local (`https://localhost:8443/...`) y en
  producción no lo muestre cuando es 443 (`https://erp.miempresa.com/...`).
  Conserva ruta y query; responde **301**.
- `FRONTEND_URL` se calcula: `https://<PUBLIC_DOMAIN>` si el puerto es 443, o
  `https://<PUBLIC_DOMAIN>:<TLS_HTTPS_PORT>` si no. Debe coincidir con el origen
  del navegador (CORS); `validate_env` falla si no.
- Con TLS, `install.sh` fija `FRONTEND_BIND=127.0.0.1` y `validate_env` lo
  exige: **el nginx interno no se publica**; el único puerto público es Caddy.
  Backend (`127.0.0.1:3200`) y PostgreSQL (`127.0.0.1:55432`) siguen en loopback.
- Firewall: abrir **solo** `80/443` (o los puertos TLS configurados); no abrir
  4300/3200/55432.

### 6.5 Si el cliente ya tiene su propio reverse proxy (TLS externo)

Podés dejar `TLS_MODE=off` y poner el proxy del cliente delante de
`127.0.0.1:4300`:

```ini
FRONTEND_URL=https://erp.miempresa.com   # origen exacto; sin barra final
FRONTEND_BIND=127.0.0.1                  # el 4300 ya no se expone a la LAN
```

y aplicar con `bash update.sh` (sin overlay). El proxy externo debe:

- terminar TLS con un certificado válido y redirigir HTTP→HTTPS;
- reenviar `X-Forwarded-For` y **`X-Forwarded-Proto: https`** (con eso nginx
  emite HSTS) al `127.0.0.1:4300`;
- si corre en otro contenedor/red, definir `ONPREM_TRUSTED_PROXY_CIDR` en
  `.env` con el CIDR desde el que llega (si no, nginx no confía en su XFF y el
  límite de login sería global);
- permitir que el navegador tenga el origen exacto de `FRONTEND_URL`.

Las cabeceras de seguridad (CSP, Permissions-Policy, X-*, Referrer-Policy) las
sigue emitiendo el nginx interno; HSTS se emite cuando el proxy envía
`X-Forwarded-Proto: https`. **Esta variante no se probó en este lote** (sí el
overlay TLS incluido).

### 6.6 Cabeceras de seguridad y CSP (compatibilidad con Angular)

Las emite `onprem/security-headers.conf`, incluido por `onprem/nginx.conf` en
todo el vhost y en el location de estáticos. Caddy no las duplica: `-Server`
quita la cabecera `Server` y el resto pasa tal cual desde nginx.

| Cabecera | Valor | Nota |
|---|---|---|
| `Strict-Transport-Security` | `max-age=31536000; includeSubDomains` | solo si la petición entró por HTTPS (`$scheme=https` o `X-Forwarded-Proto: https`); en HTTP plano no se anuncia |
| `Content-Security-Policy` | ver abajo | en todas las respuestas (HTML, estáticos y API) |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=(), payment=(), usb=()` | capacidades que el ERP no usa |
| `X-Content-Type-Options` | `nosniff` | |
| `X-Frame-Options` | `DENY` | + `frame-ancestors 'none'` en CSP |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | |
| `Server` | eliminada | `server_tokens off` + `-Server` en Caddy |

CSP aplicada:

```
default-src 'self';
script-src 'self' 'unsafe-inline';
style-src 'self' 'unsafe-inline';
img-src 'self' data: blob: https:;
font-src 'self' data:;
connect-src 'self' https://*.r2.cloudflarestorage.com;
object-src 'none'; base-uri 'self'; form-action 'self';
frame-ancestors 'none'; worker-src 'self' blob:; manifest-src 'self'
```

**Por qué es compatible con la app (0 errores de consola medidos):**

- Se toma como base la CSP del SSR (`src/server.ts`): `script-src 'self'
  'unsafe-inline'` y `style-src 'self' 'unsafe-inline'`.
- El build CSR de Angular trae un `<style>` crítico y un `<script>` inline de
  **beasties** en `index.csr.html`, y Angular inyecta estilos de componente en
  runtime: sin `'unsafe-inline'` en style/script la app no pinta. Es el mismo
  trade-off declarado del SSR; migrar a hashes/nonce es mejora futura.
- `img-src https:` + `data:` + `blob:` cubre logos de empresa/marca, imágenes
  de R2 (`R2_PUBLIC_BASE`) y previsualizaciones locales. `blob:` también cubre
  las descargas CSV/PDF (`URL.createObjectURL` + `window.open`/ancla).
- `connect-src` permite `'self'` (API relativa `/api`) y
  `https://*.r2.cloudflarestorage.com`: la subida de imágenes del artículo y
  de la biblioteca hace `PUT` directo del navegador a la URL firmada de R2
  (`src/app/shared/utils/upload-to-storage.util.ts`). Si R2 está apagado, no
  se usa; si en el futuro se usa otro host de subida, agregalo a `connect-src`.
- `frame-ancestors 'none'` + `X-Frame-Options: DENY` impiden embeber el ERP;
  la app no usa iframes. `object-src 'none'` bloquea plugins.
- Sin `'unsafe-eval'`: Angular AOT y el bundle no lo necesitan (verificado en
  la prueba de navegador con 0 errores).
- La verificación real está en `EVIDENCIA-TLS.md` §11: login, listados, ficha,
  alta de factura y una operación por API con **0 errores de consola / 0
  `pageerror` / 0 peticiones `http://`**.

### 6.7 Diagnóstico cerrado en el vhost público (decisión)

El backend expone `/metrics` (prom-client) **sin autenticación**, y
`/api-docs` + `/api-json` publican Swagger/spec. En on-premise **no se
publican** a través de nginx/Caddy: devuelven **404** en el vhost público,
tanto las rutas directas (`/metrics`, `/api-docs`, `/api-json`, `/api-yaml`)
como **los alias bajo `/api/`** (`/api/metrics`, `/api/api-json`,
`/api/api-yaml`, `/api/api-docs`, `/api/api`). El bloqueo está en
`onprem/nginx.conf`:

```nginx
location ~* ^/(?:metrics|api-docs|api-json|api-yaml)(?:/|$){ return 404; }
location ~* ^/api/(?:metrics|api-docs|api-json|api-yaml|api)(?:/|$){ return 404; }
```

Las regex se evalúan **antes** de `location /api/`, así que el 404 sale de
nginx **sin llegar al backend** (no lleva `X-Request-Id`), y el `~*` cubre
mayúsculas. Se comprobó que las rutas legítimas que empiezan igual
(`/api/api-keys`, `/api/metrics-report`, etc.) **no** se bloquean. Nota: el
backend (Express) enruta sin distinguir mayúsculas, así que `/api/METRICS`
también quedaba expuesto; `~*` lo cierra. El bloqueo anterior
(`^/(?:metrics|api-docs|api-json)`) no cubría los alias porque `location /api/`
quita el prefijo y reenvía al backend; se corrigió el 2026-12-16 (`9c5f4cc6`).

Se consultan **solo por loopback al backend** (publicado en `127.0.0.1:3200`):

```bash
curl -fsS http://127.0.0.1:3200/metrics | head
curl -fsS http://127.0.0.1:3200/api-json | head -c 300
# Swagger UI: http://127.0.0.1:3200/api  (desde el propio servidor o túnel SSH)
```

Motivo: `/metrics` puede revelar rutas/volúmenes internos y `/api-docs` la
superficie completa de la API; no los usa la aplicación. Si un cliente
necesitara Swagger en el vhost público, se puede reabrir quitando ese
`location` de `onprem/nginx.conf` y reconstruyendo el frontend; no es la
configuración por defecto ni recomendada. `/health` y `/healthz` sí siguen
públicos para monitorización (sin datos sensibles).

### 6.8 IP real y límite de login por cliente (realip)

Con Caddy→nginx→backend hay dos proxies. `TRUST_PROXY` del backend solo admite
`1`/`true` (`app.set('trust proxy', 1)`), así que el backend confía en **un
salto** y espera que nginx le entregue la IP real en `X-Forwarded-For`:

1. Caddy añade `X-Forwarded-For` con la IP del cliente (la última entrada es la
   real; una cabecera falsificada por el cliente queda a la izquierda).
2. nginx confía en `X-Forwarded-For` **solo si la conexión viene de
   `ONPREM_TRUSTED_PROXY_CIDR`** (172.16.0.0/12 con el overlay; 127.0.0.1/32 en
   modo directo = no confía en nadie). `real_ip_recursive off` toma la última
   IP de la cabecera. Luego reenvía `$remote_addr` como `X-Forwarded-For`
   (sin `$proxy_add_x_forwarded_for`).
3. El backend con `TRUST_PROXY=true` toma esa IP: el límite de login (5/min) y
   los endpoints públicos se cuentan **por cliente**.

Verificado con dos contenedores con IP distinta en la red del stack: A hizo
5×401 y el 6.º fue 429; B (simultáneo, otra IP) recibió 401. Detalle en
`EVIDENCIA-TLS.md` §9. Si tu red Docker no está en `172.16.0.0/12`, definí
`ONPREM_TRUSTED_PROXY_CIDR` en `.env` con el CIDR real (`docker network inspect
erp-onprem_erp-net --format '{{json .IPAM.Config}}'`). En **Docker Desktop**,
los clientes del host llegan con la IP del gateway (todos comparten IP); en
Linux se conserva la IP real del cliente.

### 6.9 Renovación, respaldo y actualización de Caddy

- **ACME:** Caddy renueva automáticamente (con ~30 días de margen); no hay
  cron. El estado vive en `erp-onprem_caddy_data`; `docker compose down` (sin
  `-v`) lo conserva. Si el volumen se pierde, Caddy reemite (sujeto a cuotas
  del CA; respaldar el volumen o el directorio `/data` es buena práctica).
- **Internal:** el certificado hoja (12 h) se renueva solo; la CA raíz vive en
  el mismo volumen y dura 10 años. Si se pierde, hay que re-distribuir la nueva
  raíz a los clientes.
- **Imagen de Caddy:** pineada en `CADDY_IMAGE` (por defecto
  `caddy:2.10-alpine`); `bash update.sh --pull` refresca también las imágenes
  base (node/nginx/postgres/caddy) y recrea Caddy si cambió.
- `backup.sh` respalda **solo PostgreSQL**; no incluye `.env` ni
  `caddy_data`. Guardá `.env` y (si usás `internal`) la CA raíz/volumen en el
  gestor de respaldos del cliente.
- Al desactivar TLS (`TLS_MODE=off` + `bash update.sh`), `update.sh` quita
  `caddy` con `--remove-orphans`; `caddy_data` queda en el host (no se borra).
  Recordá volver `FRONTEND_BIND=0.0.0.0` y `FRONTEND_URL` si pasás a modo
  directo (o usar `install.sh --tls=off`).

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

Con TLS activo, los scripts ya añaden el overlay; para un comando manual usá
`docker compose -f docker-compose.yml -f docker-compose.tls.yml run --rm --no-deps backend …`.

Vacío = login super-admin deshabilitado (el resto del ERP funciona normal). No
se configura por defecto.

---

## 8. Operación diaria

Los scripts (`install.sh`, `update.sh`, `backup.sh`, `restore.sh`) eligen solos
el overlay TLS según `TLS_MODE`. Para comandos manuales, definí:

```bash
cd /opt/erp_suite/deploy/on-premise
DC="docker compose"                                   # TLS_MODE=off
DC="docker compose -f docker-compose.yml -f docker-compose.tls.yml"   # TLS_MODE=internal|acme

$DC ps                                  # estado + health (3 directo · 4 con caddy)
$DC logs -f backend                     # logs en vivo (o --tail=200)
$DC logs --tail=100 frontend
$DC logs --tail=100 caddy               # emisión/renovación TLS, errores ACME
$DC restart backend                     # reinicio sin perder datos
$DC down                                # parar (los volúmenes SE CONSERVAN)
$DC up -d                               # volver a levantar
$DC stop frontend                       # mantenimiento (la API sigue viva)
```

- **No uses `docker compose down -v`** (ni con overlay): borra
  `erp-onprem_pgdata` (pérdida total de datos) y, con TLS, también
  `erp-onprem_caddy_data` (CA/certificados/cuenta ACME). Tampoco borres esos
  volúmenes a mano.
- **Reinicio del host**: los contenedores tienen `restart: unless-stopped` y
  Docker arranca con el sistema; comprobá `docker compose ps` y `/health`.
- **Health**: `GET /health` (por HTTPS con TLS: `https://<dominio>/health`, o
  `127.0.0.1:3200` en loopback) debe devolver `status: ok` con `prisma: up`.
  `/health/live` solo dice si el proceso vive. `/healthz` es de nginx.
- **Certificado (internal):** exportá la CA raíz y distribuirla (§6.2). Si los
  clientes ven aviso de certificado, revisá que el dominio/IP esté en
  `PUBLIC_DOMAIN` y que la CA esté en su trust store.
- **Certificado (acme):** `$DC logs caddy | grep -i -E 'certificate|acme|error'`;
  `$DC ps` debe mostrar `caddy` healthy. Renovación automática; no hay cron.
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
- **Tampoco incluye `caddy_data`** (CA/certificados/cuenta ACME): con TLS,
  respaldá `.env` y, si usás `internal`, la CA raíz/volumen por separado
  (§6.2/§6.9). `backup.sh` funciona igual con el overlay TLS: usa el mismo
  servicio `db` y la misma base.
- **El dump NO va cifrado.** Es una limitación declarada (no se implementó
  cifrado con `age`/`gpg` en este lote). Si el cliente lo exige, cifrá la copia
  **offsite** en el pipeline de operación (p. ej. `age -r <clave> dump` o
  `gpg --encrypt`) y guardá la clave fuera del servidor; no subas dumps a
  servicios públicos. La copia offsite es obligatoria de todos modos.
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
migraciones idempotentes (el seed **no** se repite) → health (y verificación
TLS si `TLS_MODE` está activo) → compara conteos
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
   la anterior se conserva para rollback. Con TLS no hay que tocar
   `TLS_MODE`/`PUBLIC_DOMAIN`: `update.sh` añade el overlay según `.env` y
   recrea Caddy solo si cambió su configuración/imagen; `caddy_data` se
   conserva (no se reemite el certificado por un update).
3. Ejecutá:

   ```bash
   bash update.sh            # backup pre-update + build + up -d + migraciones + health (+ TLS)
   bash update.sh --skip-backup   # solo si acabás de respaldar
   bash update.sh --pull          # además refresca imágenes base (node/nginx/postgres/caddy)
   ```

`update.sh` imprime los conteos de tablas clave antes/después. Las migraciones
(`prisma migrate deploy`) y los SQL manuales son idempotentes; **el seed no se
repite** (marcador `_onprem_state`), así que los documentos del cliente quedan.
Con TLS verifica además HTTPS, redirect, HSTS/CSP/Permissions-Policy y
cabeceras tras recrear el stack (medido en `EVIDENCIA-TLS.md` §12).

**Ventana de indisponibilidad:** `up -d` recrea backend/frontend; dura unos
segundos a decenas de segundos (más lo que tarde la migración). Hacelo en
horario de baja actividad.

### 10.2 Rollback

- **Solo aplicación (sin cambios de esquema incompatibles):** volvé a la
  etiqueta anterior en `.env` (`ERPNET_VERSION=<anterior>`) y corré
  `docker compose up -d` **sin `--build`** (con `-f docker-compose.yml -f
  docker-compose.tls.yml` si hay TLS): usa la imagen anterior que quedó en el
  host. Si el esquema ya migró, puede no ser compatible hacia atrás. Para
  revertir solo Caddy, `CADDY_IMAGE` permite fijar la etiqueta anterior.
- **Con datos/esquema:** restaurá el dump `pre-update` que hizo `update.sh`:
  `bash restore.sh --file backups/erp-onprem-...-pre-update.dump --yes` y
  volvé a la versión anterior de imágenes/código.
- `caddy_data` no se toca en un rollback (salvo `down -v`, que no se usa).
- Guardá el `ERPNET_VERSION` anterior y los dumps `pre-update` hasta validar la
  nueva versión.

---

## 11. Solución de problemas

`DC` = `docker compose` (sin TLS) o `docker compose -f docker-compose.yml -f
docker-compose.tls.yml` (con TLS). En TLS, los logs de Caddy suelen decir la
causa exacta: `$DC logs --tail=120 caddy`.

| Síntoma | Causa probable | Qué hacer |
|---|---|---|
| `install.sh` se queda esperando health | seed/migración falló o tarda | `docker compose logs --tail=120 backend`; corregir y `bash install.sh` / `docker compose up -d` |
| `502` en `/api/...` | backend caído o nginx con IP vieja | `docker compose ps`; `docker compose logs backend`; nginx resuelve `backend` por DNS de Docker, pero si recreaste el backend a mano: `docker compose restart frontend` |
| `502` a través de Caddy (HTTPS) | frontend/backend caídos o Caddy sin upstream | `$DC ps`; `$DC logs caddy backend frontend`; `curl -ksS https://dominio/healthz` |
| Aviso de certificado en `internal` (`ERR_CERT_AUTHORITY_INVALID`) | la CA raíz de Caddy no está en el trust store del cliente | exportar `root.crt` (§6.2) e importarlo; comprobar que el navegador usa ese store; `PUBLIC_DOMAIN` debe coincidir con el host/IP que se abre |
| Caddy `unhealthy` / no hay HTTPS en `acme` | DNS no apunta al servidor, 80/443 no accesibles, email inválido o cuota ACME | `$DC logs caddy` (buscar `acme`/`error`); `dig +short erp.miempresa.com`; probar `curl -I http://erp.miempresa.com`; abrir 80/443; Caddy reintenta solo |
| El redirect va a un puerto equivocado | `TLS_HTTPS_PORT`/`PUBLIC_DOMAIN` incoherentes | en `internal` el redirect usa `https://dominio:TLS_HTTPS_PORT`; en `acme` exige 443/80; `FRONTEND_URL` debe ser el origen exacto (lo valida `validate_env`) |
| `validate_env` falla al editar `.env` | `TLS_MODE` sin `PUBLIC_DOMAIN`/`TLS_EMAIL`, puertos incoherentes, `FRONTEND_URL` distinta o `FRONTEND_BIND` expuesto | leer el mensaje (dice el valor esperado); usar `install.sh --tls=…` o corregir `.env`; `FRONTEND_BIND=127.0.0.1` en TLS |
| Login 429 | 5 intentos/min por IP | esperar ~1 min; con TLS verificar `realip`: `ONPREM_TRUSTED_PROXY_CIDR` debe cubrir la red Docker (por defecto 172.16.0.0/12); en Docker Desktop los clientes del host comparten IP de gateway (limitación de Docker Desktop, no de Linux) |
| Login no persiste / cookie rechazada | acceso por `http://IP` (no localhost) sin TLS | publicar por HTTPS (§6) o probar en `http://localhost:4300` |
| `No se pudo cargar la lista de empresas` | backend no responde / `/api/tenants/active` falla | `curl -ksS https://dominio/api/tenants/active` (TLS) o `curl http://127.0.0.1:4300/api/tenants/active`; logs del backend |
| `/metrics`, `/api-docs` o `/api-json` dan 404 en el vhost público | **es intencional** (diagnóstico cerrado) | consultarlos por loopback: `http://127.0.0.1:3200/metrics`, `/api`, `/api-json`; si hay que reabrirlos, editar `onprem/nginx.conf` y reconstruir (no recomendado) |
| `permission denied` en `install.sh` | falta bit de ejecución | usar `bash install.sh` (no `./install.sh`) |
| `docker compose` dice puerto ocupado | 80/443 (o 4300/3200/55432) usados | en `internal` cambiar `TLS_HTTP_PORT`/`TLS_HTTPS_PORT` (p. ej. 8080/8443) y `bash update.sh`; en `acme` 80/443 son obligatorios (liberarlos o usar `internal`/proxy externo); en directo cambiar `FRONTEND_PORT`/`BACKEND_PORT`/`DB_PORT` |
| `pg_dump`/`restore` no encuentra la base | stack parado | `$DC up -d`; `bash backup.sh` exige `db` corriendo |
| El seed no aparece en una base existente | `_onprem_state` o empresas ya presentes | normal: no se re-siembra para no borrar datos; consultá `node /app/onprem/onprem-state.cjs status` dentro del backend o `SELECT * FROM "_onprem_state"` |
| Disco lleno | dumps/logs/imágenes | `docker system df`, revisar `backups/`, ajustar `BACKUP_KEEP` |
| La app funciona por `127.0.0.1:4300` pero no por HTTPS | `FRONTEND_URL`/CORS o Caddy caído | usar la URL pública (`https://dominio`) en el navegador; `$DC ps`; revisar `logs caddy` |

---

## 12. Seguridad y secretos

- `.env` contiene `POSTGRES_PASSWORD`, `JWT_SECRET` y (si se usa) el hash
  super-admin. Está en `.gitignore`; `install.sh` lo deja en **`600`** (y avisa
  si estaba más abierto); **no** se versiona ni se envía por chat. Respaldalo
  en un gestor de contraseñas.
- **Secretos generados/validados:** `POSTGRES_PASSWORD` 64 hex y `JWT_SECRET`
  96 hex (≥ 48) si faltan o son de ejemplo; `validate_env` rechaza placeholders,
  `JWT_SECRET` corto, contraseña de DB con caracteres fuera de
  `[A-Za-z0-9_-]{24,}` y `SUPERADMIN_PASSWORD_HASH` que no sea un hash bcrypt.
  Los secretos nunca se imprimen en la salida de los scripts.
- **Superadmin deshabilitado por defecto** (`SUPERADMIN_PASSWORD_HASH=` vacío);
  el login super-admin no se usa en on-premise.
- **Credenciales del seed:** en producción (`NODE_ENV=production`, como corre
  el stack on-premise) el seed crea `admin`, `vendedor1` y `vendedor2` con
  `mustChangePassword=true`: el primer login con `admin/admin123` obliga a
  cambiar la contraseña (política: mínimo 10, 3 de 4 clases, no
  usuario/correo/común/anterior) antes de operar; la API bloquea el resto con
  **403 `PASSWORD_CHANGE_REQUIRED`**. En un stack existente actualizado con
  `update.sh` las filas conservan `false` y `admin123` entra normal. Bloqueo por
  cuenta: 10 fallos → **423** 15 min; rate limit de login: 5/min por IP real.
  Detalle en §4.2. El usuario `admin` del seed es `ADMIN` con `*:*`; usá cuentas
  nominales para el día a día.
- **TLS obligatorio para usuarios reales** (§6): Caddy con ACME o CA interna,
  redirect 301, HSTS, CSP, Permissions-Policy, `server_tokens off` y sin
  cabecera `Server`. En modo TLS el **único puerto público es Caddy**; frontend
  (nginx) queda en `127.0.0.1`, backend en `127.0.0.1:3200` y PostgreSQL en
  `127.0.0.1:55432`. Firewall cerrado salvo 80/443 (o los puertos TLS).
- **Diagnóstico cerrado:** `/metrics`, `/api-docs` y `/api-json` devuelven 404
  en el vhost público (solo loopback al backend). Decisión y alternativa: §6.7.
- **Backend no root:** corre como `node` (1000:1000); `BACKEND_USER=0:0` solo si
  una versión futura lo necesita (documentado en `.env.example`).
- **Límite por IP real:** nginx `realip` + `ONPREM_TRUSTED_PROXY_CIDR` + backend
  `TRUST_PROXY=true` (§6.8); verificado con dos contenedores.
- **Trade-offs declarados de la CSP:** `'unsafe-inline'` en script/style (build
  CSR de Angular + beasties), `img-src https:` y `connect-src` a
  `*.r2.cloudflarestorage.com` (R2 opcional). Migrar a nonce/hash queda como
  mejora futura; no se añadió `'unsafe-eval'`.
- **Dump sin cifrar:** `backup.sh` no cifra; cifrar la copia offsite en el
  pipeline de operación (declarado en §9 y §14).
- Endurecimiento del host (fuera del alcance del paquete): actualizaciones del
  SO, SSH por clave y sin root, fail2ban, backups offsite cifrados, monitoreo,
  acceso físico, política de parches de imágenes Docker (`update.sh --pull`).
- La consola super-admin no se usa en on-premise; no la expongas sin necesidad.

---

## 13. Checklist de puesta en producción

- [ ] Servidor Linux con Docker + Compose v2; 4+ GB RAM y 20+ GB libres.
- [ ] DNS `erp.miempresa.com` apuntando al servidor; **80/443 accesibles** (para `acme`) o decisión de usar `internal`/proxy externo (§6).
- [ ] Modo TLS elegido: `bash install.sh --tls=acme --domain erp.miempresa.com --email ops@miempresa.com` (o `--tls=internal --domain <host/IP>`).
- [ ] Salida de `install.sh` con health OK, **TLS verificado** (HTTPS, redirect 301, HSTS/CSP/Permissions-Policy) y `default` visible (si seed).
- [ ] `internal`: CA raíz exportada y **distribuida** a los clientes (§6.2); `acme`: `logs caddy` con `certificate obtained successfully`.
- [ ] `.env` en `600`, secretos fuertes, `SUPERADMIN_PASSWORD_HASH=` vacío (o hash bcrypt a conciencia), `FRONTEND_BIND=127.0.0.1` (lo fija `install.sh`).
- [ ] Login real por HTTPS con `admin/admin123` (instalación limpia): la UI lleva a `/change-password`; contraseña débil rechazada; contraseña fuerte aceptada; re-login con la nueva → Dashboard; la anterior da 401; cookies `Secure; HttpOnly; SameSite=None` visibles en DevTools; 0 errores de consola.
- [ ] Empresa de ejemplo revisada/renombrada o `SEED_EXAMPLE=false` en una
      instalación limpia para datos reales (decidir antes de instalar).
- [ ] `/metrics`, `/api-docs` y `/api-json` dan **404** por HTTPS; por loopback al backend dan 200.
- [ ] Backup manual ejecutado (`bash backup.sh`) + copia **offsite** verificada.
- [ ] **Ensayo de restore** hecho y cron diario configurado.
- [ ] Firewall: solo 80/443 (o `TLS_HTTP_PORT`/`TLS_HTTPS_PORT`) expuesto; 4300/3200/55432 cerrados.
- [ ] Reinicio del servidor probado: el stack vuelve solo y `/health` da OK.
- [ ] `update.sh` probado en un entorno de staging o con backup reciente.
- [ ] `caddy_data` y `.env` incluidos en el respaldo/gestor del cliente (no los cubre `backup.sh`).
- [ ] Responsable del cliente informado: qué es un backup, dónde vive y a
      quién avisar.

---

## 14. Limitaciones declaradas (lo que queda para el servidor del cliente)

- **TLS incluido, con alcance medido:** `internal` (CA propia) se probó de
  punta a punta en local (HTTPS 8443 + redirect 8080, cert, cabeceras,
  cookies, login, FVE, realip, update). **`acme` (dominio real) no se probó
  contra Let's Encrypt/ZeroSSL**: solo se validó la configuración de Caddy
  (`caddy adapt`/`validate`, emisores ACME) y la lógica de `install.sh`. En el
  primer despliegue real hay que confirmar DNS, 80/443 y emisión; ver §6.3.
- **ACME sin DNS-01:** solo HTTP-01/TLS-ALPN-01; un certificado comodín
  (`*.dominio`) requeriría un build de Caddy con plugin DNS (no incluido).
- **CA interna:** es una PKI privada de Caddy; los clientes deben confiar en su
  raíz (o aceptar el aviso). El certificado hoja es de 12 h y se renueva solo;
  la raíz dura 10 años. Si se pierde `caddy_data`, hay que redistribuir la
  nueva raíz. No se integra con una PKI corporativa/AD.
- **`caddy_data`/`.env` fuera de `backup.sh`:** `backup.sh` solo respalda
  PostgreSQL; la CA/certificados/cuenta ACME y `.env` se respaldan aparte
  (§6.9/§9).
- **Reverse proxy externo (`TLS_MODE=off` + proxy del cliente):** soportado y
  documentado (§6.5) pero **no probado** en este lote; el proxy debe reenviar
  `X-Forwarded-For`/`X-Forwarded-Proto: https` y respetar `FRONTEND_URL`.
- **Desactivar TLS (`--tls=off`):** la validación de configuración está
  probada; la transición `internal→off` con `update.sh` (quitar Caddy) no se
  ejecutó en este lote. `caddy_data` queda en el host.
- **CSP con `'unsafe-inline'`** en script/style (Angular + beasties) y
  `img-src https:` + `connect-src` a R2: compatible con la app, pero no es la
  CSP más estricta posible. Migrar a hashes/nonce es mejora futura.
- **Docker Desktop (Windows):** los clientes del host llegan con la IP del
  gateway; el límite por IP se agrupa. En Linux (destino) se conserva la IP
  real; `realip` se verificó con dos contenedores. No usar Docker Desktop como
  servidor de producción.
- **Diagnóstico cerrado sin interruptor:** `/metrics`/`api-docs`/`api-json` son
  404 en el vhost público; reabrirlos exige editar nginx y reconstruir (no hay
  variable de entorno para eso). Alternativa: consultarlos por loopback.
- **Un solo host, sin HA ni réplica**: PostgreSQL y la app comparten servidor.
  Un fallo del host = indisponibilidad hasta restaurar (RTO medido en local,
  ver evidencia). Para HA haría falta otra arquitectura (fuera de este lote).
- **Backup offsite y cifrado**: `backup.sh` deja el dump en disco; copiarlo
  fuera y cifrarlo es responsabilidad de operación. El dump no va cifrado; no
  se implementó `age`/`gpg` en este lote (opcional declarado).
- **El seed de ejemplo es de demostración**: empresa, artículos, socios y
  `admin/admin123`. Para datos reales, o se limpia/ajusta desde la UI, o se
  instala con `SEED_EXAMPLE=false` y se provisiona la empresa/usuario por los
  medios del producto (no hay asistente de provisión en este lote).
- **Credenciales y bloqueo:** en una instalación limpia con seed, `admin123` no
  sirve para operar hasta cambiarla (cambio obligatorio, §4.2); en un stack
  actualizado el admin existente entra normal. La política (10–72, 3 de 4
  clases) y el bloqueo (10 fallos/15 min) son **fijos** (no configurables por
  `.env`). Un reset del admin no levanta un bloqueo vigente: esperar los 15 min
  o usar el desbloqueo SQL de §4.2. El único admin del seed no tiene consola
  super-admin que lo resetee en on-premise; si se pierde su contraseña, ver
  «¿Admin olvidado?» en §4.2.
- **Alias de Swagger:** en el vhost público son **404** `/metrics`, `/api-docs`,
  `/api-json`, `/api-yaml` y los alias bajo `/api/` (`/api/metrics`,
  `/api/api-json`, `/api/api-yaml`, `/api/api-docs`, `/api/api`), con/sin barra
  final y en mayúsculas/minúsculas (corregido `9c5f4cc6`; 22 rutas + 47
  variantes de bypass verificadas en demo y TLS). `/api/` devuelve el saludo del
  backend (26 B, sin datos); la spec y Swagger quedan solo por loopback. Si se
  quiere reabrir alguno, quitar su regex de `onprem/nginx.conf` y reconstruir;
  no es la configuración recomendada.
- **No incluye el storefront** (Next.js) ni integraciones de correo/R2: el
  paquete es el ERP (frontend + API + PostgreSQL). Las variables `RESEND_*`,
  `R2_*` y `STOREFRONT_PUBLIC_URL` se pasan si el cliente las contrata. Con R2
  activo, la CSP ya permite el `PUT` a `*.r2.cloudflarestorage.com` y las
  imágenes por `https:`; si se usa otro host de subida, agregarlo a
  `connect-src`.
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
- [`EVIDENCIA-TLS.md`](EVIDENCIA-TLS.md): evidencia medida del lote TLS
  (certificado y CA interna, redirect, HSTS/CSP/Permissions-Policy, cookies
  `Secure`/`HttpOnly`/`SameSite`, E2E Playwright con capturas, realip por
  cliente, update/backup, validación de configuración y limitaciones).
- [`EVIDENCIA-FINAL-ONPREM.md`](EVIDENCIA-FINAL-ONPREM.md): cierre con el código
  final (credenciales + TLS): update del stack `:4300`, instalación limpia TLS
  desde cero, primer acceso obligatorio (débil→fuerte→re-login), FVE-1 + PDF,
  hardening (404s, rate limit por IP, bloqueo 423, cabeceras/cookies),
  `update.sh` con Caddy intacto, `backup.sh`/`restore.sh` y el fix de bootstrap
  de `erp-frontend`.
- Copia de la evidencia y capturas: `erp-frontend/test-results/onpremise/`
  (ignorado por git), `erp-frontend/test-results/onpremise-tls/`,
  `erp-frontend/test-results/onprem-final/` y `%TEMP%\onpremise*\` /
  `%TEMP%\onprem-final\` en la máquina de pruebas.
- Runbook operativo (checklist del servidor del cliente):
  `docs/plans/runbook-onpremise.md` en la raíz del monorepo.
