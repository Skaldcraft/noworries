# Guía rápida: inclusión de regalos

## 1. Añadir un regalo a un perfil

### Flujo recomendado (un solo comando)


node tools/add-profile-product.mjs --asin B0XXXX --profile for-someone-who-has-everything --range 15-35 --image /images/secador-zapatos.webp --amazon-title "Secador de Zapatos Eléctrico, Desodorizante y para Secar Zapatos y Secador de Zapatos Portátil con Luz Ultravioleta" --amazon-desc "Secador de zapatos portátil de buena durabilidad..."


node tools/add-profile-product.mjs --asin B07QJ7BVM4 --profile quien_lo_tiene_todo --range 15-35 --image /images/secador-zapatos.webp --amazon-title "Glocusent Paquete de 2 luces de libro para leer en la cama, regalo ideal" --amazon-desc "[Iluminación más amplia y sin sombras: 125% más brillante] A diferencia de la luz recargable ordinaria, este paquete incluye 26 cuentas LED de alta calidad en diseño mejorado de doble fila, ofreciendo hasta 100 lúmenes de brillo. El cabezal de la lámpara horizontal ampliado de 4.3 pulgadas hace que sea un 125% más brillante que la luz de lectura típica de libros, mientras que el diseño de gran angular elimina perfectamente las sombras. Es la luz ideal para leer por la noche, proporcionando una iluminación uniforme y cómoda para que te pierdas en tiempo de lectura sin molestar a tu pareja.
5 temperaturas de color y atenuación continua: compacta pero increíblemente versátil, esta lámpara de lectura ofrece 5 temperaturas de color que van desde ámbar cálido (1800 K) hasta luz diurna fría (6000 K) y 5 niveles de brillo fijos (3 lm a 100 lúmenes). Aún mejor, tanto el color como el brillo admiten un ajuste continuo: simplemente pulsa durante mucho tiempo para ajustar la luz para que coincida con cualquier estado de ánimo, ya sea lectura antes de dormir, relajación o trabajo enfocado. Personaliza tu experiencia de lectura hasta el brillo exacto que prefieras
[Batería recargable USB-C y de larga duración] Di adiós a la ansiedad de carga. La batería integrada de gran capacidad de 1200 mAh ofrece hasta 90 horas de tiempo de funcionamiento en el ajuste más bajo y hasta 12 horas en el más brillante, eso es 1.5 veces más largo que muchas otras luces de lectura para libros en la cama. Con un práctico puerto USB-C (cable de carga incluido), se recarga completamente rápida y fácilmente. Un compañero indispensable para viajes, lectura al aire libre o como iluminación de emergencia fiable durante cortes de energía
Cuello de cisne flexible de 360° y clip antideslizante resistente: el cuello de cisne flexible de 360° de alta calidad se dobla y gira a cualquier ángulo, lo que te permite dirigir con precisión la luz exactamente donde la necesites. El clip está equipado con una almohadilla de silicona suave y antideslizante que agarra tu libro, lector electrónico o estante firmemente sin rayar ni deslizarse. Ligero y plegable, este clip de luz de libro cabe sin esfuerzo en cualquier mochila, por lo que es un compañero de lectura nocturna perfecto para llevar en casa o fuera
[Un regalo cuidadoso y un compromiso] Empaquetado con gran cuidado, este juego de luces de lectura con clip incluye 2 luces Glocusent para libros, 2 cables de carga USB-C, 2 manuales de usuario y 2 marcadores de cortesía, sirviendo como un regalo conmovedor para lectores de todas las edades que disfrutan de la lectura nocturna. Respaldado por una promesa de felicidad de 60 días para regalar sin preocupaciones. Cubierto por patente original y certificado FCC, CE, UKCA, estás eligiendo una mezcla perfecta de calidad, innovación y servicio al cliente."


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

- Sube directamente archivos `.webp` optimizados en `public/images`.
- Si no hay `-320.webp`, `GiftCard` usará la imagen principal como fallback.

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