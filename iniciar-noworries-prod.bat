@echo off
setlocal
set "ROOT=%~dp0"
cd /d "%ROOT%"

TITLE NoWorries - Produccion local

:: --- Lee PORT_PROD del .env (fallback 5178) ---
set "PORT=5178"
for /f "usebackq tokens=2 delims==" %%v in (`findstr /I /R "^PORT_PROD=" "%ROOT%.env" 2^>nul`) do set "PORT=%%v"
echo Puerto objetivo (prod): %PORT%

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

:: --- Build (aborta si falla) + vite preview ---
if not exist "%ROOT%logs" mkdir "%ROOT%logs"
echo [%date% %time%] arranque prod (port %PORT%) >> "%ROOT%logs\app-prod-%PORT%.log"
echo [1/2] Construyendo produccion: npm run build >> "%ROOT%logs\app-prod-%PORT%.log"
echo [%date% %time%] build ... >> "%ROOT%logs\app-prod-%PORT%.log"
call npm run build >> "%ROOT%logs\app-prod-%PORT%.log" 2>&1
if %ERRORLEVEL% NEQ 0 (
  echo [%date% %time%] BUILD FALLIDO — revisa logs\app-prod-%PORT%.log >> "%ROOT%logs\app-prod-%PORT%.log"
  echo [ERROR] El build fallo. Revisa logs\app-prod-%PORT%.log
  pause
  exit /b 1
)

echo [2/2] Lanzando vite preview en puerto %PORT% >> "%ROOT%logs\app-prod-%PORT%.log"
start "" /b cmd /c "npm run preview" >> "%ROOT%logs\app-prod-%PORT%.log" 2>&1

:: --- Espera hasta que responda (máx. 30 s) ---
set "WAIT=0"
:wait
if %WAIT% geq 30 (
  echo [%date% %time%] warning: no respondio en 30 s, abro de todos modos >> "%ROOT%logs\app-prod-%PORT%.log"
  goto :open
)
curl -s -o nul "http://localhost:%PORT%/" >nul 2>nul
if %ERRORLEVEL% EQU 0 goto :open
set /a WAIT+=1
timeout /t 1 /nobreak >nul
goto :wait

:open
echo [%date% %time%] listo, abriendo navegador en http://localhost:%PORT%/ >> "%ROOT%logs\app-prod-%PORT%.log"
start "" "msedge" "http://localhost:%PORT%/"
