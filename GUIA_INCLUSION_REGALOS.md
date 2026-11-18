# Guía rápida: inclusión de regalos y guías

## 1. Añadir un regalo a un perfil (catálogo)

### Flujo recomendado (un solo comando)

```bash
node tools/add-profile-product.mjs --asin B0XXXX --profile for-someone-who-has-everything --range 15-35 --image /images/producto.webp --amazon-title "Título de Amazon" --amazon-desc "Descripción breve de Amazon (opcional)"
```

Esto:
1. Crea la ficha mínima en `secondary-gifts-es.json`.
2. La promueve al escaparate (`manage.js promote`).
3. Genera el copy automáticamente solo para ese producto (`copy:enrich`).

> **Importante:** promover un regalo **no elimina** los regalos anteriores del mismo perfil y rango de precio. Todos se acumulan en `gifts.json`: la homepage muestra el último promovido y el resto sigue visible en la página de perfil, en los filtros y en la búsqueda. Solo se mueven al almacén los productos retirados explícitamente con `node manage.js demote`.

### Campos clave
- `--profile`: id de perfil (ej. `cocinillas`, `viajeros`, `mama`).
- `--range`: `under15`, `15-35`, `35-70`, `70-150`.
- `--amazon-title`: se optimiza automáticamente (primera cláusula, ≤65 caracteres).
- `--title`: fuerza un título final si no quieres optimización automática.
- `--amazon-desc`: opcional; mejora mucho el copy (más concreto y variado).

### Validar
```bash
npm run validate:titles
npm run check:health
```

---

## 2. Añadir o editar una guía temática

Las guías viven como JSON en `src/data/guides/<slug>.json` (cargadas por `src/data/guides/index.js`, definidas/validadas por `src/lib/guides.js` y renderizadas por `src/pages/GuideRoute.jsx` + `src/components/GuidePage.jsx`).

### Estructura mínima
1. Crear `src/data/guides/<slug>.json` (usa como referencia una guía existente, p. ej. `regalos-contra-el-calor.json` o `mundial-futbol-2026.json`).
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

> Nota: `tools/add-guide-product.mjs` y `tools/add-estrella-product.mjs` corresponden al flujo antiguo de `guide-products/` y no reflejan el sistema actual de guías JSON.

---

## 3. Copy: cómo funciona

- **No se reescribe globalmente** (`rewrite-gifts-copy.js` no se usa en el flujo normal).
- `copy:enrich` genera copy **solo si falta o es débil**:
  ```bash
  npm run copy:enrich            # todos los que falten
  npm run copy:enrich -- --asin B0XXXX  # uno concreto
  ```
- Si aportas `amazon_description`, el copy será más concreto y variado.
- Si no la aportas, se usa `product_name` + perfil + rango (más genérico).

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
- **No ejecutar `rewrite-gifts-copy.js`** salvo que quieras regenerar todo intencionalmente.

---

## 6. Comandos rápidos

```bash
# Regalo de perfil/catálogo
node tools/add-profile-product.mjs --asin B0XXXX --profile cocinillas --range 15-35 --amazon-title "..." --image /images/x.webp --amazon-desc "..."

# Copy
npm run copy:enrich
npm run copy:enrich -- --asin B0XXXX

# Validación
npm run validate:titles
npm run validate:data
npm run check:health
npm run build
```
