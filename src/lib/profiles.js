import styleGuide from '../config/style-guide-data.js';

export const idToProfileMap = {
  // Personas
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

  // Aficiones e intereses
  'for-fitness': 'deportistas',
  'for-traveler': 'viajeros',
  'for-petowner': 'mascotas',
  'for-cooks': 'cocinillas',
  'for-creative-persons': 'creativos',
  'for-readers': 'creativos',
  'for-gamers': 'videojugadores',
  'for-techies': 'tecnologicos',
  'for-selfcare': 'vidaconsciente',
  'for-eco-friendly': 'vidaconsciente',

  // Ocasiones y casos especiales
  'for-invisible-friend': 'amigo_invisible',
  'invisible-friend': 'amigo_invisible',
  'for-celebration': 'celebraciones',
  'new-home': 'nueva_etapa',
  'new-job': 'nueva_etapa',
  'farewell': 'nueva_etapa',
  'small-gift': 'detalle',
  'just-because': 'detalle',
  'for-sinocasionespecial': 'detalle',
  'detalle': 'detalle',
  'solo-porque-si': 'detalle',
  'for-someone-who-has-everything': 'quien_lo_tiene_todo',
  'quien-lo-tiene-todo': 'quien_lo_tiene_todo',
  'basicos-utiles': 'basicos_utiles',
};

export const LEGACY_PROFILE_ALIASES = {
  nuevos_papis: 'bebes',
  manitas: 'papa',
  lectores: 'creativos',
  despedida: 'nueva_etapa',
  nuevo_trabajo: 'nueva_etapa',
  cuidarse: 'vidaconsciente',
  ecologistas: 'vidaconsciente',
};

export const profiles = {
  pareja: {
    name: 'pareja',
    context: 'momentos juntos',
    keywords: ['relajación', 'citas', 'experiencia', 'detalle']
  },
  mama: {
    name: 'mama',
    context: 'rutina diaria',
    keywords: ['descanso', 'bienestar', 'detalle', 'cuidado']
  },
  papa: {
    name: 'papa',
    context: 'rutina útil',
    keywords: ['práctico', 'calidad', 'uso real', 'detalle']
  },
  bebes: {
    name: 'bebes',
    context: 'primeros meses en casa',
    keywords: ['práctico', 'descanso', 'cuidado', 'rutina nueva']
  },
  ninos: {
    name: 'ninos',
    context: 'tiempo de juego',
    keywords: ['curiosidad', 'creatividad', 'jugar de verdad', 'sin pantallas']
  },
  adolescentes: {
    name: 'adolescentes',
    context: 'su espacio y sus aficiones',
    keywords: ['autenticidad', 'tecnología', 'accesorios', 'coleccionismo']
  },
  abuelos: {
    name: 'abuelos',
    context: 'confort diario',
    keywords: ['sencillez', 'comodidad', 'cariño', 'aficiones']
  },
  mejor_amigo: {
    name: 'mejor_amigo',
    context: 'complicidad entre amigos',
    keywords: ['personalidad', 'humor', 'capricho', 'complicidad']
  },
  companeros: {
    name: 'companeros',
    context: 'entorno de trabajo',
    keywords: ['profesional', 'discreto', 'escritorio', 'sin pasarse']
  },
  deportistas: {
    name: 'deportistas',
    context: 'entrenamiento y recuperación',
    keywords: ['rendimiento', 'recuperación', 'comodidad', 'uso real']
  },
  viajeros: {
    name: 'viajeros',
    context: 'viajes y escapadas',
    keywords: ['comodidad', 'organización', 'equipaje', 'detalles útiles']
  },
  mascotas: {
    name: 'mascotas',
    context: 'día a día con su mascota',
    keywords: ['cuidado', 'paseos', 'complicidad', 'dueños']
  },
  cocinillas: {
    name: 'cocinillas',
    context: 'cocina en casa',
    keywords: ['repertorio', 'técnica', 'utensilios', 'probar cosas nuevas']
  },
  creativos: {
    name: 'creativos',
    context: 'tiempo de creación y lectura',
    keywords: ['inspiración', 'materiales', 'lectura', 'personalidad']
  },
  videojugadores: {
    name: 'videojugadores',
    context: 'su setup',
    keywords: ['setup', 'periféricos', 'experiencia de juego', 'calidad']
  },
  tecnologicos: {
    name: 'tecnologicos',
    context: 'su espacio de trabajo y gadgets',
    keywords: ['gadgets', 'periféricos', 'mejora real', 'criterio']
  },
  vidaconsciente: {
    name: 'vidaconsciente',
    context: 'rutina de autocuidado',
    keywords: ['autocuidado', 'bienestar', 'natural', 'consciente']
  },
  amigo_invisible: {
    name: 'amigo_invisible',
    context: 'sorteo con presupuesto ajustado',
    keywords: ['presupuesto ajustado', 'intención', 'original', 'utilidad']
  },
  celebraciones: {
    name: 'celebraciones',
    context: 'fiesta o cumpleaños',
    keywords: ['celebración', 'ilusión', 'originalidad', 'momento especial']
  },
  nueva_etapa: {
    name: 'nueva_etapa',
    context: 'cambio de etapa',
    keywords: ['cambio', 'significado', 'recuerdo', 'nuevo comienzo']
  },
  detalle: {
    name: 'detalle',
    context: 'sin motivo especial',
    keywords: ['espontáneo', 'práctico', 'bonito', 'sin compromiso']
  },
  basicos_utiles: {
    name: 'basicos_utiles',
    context: 'uso diario',
    keywords: ['práctico', 'acierto fácil', 'organización', 'siempre útil']
  },
  quien_lo_tiene_todo: {
    name: 'quien_lo_tiene_todo',
    context: 'persona difícil de sorprender',
    keywords: ['originalidad', 'sorpresa', 'personalidad', 'lo inesperado']
  }
};

export const PROFILE_DISPLAY_ORDER = Object.keys(styleGuide.profiles || {});

export const profileDisplayLabels = Object.fromEntries(
  Object.entries(styleGuide.profiles || {}).map(([profileId, profile]) => [
    profileId,
    String(profile?.title || profileId).trim(),
  ])
);

export const profileSEOTitles = {
  pareja: 'Regalos para tu pareja — ideas originales para sorprender de verdad',
  mama: 'Regalos para mamá — detalles con cariño que de verdad aciertan',
  papa: 'Regalos para papá — ideas prácticas, herramientas y caprichos',
  bebes: 'Regalos para bebés y nuevos papás — ideas prácticas para los primeros meses',
  ninos: 'Regalos para niños de 5 a 12 años — juguetes y experiencias que enganchan',
  adolescentes: 'Regalos para adolescentes — ideas que no parecen de mayor',
  abuelos: 'Regalos para abuelos — detalles con cariño y mucho uso',
  mejor_amigo: 'Regalos para tu mejor amigo o amiga — con personalidad y sin protocolo',
  companeros: 'Regalos para compañeros de trabajo — sin pasarse ni quedarse corto',
  deportistas: 'Regalos para deportistas — accesorios que mejoran el rendimiento y la recuperación',
  viajeros: 'Regalos para viajeros — gadgets y accesorios para viajar mejor',
  tecnologicos: 'Regalos para tecnológicos — gadgets y periféricos de calidad real',
  videojugadores: 'Regalos para gamers — periféricos, setup y coleccionables gaming',
  cocinillas: 'Regalos para cocinillas — utensilios y accesorios que amplían el repertorio',
  creativos: 'Regalos para creativos y lectores — materiales, libros y objetos con alma',
  mascotas: 'Regalos para pet lovers — ideas para perros, gatos y sus dueños',
  vidaconsciente: 'Regalos de bienestar y autocuidado — ideas para quienes cuidan su cuerpo, su mente y el planeta',
  quien_lo_tiene_todo: 'Regalos para quien lo tiene todo — ideas originales para personas difíciles de sorprender',
  amigo_invisible: 'Regalos para amigo invisible — ideas originales con presupuesto ajustado',
  detalle: 'Regalos sin ocasión especial — un detalle bonito sin necesitar motivo',
  celebraciones: 'Regalos para celebraciones — ideas para cumpleaños, fiestas y ocasiones especiales',
  nueva_etapa: 'Regalos para una nueva etapa — para despedidas, ascensos y cambios que se celebran',
  basicos_utiles: 'Regalos básicos y útiles — cosas que se usan todos los días y siempre se agradecen',
};

export const profileMetaDescriptions = {
  pareja: 'Ideas de regalo para tu pareja más allá de lo típico. Experiencias y caprichos para sorprender sin recurrir a lo previsible.',
  mama: 'Regalos para mamá que son solo para ella, no para la casa. Bienestar, cuidado y detalles que demuestran que la conoces.',
  papa: 'Regalos para papá que mejoran lo que ya usa cada día. Herramientas, gadgets y caprichos de calidad que agradece de verdad.',
  bebes: 'Regalos prácticos para bebés y nuevos papás que se usan de verdad. Sin trastos inútiles ni ropa de talla dudosa.',
  ninos: 'Juguetes y regalos para niños de 5 a 12 años que enganchan de verdad. Sin pantallas ni personajes de temporada.',
  adolescentes: 'Ideas de regalo para adolescentes que no parecen de adultos intentando ser jóvenes. Tecnología, accesorios y coleccionables.',
  abuelos: 'Regalos para los abuelos que transmiten cariño con calidad. Detalles que se disfrutan sin configuraciones complicadas.',
  companeros: 'El regalo perfecto para un compañero de trabajo: simpático, profesional y que queda bien sin pasarse de personal.',
  mejor_amigo: 'Regalos para tu mejor amigo/a con personalidad y humor. El capricho que no se compraría solo pero que le encantará.',
  vidaconsciente: 'Regalos para personas que valoran el bienestar, los productos naturales, el autocuidado y vivir de forma más consciente. Ideas que de verdad encajan.',
  deportistas: 'Regalos para deportistas que mejoran el rendimiento o la recuperación. Accesorios de calidad que se usan, no de adorno.',
  viajeros: 'Regalos para viajeros que hacen cada viaje más cómodo y organizado. Pequeños detalles con gran impacto en la maleta.',
  mascotas: 'Regalos para pet lovers: ideas para perros, gatos y los dueños que los quieren como a personas.',
  cocinillas: 'Regalos para cocinillas que amplían el repertorio en la cocina. Utensilios especializados que no se comprarían solos.',
  tecnologicos: 'Regalos para tecnológicos con criterio: gadgets, periféricos y accesorios que mejoran el setup sin caer en lo genérico.',
  videojugadores: 'Regalos para gamers que ya tienen lo básico. Periféricos y accesorios de calidad para elevar el setup al siguiente nivel.',
  creativos: 'Regalos para creativos y lectores con personalidad. Materiales artísticos, libros y accesorios que inspiran de verdad.',
  quien_lo_tiene_todo: 'Ideas de regalo para quien parece tenerlo todo. Originales y con personalidad para los más difíciles de sorprender.',
  amigo_invisible: 'Regalos para amigo invisible que se notan pensados, no escogidos con prisas. Ideas originales con presupuesto ajustado.',
  detalle: 'Regalos sin ocasión especial para cuando quieres hacer un detalle. Cosas prácticas y bonitas que cualquiera agradece.',
  celebraciones: 'Regalos para celebraciones: cumpleaños, fiestas y ocasiones especiales. Ideas originales que ponen la guinda al pastel.',
  nueva_etapa: 'Regalos para una nueva etapa: trabajo, mudanza o despedida. Ideas para celebrar cambios con un detalle con significado.',
  basicos_utiles: 'Ideas de regalo prácticas y seguras para cuando no hay tiempo. Auriculares, baterías y organizadores que siempre vienen bien.',
};

// Mapa explícito de emojis canónicos por perfil.
// Es la fuente de verdad — no cambia al reordenar o añadir regalos en gifts.json.
export const PROFILE_EMOJI_MAP = {
  pareja: '💕',
  mama: '👩',
  papa: '👨',
  mejor_amigo: '👯‍♂️',
  abuelos: '👴👵',
  bebes: '👨‍🍼👩‍🍼',
  ninos: '👦👧',
  adolescentes: '🧑‍🦱🧑‍🦰',
  companeros: '👨‍💼👩‍💼',
  mascotas: '🐾',
  videojugadores: '🎮',
  tecnologicos: '🖥️',
  deportistas: '🏃‍♀️',
  vidaconsciente: '🧖',
  viajeros: '🚂',
  cocinillas: '👨‍🍳',
  creativos: '🎨',
  amigo_invisible: '🕵️‍♂️',
  celebraciones: '🎉',
  nueva_etapa: '🌟',
  detalle: '🎁',
  basicos_utiles: '🧲',
  quien_lo_tiene_todo: '🪄',
};

// Emojis por perfil — usa PROFILE_EMOJI_MAP como fuente única.
export const profileEmojis = PROFILE_EMOJI_MAP;

/**
 * Devuelve el emoji canónico del perfil para un giftId dado.
 * El emoji se obtiene de PROFILE_EMOJI_MAP.
 * Si aparece un perfil nuevo, añade aquí su emoji canónico.
 */
export function getProfileEmoji(giftId) {
  const profileId = getProfileIdFromGiftId(giftId);
  return profileId ? (profileEmojis[profileId] ?? null) : null;
}

// Perfiles que actúan como accesos destacados, no como categorías taxonómicas
export const featuredAccessProfiles = ['basicos_utiles', 'quien_lo_tiene_todo'];

export const hiddenProfiles = ['despedida', 'nuevo_trabajo'];

export const profileFAQ = {
  mama: [
    { q: 'Qué regalar a una madre que no quiere nada', a: 'Cuando dice que no quiere nada, busca un detalle que no ocupe sitio ni genere compromiso: algo de cuidado personal, un capricho para el día a día o algo que haga su rutina más bonita.' },
    { q: 'Regalos originales para mamá que no sean flores ni perfumes', a: 'Más allá de los clásicos, hay opciones como kits de bienestar, accesorios para el descanso o detalles para su espacio personal. Regalos que demuestran que conoces sus gustos sin caer en lo previsible.' },
  ],
  papa: [
    { q: 'Qué regalar a un padre que tiene de todo', a: 'Cuando ya tiene lo básico, la clave está en mejorar algo que ya usa a diario: una versión mejor de su herramienta, un accesorio de calidad o algo ligado a su afición favorita.' },
  ],
  pareja: [
    { q: 'Qué regalar a mi pareja para sorprender', a: 'Los regalos que más sorprenden son los que invitan a compartir tiempo juntos o demuestran que has prestado atención a algo que mencionó. Las ideas de esta selección van en esa línea.' },
  ],
  adolescentes: [
    { q: 'Ideas de regalo para adolescentes que no sean ropa', a: 'Los accesorios tecnológicos que mejoran su entorno, objetos para su habitación o cosas ligadas a sus aficiones digitales suelen funcionar mejor que la ropa o los regalos infantiles.' },
  ],
  ninos: [
    { q: 'Qué regalar a un niño de 5 a 12 años', a: 'Juguetes que despierten curiosidad y creatividad, sin pantallas ni personajes de moda. Kits de construcción, experimentos o juegos que les mantengan entretenidos de verdad.' },
  ],
  bebes: [
    { q: 'Qué regalar a un recién nacido sin equivocarse', a: 'Lo más seguro son regalos prácticos que los padres agradezcan: productos de cuidado, accesorios para el descanso o cosas que faciliten el día a día. Evita ropa porque las tallas casi siempre fallan.' },
    { q: 'Regalos para nuevos papás y mamás', a: 'Para los padres, el mejor regalo es algo que les dé un respiro: cuidado personal, descanso o algo que facilite su nueva rutina. No tiene que ser para el bebé; ellos también necesitan mimos.' },
  ],
  abuelos: [
    { q: 'Qué regalar a los abuelos que les haga ilusión', a: 'Los detalles que mejoran su confort diario o les permiten disfrutar de sus aficiones: puzzles, lectura, jardinería. Nada tecnológicamente complejo ni que requiera configuración.' },
  ],
  companeros: [
    { q: 'Qué regalar a un compañero de trabajo sin quedar mal', a: 'Un detalle profesional con personalidad: algo para su escritorio, un accesorio de calidad o un pequeño lujo gastronómico. Que se note que es un regalo pensado, no un compromiso.' },
    { q: 'Regalo para compañero de trabajo que no sea una taza', a: 'Más allá del clásico tazón, las plantas de escritorio cuidadas, los snacks gourmet o los accesorios con diseño marcan la diferencia sin pasarse de personales.' },
  ],
  amigo_invisible: [
    { q: 'Regalo fácil para amigo invisible con poco presupuesto', a: 'Con 10 a 25 euros hay opciones originales y útiles: gadgets de escritorio curiosos, objetos de confort o detalles sensoriales. La clave es que parezca elegido con intención, no con prisas.' },
  ],
  mejor_amigo: [
    { q: 'Qué regalar a tu mejor amigo o amiga', a: 'El mejor regalo para un amigo es el que solo tú podrías elegir: algo con personalidad, humor o un capricho que no se compraría solo. Piensa en algo que refleje vuestra complicidad.' },
  ],
  deportistas: [
    { q: 'Regalos para alguien que hace deporte', a: 'Accesorios que mejoren su recuperación, rendimiento o comodidad: masajeadores, botellas térmicas de calidad o gadgets de entrenamiento. Mejor evitar la ropa deportiva (por las tallas) y los suplementos.' },
  ],
  viajeros: [
    { q: 'Qué regalar a alguien que viaja mucho', a: 'Accesorios que hagan viajar más cómodo y organizado: organizadores de equipaje, almohadas ergonómicas o adaptadores universales. Pequeños detalles que marcan la diferencia en cada viaje.' },
  ],
  cocinillas: [
    { q: 'Regalos para alguien que le gusta cocinar', a: 'Los cocinillas agradecen utensilios especializados que amplíen su repertorio: especias de calidad, herramientas de precisión o kits para técnicas nuevas. Algo que no comprarían ellos mismos pero que usarán siempre.' },
  ],
  videojugadores: [
    { q: 'Qué regalar a un gamer que lo tiene todo', a: 'Cuando ya tiene los periféricos básicos, apuesta por accesorios de calidad: un micrófono para streaming, iluminación para su setup o merchandising de su franquicia favorita. Los detalles pensados marcan más que un mando genérico.' },
    { q: 'Cuál es el mejor regalo para un jugador de PC', a: 'Un buen micrófono, iluminación ambiental o accesorios que mejoren su experiencia sin cambiar componentes. Los periféricos de calidad marcan más la diferencia que un juego que igual ya tiene.' },
    { q: 'Qué regalar a un streamer principiante', a: 'Un micrófono USB de calidad, una webcam o iluminación LED son las herramientas que más agradece quien empieza. Mejoran la producción del directo sin requerir inversión grande.' },
  ],
  basicos_utiles: [
    { q: 'Ideas de regalo prácticas para cualquier persona', a: 'Auriculares, baterías externas, organizadores o botellas térmicas de calidad. Regalos sin riesgo que se usan a diario y que cualquier persona agradece tener.' },
  ],
};

export const profileSegmentById = {
  pareja: 'person',
  mama: 'person',
  papa: 'person',
  bebes: 'person',
  ninos: 'person',
  adolescentes: 'person',
  abuelos: 'person',
  mejor_amigo: 'person',
  companeros: 'person',
  mascotas: 'personality',
  tecnologicos: 'personality',
  videojugadores: 'personality',
  deportistas: 'personality',
  vidaconsciente: 'personality',
  viajeros: 'personality',
  cocinillas: 'personality',
  creativos: 'personality',
  amigo_invisible: 'occasion',
  celebraciones: 'occasion',
  nueva_etapa: 'occasion',
  detalle: 'occasion',
  basicos_utiles: 'occasion',
  quien_lo_tiene_todo: 'personality',
};

// Mapa de compatibilidad: taxonomía anterior → nueva
// Registro de cambios para mantener reversibilidad durante la migración.
export const taxonomyChangeLog = {
  // Antes 'personality' (Características) → ahora sin segmento (ruta especial)
  basicos_utiles: { oldSegment: 'personality', newSegment: null, reason: 'ruta especial destacada: "El detalle funcional" / "Ideas que resuelven y muestran atención"' },
  quien_lo_tiene_todo: { oldSegment: 'personality', newSegment: null, reason: 'acceso destacado: resolver el caso de regalar a alguien difícil de sorprender' },
  // Fusionado en bebes
  nuevos_papis: { oldSegment: 'person', newSegment: 'bebes', reason: 'fusionado en bebes: mismo contexto de compra e intención de búsqueda' },
  // Fusionado en detalle
  detalle: { oldSegment: 'occasion', newSegment: 'detalle', reason: 'fusionado con solo_porque_si: mismo motivo de compra y confusión semántica' },
  solo_porque_si: { oldSegment: 'occasion', newSegment: 'detalle', reason: 'fusionado con detalle: mismo motivo de compra y confusión semántica' },
  // Separado de tecnologicos
  videojugadores: { oldSegment: 'personality', newSegment: 'personality', reason: 'separado de tecnologicos: perfil independiente para gaming, distinguido de tecnológico general' },
  // Agregado en nueva_etapa (despedida + nuevo_trabajo ocultos de chips)
  despedida: { oldSegment: 'occasion', newSegment: 'nueva_etapa', reason: 'agregado bajo nueva_etapa: perfil oculto de navegación, accesible vía editorial' },
  nuevo_trabajo: { oldSegment: 'occasion', newSegment: 'nueva_etapa', reason: 'agregado bajo nueva_etapa: perfil oculto de navegación, accesible vía editorial' },
  // Fusionado en papa
  manitas: { oldSegment: 'personality', newSegment: 'papa', reason: 'fusionado en papa: perfil demasiado específico con catálogo muy pequeño; redirige /perfil/manitas y /perfil/para-manitas → /perfil/para-papa' },
  // Fusionado en creativos
  lectores: { oldSegment: 'personality', newSegment: 'creativos', reason: 'fusionado en creativos: catálogo pequeño, afinidad temática alta; redirige /perfil/para-lectores → /perfil/para-creativos' },
  // Distribuido en basicos_utiles, mejor_amigo, detalle, quien_lo_tiene_todo
  gente_casera: { oldSegment: 'personality', newSegment: null, reason: 'eliminado: catálogo distribuido entre basicos_utiles, mejor_amigo, detalle y quien_lo_tiene_todo; redirige /perfil/para-gente-casera → /perfil/basicos-utiles' },
  // Fusionado en vidaconsciente
  cuidarse: { oldSegment: 'personality', newSegment: 'vidaconsciente', reason: 'fusionado en vidaconsciente: perfil que absorbía cuidarse y ecologistas en un único perfil de bienestar y vida consciente; redirige /perfil/regalos-autocuidado → /perfil/regalos-bienestar-autocuidado' },
  ecologistas: { oldSegment: 'personality', newSegment: 'vidaconsciente', reason: 'fusionado en vidaconsciente: perfil que absorbía cuidarse y ecologistas en un único perfil de bienestar y vida consciente; redirige /perfil/para-ecologistas → /perfil/regalos-bienestar-autocuidado' },
};

// Etiquetas anteriores de navegación (pre-migración)
export const legacyNavLabels = {
  person: 'Personas',
  personality: 'Características',
  occasion: 'Ocasiones',
};

// Enlaces relacionados manuales entre perfiles (máx. 3 por perfil)
export const relatedProfilesMap = {
  pareja: ['mejor_amigo', 'detalle', 'quien_lo_tiene_todo'],
  mama: ['vidaconsciente', 'detalle'],
  papa: ['deportistas', 'basicos_utiles', 'viajeros'],
  bebes: ['mama', 'vidaconsciente', 'basicos_utiles'],
  ninos: ['bebes', 'adolescentes', 'basicos_utiles'],
  adolescentes: ['videojugadores', 'tecnologicos', 'ninos'],
  abuelos: ['detalle', 'vidaconsciente'],
  companeros: ['amigo_invisible', 'detalle', 'nueva_etapa'],
  mejor_amigo: ['vidaconsciente', 'detalle', 'creativos'],
  vidaconsciente: ['deportistas', 'mama', 'detalle'],
  deportistas: ['vidaconsciente', 'papa', 'viajeros'],
  viajeros: ['deportistas', 'tecnologicos', 'videojugadores'],
  mascotas: ['basicos_utiles', 'detalle', 'mejor_amigo'],
  cocinillas: ['creativos', 'detalle'],
  tecnologicos: ['videojugadores', 'adolescentes', 'creativos'],
  videojugadores: ['tecnologicos', 'adolescentes', 'creativos'],
  creativos: ['mejor_amigo', 'detalle', 'cocinillas'],
  quien_lo_tiene_todo: ['basicos_utiles', 'detalle', 'pareja'],
  amigo_invisible: ['companeros', 'celebraciones', 'detalle'],
  celebraciones: ['mejor_amigo', 'nueva_etapa', 'detalle'],
  detalle: ['creativos', 'mejor_amigo', 'basicos_utiles', 'quien_lo_tiene_todo'],
  nueva_etapa: ['celebraciones', 'companeros', 'viajeros', 'basicos_utiles'],
  basicos_utiles: ['detalle', 'quien_lo_tiene_todo', 'papa', 'celebraciones'],
};

// Perfiles agregados: agrupan productos de varios perfiles internos
export const profileGroupMap = {
};

const profileSlugOverrides = {
  vidaconsciente: 'regalos-bienestar-autocuidado',
  detalle: 'sin-ocasion-especial',
  nueva_etapa: 'nueva-etapa',
  mascotas: 'amantes-de-los-animales',
};

export const getProfileSlug = (profileId) => profileSlugOverrides[profileId] || profileId;

export const normalizeProfileId = (profileId) =>
  LEGACY_PROFILE_ALIASES[profileId] || profileId;

// Prefijos ordenados de mayor a menor longitud: gana siempre el más específico.
const PROFILE_ID_PREFIXES = Object.keys(idToProfileMap).sort((a, b) => b.length - a.length);

export const getProfileIdFromGiftId = (giftId) => {
  if (!giftId || typeof giftId !== 'string') return null;

  const prefix = PROFILE_ID_PREFIXES.find((candidate) => giftId.startsWith(candidate));
  return prefix ? normalizeProfileId(idToProfileMap[prefix]) : null;
};

const PRICE_ORDER = {
  under15: 0,
  '15-35': 1,
  '35-70': 2,
  '70-150': 3,
};

export const PRICE_LABELS = {
  under15: 'Rango bajo',
  '15-35': 'Rango medio-bajo',
  '35-70': 'Rango medio-alto',
  '70-150': 'Rango alto',
};

export const PRICE_COLORS = {
  under15: '#f4d35a',
  '15-35': '#95d1a5',
  '35-70': '#779fcb',
  '70-150': '#a88fd5',
};

export const getPriceRank = (priceRange) => PRICE_ORDER[priceRange] ?? 99;
export const normalizePriceRange = (priceRange) => {
  if (priceRange === 'under-15') return 'under15';
  return priceRange;
};

const getProfileRangeKey = (gift) =>
  `${getProfileIdFromGiftId(gift.id) || 'unknown'}::${normalizePriceRange(gift.price_range)}`;

/**
 * For landing view: keeps only the newest (highest index) gift per profile+price_range.
 * Mirrors the rule: gifts accumulate per profile+price_range, only the most recent replaces.
 */
export function getLatestPerProfileRange(gifts) {
  const keys = gifts.map(getProfileRangeKey);
  const latestIdx = new Map();
  keys.forEach((key, idx) => latestIdx.set(key, idx));
  return gifts.filter((_, idx) => latestIdx.get(keys[idx]) === idx);
}

export const getOrderedProfilesFromGifts = (gifts) => {
  const seenProfiles = new Set();
  const orderedProfiles = [];

  gifts.forEach((gift) => {
    const profileId = getProfileIdFromGiftId(gift.id);
    if (profileId && !seenProfiles.has(profileId)) {
      seenProfiles.add(profileId);
      orderedProfiles.push(profileId);
    }
  });

  return orderedProfiles;
};

export const getOrderedProfileOptionsFromGifts = (gifts) =>
  getOrderedProfilesFromGifts(gifts).map((profileId) => ({
    id: profileId,
    label: profileDisplayLabels[profileId] || profileId,
  }));

const normalizeProductKey = (gift) => {
  const asin = String(gift?.asin || '').trim().toLowerCase();
  if (asin) return `asin::${asin}`;

  const normalizedName = String(gift?.product_name || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  return `name::${normalizedName}`;
};

export const getSortedUniqueGifts = (gifts) => {
  const latestByProductKey = new Map();

  gifts.forEach((gift, index) => {
    const profileId = getProfileIdFromGiftId(gift.id) || 'unknown';
    const normalizedPriceRange = normalizePriceRange(gift.price_range);
    const key = normalizeProductKey(gift);
    const candidate = {
      gift,
      index,
      profileId,
      priceRank: getPriceRank(normalizedPriceRange),
    };

    const existing = latestByProductKey.get(key);
    if (!existing || candidate.priceRank < existing.priceRank || (candidate.priceRank === existing.priceRank && candidate.index > existing.index)) {
      latestByProductKey.set(key, candidate);
    }
  });

  // --- HOMEPAGE: un producto por (perfil + rango de precio) ---
  // Regla permanente: de entre todos los productos que comparten perfil y rango de
  // precio, la homepage muestra exclusivamente el que tiene el índice más alto
  // (el último añadido al array). Los anteriores del mismo perfil+precio siguen
  // apareciendo en la página de perfil y en los filtros, pero no en homepage.
  const latestByProfileAndPrice = new Map();
  [...latestByProductKey.values()].forEach((candidate) => {
    const normalizedPriceRange = normalizePriceRange(candidate.gift.price_range);
    const profilePriceKey = `${candidate.profileId}::${normalizedPriceRange}`;
    const existing = latestByProfileAndPrice.get(profilePriceKey);

    if (!existing || candidate.index > existing.index) {
      latestByProfileAndPrice.set(profilePriceKey, candidate);
    }
  });

  return [...latestByProfileAndPrice.values()]
    .map(({ gift, index, profileId, priceRank }) => ({
      ...gift,
      __sourceIndex: index,
      __profileId: profileId,
      __priceRank: priceRank,
    }))
    .sort((a, b) => {
      const orderA = PROFILE_DISPLAY_ORDER.indexOf(a.__profileId);
      const orderB = PROFILE_DISPLAY_ORDER.indexOf(b.__profileId);
      const profileDiff = (orderA === -1 ? 999 : orderA) - (orderB === -1 ? 999 : orderB);
      if (profileDiff !== 0) return profileDiff;

      const priceDiff = a.__priceRank - b.__priceRank;
      if (priceDiff !== 0) return priceDiff;

      return b.__sourceIndex - a.__sourceIndex;
    });
};

export const getPriceLabel = (range) => PRICE_LABELS[normalizePriceRange(range)] || range;

export const getPriceColor = (range) => PRICE_COLORS[normalizePriceRange(range)] || '#008000';

const MODERN_PROFILE_PRIMARY_LIMIT = 6;

function decorateProfileGift(gift, index) {
  const normalizedPriceRange = normalizePriceRange(gift.price_range);

  return {
    ...gift,
    __sourceIndex: index,
    __priceRank: getPriceRank(normalizedPriceRange),
  };
}

function sortProfileEntries(a, b) {
  const visibilityA = Number(a?.derived?.visibility_score || 0);
  const visibilityB = Number(b?.derived?.visibility_score || 0);
  if (visibilityB !== visibilityA) return visibilityB - visibilityA;

  const fitA = Number(a?.derived?.fit_score || 0);
  const fitB = Number(b?.derived?.fit_score || 0);
  if (fitB !== fitA) return fitB - fitA;

  const priceDiff = a.__priceRank - b.__priceRank;
  if (priceDiff !== 0) return priceDiff;

  return b.__sourceIndex - a.__sourceIndex;
}

function getSelectionScore(gift, selected) {
  const visibility = Number(gift?.derived?.visibility_score || 0);
  const fit = Number(gift?.derived?.fit_score || 0);
  const confidence = Number(gift?.derived?.confidence_score || 0);
  const slot = gift?.derived?.editorial_slot || null;
  const cluster = gift?.derived?.overlap_cluster || null;
  const priceRank = Number(gift?.__priceRank ?? 0);

  // Sin slot/cluster no hay solapamiento que penalizar (null no cuenta como coincidencia).
  const sameSlotCount = slot ? selected.filter((item) => item?.derived?.editorial_slot === slot).length : 0;
  const sameClusterCount = cluster ? selected.filter((item) => item?.derived?.overlap_cluster === cluster).length : 0;
  const samePriceCount = selected.filter((item) => item?.__priceRank === priceRank).length;

  let score = visibility + (fit * 0.12) + (confidence * 1.5);

  if (sameSlotCount === 0) score += 0.8;
  else score -= sameSlotCount * 1.6;

  if (sameClusterCount === 0) score += 1.1;
  else score -= sameClusterCount * 4;

  if (samePriceCount === 0) score += 0.25;
  else score -= samePriceCount * 0.35;

  return score;
}

function pickNextProfileGift(candidates, selected) {
  const rankedCandidates = [...candidates].sort((a, b) => {
    const scoreDiff = getSelectionScore(b, selected) - getSelectionScore(a, selected);
    if (scoreDiff !== 0) return scoreDiff;
    return sortProfileEntries(a, b);
  });

  return rankedCandidates[0] || null;
}

function getLegacyProfileGiftCollections(profileGifts) {
  const latestByPrice = new Map();
  const displaced = [];

  profileGifts.forEach((gift) => {
    const key = normalizePriceRange(gift.price_range);

    // Se recorre en orden de inserción: el último de cada rango es el principal.
    if (latestByPrice.has(key)) displaced.push(latestByPrice.get(key));
    latestByPrice.set(key, gift);
  });

  const primary = [...latestByPrice.values()].sort((a, b) => {
    const priceDiff = a.__priceRank - b.__priceRank;
    if (priceDiff !== 0) return priceDiff;
    return b.__sourceIndex - a.__sourceIndex;
  });

  displaced.sort((a, b) => a.__priceRank - b.__priceRank || b.__sourceIndex - a.__sourceIndex);

  return { primary, displaced };
}

export const getProfileGiftCollections = (gifts, profileId) => {
  const profileGifts = gifts
    .filter((gift) => getProfileIdFromGiftId(gift.id) === profileId)
    .map((gift, index) => decorateProfileGift(gift, index));

  if (profileGifts.length <= 1) {
    return { primary: profileGifts, displaced: [] };
  }

  const hasEditorialSignals = profileGifts.some((gift) => gift?.derived?.editorial_slot || gift?.classification?.gift_type);
  if (!hasEditorialSignals) {
    return getLegacyProfileGiftCollections(profileGifts);
  }

  const maxPrimary = Math.min(profileGifts.length, MODERN_PROFILE_PRIMARY_LIMIT);

  const sortedCandidates = [...profileGifts].sort(sortProfileEntries);
  const selected = [];
  const remaining = [...sortedCandidates];

  while (selected.length < maxPrimary && remaining.length > 0) {
    const nextGift = pickNextProfileGift(remaining, selected);
    if (!nextGift) break;

    selected.push(nextGift);

    remaining.splice(remaining.indexOf(nextGift), 1);
  }

  const primary = [...selected].sort(sortProfileEntries);
  const selectedIds = new Set(primary.map((gift) => gift.id));
  const displaced = profileGifts
    .filter((gift) => !selectedIds.has(gift.id))
    .sort(sortProfileEntries);

  return { primary, displaced };
};