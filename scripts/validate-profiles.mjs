import { readFileSync } from 'node:fs';
import path from 'node:path';

const styleGuide = JSON.parse(
  readFileSync(path.resolve('src/config/style-guide.json'), 'utf8')
);

const gifts = JSON.parse(
  readFileSync(path.resolve('src/data/gifts.json'), 'utf8')
);

const secondaryGifts = JSON.parse(
  readFileSync(path.resolve('src/data/secondary-gifts-es.json'), 'utf8')
);

const expectedOrder = [
  'pareja',
  'mama',
  'papa',
  'bebes',
  'ninos',
  'adolescentes',
  'abuelos',
  'mejor_amigo',
  'deportistas',
  'viajeros',
  'mascotas',
  'cocinillas',
  'creativos',
  'videojugadores',
  'tecnologicos',
  'vidaconsciente',
  'amigo_invisible',
  'companeros',
  'celebraciones',
  'basicos_utiles',
  'nueva_etapa',
  'detalle',
  'quien_lo_tiene_todo',
];

const actualOrder = Object.keys(styleGuide.profiles || {});

console.log('--- Orden de perfiles ---');

if (JSON.stringify(actualOrder) === JSON.stringify(expectedOrder)) {
  console.log('OK: el orden físico de style-guide.json es correcto.');
} else {
  console.error('ERROR: el orden de style-guide.json no coincide.');
  console.error('Esperado:', expectedOrder.join(', '));
  console.error('Actual:', actualOrder.join(', '));
}

console.log('\n--- Títulos canónicos ---');

const expectedTitles = {
  abuelos: 'PARA ABUELOS',
  companeros: 'PARA COMPAÑEROS',
  celebraciones: 'PARA CELEBRACIONES',
  mascotas: 'PARA AMANTES DE LOS ANIMALES',
};

for (const [profileId, expectedTitle] of Object.entries(expectedTitles)) {
  const actualTitle = styleGuide.profiles?.[profileId]?.title;

  if (actualTitle === expectedTitle) {
    console.log(`OK: ${profileId} → ${actualTitle}`);
  } else {
    console.error(
      `ERROR: ${profileId} debería ser "${expectedTitle}", pero es "${actualTitle}".`
    );
  }
}

console.log('\n--- Mapeo de IDs de regalo ---');

const idToProfileMap = {
  'for-couple': 'pareja',
  'for-mom': 'mama',
  'for-dad': 'papa',
  'for-babies': 'bebes',
  'for-newparents': 'bebes',
  'for-kids': 'ninos',
  'for-teens': 'adolescentes',
  'for-grandparents': 'abuelos',
  'for-best-friend': 'mejor_amigo',
  'for-coworker': 'companeros',
  'for-selfcare': 'vidaconsciente',
  'for-eco-friendly': 'vidaconsciente',
  'for-fitness': 'deportistas',
  'for-traveler': 'viajeros',
  'for-petowner': 'mascotas',
  'for-techies': 'tecnologicos',
  'for-gamers': 'videojugadores',
  'for-diy': 'papa',
  'for-cooks': 'cocinillas',
  'for-creative-persons': 'creativos',
  'for-readers': 'creativos',
  'for-invisible-friend': 'amigo_invisible',
  'invisible-friend': 'amigo_invisible',
  'new-home': 'nueva_etapa',
  'new-job': 'nueva_etapa',
  'farewell': 'nueva_etapa',
  'small-gift': 'detalle',
  'just-because': 'detalle',
  'for-sinocasionespecial': 'detalle',
  detalle: 'detalle',
  'solo-porque-si': 'detalle',
  'for-someone-who-has-everything': 'quien_lo_tiene_todo',
  'quien-lo-tiene-todo': 'quien_lo_tiene_todo',
  'for-celebration': 'celebraciones',
  'basicos-utiles': 'basicos_utiles',
};

const legacyAliases = {
  gente_tecnologica: 'tecnologicos',
  para_videojugadores: 'videojugadores',
  sin_ocasion_especial: 'detalle',
  nuevo_hogar: 'nueva_etapa',
};

function getProfileIdFromGiftId(giftId) {
  if (!giftId || typeof giftId !== 'string') return null;

  const prefix = Object.keys(idToProfileMap)
    .filter((key) => giftId.startsWith(key))
    .sort((a, b) => b.length - a.length)[0];

  if (!prefix) return null;

  const profileId = idToProfileMap[prefix];

  return legacyAliases[profileId] || profileId;
}

const testGiftIds = [
  ['for-eco-friendly-15-35-filtro-infusor', 'vidaconsciente'],
  ['invisible-friend-under15-Pajitas-reutilizables', 'amigo_invisible'],
  ['detalle-under15-Calcetines-divertidos', 'detalle'],
  ['solo-porque-si-under15-Jabon-acero-quirurgico', 'detalle'],
  ['quien-lo-tiene-todo-under15-Papelanderia-estiercol', 'quien_lo_tiene_todo'],
  ['for-techies-15-35-ejemplo', 'tecnologicos'],
  ['for-gamers-15-35-ejemplo', 'videojugadores'],
];

for (const [giftId, expectedProfile] of testGiftIds) {
  const actualProfile = getProfileIdFromGiftId(giftId);

  if (actualProfile === expectedProfile) {
    console.log(`OK: ${giftId} → ${actualProfile}`);
  } else {
    console.error(
      `ERROR: ${giftId} debería resolver a "${expectedProfile}", pero resuelve a "${actualProfile}".`
    );
  }
}

console.log('\n--- Regalos sin perfil reconocible ---');

const allGifts = [
  ...gifts,
  ...secondaryGifts,
];

const unknownGifts = allGifts.filter((gift) => !getProfileIdFromGiftId(gift.id));

if (unknownGifts.length === 0) {
  console.log('OK: todos los regalos tienen un perfil canónico reconocible.');
} else {
  console.error(`ERROR: ${unknownGifts.length} regalos sin perfil reconocible:`);

  unknownGifts.forEach((gift) => {
    console.error(`- ${gift.id} | recipient: ${gift.recipient}`);
  });
}
