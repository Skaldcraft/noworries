/**
 * estrella-products.js
 * ---------------------
 * Fuente única de verdad para los "Regalos Estrella" de la página /mundial-futbol-2026.
 *
 * EXCLUSIVO de esta página. No aparece en la homepage ni en el motor general de regalos.
 *
 * Para añadir un producto:  añade un objeto a este array.
 * Para eliminar un producto: borra su objeto.
 * Ambos puntos de aparición (inline y resumen) se actualizan automáticamente.
 *
 * Campos:
 *   id          → identificador único (string)
 *   badge       → texto del badge (uno de los valores definidos en BADGE_VALUES)
 *   name        → nombre del producto
 *   description → descripción editorial breve (2–3 frases)
 *   amazon_url  → enlace directo a la página de producto de Amazon
 *   image_url   → URL de la imagen del producto (o "placeholder")
 *   section     → "casa" | "viaje" | "compartir" | "animar"
 *                 Controla en qué sección estándar aparece la tarjeta inline.
 */

export const BADGE_VALUES = {
  REGALO_ESTRELLA:          'REGALO ESTRELLA',
  ANFITRION_INSUPERABLE:    'EL ANFITRIÓN INSUPERABLE',
  MAS_ALLA_DEL_MUNDIAL:     'MÁS ALLÁ DEL MUNDIAL',
  PARA_EL_VIAJE_DE_SU_VIDA: 'PARA EL VIAJE DE SU VIDA',
  EL_QUE_LO_SABE_TODO:      'EL QUE LO SABE TODO',
  PARA_CRECER_JUGANDO:      'PARA CRECER JUGANDO',
  UNA_VEZ_EN_LA_VIDA:       'UNA VEZ EN LA VIDA',
};

/** Orden canónico del resumen (#regalos-estrella) */
export const estrella_products = [
  {
    id: 'estrella-tv-tcl',
    badge: BADGE_VALUES.ANFITRION_INSUPERABLE,
    name: 'Televisor TCL de gran formato',
    description:
      'Con este televisor TCL 98T8C de 98 pulgadas (2,18 m de ancho) tu salón se convierte en el lugar donde se vive el Mundial: pantalla gigante, colores potentes y movimiento fluido para disfrutar cada jugada como si estuvierais en el estadio. El HDR completo, el sonido envolvente y el tamaño hacen el resto cuando se llena la casa de gente, y después del Mundial sigue siendo una apuesta a largo plazo para muchas más temporadas, finales, pelis, series y videojuegos.',
    amazon_url: 'https://amzn.to/4eXo57R',
    image_url: '/images/tv-mundial.jpg',
    section: 'casa',
  },
  {
    id: 'estrella-proyector-mogo',
    badge: BADGE_VALUES.MAS_ALLA_DEL_MUNDIAL,
    name: 'Partidos y películas a lo grande',
    description:
      'Este mini proyector XGIMI MoGo 2 Pro es como tener un televisor enorme para los partidos sin gastarse más de la cuenta ni ocupar el salón con una tele gigante: lo colocas donde quieras y proyectas ajustado al tamaño de tu pared más despejada. Con imagen Full HD, ángulo ajustable de 120°, Google TV con Netflix y miles de apps, WiFi, Bluetooth y dos altavoces de 8 W con Dolby Audio. Así tendrás fútbol, cine y series a lo grande en cualquier habitación.',
    amazon_url: 'https://amzn.to/4dYJnAY',
    image_url: '/images/proyector-altavoces.jpg',
    section: 'casa',
  },
  {
    id: 'estrella-karaoke-portatil',
    badge: BADGE_VALUES.ANFITRION_INSUPERABLE,
    name: 'Karaoke portátil con pantalla',
    description:
      'Cuando termina el partido, el anfitrión no deja que la noche se apague, la transforma. Con la pantalla y los micrófonos listos, el salón pasa de ver fútbol a convertirse en el centro de la fiesta, donde todos acaban participando. Un regalo que le da ese papel de quien crea el ambiente y hace que las quedadas tengan algo especial. No se queda en un día concreto: vuelve a aparecer en celebraciones, cenas o fines de semana donde alguien decide que esa noche merece algo más.',
    amazon_url: 'https://amzn.to/4wIF5oC',
    image_url: '/images/karaoke-mundial.jpg',
    section: 'casa',
  },
  {
    id: 'estrella-camara-insta360',
    badge: BADGE_VALUES.MAS_ALLA_DEL_MUNDIAL,
    name: 'Cámara de acción Insta360 GO 3S · 4K · 35g',
    description:
      'La cámara más pequeña para capturar la atmósfera del estadio y las celebraciones. Lo que grabe en el Mundial lo tendrá para siempre. Pesa menos que un llavero.',
    amazon_url: 'https://www.amazon.es/dp/B0CXXXXXX6',
    image_url: 'placeholder',
    section: 'viaje',
  },
  {
    id: 'estrella-futbolin-acero',
    badge: BADGE_VALUES.EL_QUE_LO_SABE_TODO,
    name: 'Futbolín de acero',
    description:
      'Vive la emoción del Mundial en casa con esta mesa de futbolín compacta, ideal para niños, jóvenes y familias que quieren celebrar cada gol como si estuvieran en la final. Su diseño resistente en MDF y acero soporta partidos intensos, mientras que las varillas suaves, los mangos antideslizantes y las patas ajustables garantizan comodidad y control. Perfecta para tardes de juego, fiestas y retos llenos de pasión.',
    amazon_url: 'https://amzn.to/43nKx2N',
    image_url: '/images/futbolin.jpg',
    section: 'compartir',
  },
  {
    id: 'estrella-camiseta-argentina',
    badge: BADGE_VALUES.UNA_VEZ_EN_LA_VIDA,
    name: 'Camiseta oficial retro Argentina 1986 · Réplica premium',
    description:
      'Para el aficionado que ya tiene todos los cromos y todas las opiniones. Una pieza de colección que no se compra impulsivamente. Por eso es el regalo perfecto.',
    amazon_url: 'https://www.amazon.es/dp/B0CXXXXXX8',
    image_url: 'placeholder',
    section: 'animar',
  },
  {
    id: 'estrella-porteria-hudora',
    badge: BADGE_VALUES.PARA_CRECER_JUGANDO,
    name: 'Portería plegable de jardín Hudora · 240 x 160 cm · Acero',
    description:
      'Para el que no para de recrear los goles en el patio o el jardín. Se monta y desmonta en minutos y aguanta temporadas. Sigue ahí cuando el torneo haya terminado.',
    amazon_url: 'https://www.amazon.es/dp/B0CXXXXXX9',
    image_url: 'placeholder',
    section: 'animar',
  },
];

/**
 * Devuelve los productos estrella cuya sección coincide con el id dado.
 * Máximo `limit` resultados (por defecto 2, según spec).
 */
export function getEstrellaBySection(sectionId, limit = 2) {
  return estrella_products
    .filter((p) => p.section === sectionId)
    .slice(0, limit);
}
