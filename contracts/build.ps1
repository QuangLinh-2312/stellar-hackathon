# Build + test escrow contract on Windows (thay cho `make` / `make test`)
param(
    [switch]$Test
)

Set-Location $PSScriptRoot
Write-Host "Building from contracts workspace..." -ForegroundColor Cyan
stellar contract build --manifest-path contracts/escrow/Cargo.toml
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

if ($Test) {
    Write-Host "Running tests..." -ForegroundColor Cyan
    cargo test --manifest-path contracts/escrow/Cargo.toml
}

$wasm = Join-Path $PSScriptRoot "target\wasm32v1-none\release\escrow.wasm"
if (Test-Path $wasm) {
    Write-Host "Wasm: $wasm" -ForegroundColor Green
}
