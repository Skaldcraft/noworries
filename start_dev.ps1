# start_dev.ps1
<#
.SYNOPSIS
    Limpia la carpeta node_modules y reinstala dependencias para asegurar un entorno fresco.
.DESCRIPTION
    Ejecuta una limpieza completa del proyecto (eliminar módulos y lock files) 
    y luego ejecuta 'npm install' seguido de 'npm run dev'.
.NOTES
    Requiere estar ejecutado en la raíz del proyecto (C:\Proyectos\NoWorries).
#>

Write-Host "================================================" -ForegroundColor Yellow
Write-Host "   Iniciando Limpieza y Reinstalación de Dependencias" -ForegroundColor Yellow
Write-Host "================================================" -ForegroundColor Yellow

# 1. Limpieza: Elimina node_modules y package-lock.json (usa el parámetro -Force para simular rm -rf)
Remove-Item -Path node_modules -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item -Path package-lock.json -Force -ErrorAction SilentlyContinue

Write-Host "✅ Directorios de módulos y archivos lock eliminados." -ForegroundColor Green

# 2. Reinstalación (El paso más importante)
Write-Host "`n[PASO 2/2] Ejecutando 'npm install'..." -ForegroundColor Cyan
& npm install

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Dependencias instaladas exitosamente." -ForegroundColor Green
} else {
    Write-Host "❌ ERROR: Falló la instalación de dependencias. Revisa el output anterior." -ForegroundColor Red
    exit 1
}

# 3. Arranque del servidor
Write-Host "`n================================================" -ForegroundColor Yellow
Write-Host "   Iniciando Servidor de Desarrollo" -ForegroundColor Yellow
Write-Host "================================================" -ForegroundColor Yellow

npm run dev
```