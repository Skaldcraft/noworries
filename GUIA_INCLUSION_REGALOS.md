# Guía rápida: inclusión de regalos y guías

## 1. Añadir un regalo a un perfil (catálogo)

### Flujo recomendado (un solo comando)

```bash
node tools/add-profile-product.mjs --asin B0XXXX --profile cocinillas --range 15-35 --image /images/producto.webp --amazon-title "Título de Amazon" --amazon-desc "Descripción de Amazon"
```

Esto:
1. Crea la ficha en `secondary-gifts-es.json`, autoinfiriendo `gift_type`, `use_contexts` y niveles de clasificación a partir de la descripción, el título, el perfil y el rango (los flags `--type`, `--contexts`, `--effort`, `--risk`, `--novelty`, `--practicality`, `--value`, `--premium`, `--note` quedan como sobrescritura opcional).
2. La promueve al escaparate (`manage.js promote`).
3. Genera el copy automáticamente solo para ese producto (`copy:enrich`, con Ollama `qwen3:4b`).

> **Importante:** promover un regalo **no elimina** los regalos anteriores del mismo perfil y rango de precio. Todos se acumulan en `gifts.json`: la homepage muestra el último promovido y el resto sigue visible en la página de perfil, en los filtros y en la búsqueda. Solo se mueven al almacén los productos retirados explícitamente con `node manage.js demote`.

### Campos clave
- `--profile`: id de perfil (ej. `cocinillas`, `viajeros`, `mama`).
- `--range`: `under15`, `15-35`, `35-70`, `70-150`.
- `--amazon-title`: se optimiza automáticamente (primera cláusula, ≤65 caracteres).
- `--title`: fuerza un título final si no quieres optimización automática.
- `--amazon-desc`: obligatorio; se usa tanto para autoinferir la clasificación como para generar un copy más concreto y variado.

### Validar
```bash
npm run validate:titles
npm run check:health
```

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
- `guide-gifts.json`: entradas con `pending_catalog: true` son transitorias (pendientes de pasar al catálogo con `profile:add` y de actualizar el id en la guía). Evita reutilizar el mismo id varias veces en una misma guía (la validación lo marca como error).

### Validar
```bash
npm run validate:data
npm run build
```

---

## 3. Copy: cómo funciona

- `copy:enrich` genera copy **solo si falta o es débil**. Es el flujo normal y es lo que llama `profile:add` al dar de alta un regalo:
  ```bash
  npm run copy:enrich                   # todos los que falten
  npm run copy:enrich -- --asin B0XXXX  # uno concreto
  ```
- Si quieres **reescribir el copy de un regalo concreto** (y generar su entrada SEO), usa `rewrite-gifts-copy.js` filtrando por ASIN:
  ```bash
  node tools/rewrite-gifts-copy.js --dry-run --asin=B0XXXX  # ver el texto propuesto sin escribir
  node tools/rewrite-gifts-copy.js --asin=B0XXXX            # aplicar copy + SEO de ese regalo
  ```
  Requiere Ollama local (`http://localhost:11434`, modelo fijo `qwen3:4b`, sin fallback; configurable con `OLLAMA_URL`, `OLLAMA_MODEL`, `OLLAMA_TIMEOUT_MS`); si la IA falla, se usa la plantilla de respaldo. Respeta el copy con `copy_source: "manual"` salvo que se use `--force`. Es además el único generador de `src/data/gift-seo.json`.
- **No ejecutar `rewrite-gifts-copy.js` sin filtros**: por defecto procesa todos los regalos sin entrada SEO (hoy, los 140). `--force` rehace también los que ya tienen SEO y sobrescribe el copy `manual`. La regeneración global se hace solo de forma intencional.
- `profile:add` exige `amazon_description`: con ella, la clasificación se autoinfiere y el copy resulta más concreto y variado.
- Para productos antiguos sin descripción, se usa `product_name` + perfil + rango (más genérico).

### Reglas que cumple automáticamente
- No repite el título literal.
- No menciona rangos técnicos.
- Varía por producto (semilla = id + descripción).
- Combina perfil, uso real, valor diferencial y SEO.

---

## 4. Imágenes

- Sube directamente archivos `.webp` optimizados en `public/images`.
- Si no hay `-320.webp`, `GiftCard` usará la imagen principal como fallback.

---

## 5. Evitar errores comunes

- **Duplicados**: los scripts validan por `id` y `asin`.
- **Imágenes**: verifica que existan en `public/images`.
- **No mezclar fuentes**:
  - Perfiles/catálogo → `gifts.json` (vía `profile:add`)
  - Exclusivos/transitorios de guía → `src/data/guide-gifts.json`
  - Contenido y estructura de guía → `src/data/guides/<slug>.json`
- **Validación dirigida** (no toda la web):
  ```bash
  npm run validate:titles
  npm run validate:data
  npm run check:health
  npm run build
  ```
- **No ejecutar `rewrite-gifts-copy.js` sin `--asin`** salvo que quieras regenerar todo el catálogo de forma intencional.

---

## 6. Comandos rápidos

```bash
# Regalo de perfil/catálogo
node tools/add-profile-product.mjs --asin B0XXXX --profile cocinillas --range 15-35 --amazon-title "..." --image /images/x.webp --amazon-desc "..."

# Copy (flujo normal)
npm run copy:enrich
npm run copy:enrich -- --asin B0XXXX

# Reescribir el copy y el SEO de un regalo puntual
node tools/rewrite-gifts-copy.js --dry-run --asin=B0XXXX
node tools/rewrite-gifts-copy.js --asin=B0XXXX

# Validación
npm run validate:titles
npm run validate:data
npm run check:health
npm run build
```
