// Ordena gifts.json según el orden de perfiles y rangos de precio definidos en style-guide.json
// Uso: node tools/sort-gifts.cjs

const fs = require('fs');
const path = require('path');

const giftsPath = path.join(__dirname, '../src/data/gifts.json');
const styleGuidePath = path.join(__dirname, '../src/config/style-guide.json');

const gifts = JSON.parse(fs.readFileSync(giftsPath, 'utf8'));
const styleGuide = JSON.parse(fs.readFileSync(styleGuidePath, 'utf8'));

// Orden de perfiles según el orden especificado por el usuario (por título)
const profileOrderTitles = [
  "PARA TU PAREJA",
  "PARA MAMÁ",
  "PARA PAPÁ",
  "PARA BEBÉS",
  "PARA NIÑOS (5–12 AÑOS)",
  "PARA ADOLESCENTES",
  "PARA LOS ABUELOS",
  "PARA TU MEJOR AMIGO/A",
  "PARA COMPAÑERO/A",
  "PARA CUMPLEAÑEROS",
  "PARA QUIENES SE CUIDAN",
  "PARA DEPORTISTAS",
  "PARA GENTE VIAJERA",
  "AMANTES DE LOS ANIMALES",
  "PARA TECNOLÓGICOS/GAMERS",
  "PARA MANITAS",
  "PARA NUEVOS PAPÁS Y MAMÁS",
  "NUEVO HOGAR",
  "NUEVO TRABAJO/ASCENSO",
  "PARA COCINILLAS",
  "PARA CREATIVOS",
  "PARA LECTORES",
  "PARA ECOLOGISTAS",
  "PARA GENTE CASERA",
  "PARA AMIGO INVISIBLE",
  "DESPEDIDA",
  "EL DETALLE",
  "SOLO PORQUE SÍ",
  "PARA QUIEN LO TIENE TODO",
  "BÁSICOS ÚTILES"
];

// Map titles to profile keys for robust sorting
const titleToKey = {};
for (const key of Object.keys(styleGuide.profiles)) {
  const title = styleGuide.profiles[key].title.replace(' / ', '/').replace(' (5-12 AÑOS)', ' (5–12 AÑOS)').replace(' / ', '/');
  titleToKey[title.toUpperCase()] = key;
}
// Orden de rangos
const priceOrder = ['under15', '15-35', '35-70', '70-150'];

function getProfileTitle(gift) {
  // Busca el primer perfil válido en profiles (puede ser clave o título)
  if (gift.profiles && gift.profiles.length > 0) {
    const profileValue = gift.profiles[0];
    // Si es clave, obtener título
    if (styleGuide.profiles[profileValue]) {
      return styleGuide.profiles[profileValue].title.toUpperCase();
    }
    // Si es título, devolverlo normalizado
    return profileValue.toUpperCase();
  }
  // Fallback: intenta mapear recipient a título
  return (gift.recipient || '').toUpperCase();
}


// Mantiene el orden actual de perfiles y rangos, solo reubica nuevos regalos al final de su rango dentro del perfil
function reorderGiftsPreservingCurrentOrder(gifts, profileOrderTitles, priceOrder) {
  // Agrupa por perfil y rango, manteniendo el orden de aparición
  const grouped = [];
  for (const profileTitle of profileOrderTitles) {
    for (const price of priceOrder) {
      const group = gifts.filter(gift => getProfileTitle(gift) === profileTitle && gift.price_range === price);
      if (group.length > 0) grouped.push(...group);
    }
  }
  // Añade cualquier regalo que no encaje en el orden predefinido al final
  const remaining = gifts.filter(gift => !grouped.includes(gift));
  return [...grouped, ...remaining];
}

const reordered = reorderGiftsPreservingCurrentOrder(gifts, profileOrderTitles, priceOrder);
fs.writeFileSync(giftsPath, JSON.stringify(reordered, null, 2) + '\n');
console.log('Catálogo reordenado solo para nuevos regalos, conservando el orden actual de perfiles y rangos.');
