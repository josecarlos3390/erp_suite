#Requires -Version 5.1
<#
.SYNOPSIS
    Envía bytes en crudo (RAW) a una impresora de Windows mediante winspool.drv (P/Invoke).

.DESCRIPTION
    Lo invoca `agent.mjs` en modo real (una vez por trabajo; -Copies N recorre N copias dentro del
    mismo proceso); también sirve para diagnosticar a mano:

        powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\win-raw-print.ps1 `
            -FilePath .\trabajo.bin -PrinterName "POS-80" -Copies 1

    Los bytes se escriben con el spooler de Windows sin filtros del driver:
        OpenPrinter -> StartDocPrinter(level 1, pDataType = "RAW") -> WritePrinter -> EndDocPrinter -> ClosePrinter.
    Cada copia es un trabajo RAW independiente (se repite el ciclo completo por copia).
    Si -PrinterName está vacío se usa la impresora predeterminada del sistema
    (Get-CimInstance Win32_Printer -Filter "Default=TRUE").

.PARAMETER FilePath
    Ruta del archivo que contiene los bytes ESC/POS (o el pulso de cajón) a enviar. Obligatorio.

.PARAMETER PrinterName
    Nombre exacto de la impresora en Windows (el que lista GET /printers). Vacío = predeterminada.

.PARAMETER JobName
    Nombre del trabajo en la cola de impresión. Default: "POS Print Agent".

.PARAMETER Copies
    Número de copias (1..100; default 1). El agente manda 1..5. Cada copia es un trabajo RAW
    independiente; si falla la copia k, se detiene y el error indica "copia k de N".

.NOTES
    Códigos de salida (el agente los convierte en un 500 con el mensaje de stderr):
      0 = éxito
      1 = error inesperado (Add-Type, excepción no controlada)
      2 = archivo/argumentos (falta -FilePath, no existe, vacío)
      3 = impresora predeterminada (no se pudo consultar o no hay)
      4 = OpenPrinter
      5 = StartDocPrinter
      6 = WritePrinter
      7 = EndDocPrinter
    Los errores se escriben por stderr con el prefijo "win-raw-print: ".
#>
param(
    [string]$FilePath = '',
    [string]$PrinterName = '',
    [string]$JobName = 'POS Print Agent',
    [int]$Copies = 1
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

# Salida UTF-8 también cuando stdout/stderr están redirigidos: agent.mjs lee los pipes como UTF-8.
try {
    [Console]::OutputEncoding = New-Object System.Text.UTF8Encoding($false)
} catch {
    # Consola sin soporte para cambiar la codificación: se sigue con la del sistema.
}

function Fail {
    param([int]$Code, [string]$Message)
    [Console]::Error.WriteLine("win-raw-print: $Message")
    exit $Code
}

# P/Invoke a winspool.drv. Se compila una sola vez por proceso con Add-Type; el código es C# 5
# (compatible con el compilador de Windows PowerShell 5.1 y con PowerShell 7).
$nativeSource = @'
using System;
using System.ComponentModel;
using System.Runtime.InteropServices;

public static class PosRawPrinter
{
    [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
    private struct DOC_INFO_1
    {
        [MarshalAs(UnmanagedType.LPWStr)] public string pDocName;
        [MarshalAs(UnmanagedType.LPWStr)] public string pOutputFile;
        [MarshalAs(UnmanagedType.LPWStr)] public string pDataType;
    }

    [DllImport("winspool.drv", CharSet = CharSet.Unicode, SetLastError = true, EntryPoint = "OpenPrinterW")]
    private static extern bool OpenPrinter(string pPrinterName, out IntPtr phPrinter, IntPtr pDefault);

    [DllImport("winspool.drv", CharSet = CharSet.Unicode, SetLastError = true, EntryPoint = "StartDocPrinterW")]
    private static extern uint StartDocPrinter(IntPtr hPrinter, uint level, ref DOC_INFO_1 pDocInfo);

    [DllImport("winspool.drv", SetLastError = true, EntryPoint = "WritePrinter")]
    private static extern bool WritePrinter(IntPtr hPrinter, byte[] pBytes, uint count, out uint written);

    [DllImport("winspool.drv", SetLastError = true, EntryPoint = "EndDocPrinter")]
    private static extern bool EndDocPrinter(IntPtr hPrinter);

    [DllImport("winspool.drv", SetLastError = true, EntryPoint = "ClosePrinter")]
    private static extern bool ClosePrinter(IntPtr hPrinter);

    private static string Win32Message(int code)
    {
        try { return new Win32Exception(code).Message; }
        catch { return "error Win32 " + code; }
    }

    /// <summary>Devuelve 0 si el trabajo se envió; si no, código de salida (2, 4..7) y detalle en error.</summary>
    public static int PrintRaw(string printerName, byte[] data, string jobName, out string error)
    {
        error = null;
        if (string.IsNullOrEmpty(printerName)) { error = "no se indicó impresora."; return 2; }
        if (data == null || data.Length == 0) { error = "no hay datos para enviar."; return 2; }

        IntPtr hPrinter = IntPtr.Zero;
        bool docStarted = false;
        try
        {
            if (!OpenPrinter(printerName, out hPrinter, IntPtr.Zero))
            {
                int code = Marshal.GetLastWin32Error();
                error = "OpenPrinter(\"" + printerName + "\"): " + Win32Message(code) + " (Win32 " + code + ")";
                return 4;
            }
            if (hPrinter == IntPtr.Zero)
            {
                error = "OpenPrinter devolvió un identificador vacío para \"" + printerName + "\".";
                return 4;
            }

            DOC_INFO_1 doc = new DOC_INFO_1();
            doc.pDocName = string.IsNullOrEmpty(jobName) ? "POS Print Agent" : jobName;
            doc.pOutputFile = null;
            doc.pDataType = "RAW";

            uint jobId = StartDocPrinter(hPrinter, 1, ref doc);
            if (jobId == 0)
            {
                int code = Marshal.GetLastWin32Error();
                error = "StartDocPrinter(\"" + printerName + "\", RAW): " + Win32Message(code) + " (Win32 " + code + ")";
                return 5;
            }
            docStarted = true;

            uint written = 0;
            if (!WritePrinter(hPrinter, data, (uint)data.Length, out written))
            {
                int code = Marshal.GetLastWin32Error();
                error = "WritePrinter: " + Win32Message(code) + " (Win32 " + code + ")";
                return 6;
            }
            if (written != (uint)data.Length)
            {
                error = "WritePrinter escribió " + written + " de " + data.Length + " bytes.";
                return 6;
            }

            if (!EndDocPrinter(hPrinter))
            {
                int code = Marshal.GetLastWin32Error();
                error = "EndDocPrinter: " + Win32Message(code) + " (Win32 " + code + ")";
                return 7;
            }
            docStarted = false;
            return 0;
        }
        catch (Exception ex)
        {
            error = "excepción nativa: " + ex.Message;
            return 1;
        }
        finally
        {
            if (docStarted)
            {
                try { EndDocPrinter(hPrinter); } catch { }
            }
            if (hPrinter != IntPtr.Zero)
            {
                try { ClosePrinter(hPrinter); } catch { }
            }
        }
    }
}
'@

try {
    if ([string]::IsNullOrWhiteSpace($FilePath)) {
        Fail 2 'falta -FilePath (ruta del archivo .bin con los bytes crudos a enviar).'
    }
    if (-not (Test-Path -LiteralPath $FilePath -PathType Leaf)) {
        Fail 2 "no existe el archivo '$FilePath'."
    }
    $resolvedPath = (Resolve-Path -LiteralPath $FilePath).Path
    $data = [System.IO.File]::ReadAllBytes($resolvedPath)
    if ($data.Length -eq 0) {
        Fail 2 "el archivo '$resolvedPath' está vacío; no hay bytes que enviar."
    }

    $printer = $PrinterName
    if ([string]::IsNullOrWhiteSpace($printer)) {
        try {
            $defaultPrinter = Get-CimInstance -ClassName Win32_Printer -Filter "Default=TRUE" -ErrorAction Stop | Select-Object -First 1
        } catch {
            Fail 3 "no se pudo consultar la impresora predeterminada (Get-CimInstance Win32_Printer): $($_.Exception.Message)"
        }
        if ($null -eq $defaultPrinter) {
            Fail 3 'no hay impresora predeterminada configurada; indique -PrinterName.'
        }
        $printer = [string]$defaultPrinter.Name
        if ([string]::IsNullOrWhiteSpace($printer)) {
            Fail 3 'la impresora predeterminada no tiene nombre; indique -PrinterName.'
        }
    }

    if (-not ('PosRawPrinter' -as [type])) {
        try {
            Add-Type -TypeDefinition $nativeSource -Language CSharp -ErrorAction Stop
        } catch {
            Fail 1 "no se pudo compilar la llamada nativa a winspool.drv: $($_.Exception.Message)"
        }
    }

    $job = $JobName
    if ([string]::IsNullOrWhiteSpace($job)) { $job = 'POS Print Agent' }

    if ($Copies -lt 1 -or $Copies -gt 100) {
        Fail 2 "el número de copias (-Copies) debe estar entre 1 y 100 (recibido $Copies)."
    }

    for ($copy = 1; $copy -le $Copies; $copy += 1) {
        $errorMessage = ''
        $rc = [PosRawPrinter]::PrintRaw($printer, $data, $job, [ref]$errorMessage)
        if ($rc -ne 0) {
            if ([string]::IsNullOrWhiteSpace($errorMessage)) { $errorMessage = "código $rc" }
            $copyPrefix = ''
            if ($Copies -gt 1) { $copyPrefix = "copia $copy de $Copies`: " }
            [Console]::Error.WriteLine("win-raw-print: no se pudo enviar a la impresora '$printer': $copyPrefix$errorMessage")
            exit $rc
        }
    }

    $copiesText = ''
    if ($Copies -gt 1) { $copiesText = " copias=$Copies" }
    Write-Output "win-raw-print: OK impresora=$printer bytes=$($data.Length) trabajo=$job$copiesText"
    exit 0
} catch {
    [Console]::Error.WriteLine("win-raw-print: error inesperado: $($_.Exception.Message)")
    exit 1
}
