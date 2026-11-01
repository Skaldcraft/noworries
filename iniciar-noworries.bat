@echo off
setlocal
set "ROOT=%~dp0"
cd /d "%ROOT%"

TITLE NoWorries - Desarrollo

:: --- Lee PORT del .env (fallback 5177) ---
set "PORT=5177"
for /f "usebackq tokens=2 delims==" %%v in (`findstr /I /R "^PORT=" "%ROOT%.env" 2^>nul`) do set "PORT=%%v"
echo Puerto objetivo (dev): %PORT%

:: --- ¿Node.js disponible? ---
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
  echo [ERROR] No se encontro Node.js. Instalalo e intentalo de nuevo.
  pause & exit /b 1
)

:: --- Comprueba que el puerto este libre ---
powershell -NoProfile -Command "if (Get-NetTCPConnection -LocalPort %PORT% -State Listen -ErrorAction SilentlyContinue) { exit 1 } else { exit 0 }"
if %ERRORLEVEL% NEQ 0 (
  echo Puerto %PORT% ya esta en uso — abro la instancia que ya corre.
  start "" "msedge" "http://localhost:%PORT%/"
  exit /b 0
)

:: --- Arranca Vite en desarrollo (HMR) en segundo plano ::
if not exist "%ROOT%logs" mkdir "%ROOT%logs"
echo [%date% %time%] arrancando NoWorries en dev (port %PORT%) >> "%ROOT%logs\app-%PORT%.log"
start "" /b cmd /c "npm run dev" >> "%ROOT%logs\app-%PORT%.log" 2>&1

:: --- Espera hasta que el dev server responda (máx. 30 s) ---
set "WAIT=0"
:wait
if %WAIT% geq 30 (
  echo [%date% %time%] warning: no respondio en 30 s, abro de todos modos >> "%ROOT%logs\app-%PORT%.log"
  goto :open
)
curl -s -o nul "http://localhost:%PORT%/" >nul 2>nul
if %ERRORLEVEL% EQU 0 goto :open
set /a WAIT+=1
timeout /t 1 /nobreak >nul
goto :wait

:open
echo [%date% %time%] listo, abriendo navegador en http://localhost:%PORT%/ >> "%ROOT%logs\app-%PORT%.log"
start "" "msedge" "http://localhost:%PORT%/"
