# Guía rápida: inclusión de regalos

## 1. Añadir un regalo a un perfil

### Flujo recomendado (evita duplicados y desorden)
1. Añade el producto al almacén (`src/data/secondary-gifts-es.json`) con los campos mínimos:
  
{
  "id": "small-gift-15-35-nombre-corto",
  "recipient": "EL DETALLE",
  "emoji": "",
  "tier": "person",
  "price_range": "15-35",
  "asin": "B0XXXX",
  "product_name": "Nombre corto del producto",
  "image": "/images/producto.webp",
  "tag": "skaldcraft-21",
  "marketplace": "www.amazon.es",
  "affiliate_url_format": "https://www.amazon.es/dp/B0XXXX/?tag=skaldcraft-21"
}

2) Promover al escaparate
node manage.js promote <ID_o_ASIN>

3) Generar copy automáticamente
node tools/rewrite-gifts-copy.js

4) Validar
npm run validate:titles
npm run check:health
   ```

### Notas importantes
- No edites `gifts.json` a mano si puedes usar `manage.js`; evita duplicados y desorden.
- Si añades manualmente, asegúrate de que el prefijo del `id` coincide con el perfil (`RECIPIENT_PREFIX_MAP`).
- `price_range` debe ser uno de: `under15`, `15-35`, `35-70`, `70-150`.
- La imagen debe existir en `public/images`.

---

## 2. Añadir una página temática nueva

### Estructura mínima
1. Crea el fichero de guía en `src/data/themed-guides/<slug>.js` siguiendo el patrón de `regalos-contra-el-calor.js`.
2. Regístrala en `src/data/themed-guides/index.js` (`guideCards`).
3. Crea la página en `src/pages/<Name>Page.jsx` usando `ThemedPageTemplate`.
4. Añade la ruta en `src/App.jsx`.
5. Crea `src/data/guide-products/<slug>.json` para los productos de la guía.

### Productos de la guía (esquema mínimo)
Cada entrada solo necesita:
```json
{
  "id": "id-unico",
  "asin": "B0XXXX",
  "image": "/images/x.webp",
  "title": "Nombre corto del producto",
  "context": "contexto de uso (opcional)"
}
```
El copy se genera automáticamente con `buildGuideCards(...)`.

En la guía:
```js
import products from '@/data/guide-products/<slug>.json';
import { buildGuideCards } from '@/lib/guideCopy';

// ...
cards: buildGuideCards(products['section-id']),
```

### Añadir productos a la guía
```bash
npm run guide:add -- --guide <slug> --section <section-id> --asin B0XXXX --title "Nombre" --image /images/x.webp --context "contexto"
```

---

## 3. Añadir un “Regalo Estrella” (Mundial / eventos)

```bash
npm run estrella:add -- --badge REGALO_ESTRELLA --name "Nombre" --asin B0XXXX --image /images/x.webp --section casa
```

Opcionales: `--context`, `--why-here`, `--best-for`, `--not-ideal-for`.

Los datos viven en `src/data/guide-products/estrella.json`.  
`description` se genera automáticamente si no la proporcionas.

---

## 4. Evitar errores comunes

- **Duplicados**: usa `manage.js promote` o los scripts `guide:add` / `estrella:add` (validan duplicados).
- **Imágenes**: verifica que existan en `public/images` antes de añadir.
- **Copy**: no escribas copy manual salvo que aporte un ángulo concreto; deja que se genere automáticamente.
- **No mezclar fuentes**:
  - Perfiles → `gifts.json`
  - Guías temáticas → `guide-products/<slug>.json`
  - Regalos Estrella → `guide-products/estrella.json`
- **Validación dirigida** (no toda la web):
  ```bash
  npm run validate:titles
  npm run check:health
  npx vitest run
  npm run build
  ```
- **No edites arrays de tarjetas a mano** si puedes usar los scripts; evita inconsistencias.

---

## 5. Comandos rápidos

```bash
# Perfil
node manage.js promote <ID_o_ASIN>
node tools/rewrite-gifts-copy.js

# Guía temática
npm run guide:add -- --guide <slug> --section <id> --asin B0XXXX --title "..." --image /images/x.webp

# Regalo Estrella
npm run estrella:add -- --badge REGALO_ESTRELLA --name "..." --asin B0XXXX --image /images/x.webp --section casa

# Validación
npm run validate:titles
npm run check:health
npm run build
```