@echo off
chcp 65001 >nul
title COSKAS - Frontend (Angular)
echo.
echo  ╔══════════════════════════════════════════════╗
echo  ║   COSKAS Frontend  •  Angular 18 + Tailwind  ║
echo  ║   URL : http://localhost:4200                 ║
echo  ╚══════════════════════════════════════════════╝
echo.

cd /d "%~dp0apps\coskas-fe\coskas-web"
call npm start

pause
