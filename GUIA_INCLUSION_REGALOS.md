# Guía rápida: inclusión de regalos

## 1. Añadir un regalo a un perfil

### Flujo recomendado (un solo comando)


node tools/add-profile-product.mjs --asin B0XXXX --profile for-someone-who-has-everything --range 15-35 --image /images/secador-zapatos.webp --amazon-title "Secador de Zapatos Eléctrico, Desodorizante y para Secar Zapatos y Secador de Zapatos Portátil con Luz Ultravioleta" --amazon-desc "Secador de zapatos portátil de buena durabilidad..."


node tools/add-profile-product.mjs --asin B07QJ7BVM4 --profile for-someone-who-has-everything --range 15-35 --image /images/secador-zapatos.webp --amazon-title "Secador de Zapatos Eléctrico, Desodorizante y para Secar Zapatos y Secador de Zapatos Portátil con Luz Ultravioleta" --amazon-desc "Secador de zapatos portátil de buena durabilidad: hecho de material de alta calidad, es duradero, resistente al desgaste y se puede utilizar durante mucho tiempo.
Ahorro de energía y calentamiento rápido: calentamiento rápido, de 360 grados de temperatura constante, sin quemaduras, sin deformaciones, sin dañar los zapatos. Disipación de porosa de doble , circulación de aire caliente, incluso los puntos muertos se pueden secar de manera uniforme.
Secador de botas multifuncional: y desodoriza zapatos y guantes. Elimina la humedad, el sudor y el mal olor de tu calzado. tus zapatos de la humedad, manteniendo tus pies cómodos y secos.
Temperatura constante y seguridad: el generador de , temperatura alta de larga duración. El control de temperatura está diseñado para proteger los zapatos del sobrecalentamiento o quemaduras. La temperatura constante puede eliminar eficazmente la humedad y el olor de zapatos sin dañarlos.
Portátil y fácil de usar: el secador de pies es compacto y versátil, ya que es muy fácil de llevar de viaje y guardar. Imprescindible para deportes al aire libre, tareas domésticas, caza, senderismo, camping, pesca, etc."


Esto:
1. Crea la ficha mínima en `secondary-gifts-es.json`.
2. La promueve al escaparate (`manage.js promote`).
3. Genera el copy automáticamente solo para ese producto (`copy:enrich`).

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

## 2. Añadir una página temática nueva

### Estructura mínima
1. Crear `src/data/themed-guides/<slug>.js` (copiar estructura de `regalos-contra-el-calor.js`).
2. Registrar en `src/data/themed-guides/index.js`.
3. Crear página en `src/pages/<Name>Page.jsx`.
4. Añadir ruta en `src/App.jsx`.
5. Crear `src/data/guide-products/<slug>.json`.

### Productos de la guía (esquema mínimo)
```json
{
  "id": "id-unico",
  "asin": "B0XXXX",
  "image": "/images/x.webp",
  "title": "Nombre corto",
  "context": "contexto de uso (opcional)",
  "amazon_description": "Descripción breve de Amazon (opcional)"
}
```

En la guía:
```js
cards: buildGuideCards(products['section-id']),
```

### Añadir productos a la guía
```bash
npm run guide:add -- \
  --guide <slug> \
  --section <section-id> \
  --asin B0XXXX \
  --title "Nombre corto" \
  --image /images/x.webp \
  --context "contexto de uso" \
  --amazon-desc "Descripción breve de Amazon (opcional)"
```

---

## 3. Añadir un “Regalo Estrella”

```bash
npm run estrella:add -- \
  --badge REGALO_ESTRELLA \
  --name "Nombre" \
  --asin B0XXXX \
  --image /images/x.webp \
  --section casa \
  --amazon-desc "Descripción breve de Amazon (opcional)"
```

Opcionales: `--context`, `--why-here`, `--best-for`, `--not-ideal-for`.

---

## 4. Copy: cómo funciona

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

## 5. Imágenes

- Formatos soportados por el flujo: `.webp` (recomendado) y `.jpg/.png` (se convierten con `compress-images.mjs`).
- Nombres esperados:
  - Principal: `nombre.webp`
  - Miniatura (opcional, para `GiftCard`): `nombre-320.webp`
- Si solo subes `nombre.webp`, funciona, pero `GiftCard` intentará cargar `-320.webp` (fallback al principal).

---

## 6. Evitar errores comunes

- **Duplicados**: los scripts validan por `id` y `asin`.
- **Imágenes**: verifica que existan en `public/images`.
- **No mezclar fuentes**:
  - Perfiles → `gifts.json` (vía `profile:add`)
  - Guías → `guide-products/<slug>.json`
  - Regalos Estrella → `guide-products/estrella.json`
- **Validación dirigida** (no toda la web):
  ```bash
  npm run validate:titles
  npm run check:health
  npm run build
  ```
- **No ejecutar `rewrite-gifts-copy.js`** salvo que quieras regenerar todo intencionalmente.

---

## 7. Comandos rápidos

```bash
# Perfil
npm run profile:add -- --asin B0XXXX --profile cocinillas --range 15-35 --amazon-title "..." --image /images/x.webp --amazon-desc "..."

# Guía temática
npm run guide:add -- --guide <slug> --section <id> --asin B0XXXX --title "..." --image /images/x.webp --amazon-desc "..."

# Regalo Estrella
npm run estrella:add -- --badge REGALO_ESTRELLA --name "..." --asin B0XXXX --image /images/x.webp --section casa --amazon-desc "..."

# Copy
npm run copy:enrich
npm run copy:enrich -- --asin B0XXXX

# Validación
npm run validate:titles
npm run check:health
npm run build
```