/**
 * complete-profile-migration.mjs
 * Completa las fusiones de perfiles que quedaron a medias:
 *   - manitas → papa (display fields)
 *   - lectores → creativos (display fields)
 *   - gente_casera → distribuir por tabla específica (ID rename + display fields)
 *   - limpieza de gente_casera en profileTags globalmente
 */

import { readFileSync, writeFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const giftsPath = resolve(__dirname, '../src/data/gifts.json');

const gifts = JSON.parse(readFileSync(giftsPath, 'utf-8'));

// Tabla de reasignación de IDs de for-homebodies
const homeboardiesIdMap = {
  'for-homebodies-35-70-mesa-auxiliar':             'basicos-utiles-35-70-mesa-auxiliar',
  'for-homebodies-15-35-organizador-antideslizante':'basicos-utiles-15-35-organizador-antideslizante',
  'for-homebodies-15-35-juego-mesa-guatafac':       'for-best-friend-15-35-juego-guatafac',
  'for-homebodies-15-35-humidificador-ultrasonico': 'just-because-15-35-humidificador-ultrasonico',
  'for-homebodies-70-150-barra-sonido':             'for-someone-who-has-everything-70-150-barra-sonido',
};

// Tabla de display por nuevo ID
const displayByNewId = {
  'basicos-utiles-35-70-mesa-auxiliar':             { recipient: 'BÁSICOS ÚTILES', emoji: '🧲', tier: 'occasion', profiles: ['Básicos útiles'] },
  'basicos-utiles-15-35-organizador-antideslizante':{ recipient: 'BÁSICOS ÚTILES', emoji: '🧲', tier: 'occasion', profiles: ['Básicos útiles'] },
  'for-best-friend-15-35-juego-guatafac':           { recipient: 'PARA TU MEJOR AMIGO/A', emoji: '👯‍♂️', tier: 'person', profiles: ['Para tu mejor amigo/a'] },
  'just-because-15-35-humidificador-ultrasonico':   { recipient: 'UN DETALLE SIN MÁS', emoji: '🎁', tier: 'occasion', profiles: [] },
  'for-someone-who-has-everything-70-150-barra-sonido': { recipient: 'PARA QUIEN LO TIENE TODO', emoji: '🪄', tier: 'personality', profiles: [] },
};

// Cluebox: cambiar de sinocasionespecial a mejor_amigo
const clueboxOldId = 'for-sinocasionespecial-35-70-juego-escape';
const clueboxNewId = 'for-best-friend-35-70-juego-escape-cluebox';

let changes = 0;

const updated = gifts.map((gift) => {
  const g = { ...gift };

  // 1. for-diy-* → papa (display fields)
  if (g.id.startsWith('for-diy-') && g.recipient === 'PARA MANITAS') {
    g.recipient = 'PARA PAPÁ';
    g.emoji = '👨';
    g.tier = 'person';
    console.log(`[manitas→papa] ${g.id}`);
    changes++;
  }

  // 2. for-readers-* → creativos (display fields)
  if (g.id.startsWith('for-readers-') && (g.recipient === 'PARA LECTORES' || g.emoji === '📖')) {
    g.recipient = 'PARA CREATIVOS';
    g.emoji = '🎨';
    // tier stays personality
    console.log(`[lectores→creativos] ${g.id}`);
    changes++;
  }

  // 3. for-homebodies-* → reasignación por tabla
  if (homeboardiesIdMap[g.id]) {
    const newId = homeboardiesIdMap[g.id];
    const display = displayByNewId[newId];
    g.id = newId;
    g.recipient = display.recipient;
    g.emoji = display.emoji;
    g.tier = display.tier;
    if (display.profiles.length > 0) {
      g.profiles = display.profiles;
    } else {
      delete g.profiles;
    }
    // Limpiar profileTags de gente_casera
    if (Array.isArray(g.profileTags)) {
      g.profileTags = g.profileTags.filter(t => t !== 'gente_casera');
    }
    console.log(`[homebodies remap] ${gift.id} → ${newId}`);
    changes++;
  }

  // 4. Cluebox: for-sinocasionespecial → for-best-friend
  if (g.id === clueboxOldId) {
    g.id = clueboxNewId;
    g.recipient = 'PARA TU MEJOR AMIGO/A';
    g.emoji = '👯‍♂️';
    g.tier = 'person';
    if (Array.isArray(g.profileTags)) {
      g.profileTags = g.profileTags.filter(t => t !== 'gente_casera');
    }
    console.log(`[cluebox→mejor_amigo] ${clueboxOldId} → ${clueboxNewId}`);
    changes++;
  }

  // 5. Limpiar gente_casera de profileTags en cualquier otro producto
  if (Array.isArray(g.profileTags) && g.profileTags.includes('gente_casera')) {
    g.profileTags = g.profileTags.filter(t => t !== 'gente_casera');
    console.log(`[cleanup profileTags] removed gente_casera from ${g.id}`);
    changes++;
  }

  return g;
});

writeFileSync(giftsPath, JSON.stringify(updated, null, 2) + '\n', 'utf-8');
console.log(`\n✓ Completado. ${changes} cambios aplicados a gifts.json`);
