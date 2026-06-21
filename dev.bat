@echo off
chcp 65001 >nul
echo.
echo  ╔══════════════════════════════════════════════════════════════╗
echo  ║         COSKAS  •  Démarrage environnement dev               ║
echo  ╠══════════════════════════════════════════════════════════════╣
echo  ║  [1] Backend seul    (Spring Boot  :8080)                    ║
echo  ║  [2] Frontend seul   (Angular      :4200)                    ║
echo  ║  [3] Backend + Frontend (2 fenetres)                         ║
echo  ║  [4] Initialiser MySQL local  (a faire une seule fois)       ║
echo  ║  [5] Quitter                                                  ║
echo  ╚══════════════════════════════════════════════════════════════╝
echo.
set /p CHOIX="  Votre choix : "

if "%CHOIX%"=="1" goto BE
if "%CHOIX%"=="2" goto FE
if "%CHOIX%"=="3" goto BOTH
if "%CHOIX%"=="4" goto MYSQL
if "%CHOIX%"=="5" exit
goto END

:BE
call "%~dp0dev-be.bat"
goto END

:FE
call "%~dp0dev-fe.bat"
goto END

:BOTH
start "COSKAS Backend"  cmd /k ""%~dp0dev-be.bat""
timeout /t 15 /nobreak >nul
start "COSKAS Frontend" cmd /k ""%~dp0dev-fe.bat""
echo.
echo  Backend  : http://localhost:8080/swagger-ui.html
echo  Frontend : http://localhost:4200
echo.
goto END

:MYSQL
call "%~dp0init-mysql.bat"
goto END

:END
