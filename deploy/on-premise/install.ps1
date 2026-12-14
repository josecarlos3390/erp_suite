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

.PARAMETER Bash
  Ruta explícita a bash.exe (si Git no está en las rutas habituales).
#>
param(
    [string]$Url = "",
    [string]$Port = "",
    [switch]$Yes,
    [switch]$NoBuild,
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
