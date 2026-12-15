#Requires -Version 5.1
<#
.SYNOPSIS
  Instalador ON-PREMISE (Cliente B) para un host Windows con Docker Desktop.

.DESCRIPTION
  Envoltorio de `install.sh` para Windows: la lógica (generar .env, build, up,
  health, verificación del seed) es EXACTAMENTE la misma que en Linux y vive en
  `install.sh`. Requiere Git Bash (viene con Git for Windows) porque los scripts
  de operación del paquete son POSIX shell.

  En el servidor del cliente (Linux) se usa directamente:
      bash install.sh --url https://erp.miempresa.com

  En Windows:
      powershell -ExecutionPolicy Bypass -File .\install.ps1 -Url http://localhost:4300 -Yes

  El resto de scripts (update.sh, backup.sh, restore.sh) se ejecutan igual desde
  Git Bash:  bash backup.sh   /   bash update.sh   /   bash restore.sh --latest

.PARAMETER Url
  URL pública del ERP (FRONTEND_URL). Por defecto: http://localhost:<puerto>.

.PARAMETER Port
  Puerto local del frontend (FRONTEND_PORT). Por defecto 4300.

.PARAMETER Yes
  No preguntar; usar los valores por defecto.

.PARAMETER NoBuild
  No reconstruir imágenes (usa las ya construidas).

.PARAMETER Tls
  Activa TLS con Caddy: "internal" (CA propia; local/IP/LAN), "acme" (dominio
  real) u "off". Con -EnableTls (sin valor) install.sh elige acme si -Domain es
  un dominio público y hay -Email; si no, internal.

.PARAMETER Domain
  Dominio público (PUBLIC_DOMAIN), sin esquema ni puerto.

.PARAMETER Email
  Email de la cuenta ACME (obligatorio con -Tls acme).

.PARAMETER HttpsPort
  Puerto HTTPS publicado (TLS_HTTPS_PORT; por defecto 443).

.PARAMETER HttpPort
  Puerto HTTP para el redirect (TLS_HTTP_PORT; por defecto 80).

.PARAMETER ProjectName
  Proyecto Compose (por defecto erp-onprem).

.PARAMETER BackendPort
  Puerto loopback del backend (BACKEND_PORT). Por defecto 3200.

.PARAMETER DbPort
  Puerto loopback de PostgreSQL (DB_PORT). Por defecto 55432.

.PARAMETER EnableTls
  Equivale a `--tls` sin valor (modo automático: acme si -Domain es público y
  hay -Email; si no, internal).

.PARAMETER Bash
  Ruta explícita a bash.exe (si Git no está en las rutas habituales).
#>
param(
    [string]$Url = "",
    [string]$Port = "",
    [string]$Tls = "",
    [string]$Domain = "",
    [string]$Email = "",
    [string]$HttpsPort = "",
    [string]$HttpPort = "",
    [string]$ProjectName = "",
    [string]$BackendPort = "",
    [string]$DbPort = "",
    [switch]$Yes,
    [switch]$NoBuild,
    [switch]$EnableTls,
    [string]$Bash = ""
)

$ErrorActionPreference = "Stop"
$here = Split-Path -Parent $MyInvocation.MyCommand.Path

if (-not $Bash) {
    $candidates = @(
        "C:\Program Files\Git\bin\bash.exe",
        "C:\Program Files\Git\usr\bin\bash.exe",
        "C:\Program Files (x86)\Git\bin\bash.exe"
    )
    foreach ($c in $candidates) {
        if (Test-Path -LiteralPath $c) { $Bash = $c; break }
    }
    if (-not $Bash) {
        $cmd = Get-Command bash.exe -ErrorAction SilentlyContinue
        if ($cmd) { $Bash = $cmd.Source }
    }
}

if (-not $Bash -or -not (Test-Path -LiteralPath $Bash)) {
    Write-Error ("No se encontró Git Bash (bash.exe). Instalá Git for Windows o pasá -Bash <ruta>. " +
        "En Linux el instalador es 'bash install.sh'; este envoltorio es solo para Windows.")
    exit 1
}

$bashArgs = @()
if ($Url) { $bashArgs += @("--url", $Url) }
if ($Port) { $bashArgs += @("--port", $Port) }
if ($Tls) { $bashArgs += @("--tls=$Tls") }
elseif ($EnableTls) { $bashArgs += "--tls" }
if ($Domain) { $bashArgs += @("--domain", $Domain) }
if ($Email) { $bashArgs += @("--email", $Email) }
if ($HttpsPort) { $bashArgs += @("--https-port", $HttpsPort) }
if ($HttpPort) { $bashArgs += @("--http-port", $HttpPort) }
if ($ProjectName) { $bashArgs += @("--project-name", $ProjectName) }
if ($BackendPort) { $bashArgs += @("--backend-port", $BackendPort) }
if ($DbPort) { $bashArgs += @("--db-port", $DbPort) }
if ($Yes) { $bashArgs += "--yes" }
if ($NoBuild) { $bashArgs += "--no-build" }

$script = Join-Path $here "install.sh"
if (-not (Test-Path -LiteralPath $script)) {
    Write-Error "No se encontró install.sh junto a este script ($here)."
    exit 1
}

Push-Location -LiteralPath $here
try {
    & $Bash "./install.sh" @bashArgs
    $code = $LASTEXITCODE
} finally {
    Pop-Location
}
exit $code
