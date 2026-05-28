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
    why_here: 'Porque no es un capricho suelto: cambia de verdad cómo se ven los partidos cuando la casa se convierte en punto de encuentro y el Mundial se vive con más gente.',
    best_for: 'Compensa si ya se ve deporte, cine o videojuegos en grupo con frecuencia y el salón realmente puede aprovechar un salto fuerte de tamaño y experiencia.',
    not_ideal_for: 'No tanto si solo buscas un detalle puntual de ocasión o si después del torneo no va a tener un uso claro y repetido.',
    amazon_url: 'https://amzn.to/4eXo57R',
    image_url: '/images/tv-mundial-620x400.webp',
    section: 'casa',
  },
  {
    id: 'estrella-proyector-mogo',
    badge: BADGE_VALUES.MAS_ALLA_DEL_MUNDIAL,
    name: 'Partidos y películas a lo grande',
    description:
      'Este mini proyector XGIMI MoGo 2 Pro es como tener un televisor enorme para los partidos sin gastarse más de la cuenta ni ocupar el salón con una tele gigante: lo colocas donde quieras y proyectas ajustado al tamaño de tu pared más despejada. Con imagen Full HD, ángulo ajustable de 120°, Google TV con Netflix y miles de apps, WiFi, Bluetooth y dos altavoces de 8 W con Dolby Audio. Así tendrás fútbol, cine y series a lo grande en cualquier habitación.',
    why_here: 'Porque resuelve una necesidad muy propia de esta guía: montar pantalla grande para partidos y reuniones sin tener que comprometer el espacio de la casa a largo plazo.',
    best_for: 'Compensa si quieres una solución flexible para ver partidos, películas y otros eventos en diferentes habitaciones o incluso en escapadas y reuniones.',
    not_ideal_for: 'No tanto si ya tienes una televisión grande que cubre bien esa función o si necesitas una solución fija y definitiva para el salón.',
    amazon_url: 'https://amzn.to/4dYJnAY',
    image_url: '/images/proyector-altavoces-620x400.webp',
    section: 'casa',
  },
  {
    id: 'estrella-karaoke-portatil',
    badge: BADGE_VALUES.ANFITRION_INSUPERABLE,
    name: 'Karaoke portátil con pantalla',
    description:
      'Cuando termina el partido, el anfitrión no deja que la noche se apague, la transforma. Con la pantalla y los micrófonos listos, el salón pasa de ver fútbol a convertirse en el centro de la fiesta, donde todos acaban participando. Un regalo que le da ese papel de quien crea el ambiente y hace que las quedadas tengan algo especial. No se queda en un día concreto: vuelve a aparecer en celebraciones, cenas o fines de semana donde alguien decide que esa noche merece algo más.',
    why_here: 'Porque el Mundial no se vive solo durante el partido: muchas veces lo que hace memorable la noche es lo que pasa después, y este regalo alarga justo esa parte.',
    best_for: 'Compensa si el destinatario suele organizar cenas, previas, celebraciones o reuniones en casa y disfruta siendo quien pone el ambiente.',
    not_ideal_for: 'No tanto si lo que buscas es algo discreto, individual o puramente centrado en ver el partido sin plan posterior.',
    amazon_url: 'https://amzn.to/4wIF5oC',
    image_url: '/images/karaoke-mundial-620x400.webp',
    section: 'casa',
  },
  {
    id: 'estrella-futbolin-acero',
    badge: BADGE_VALUES.EL_QUE_LO_SABE_TODO,
    name: 'Futbolín de acero',
    description:
      'Vive la emoción del Mundial en casa con esta mesa de futbolín compacta, ideal para niños, jóvenes y familias que quieren celebrar cada gol como si estuvieran en la final. Su diseño resistente en MDF y acero soporta partidos intensos, mientras que las varillas suaves, los mangos antideslizantes y las patas ajustables garantizan comodidad y control. Perfecta para tardes de juego, fiestas y retos llenos de pasión.',
    why_here: 'Porque convierte los ratos muertos entre partidos en parte del plan y da continuidad al ambiente futbolero más allá de la pantalla.',
    best_for: 'Compensa si hay niños, adolescentes o grupos que van a pasar bastante tiempo juntos y el objetivo es que el Mundial se note también entre encuentros.',
    not_ideal_for: 'No tanto si el espacio es muy justo o si la reunión gira solo alrededor de ver el partido y nada más.',
    amazon_url: 'https://amzn.to/43nKx2N',
    image_url: '/images/futbolin-620x400.webp',
    section: 'compartir',
  },
  {
    id: 'estrella-mochila-compresion-cabina',
    badge: BADGE_VALUES.PARA_EL_VIAJE_DE_SU_VIDA,
    name: 'Mochila de viaje de cabina con compresión al vacío EASYSPEED',
    description:
      'Esta mochila de viaje de cabina juega en otra liga respecto a una mochila normal de fin de semana porque está pensada para sacar más partido al espacio cuando el viaje exige moverse mucho y llevar más de lo habitual. El sistema de compresión al vacío permite apretar la carga para aprovechar mejor cada centímetro, y el formato expandible hace que pase de uso diario a viaje serio sin cambiar de pieza. Además, suma detalles que aquí sí se agradecen de verdad: cerradura TSA, material resistente al agua y separación entre ropa seca y húmeda para no mezclarlo todo durante varios días fuera.',
    why_here: 'Porque en un viaje al Mundial la mochila no es un detalle menor: si resuelve espacio, seguridad y organización, todo el trayecto se vuelve más cómodo desde el embarque hasta el último traslado.',
    best_for: 'Compensa si el viaje combina vuelos, cambios de alojamiento, varios días fuera y equipaje que tiene que rendir más sin depender siempre de una maleta grande.',
    not_ideal_for: 'No tanto si la escapada va a ser muy corta, si ya se tiene una mochila de viaje muy bien resuelta o si se prefiere viajar siempre con maleta rígida.',
    amazon_url: 'https://amzn.to/43xyzDT',
    image_url: '/images/mochila-compresion.webp',
    section: 'viaje',
  },
  {
    id: 'estrella-camara-lenofocus-5k',
    badge: BADGE_VALUES.UNA_VEZ_EN_LA_VIDA,
    name: 'Cámara digital Lenofocus 5K para viajes, vlogs y recuerdos del Mundial',
    description:
      'Esta Lenofocus 5K tiene mucho sentido como regalo estrella cuando el Mundial va unido a viaje, ciudad, grada y ganas de guardarlo todo algo mejor que con el móvil. Combina foto de hasta 80 MP, vídeo 5K y 4K, pantalla abatible para vlogs o selfies, autofoco, zoom digital 18X y estabilización digital en un formato compacto que no da pereza llevar encima. Además llega con dos baterías y tarjeta de 32 GB, así que no se queda en promesa técnica: está lista para usarse desde el primer día del viaje.',
    why_here: 'Porque en un viaje así no solo importa llegar al estadio: también apetece volver con recuerdos de verdad, y esta cámara encaja justo en ese punto entre facilidad de uso y sensación de ocasión especial.',
    best_for: 'Compensa si el destinatario es adolescente, principiante o alguien que quiere empezar a grabar y fotografiar viajes, ambiente y momentos compartidos sin saltar a una cámara más exigente.',
    not_ideal_for: 'No tanto si ya domina fotografía a un nivel alto o si busca una cámara pensada para quien tiene requisitos muy exigentes de calidad de imagen.',
    amazon_url: 'https://amzn.to/4wSEj8z',
    image_url: '/images/lenofocus.webp',
    section: 'viaje',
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
