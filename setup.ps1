$ErrorActionPreference = 'Stop'
$pythonExe = $null
foreach ($candidate in @('py -3.10', 'python')) {
    if ($candidate -eq 'py -3.10') {
        $launcher = Get-Command py -ErrorAction SilentlyContinue
        if ($launcher) {
            try { & py -3.10 -c "import sys; print(sys.executable)" 2>$null | Out-Null; if ($LASTEXITCODE -eq 0) { $pythonExe = 'py'; break } } catch {}
        }
    } else {
        $pythonExe = (Get-Command python -ErrorAction Stop).Source
    }
}
if (-not $pythonExe) { throw 'No usable Python interpreter found. Install Python 3.10 or a compatible Python version.' }
if ($pythonExe -eq 'py') { & py -3.10 -m venv .venv } else { & $pythonExe -m venv .venv }
if ($LASTEXITCODE -ne 0) { throw 'Virtual environment creation failed.' }
$venvPython = Resolve-Path '.venv\Scripts\python.exe'
& $venvPython -m ensurepip --upgrade
if ($LASTEXITCODE -ne 0) { throw 'Could not bootstrap pip. Check Python installation.' }
& $venvPython -m pip install --upgrade pip
if ($LASTEXITCODE -ne 0) { throw 'pip upgrade failed.' }
& $venvPython -m pip install -r requirements.txt
if ($LASTEXITCODE -ne 0) { throw 'Dependency installation failed.' }
New-Item -ItemType Directory -Force configs,logs,reports,validation\results | Out-Null
if (-not (Test-Path '.env')) { Copy-Item '.env.example' '.env' }
& $venvPython -c "import fastapi, cv2, numpy, mediapipe, sqlalchemy; print('Core imports OK')"
if ($LASTEXITCODE -ne 0) { throw 'Core import check failed.' }
