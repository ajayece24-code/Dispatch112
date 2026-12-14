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
$existing = @(Get-ChildItem public/audio/*.wav -ErrorAction SilentlyContinue)
if ($existing.Count -gt 0 -and $existing.Count -lt 14) { throw 'Partial audio pack. Restore missing clips before setup.' }
if ($existing.Count -eq 0) {
.\voices.ps1
.\.venv\Scripts\python.exe degrade.py
if ($LASTEXITCODE) { throw 'Audio processing failed' }
}
.\.venv\Scripts\python.exe audio_tools.py backup
if ($LASTEXITCODE) { throw 'Audio validation failed' }
npm.cmd run build
if ($LASTEXITCODE) { throw 'Build failed' }
