import calorProducts from '@/data/guide-products/calor.json';
import { buildGuideCards } from '@/lib/guideCopy';

export const regalosContraElCalorGuide = {
  slug: 'regalos-contra-el-calor',
  eventTag: 'calor-2026',
  guideCard: {
    url: '/regalos-contra-el-calor',
    tag: 'TEMPORADA · VERANO 2026',
    emoji: '🌞',
    title: 'Regalos para combatir el calor',
    desc: 'Ideas para dormir mejor, moverse sin fundirse y aguantar el verano sin asustarse por la factura de la luz.',
    highlight: false,
  },
  seo: {
    title: 'Regalos para combatir el calor · 32 ideas frescas y sostenibles',
    description:
      '¿Buscas un regalo para el verano? Ideas para dormir mejor, moverse sin fundirse y aguantar el verano sin asustarse por la factura de la luz. Encuentra el regalo perfecto en NoWorries.gift',
    keywords:
      'regalos verano, combatir calor, regalos sostenibles calor, ideas refrescantes, cortinas térmicas, sábanas bambú, regalos prácticos verano',
    ogTitle: 'Regalos para combatir el calor · 32 ideas frescas y sostenibles',
    ogDescription:
      'Ideas para dormir mejor, moverse sin fundirse y aguantar el verano sin asustarse por la factura de la luz.',
    twitterTitle: 'Regalos para combatir el calor · ideas frescas',
    twitterDescription:
      'Guía con 32 ideas prácticas para combatir el calor en casa, en el coche, durmiendo, en la calle o haciendo deporte.',
    socialImagePath: '/images/tv-hisense.webp',
  },
  collectionSchema: {
    name: 'Guía de regalos para combatir el calor',
    description:
      'Selección editorial de 32 productos prácticos y sostenibles para refrescar el verano, organizados por contexto de uso.',
    about: [
      {
        '@type': 'Thing',
        name: 'Regalos para combatir el calor',
      },
      {
        '@type': 'Thing',
        name: 'Productos de verano sostenibles',
      },
    ],
  },
  hero: {
    tagline: 'Guía contra el calor',
    title: 'Ideas para regalar frescor (y que te lo agradezcan todo el verano)',
    introHtml:
      '¿El calor tiene que ser un castigo? Si buscas un regalo útil, práctico y sostenible para quien lo sufre, aquí tienes ideas para cada situación que no disparan la factura de la luz. La lógica es la más práctica y directa: regalar según cómo vive el calor esa persona &mdash;en casa, al volante, durmiendo, paseando o haciendo deporte.',
    anchorLinks: [
      { href: '#basicos-utiles', label: 'Simple y eficaz' },
      { href: '#en-casa', label: 'Refugio fresco' },
      { href: '#en-el-coche', label: 'En ruta' },
      { href: '#para-dormir', label: 'Noches calurosas' },
      { href: '#al-aire-libre', label: 'Bajo el sol' },
      { href: '#deporte', label: 'Sudar tiene premio' },
      { href: '#mascota', label: 'Tu mejor amigo' },
      { href: '#mas-alla-del-calor', label: 'De sobrevivir a disfrutar' },
    ],
  },
  profilesSection: {
    id: 'basicos-utiles',
    label: 'Simple y eficaz',
    title: 'Básicos útiles para cualquier situación',
    introHtml:
      'Hay regalos que resuelven el calor en cualquier lugar y en cualquier momento. Son los que se usan sin pensar, los que se agradecen sin explicación.',
    cards: buildGuideCards(calorProducts.profilesSection),
  },
  editorialSections: [
    {
      id: 'en-casa',
      label: 'Refugio fresco',
      title: 'Cuando estás en casa',
      introHtml:
        'El calor en casa se siente de otra manera: no hay prisa, pero tampoco hay escape. Son regalos pensados para quien pasa muchas horas dentro y quiere mejorar su espacio sin obras ni instalaciones.',
      cards: buildGuideCards(calorProducts['en-casa']),
    },
    {
      id: 'en-el-coche',
      label: 'En ruta',
      title: 'Imprescindibles para salir de casa sin sufrir',
      introHtml:
        'El coche aparcado al sol es un horno, y cualquier viaje —a la playa, al pueblo, de escapada— puede hacerse cuesta arriba si el calor te recibe al abrir la puerta. Estos regalos están pensados para que los desplazamientos de verano sean más frescos y llevaderos, estés donde estés.',
      cards: buildGuideCards(calorProducts['en-el-coche']),
    },
    {
      id: 'para-dormir',
      label: 'Noches calurosas',
      title: 'Para que el calor no arruine el sueño',
      introHtml:
        'Dormir con calor no es un problema de sueño, es un problema de temperatura. Estos productos actúan directamente sobre la cama y el entorno inmediato.',
      cards: buildGuideCards(calorProducts['para-dormir']),
    },
    {
      id: 'al-aire-libre',
      label: 'Bajo el sol',
      title: 'Al aire libre sin rendirse',
      introHtml:
        'Pasear, ir de compras, hacer recados o simplemente disfrutar del exterior. Son productos ligeros que se llevan en el bolso o en la mano y marcan la diferencia en minutos.',
      cards: buildGuideCards(calorProducts['al-aire-libre']),
    },
    {
      id: 'deporte',
      label: 'Sudar tiene premio',
      title: 'Y sin embargo, se mueve',
      introHtml:
        'El cuerpo genera calor adicional cuando se mueve. Para quien entrena, camina mucho o trabaja de pie, el enfriamiento activo es la única solución real.',
      cards: buildGuideCards(calorProducts['deporte']),
    },
    {
      id: 'mascota',
      label: 'Tu mejor amigo',
      title: 'Tu mascota también lo sufre',
      introHtml:
        'Las mascotas no se quejan del calor, pero lo sufren igual. Un detalle que demuestra atención a quien no puede pedirlo.',
      cards: buildGuideCards(calorProducts['mascota']),
    },
  ],
  specialSection: {
    id: 'mas-alla-del-calor',
    label: 'De sobrevivir a disfrutar',
    title: 'Para quien quiere sacarle partido al verano, no solo aguantarlo',
    subtitle: 'Si el presupuesto lo permite y quieres ir un paso más allá, estos son los regalos que marcan la diferencia entre "aguantar el verano" y "disfrutarlo".',
    introHtml:
      'No todos los regalos de verano tienen que ser pequeños gestos. Cuando la ocasión lo merece, hay opciones que transforman la experiencia de principio a fin.',
    infoCards: buildGuideCards(calorProducts['mas-alla-del-calor']),
  },
};
