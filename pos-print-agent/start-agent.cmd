@echo off
setlocal
rem pos-print-agent - arranque en Windows (requiere Node.js 18 o superior en el PATH).
rem Uso:
rem   start-agent.cmd                      -> impresion real en 127.0.0.1:17890
rem   start-agent.cmd --dry-run            -> emulador (escribe .bin en la carpeta de trabajos)
rem   start-agent.cmd --dry-run --port 17895 --jobs-dir "%TEMP%\pos24-agent-jobs"
rem   start-agent.cmd --help               -> ayuda y opciones
rem Variables de entorno: PORT, HOST, POS_AGENT_DRY_RUN, POS_AGENT_JOBS_DIR,
rem POS_AGENT_ALLOWED_ORIGINS, POS_AGENT_MOCK_PRINTERS.
rem Los argumentos se pasan tal cual a agent.mjs.

cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo [pos-print-agent] No se encontro Node.js en el PATH.
  echo [pos-print-agent] Instale Node.js 18 o superior ^(https://nodejs.org^) y vuelva a ejecutar este archivo.
  exit /b 1
)

node "%~dp0agent.mjs" %*
set "AGENT_EXIT=%ERRORLEVEL%"
endlocal & exit /b %AGENT_EXIT%
