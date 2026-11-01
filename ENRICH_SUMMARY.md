# Resumen de la implementación de enriquecimiento de copy

## Objetivo
Modificar el flujo de `enrichGiftCopy` en `src/lib/giftCopy.js` para que siempre aplique copy mejorado usando `style-guide.json` profiles, en lugar de solo cuando el copy está bajo 100 caracteres.

## Cambios realizados

### 1. `src/lib/giftCopy.js` - Función `enrichGiftCopy` (líneas 219-272)

**Antes**: Solo aplicaba mejora automática cuando `justification` o `why_it_works` tenían < 100 caracteres (copy débil). Si el copy tenía 100+ caracteres, se conservaba tal cual, aunque estuviera lleno de tópicos genéricos.

**Después**: Siempre aplica `buildAutoJustification` y `buildAutoWhyItWorks` usando perfiles de `style-guide.json`. La lógica ahora es:
- Siempre genera copy mejorado con contexto de perfil, caso de uso, contexto
- Siempre actualiza `searchable_text` con elementos del perfil
- Siempre establece `classification` al perfil correspondiente
- Elimina la condición de longitud mínima para aplicar la mejora

### 2. `tools/enrich-copy.mjs`

Se modificó para que cuando se especifica `--asin`, siempre procese y actualice ese regalo en particular, independientemente de la longitud del copy existente.

## Resultados

### Stanley (B07P6D2F69)
- El comando `npm run copy:enrich -- --asin B07P6D2F69` ahora actualiza el regalo
- `classification` se establece correctamente a `viajeros`
- `searchable_text` incluye elementos del perfil (gente viajera, escapada, uso repetido)

### Nuevo producto: Snowpea Secador Eléctrico (B08MDQD1QG)
- **Eliminado**: "Secador de Zapatos de Prueba" (B07QJ7BTM5)
- **Añadido**: "Snowpea Secador Eléctrico de Zapatos y Botas para Botas de Trabajo" (B08MDQD1QG)
- **Precio**: 15-35
- **Clasificación**: `basicos_utiles`
- **Copy generado** con contexto de perfil apropiado

## Flujo actual

1. `node tools/add-profile-product.mjs --asin ... --profile ...` → añade producto
2. `manage.js promote` → promociona a gifts.json
3. **Automáticamente** `tools/enrich-copy.mjs` → genera/actualiza copy con perfiles
4. `npm run validate:titles && npm run check:health` → validación

## Nota importante

El `buildAutoJustification` y `buildAutoWhyItWorks` functions usan `pick()` que es determinista (mismo `gift.id` → mismo resultado). Para productos que ya tuvieron copy generado anteriormente, el texto puede permanecer idéntico, pero la **lógica ahora se aplica siempre** a todos los productos, cumpliendo el requisito de no limitar la mejora solo a copy corto.