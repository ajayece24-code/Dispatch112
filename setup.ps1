$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
if (!(Test-Path .venv/Scripts/python.exe)) {
 py -3.14 -m venv .venv
 if ($LASTEXITCODE) { throw 'Python 3.14 required' }
}
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
if ($LASTEXITCODE) { throw 'Python installation failed' }
npm.cmd ci
if ($LASTEXITCODE) { throw 'npm ci failed' }
.\voices.ps1
.\.venv\Scripts\python.exe degrade.py
if ($LASTEXITCODE) { throw 'Audio processing failed' }
npm.cmd run build
if ($LASTEXITCODE) { throw 'Build failed' }
