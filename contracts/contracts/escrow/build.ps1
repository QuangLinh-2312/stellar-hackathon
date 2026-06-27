# Build Soroban escrow contract (Windows — thay cho `make build`)
Set-Location $PSScriptRoot
Write-Host "Building escrow contract..." -ForegroundColor Cyan
stellar contract build
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

$wasm = Join-Path $PSScriptRoot "..\..\target\wasm32v1-none\release\escrow.wasm"
if (Test-Path $wasm) {
    Write-Host "Wasm output: $wasm" -ForegroundColor Green
    Get-Item $wasm | Format-List Name, Length, LastWriteTime
} else {
    Write-Host "Build OK. Check target/wasm32v1-none/release/escrow.wasm under contracts/" -ForegroundColor Yellow
}
