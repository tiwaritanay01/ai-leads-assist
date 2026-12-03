<#
.SYNOPSIS
    Unified launcher for AI Leads Assistant (Local OmniRoute :20128, FastAPI ai-service :8001, Next.js frontend :3000).
.DESCRIPTION
    - Detects existing services on ports 20128, 8001, and 3000 and never terminates pre-existing processes.
    - Binds Local OmniRoute to 127.0.0.1 (via OMNIROUTE_SERVER_HOST) without modifying user .env files.
    - Verifies OmniRoute via /api/health and /v1/models (up to 60s), distinguishing connection errors, HTTP codes, and timeouts.
    - Tracks spawned PIDs and terminates their full process trees cleanly on startup failure or Ctrl+C (PS 5.1 compatible).
#>
param(
    [switch]$CheckOnly,
    [int]$StartupTimeoutSeconds = 60
)

$ErrorActionPreference = "Stop"
$RootDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$AiServiceDir = Join-Path $RootDir "ai-service"
$FrontendDir = Join-Path $RootDir "frontend"
$StartedProcesses = New-Object System.Collections.ArrayList

function Test-PortListening {
    param([int]$Port)
    $conn = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue
    return ($null -ne $conn)
}

function Stop-ProcessTree {
    param([int]$ParentPid)
    try {
        $children = Get-CimInstance Win32_Process -Filter "ParentProcessId = $ParentPid" -ErrorAction SilentlyContinue
        foreach ($child in $children) {
            Stop-ProcessTree -ParentPid ([int]$child.ProcessId)
        }
        $proc = Get-Process -Id $ParentPid -ErrorAction SilentlyContinue
        if ($proc -and -not $proc.HasExited) {
            Stop-Process -Id $ParentPid -Force -ErrorAction SilentlyContinue
        }
    } catch {}
}

function Stop-ManagedProcesses {
    if ($StartedProcesses.Count -eq 0) { return }
    Write-Host ""
    Write-Host "Shutting down launcher-managed process trees..." -ForegroundColor Yellow
    # Stop in reverse startup order
    for ($i = $StartedProcesses.Count - 1; $i -ge 0; $i--) {
        $entry = $StartedProcesses[$i]
        try {
            Stop-ProcessTree -ParentPid ([int]$entry.Pid)
            Write-Host "  Stopped $($entry.Name) tree (root PID $($entry.Pid))" -ForegroundColor Gray
        } catch {}
    }
    $StartedProcesses.Clear()
}

function Invoke-HttpProbe {
    param(
        [string]$Url,
        [hashtable]$Headers = @{},
        [int]$TimeoutSec = 3
    )
    try {
        $resp = Invoke-WebRequest -Uri $Url -Method Get -Headers $Headers -TimeoutSec $TimeoutSec -UseBasicParsing -ErrorAction Stop
        return [pscustomobject]@{
            Kind       = "Success"
            StatusCode = [int]$resp.StatusCode
            Body       = $resp.Content
            Message    = "HTTP $($resp.StatusCode)"
        }
    } catch {
        $ex = $_.Exception
        if ($ex.Response) {
            $code = 0
            try { $code = [int]$ex.Response.StatusCode } catch {}
            return [pscustomobject]@{
                Kind       = "HttpError"
                StatusCode = $code
                Body       = ""
                Message    = "HTTP $code ($($ex.Message))"
            }
        }
        $kind = if ($ex.Message -match "timed out|timeout") { "Timeout" } else { "ConnectionError" }
        return [pscustomobject]@{
            Kind       = $kind
            StatusCode = 0
            Body       = ""
            Message    = $ex.Message
        }
    }
}

function Wait-ForOmniRoute {
    param([int]$TimeoutSeconds = 60)
    $deadline = (Get-Date).AddSeconds($TimeoutSeconds)
    $lastProbe = $null
    $headers = @{}
    if ($env:OMNIROUTE_API_KEY) {
        $headers["Authorization"] = "Bearer $($env:OMNIROUTE_API_KEY)"
    }

    while ((Get-Date) -lt $deadline) {
        $health = Invoke-HttpProbe -Url "http://127.0.0.1:20128/api/health" -TimeoutSec 3
        if ($health.Kind -eq "Success" -and $health.StatusCode -eq 200) {
            $healthOk = $false
            try {
                $hJson = $health.Body | ConvertFrom-Json
                if ($hJson.status -eq "ok") { $healthOk = $true }
            } catch {}

            if ($healthOk) {
                $modelsProbe = Invoke-HttpProbe -Url "http://127.0.0.1:20128/v1/models" -Headers $headers -TimeoutSec 4
                if ($modelsProbe.Kind -eq "Success" -and $modelsProbe.StatusCode -eq 200) {
                    try {
                        $mJson = $modelsProbe.Body | ConvertFrom-Json
                        if ($null -ne $mJson.data) {
                            $count = @($mJson.data).Count
                            Write-Host "  [OK] Local OmniRoute is ready (/api/health ok, /v1/models 200 OK, $count models)" -ForegroundColor Green
                            return $true
                        }
                    } catch {}
                } elseif ($modelsProbe.Kind -eq "HttpError" -and $modelsProbe.StatusCode -eq 401) {
                    Write-Host "  [OK] Local OmniRoute is ready (/api/health ok; /v1/models returned 401 Auth Required - set API key in /agent-hub if needed)" -ForegroundColor Green
                    return $true
                }
                $lastProbe = $modelsProbe
            } else {
                $lastProbe = $health
            }
        } else {
            $lastProbe = $health
        }
        Start-Sleep -Milliseconds 1000
    }

    $reason = if ($lastProbe) { "$($lastProbe.Kind): $($lastProbe.Message)" } else { "Unknown error" }
    Write-Host "  [FAIL] Local OmniRoute failed readiness within ${TimeoutSeconds}s ($reason)." -ForegroundColor Red
    return $false
}

function Wait-ForHttp200 {
    param(
        [string]$Name,
        [string]$Url,
        [int]$TimeoutSeconds = 60
    )
    $deadline = (Get-Date).AddSeconds($TimeoutSeconds)
    $lastProbe = $null
    while ((Get-Date) -lt $deadline) {
        $probe = Invoke-HttpProbe -Url $Url -TimeoutSec 3
        if ($probe.Kind -eq "Success" -and $probe.StatusCode -ge 200 -and $probe.StatusCode -lt 300) {
            Write-Host "  [OK] $Name is ready ($Url -> HTTP $($probe.StatusCode))" -ForegroundColor Green
            return $true
        }
        $lastProbe = $probe
        Start-Sleep -Milliseconds 750
    }
    $reason = if ($lastProbe) { "$($lastProbe.Kind): $($lastProbe.Message)" } else { "Unknown error" }
    Write-Host "  [FAIL] $Name did not become ready at $Url within ${TimeoutSeconds}s ($reason)." -ForegroundColor Red
    return $false
}

function Resolve-PythonExe {
    $venvPy = Join-Path $AiServiceDir "venv\Scripts\python.exe"
    if (Test-Path $venvPy) { return $venvPy }
    $dotVenvPy = Join-Path $AiServiceDir ".venv\Scripts\python.exe"
    if (Test-Path $dotVenvPy) { return $dotVenvPy }
    $pyCmd = Get-Command py -ErrorAction SilentlyContinue
    if ($pyCmd) { return $pyCmd.Source }
    $pythonCmd = Get-Command python -ErrorAction SilentlyContinue
    if ($pythonCmd) { return $pythonCmd.Source }
    return $null
}

Write-Host ""
Write-Host "=== AI Leads Assistant - Hub Launcher ===" -ForegroundColor Cyan

if ($CheckOnly) {
    Write-Host "Port Check Mode:" -ForegroundColor Yellow
    Write-Host ("  OmniRoute (20128): " + ($(if (Test-PortListening 20128) { "LISTENING" } else { "STOPPED" })))
    Write-Host ("  ai-service (8001): " + ($(if (Test-PortListening 8001) { "LISTENING" } else { "STOPPED" })))
    Write-Host ("  Frontend   (3000): " + ($(if (Test-PortListening 3000) { "LISTENING" } else { "STOPPED" })))
    exit 0
}

try {
    # 1. Local OmniRoute (:20128, bound to 127.0.0.1)
    if (Test-PortListening 20128) {
        Write-Host "[SKIP] Port 20128 is already active (using existing OmniRoute / service)." -ForegroundColor Yellow
        $null = Wait-ForOmniRoute -TimeoutSeconds 10
    } else {
        $omniCmd = Get-Command omniroute.cmd -ErrorAction SilentlyContinue
        if (-not $omniCmd) { $omniCmd = Get-Command omniroute -ErrorAction SilentlyContinue }
        if (-not $omniCmd) {
            Write-Host "[WARN] 'omniroute' CLI not found in PATH. Skipping Local OmniRoute; ai-service will use configured pool/deterministic fallback." -ForegroundColor Yellow
        } else {
            Write-Host "[START] Launching Local OmniRoute on 127.0.0.1:20128..." -ForegroundColor Cyan
            $env:OMNIROUTE_SERVER_HOST = "127.0.0.1"
            $pOmni = Start-Process -FilePath $omniCmd.Source -ArgumentList "serve --no-open" -PassThru -WindowStyle Minimized
            [void]$StartedProcesses.Add([pscustomobject]@{ Name = "OmniRoute"; Pid = $pOmni.Id })
            if (-not (Wait-ForOmniRoute -TimeoutSeconds $StartupTimeoutSeconds)) {
                throw "Local OmniRoute failed readiness check on 127.0.0.1:20128"
            }
        }
    }

    # 2. FastAPI ai-service (:8001)
    if (Test-PortListening 8001) {
        Write-Host "[SKIP] Port 8001 is already active (using existing ai-service)." -ForegroundColor Yellow
        if (-not (Wait-ForHttp200 -Name "Existing ai-service" -Url "http://127.0.0.1:8001/health" -TimeoutSeconds 10)) {
            throw "Port 8001 is occupied by a non-healthy or unrelated process."
        }
    } else {
        $pythonExe = Resolve-PythonExe
        if (-not $pythonExe) {
            throw "Python executable not found in ai-service\venv or PATH. Install Python 3.10+ and run 'pip install -r ai-service\requirements.txt'."
        }
        Write-Host "[START] Launching FastAPI ai-service on port 8001 using $pythonExe..." -ForegroundColor Cyan
        $pAi = Start-Process -FilePath $pythonExe -ArgumentList "-m uvicorn app.main:app --host 127.0.0.1 --port 8001" -WorkingDirectory $AiServiceDir -PassThru -WindowStyle Minimized
        [void]$StartedProcesses.Add([pscustomobject]@{ Name = "ai-service"; Pid = $pAi.Id })
        if (-not (Wait-ForHttp200 -Name "FastAPI ai-service" -Url "http://127.0.0.1:8001/health" -TimeoutSeconds $StartupTimeoutSeconds)) {
            throw "ai-service failed health check on http://127.0.0.1:8001/health"
        }
    }

    # 3. Next.js frontend (:3000)
    if (Test-PortListening 3000) {
        Write-Host "[SKIP] Port 3000 is already active (using existing frontend)." -ForegroundColor Yellow
        if (-not (Wait-ForHttp200 -Name "Existing frontend" -Url "http://127.0.0.1:3000/agent-hub" -TimeoutSeconds 15)) {
            throw "Port 3000 is occupied by a non-healthy or unrelated process."
        }
    } else {
        $npmCmd = Get-Command npm.cmd -ErrorAction SilentlyContinue
        if (-not $npmCmd) { $npmCmd = Get-Command npm -ErrorAction SilentlyContinue }
        if (-not $npmCmd) {
            throw "'npm' not found in PATH. Ensure Node.js is installed and on PATH."
        }
        Write-Host "[START] Launching Next.js frontend on port 3000..." -ForegroundColor Cyan
        $env:NEXT_PUBLIC_AI_SERVICE_URL = "http://localhost:8001"
        $pFe = Start-Process -FilePath $npmCmd.Source -ArgumentList "run dev" -WorkingDirectory $FrontendDir -PassThru -WindowStyle Minimized
        [void]$StartedProcesses.Add([pscustomobject]@{ Name = "Next.js frontend"; Pid = $pFe.Id })
        if (-not (Wait-ForHttp200 -Name "Next.js frontend" -Url "http://127.0.0.1:3000/agent-hub" -TimeoutSeconds $StartupTimeoutSeconds)) {
            throw "Next.js frontend failed readiness check on http://127.0.0.1:3000/agent-hub"
        }
    }

    Write-Host ""
    Write-Host "=== All Hub Services Ready ===" -ForegroundColor Green
    Write-Host "  Agent Hub UI : http://localhost:3000/agent-hub"
    Write-Host "  AI Service   : http://localhost:8001/docs"
    Write-Host "  OmniRoute    : http://127.0.0.1:20128/api/health"
    Write-Host ""
    Write-Host "Press Ctrl+C to stop services started by this launcher." -ForegroundColor Gray

    if ($StartedProcesses.Count -gt 0) {
        while ($true) {
            Start-Sleep -Seconds 2
        }
    }
}
finally {
    Stop-ManagedProcesses
}
