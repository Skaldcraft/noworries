# Lista cada archivo de tools/ y quién lo referencia (package.json, otros tools, src, config, docs).
# Sin referencias = candidato a borrar. Ejecutar en la raíz del proyecto.
Get-ChildItem tools -File | ForEach-Object {
  $n = $_.Name
  $refs = git grep -l -F $n -- . ":!tools/$n"
  "{0,-38} {1}" -f $n, (($refs | Select-Object -First 4) -join ', ')
}
# Archivos que sobreviven del cluster smoke (debe quedar vacío tras la limpieza):
git grep -n -i "smoke" -- . ":!package-lock.json"
