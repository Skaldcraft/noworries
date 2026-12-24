# noworries

Estado: entorno de pruebas (pre-publicacion).

Este proyecto puede operar con la API de Amazon cuando este disponible y, mientras tanto, degradar de forma segura con datos de respaldo.

## Requisitos

- Node.js 20+
- npm 10+

## Scripts principales

- `npm run dev`: arranque local con Vite en puerto 3000
- `npm run build`: build de produccion
- `npm run start`: arranque del servidor Node/Express para servir `dist`
- `npm run preview`: vista previa del build con Vite
- `npm run lint`: lint estricto (errores)
- `npm run lint:warn`: lint completo (errores + warnings)

## Configuracion de despliegue

El archivo `app-config.js` en la raiz es el punto unico de configuracion para:
- **BASE_PATH**: subcarpeta donde se aloja la app (ejemplo: `/preview-noworries-2026`).
- **PORT**: puerto para el servidor de produccion local.

Si cambias `BASE_PATH`, ejecuta `npm run build` para regenerar el output con la ruta correcta.

## Flujo recomendado antes de publicar

1. `npm install`
2. `npm run lint`
3. `npm run build`
4. `npm run start` o `npm run preview` para validacion manual

## Checklist de pre-lanzamiento

- [ ] Build y lint en verde
- [ ] Rutas criticas comprobadas: home, perfil y detalle
- [ ] Enlaces externos con `rel="noopener noreferrer"` cuando usan `target="_blank"`
- [ ] Variables de entorno revisadas para el entorno de despliegue
- [ ] Fallos de API verificados (mensaje al usuario y fallback funcional)
- [ ] Prueba movil basica en navegadores comunes

## Datos de respaldo

- El catálogo operativo ES es `src/data/gifts.json` y el EN es `src/data/english-gifts.json`; no se generan copias derivadas.
- `src/data/secondary-gifts-es.json` es solo el archivo de regalos retirados (`node manage.js demote`), recuperables con `manage.js promote`.

## Nota sobre Amazon API

El frontend esta preparado para usar el endpoint configurado en `VITE_API_URL` o `/api/products`.
Si la API no responde o no esta activa, la aplicacion usa fallback para mantener la experiencia funcional.


## Orden automático del catálogo

Al promover o añadir un regalo usando `node manage.js promote [ID/ASIN]`, el script inserta el regalo en gifts.json respetando automáticamente el orden por perfil (según style-guide.json) y por rango de precio (`under15`, `15-35`, `35-70`, `70-150`).

No es necesario ordenar manualmente después de cada inserción. El catálogo se mantiene siempre ordenado si se usa el script de promoción.

## Nota sobre los campos `recipient` y `profiles` en gifts.json

- El campo `recipient` se usa en el frontend para mostrar el destinatario y para accesibilidad (aria-label).
- El campo `profiles` se usa para el filtrado y la selección de perfiles en la interfaz.
- Ambos campos son necesarios para la fiabilidad y funcionalidad actual del catálogo y la UI.
- Eliminar o fusionar estos campos puede causar problemas de visualización o filtrado.
- Mantener ambos campos sincronizados y correctamente rellenados en cada entrada de regalo.
