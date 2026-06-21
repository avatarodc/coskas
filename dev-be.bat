@echo off
chcp 65001 >nul
title COSKAS - Backend (Spring Boot)
echo.
echo  ╔══════════════════════════════════════════════╗
echo  ║   COSKAS Backend  •  Spring Boot + Java 21   ║
echo  ║   Profil : dev   •   Port : 8080             ║
echo  ╚══════════════════════════════════════════════╝
echo.

:: ── 1. Démarrer MySQL via Docker ──────────────────────────────
echo  [1/3] Démarrage MySQL Docker (port 3307)...
docker compose -f "%~dp0infra\dev-coskas\docker-compose.yml" up -d
if %ERRORLEVEL% NEQ 0 (
    echo  [ERREUR] Docker n'est pas lance ou introuvable.
    echo  Lancez Docker Desktop et reessayez.
    pause & exit /b 1
)

:: ── 2. Attendre que MySQL soit prêt ────────────────────────────
echo  [2/3] Attente MySQL...
:wait_loop
docker exec coskas-db-dev mysqladmin ping -uroot -pcoskas -h localhost --silent >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    timeout /t 3 /nobreak >nul
    goto wait_loop
)
echo  [OK] MySQL pret sur localhost:3307

:: ── 3. Charger les données de dev si première fois ─────────────
docker exec coskas-db-dev mysql -uroot -pcoskas coskas -e "SELECT COUNT(*) FROM users;" >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo  [3/3] Premiere execution - Flyway va initialiser le schema.
    echo        Les donnees de dev seront a charger apres le premier demarrage.
) else (
    docker exec coskas-db-dev mysql -uroot -pcoskas coskas -e "SELECT COUNT(*) as nb_users FROM users;" 2>nul
    echo  [3/3] Base existante detectee.
)

:: ── 4. Lancer Spring Boot ──────────────────────────────────────
echo.
echo  Swagger UI : http://localhost:8080/swagger-ui.html
echo  API Docs   : http://localhost:8080/api-docs
echo.
cd /d "%~dp0apps\coskas-be\coskas-web"
call mvn spring-boot:run -Dspring-boot.run.profiles=dev

pause
