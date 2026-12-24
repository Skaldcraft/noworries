# Guía rápida: inclusión de regalos y guías (ES + EN)

## 1. Añadir un regalo a un perfil (catálogo) — comando unificado

Un solo comando para ambos mercados; el ASIN es **específico de cada mercado** y la idea compartida se identifica con `concept_key`:

```bash
# Español (amazon.es)
npm run gift:add -- --locale es --asin B0XXXX --profile cocinillas --range 15-35 \
  --image /images/producto.webp --amazon-title "Título de Amazon" --amazon-desc "Descripción de Amazon" \
  --concept acero-espuma-limpieza

# Inglés (amazon.com / Canadá, fase pre-afiliado)
npm run gift:add -- --locale en --asin B0YYYY --profile mom --range 15-35 \
  --image /images/producto.webp --amazon-title "Amazon title" --amazon-desc "Amazon description" \
  --concept crochet-heart-planter
```

Varios a la vez (se valida todo antes de escribir):

```bash
npm run gift:add -- --file nuevos.json --dry-run
npm run gift:add -- --file nuevos.json
```

```json
[{ "locale": "es", "asin": "B0XXXX", "profile": "mama", "price": 24.9, "image": "/images/x.webp", "amazon-title": "Título", "amazon-desc": "Descripción" }]
```

`price` sustituye a `--range`. En ES se infieren además `bannerThemes` y `searchTerms`: revísalos.

`npm run profile:add` y `node tools/add-profile-product.mjs` siguen funcionando como alias de `gift:add --locale es`.

Esto:
1. Crea la ficha autoinfiriendo `gift_type`, `use_contexts` y niveles de clasificación a partir de `--amazon-desc`, `--amazon-title`, `--profile` y `--range` (los flags `--type`, `--contexts`, `--effort`, `--risk`, `--novelty`, `--practicality`, `--value`, `--premium`, `--note` quedan como sobrescritura opcional). Normaliza el título y la ruta de imagen, y marca `concept_key`.
2. **En ES y EN:** la ficha entra en su catálogo con `copy_status: "pending"` y no se ve en la web.
3. Genera el borrador con `copy:draft`, revísalo y publícalo con `copy:apply`. No hay plantilla de respaldo.
4. Con `--dry-run` imprime la ficha sin escribir nada.

> **Importante:** añadir un regalo **no elimina** los anteriores del mismo perfil y rango de precio. Todos se acumulan en `gifts.json`: la homepage muestra el último añadido y el resto sigue visible en la página de perfil, en los filtros y en la búsqueda. `src/data/secondary-gifts-es.json` es solo un **archivo de retirados**: guarda únicamente los productos que se sacan del catálogo con `node manage.js demote <id|ASIN>` y se recuperan con `node manage.js promote <id|ASIN>`.

### Campos clave
- `--locale`: `es` (por defecto) o `en`.
- `--concept`: clave estable de la idea de regalo para emparejar ES ↔ EN aunque el ASIN sea distinto (`concept_key`). Si se omite, se infiere del id/título/perfil/rango.
- `--profile`: id de perfil (`cocinillas`, `viajeros`, `mama` en ES; `mom`, `pet-lovers`, `book-lovers`, `wellness-self-care`, `baby-shower-new-parents` en EN).
- `--range`: `under15`, `15-35`, `35-70`, `70-150`.
- `--amazon-title`: se optimiza automáticamente (primera cláusula, ≤65 caracteres).
- `--title`: fuerza un título final si no quieres optimización automática.
- `--amazon-desc`: obligatorio; se usa para autoinferir la clasificación y generar un copy más concreto y variado.

### Validar
```bash
npm run validate:titles
npm run validate:data
npm run check:english-copy   # solo catálogo EN
npm run check:health
```

---

## 1b. Coordinar ES y EN (conceptos, pendientes y enlaces publicados)

```bash
npm run gift:pending                        # conceptos en ambos / solo ES / solo EN, copy pendiente y borradores
npm run gift:pending -- --concept crochet-heart-planter
npm run gift:pending -- --links --locale en

# Revisión mensual de enlaces de Amazon (misma sesión, por locale)
node tools/review-links.mjs --locale es
node tools/review-links.mjs --locale en
node tools/review-links.mjs --locale en ok --batch
node tools/review-links.mjs --locale en gone B0XXXX --note "Ya no está" --replaced-by <id-nuevo>
node tools/review-links.mjs --locale en report
```

- `review-links` imprime URLs **sin etiqueta de afiliado** para no generar clics propios; `ok|gone|changed` escribe `link_check` en el catálogo del locale y `gone`/`changed` oculta el regalo en la web hasta sustituirlo.
- `check-images` y `validate-data` cubren ya `english-gifts.json` además del catálogo ES.
- En EN, los enlaces son directos a `www.amazon.com` mientras no haya tags US/CA configurados (`VITE_US_AFFILIATE_TAG` / `VITE_CA_AFFILIATE_TAG`): nunca aparecen `amazon.es` ni `skaldcraft-21`.

---

## 2. Añadir o editar una guía temática

Las guías viven como JSON en `src/data/guides/<slug>.json` (cargadas por `src/data/guides/index.js`, definidas/validadas por `src/lib/guides.js` y renderizadas por `src/pages/GuideRoute.jsx` + `src/components/GuidePage.jsx`).

### Estructura mínima
1. Crear `src/data/guides/<slug>.json` con la estructura que se describe a continuación (no hay guías de ejemplo en el repo).
2. Campos principales: `slug`, `kind` (`event` | `season` | `evergreen`), `status` (`draft` | `published` | `archived`), `card`, `seo`, `hero`, `sections`.
3. Opcional: `window` con `{ "from": "YYYY-MM-DD", "to": "YYYY-MM-DD" }` para limitar la vigencia.
4. La ruta pública es `/:guideSlug` (fallback en `src/App.jsx`); no hace falta crear página ni ruta concreta salvo casos especiales.

### Acceso y visibilidad
- **En vivo/indexable por URL:** `status: "published"` y, si existe `window`, dentro del rango de fechas (`isGuideLive` en `src/lib/guides.js`). Si no, `GuideRoute` redirige a `/` (salvo `?preview=1` en desarrollo).
- **Visibilidad en listados:** `src/config/guide-visibility.js` (`isGuideVisible`). Es independiente del acceso por URL (puedes tener una guía publicada pero oculta en listados con `false`).

### Productos en la guía
- Cada ítem de una sección `products` referencia un producto por `id` en `items` y puede añadir texto propio (`note`, `title`, `badge`, `bestFor`, `notFor`, `context`, etc.).
- Los productos deben existir en el **catálogo** (`gifts.json`) o en **`src/data/guide-gifts.json`** (regalos exclusivos de guías / transitorios).
- `guide-gifts.json`: entradas con `pending_catalog: true` son transitorias (pendientes de pasar al catálogo con `gift:add --locale es` y de actualizar el id en la guía). Evita reutilizar el mismo id varias veces en una misma guía (la validación lo marca como error).

### Validar
```bash
npm run validate:data
npm run build
```

---

## 3. Copy: cómo funciona

Todos los textos se generan con Ollama local (`http://localhost:11434`, modelo fijo `qwen3:4b`, sin fallback ni selección automática; configurable con `OLLAMA_URL`, `OLLAMA_MODEL`, `OLLAMA_TIMEOUT_MS`, `OLLAMA_DEBUG=1`). Si el modelo no está disponible, el comando informa del error y no escribe nada.

### Flujo único ES y EN (borrador revisable; nunca auto-publica)
```bash
npm run copy:draft -- --locale es --asin B0XXXX             # guarda el borrador (--dry-run para solo verlo)
npm run copy:draft -- --locale en --all                     # todos los pendientes
# Revisa o edita src/data/copy-drafts-<locale>.json y decide:
npm run copy:apply -- --locale es --asin B0XXXX             # publica
npm run copy:apply -- --locale es --asin B0XXXX --reject    # descarta
```

- `--force` es necesario para sustituir un texto `manual` o reaplicar un borrador.
- ES se valida contra `src/lib/spanish-copy-rules.mjs`; EN contra `src/lib/english-copy-rules.mjs` (70-95 palabras en `justification`, 55-72 en `why_it_works`). El texto EN se redacta en inglés original, nunca traducido del ES.

### Reglas que cumple automáticamente
- Módulos puros compartidos: `src/lib/spanish-copy-rules.mjs` (ES) y `src/lib/english-copy-rules.mjs` (EN).
- No repite el título literal ni usa frases genéricas ni cifras/especificaciones técnicas.
- Varía por producto (semilla = id + descripción).
- Combina perfil, uso real, valor diferencial y SEO.

---

## 4. Imágenes

- Sube directamente archivos `.webp` optimizados en `public/images`.
- Si no hay `-320.webp`, `GiftCard` usará la imagen principal como fallback.
- `npm run check:images` comprueba las imágenes de los 4 ficheros de productos (`gifts.json`, `secondary-gifts-es.json` [retirados], `guide-gifts.json`, `english-gifts.json`).

---

## 5. Evitar errores comunes

- **Duplicados**: los scripts validan por `id` y `asin`, **dentro de cada locale**. El mismo `concept_key` en ES y EN es esperado y deseable; no reutilices el mismo ASIN en ambos mercados salvo confirmación.
- **Imágenes**: verifica que existan en `public/images`.
- **No mezclar fuentes**:
  - Perfiles/catálogo ES → `gifts.json` (vía `gift:add --locale es`)
  - Catálogo EN → `src/data/english-gifts.json` (vía `gift:add --locale en` + `copy:draft`/`copy:apply`)
  - Exclusivos/transitorios de guía → `src/data/guide-gifts.json`
  - Contenido y estructura de guía → `src/data/guides/<slug>.json`
- **Validación dirigida** (no toda la web):
  ```bash
  npm run validate:titles
  npm run validate:data
  npm run check:english-copy
  npm run check:images
  npm run check:links
  npm run check:health
  npm run build
  ```
- **Retiradas**: `node manage.js demote <id|ASIN>` mueve el regalo a `secondary-gifts-es.json` (recuperable con `manage.js promote`). No hace falta para añadir regalos nuevos.

---

## 6. Comandos rápidos

```bash
# Alta de regalo (ES o EN; mismos inputs, autoinferencia y concept_key)
npm run gift:add -- --locale es --asin B0XXXX --profile cocinillas --range 15-35 --amazon-title "..." --image /images/x.webp --amazon-desc "..." --concept <clave>
npm run gift:add -- --locale en --asin B0YYYY --profile mom --range 15-35 --amazon-title "..." --image /images/x.webp --amazon-desc "..." --concept <clave>

# Texto: borrador, revisión y publicación (es | en)
npm run copy:draft -- --locale es --asin B0XXXX
npm run copy:apply -- --locale es --asin B0XXXX

# Panorama ES + EN y revisión mensual de enlaces
npm run gift:pending
node tools/review-links.mjs --locale es
node tools/review-links.mjs --locale en

# Validación
npm run validate:titles
npm run validate:data
npm run check:english-copy
npm run check:images
npm run check:links
npm run check:health
npm run build
```
