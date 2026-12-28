# Guías temáticas en reserva

Copia de las guías de eventos y temporadas retiradas de la web activa, conservada para reutilizar su contenido, estructura y activos cuando vuelva un evento o una temporada similar.

**No forman parte del flujo de la aplicación**: no tienen rutas, no se importan desde `src/`, no entran en el build, ni en ESLint, tests o validaciones (`check:links`, `check:images`, `validate:data`). Por eso no deben confundirse con código muerto: son plantillas de contenido en reserva.

## Contenido

| Carpeta | Estado original | Qué contiene |
|---|---|---|
| `eclipse-agosto-2026/` | Página sin ruta activa | `eclipse-agosto-2026.html` (plantilla completa con texto, estilos, carrusel y cuenta atrás) y `EclipseAgosto2026Page.jsx.txt` (envoltorio React histórico). |
| `mundial-futbol-2026/` | `status: archived` | `mundial-futbol-2026.json` (guía canónica: 9 secciones), página CSS y `themed-guide.js.txt` del sistema anterior. |
| `regalos-contra-el-calor/` | `status: archived` | `regalos-contra-el-calor.json` (8 secciones), `guide-products-calor.json`, página CSS y `themed-guide.js.txt`. Sus 7 ids vigentes ya apuntan al catálogo de `src/data/gifts.json`; el ventilador nebulizador (`B0H1WJT8CJ`) se retiró por no estar ya en Amazon. |
| `disfrutar-del-otono/` | `status: draft` | `disfrutar-del-otono.json` (9 secciones), `guide-products-disfrutar-del-otono.json`, página JSX y `themed-guide.js.txt`. |

Los `.js.txt` / `.jsx.txt` son código heredado de las páginas temáticas anteriores; el sufijo `.txt` evita que ESLint los analice como código activo. Para reutilizarlos, quita el sufijo al copiarlos a `src/`.

## Cómo reactivar una guía (sistema actual)

El sistema actual (`src/lib/guides.js` + `src/pages/GuideRoute.jsx`) solo necesita el JSON:

1. Copia `<guía>/<slug>.json` a `src/data/guides/<slug>.json` (`src/data/guides/index.js` carga todos los `*.json` automáticamente).
2. Ajusta `status` (`draft` o `published`) y, si aplica, `window: { from, to }`. Con `archived` o `draft` la guía permanece invisible; en dev se puede previsualizar con `?preview=1`.
3. Si la guía usa ids `guide-*`, pásalos primero al catálogo (`npm run gift:add`) y actualiza los ids en el JSON, o mantén las entradas en `src/data/guide-gifts.json`.
4. No hace falta crear ni registrar una página React: la ruta `/<slug>` la resuelve `GuideRoute.jsx`. Los `.jsx.txt` y `themed-guide.js.txt` se conservan solo como referencia histórica o si se quiere recuperar el diseño antiguo.

La página del Eclipse es la excepción: su contenido y estilos viven en `eclipse-agosto-2026.html`, no en un JSON de guía.

## Referencias relacionadas

- `public/.htaccess` y `server/static-server.js`: 301 de `/eclipse-agosto-2026` → `/`.
- `src/components/GuidePage.css`: estilos `.worldcup-guide__*` aún presentes para el diseño del Mundial.
- `public/images/`: imágenes de eclipse, mundial y calor (muchas figuran como «sin usar» en `npm run check:images` precisamente por estar en reserva).
- Versiones originales en Git: `89736db^` (Eclipse), `aa7f2a6^` (JSON de guías), `151cdd6^` (páginas y datos temáticos).
