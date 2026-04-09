// Ordena gifts.json según el orden de perfiles y rangos de precio definidos en style-guide.json
// Uso: node tools/sort-gifts.js

const fs = require('fs');
const path = require('path');

const giftsPath = path.join(__dirname, '../src/data/gifts.json');
const styleGuidePath = path.join(__dirname, '../src/config/style-guide.json');

const gifts = JSON.parse(fs.readFileSync(giftsPath, 'utf8'));
const styleGuide = JSON.parse(fs.readFileSync(styleGuidePath, 'utf8'));

// Orden de perfiles según style-guide
const profileOrder = Object.values(styleGuide.profiles).map(p => p.title);
// Orden de rangos
const priceOrder = ['under15', '15-35', '35-70', '70-150'];

function getProfile(gift) {
  // Busca el primer perfil válido en profiles o recipient
  if (gift.profiles && gift.profiles.length > 0) {
    return gift.profiles[0];
  }
  // Fallback: intenta mapear recipient a título de perfil
  return profileOrder.find(title => (gift.recipient || '').toUpperCase() === title.toUpperCase()) || '';
}

// Ordena los regalos
const sorted = gifts.slice().sort((a, b) => {
  const profileA = getProfile(a);
  const profileB = getProfile(b);
  const profileIdxA = profileOrder.indexOf(profileA);
  const profileIdxB = profileOrder.indexOf(profileB);
  if (profileIdxA !== profileIdxB) return profileIdxA - profileIdxB;
  // Si mismo perfil, ordenar por rango
  const priceIdxA = priceOrder.indexOf(a.price_range);
  const priceIdxB = priceOrder.indexOf(b.price_range);
  if (priceIdxA !== priceIdxB) return priceIdxA - priceIdxB;
  // Si mismo rango, mantener orden estable por id
  return (a.id || '').localeCompare(b.id || '');
});

fs.writeFileSync(giftsPath, JSON.stringify(sorted, null, 2) + '\n');
console.log('Catálogo ordenado por perfil y rango.');
