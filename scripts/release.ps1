# Usage : pwsh scripts/release.ps1 3.1.1
# Met la version à jour, commite, crée le tag vX.Y.Z et pousse : la CI construit et publie.
param([Parameter(Mandatory)][ValidatePattern('^\d+\.\d+\.\d+$')][string]$Version)
$ErrorActionPreference = "Stop"
Set-Location (Join-Path $PSScriptRoot "..")
if (git status --porcelain) { throw "Le dépôt contient des modifications non commitées." }
if ((git branch --show-current) -ne "main") { throw "Lancez la release depuis main." }

$conf = "src-tauri/tauri.conf.json"
(Get-Content $conf -Raw) -replace '"version": "[^"]+"', "`"version`": `"$Version`"" | Set-Content $conf -NoNewline
$cargo = "src-tauri/Cargo.toml"
(Get-Content $cargo -Raw) -replace '(?m)^version = "[^"]+"', "version = `"$Version`"" | Set-Content $cargo -NoNewline
$ErrorActionPreference = "Continue"
cargo update -p youtube-music --offline 2>&1 | Out-Null
$ErrorActionPreference = "Stop"

git add $conf $cargo Cargo.lock
git commit -s -m "Chore: Release v$Version"
git tag -a "v$Version" -m "v$Version"
$ErrorActionPreference = "Continue"
git push origin main "v$Version" 2>&1 | Write-Host
if ($LASTEXITCODE) { throw "git push a échoué." }
Write-Host "v$Version poussée : approuvez le déploiement dans l'onglet Actions."
