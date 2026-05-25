const fs = require('fs');
const gifts = JSON.parse(fs.readFileSync('src/data/gifts.json', 'utf8'));
const themePages = {
  'mundial-2026': {
    label: 'Mundial',
    groups: [
      {
        id: 'productos-casa',
        label: 'Selección para casa',
        title: 'Para ver el Mundial en casa',
        useCaseTags: ['ver-en-casa', 'ambiente'],
        profileTags: ['gente_tecnologica', 'basicos_utiles'],
        limit: 4,
      },
      {
        id: 'productos-viaje',
        label: 'Selección para viajar',
        title: 'Para viajar al Mundial',
        useCaseTags: ['viajar'],
        profileTags: ['viajeros', 'basicos_utiles'],
        limit: 4,
      },
      {
        id: 'productos-compartir',
        label: 'Selección para compartir',
        title: 'Para los ratos entre partidos',
        useCaseTags: ['entre-partidos', 'aficionado-experto'],
        profileTags: ['mejor_amigo', 'sin_ocasion_especial'],
        limit: 4,
      },
      {
        id: 'productos-animar',
        label: 'Selección para animar',
        title: 'Para animar cada partido',
        useCaseTags: ['animacion', 'recuerdos'],
        profileTags: ['adolescentes', 'nuevos_papis', 'pareja'],
        limit: 4,
      },
    ],
  },
};

const hasAnyTag = (giftTags = [], requiredTags = []) => {
  if (!requiredTags.length) return true;
  return requiredTags.some((tag) => giftTags.includes(tag));
};

const getTagScore = (giftTags = [], wantedTags = []) => (
  wantedTags.reduce((score, tag) => score + (giftTags.includes(tag) ? 1 : 0), 0)
);

function getGiftsByEvent(gifts, eventTag) {
  const seen = new Set();
  return gifts.filter((gift) => {
    if (!gift.eventTags?.includes(eventTag) || seen.has(gift.id)) return false;
    seen.add(gift.id);
    return true;
  });
}

function getThemeGiftGroups(gifts, themeConfig, eventTag) {
  const eventGifts = getGiftsByEvent(gifts, eventTag);
  return themeConfig.groups
    .map((group) => {
      const products = eventGifts
        .filter((gift) => (
          hasAnyTag(gift.useCaseTags, group.useCaseTags)
          || hasAnyTag(gift.profileTags, group.profileTags)
        ))
        .map((gift) => ({
          gift,
          score: getTagScore(gift.useCaseTags, group.useCaseTags) * 2
            + getTagScore(gift.profileTags, group.profileTags),
        }))
        .sort((a, b) => b.score - a.score)
        .slice(0, group.limit || 4)
        .map(({ gift }) => gift);

      return {
        ...group,
        products,
      };
    })
    .filter((group) => group.products.length > 0);
}

const eventGifts = getGiftsByEvent(gifts, 'mundial-2026');
console.log('All event gifts under mundial-2026:');
eventGifts.forEach(g => {
  console.log(`- ${g.id}: ${g.product_name} | Profiles: ${JSON.stringify(g.profileTags)} | UseCases: ${JSON.stringify(g.useCaseTags)}`);
});

console.log('\n--- GROUPS ---');
const groups = getThemeGiftGroups(gifts, themePages['mundial-2026'], 'mundial-2026');
groups.forEach(g => {
  console.log(`\nGroup: ${g.id} (${g.title})`);
  g.products.forEach(p => {
    console.log(`  * ${p.id}: ${p.product_name}`);
  });
});
