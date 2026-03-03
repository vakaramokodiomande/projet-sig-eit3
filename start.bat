@echo off
REM Script de démarrage du projet SIG - EIT3 pour Windows

title SIG - EIT3 Fleet Tracking System
cls

echo.
echo ======================================
echo    SYSTEME DE SUIVI DE FLOTTE EIT3
echo ======================================
echo.

echo Verification de PostgreSQL...
psql -U postgres -c "SELECT 1" >nul 2>&1
if errorlevel 1 (
    echo [ERREUR] PostgreSQL n'est pas accessible
    echo Assurez-vous que PostgreSQL est demarre
    pause
    exit /b 1
)
echo [OK] PostgreSQL est accessible
echo.

REM Ouvrir 2 terminaux pour backend et frontend
echo Demarrage du backend (port 5000)...
start cmd /k "cd server && npm install && npm start"

echo Demarrage du frontend (port 3000)...
start cmd /k "cd client && npm install && npm start"

echo.
echo Application en demarrage...
echo - Backend: http://localhost:5000
echo - Frontend: http://localhost:3000
echo.
echo Appuyez sur Entree pour fermer cette fenetre
pause
