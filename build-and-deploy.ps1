# ============================================================
# build-and-deploy.ps1 — Build Angular + WAR + déploiement
# Usage : .\build-and-deploy.ps1
# ============================================================

$ErrorActionPreference = "Stop"
$ROOT  = $PSScriptRoot
$FE    = "$ROOT\apps\coskas-fe\coskas-web"
$BE    = "$ROOT\apps\coskas-be"
$INFRA = "$ROOT\infra\standalone-coskas"

Write-Host ""
Write-Host "========== 1/3 Build Angular (production) ==========" -ForegroundColor Cyan
Set-Location $FE
npm run build -- --configuration=production
if ($LASTEXITCODE -ne 0) { Write-Error "ng build a échoué"; exit 1 }
Write-Host "Angular build OK" -ForegroundColor Green

Write-Host ""
Write-Host "========== 2/3 Build WAR Spring Boot ==========" -ForegroundColor Cyan
Set-Location $BE
mvn clean package -DskipTests
if ($LASTEXITCODE -ne 0) { Write-Error "mvn package a échoué"; exit 1 }
Write-Host "WAR build OK" -ForegroundColor Green

Write-Host ""
Write-Host "========== 3/3 Déploiement Docker ==========" -ForegroundColor Cyan
$WAR_SRC = "$BE\coskas-web\target\coskas.war"
$WAR_DST = "$INFRA\coskas.war"
Copy-Item -Path $WAR_SRC -Destination $WAR_DST -Force
Write-Host "WAR copié → $WAR_DST" -ForegroundColor Green

Set-Location $INFRA
docker compose down
docker compose up -d
Write-Host ""
Write-Host "Déploiement terminé. Accès : http://localhost:8081" -ForegroundColor Green
