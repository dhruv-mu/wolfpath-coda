$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
python scripts/test_data.py
if ($LASTEXITCODE -ne 0) { throw 'Data checks failed' }
Set-Location website
npm.cmd ci
if ($LASTEXITCODE -ne 0) { throw 'Dependency installation failed' }
Set-Location ..
node scripts/test_planning.cjs
if ($LASTEXITCODE -ne 0) { throw 'Calculation checks failed' }
Set-Location website
npm.cmd run build
if ($LASTEXITCODE -ne 0) { throw 'Build failed' }
Set-Location ..
Write-Host 'Release checks passed. Ready to commit and deploy.'
