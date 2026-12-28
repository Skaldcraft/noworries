// Selección curada para Reyes: ideas muy vinculadas a regalar en familia.
const REYES_ASINS = ['B0DMR1LB4F', 'B0CP446B26', 'B002YT8DQ8', 'B01N80CFXE', 'B0CT8FP9JH', 'B0FM3CJNV2', 'B0FQ47MWNV', 'B0FQW8Q674', 'B0C3HCD34R', 'B09296GQ55'];
// Selección de hasta 15 €; los nuevos del perfil amigo_invisible entran solos.
const AMIGO_INVISIBLE_ASINS = ['B0FT8FC81K', 'B08MWLHFN6', 'B0CT3WB8WW', 'B01KVC8FE4', 'B0CFKNRNVQ', 'B0D8L7CRVK', 'B093R7R4QB', 'B017HAJ1M8', 'B0FCYT5P9R', 'B0FLK3K9HJ', 'B0GRVMNN5P', 'B075NMP4S1'];

const REYES_LINKS = [
  { label: 'Para los tuyos', title: 'Reyes para los tuyos', query: 'reyes magos',
    filter: { asins: REYES_ASINS, maxResults: 18 } },
  { label: 'Amigo invisible hasta 15 €', title: 'Amigo invisible hasta 15 €', query: 'amigo invisible',
    filter: { profiles: ['amigo_invisible'], asins: AMIGO_INVISIBLE_ASINS, priceRanges: ['under15'], maxResults: 24 } },
];

export const BANNER_SCHEDULE = [

  // ─── ENERO ───────────────────────────────────────────────────────
  // Reyes (6 ene), rebajas, propósitos, San Valentín (14 feb)
  { month: 0,  from: 1,  to: 3,  text: "👑 Reyes Magos (6 ene): última llamada — solo envío urgente garantiza que llegue",       path: "/perfil/ninos",       query: "reyes magos niños regalos",
    filter: REYES_LINKS[0].filter, links: REYES_LINKS },
  { month: 0,  from: 4,  to: 6,  text: "👑 Reyes Magos: encárgalo ahora con entrega urgente",                                      path: "/perfil/ninos",       query: "reyes magos niños regalos",
    filter: REYES_LINKS[0].filter, links: REYES_LINKS },
  { month: 0,  from: 7,  to: 15, text: "💰 Rebajas de enero: renueva lo esencial con los mejores precios del año",                  path: "/perfil/basicos-utiles/",  query: "rebajas prácticos esenciales hogar",
    filter: { profiles: ['basicos_utiles', 'cocinillas', 'nuevo_hogar', 'gente_tecnologica'], priceRanges: ['under15', '15-35'], excludeGiftTypes: ['experiencia'], useContexts: ['uso_diario', 'casa', 'rutina'] } },
  { month: 0,  from: 16, to: 23, text: "🏃 Enero es empezar: orden, rutina y bienestar para todo el año",                           path: "/perfil/deportistas", query: "deporte bienestar salud rutina",
    filter: { profiles: ['deportistas', 'vidaconsciente', 'sin_ocasion_especial'], priceRanges: ['under15', '15-35', '35-70'], excludeGiftTypes: ['comida', 'decorativo'], useContexts: ['deporte', 'bienestar', 'entreno'] } },
  { month: 0,  from: 24, to: 31, text: "💘 San Valentín (14 feb): adelántate y acierta sin las prisas de última hora",               path: "/perfil/pareja",      query: "san valentin pareja romántico amor",
    filter: { profiles: ['pareja', 'mejor_amigo'], priceRanges: ['15-35', '35-70', '70-150'], useContexts: ['aniversario', 'recuerdo', 'recuerdos'] } },

  // ─── FEBRERO ──────────────────────────────────────────────────────
  // San Valentín, Día del Padre (19 mar)
  { month: 1,  from: 1,  to: 9,  text: "💘 San Valentín: sorprende con un regalo pensado sin dejarlo para el final",                path: "/perfil/pareja",      query: "san valentin pareja romántico amor",
    filter: { profiles: ['pareja', 'mejor_amigo'], priceRanges: ['15-35', '35-70', '70-150'], useContexts: ['aniversario', 'recuerdo', 'recuerdos'] } },
  { month: 1,  from: 10, to: 14, text: "💘 San Valentín: última llamada para pedir con envío estándar",                             path: "/perfil/pareja",      query: "san valentin pareja romántico amor",
    filter: { profiles: ['pareja', 'mejor_amigo'], priceRanges: ['15-35', '35-70', '70-150'], useContexts: ['aniversario', 'recuerdo', 'recuerdos'] } },
  { month: 1,  from: 15, to: 20, text: "🌱 La primavera se asoma: planes al aire libre y pequeños caprichos",                       path: "/perfil/sin-ocasion-especial", query: "primavera aire libre planes",
    filter: { profiles: ['deportistas', 'sin_ocasion_especial', 'viajeros'], priceRanges: ['under15', '15-35', '35-70'], excludeGiftTypes: ['decorativo'], useContexts: ['aire_libre', 'deporte', 'bienestar'] } },
  { month: 1,  from: 21, to: 28, text: "👔 Día del Padre (19 mar): este año anticípate y acierta de verdad",                        path: "/perfil/papa",        query: "regalo para padre papá",
    filter: { profiles: ['papa'], priceRanges: ['15-35', '35-70'], useContexts: ['uso_diario', 'deporte', 'entretenimiento'] } },

  // ─── MARZO ───────────────────────────────────────────────────────
  // Día del Padre (19 mar), primavera, Semana Santa (variable)
  { month: 2,  from: 1,  to: 14, text: "👔 Día del Padre: elige con calma el detalle que le haga ilusión",                          path: "/perfil/papa",        query: "regalo para padre papá",
    filter: { profiles: ['papa'], priceRanges: ['15-35', '35-70'], useContexts: ['uso_diario', 'deporte', 'entretenimiento'] } },
  { month: 2,  from: 15, to: 18, text: "👔 Día del Padre: última llamada para que llegue a tiempo",                                 path: "/perfil/papa",        query: "regalo para padre papá",
    filter: { profiles: ['papa'], priceRanges: ['15-35', '35-70'], useContexts: ['uso_diario', 'deporte', 'entretenimiento'] } },
  { month: 2,  from: 19, to: 31, text: "🌸 Primavera: renueva rutinas, disfruta del buen tiempo y celébralo con los tuyos",          path: "/perfil/deportistas", query: "primavera deporte aire libre",
    filter: { profiles: ['deportistas', 'sin_ocasion_especial', 'viajeros'], priceRanges: ['under15', '15-35', '35-70'], excludeGiftTypes: ['decorativo'], useContexts: ['aire_libre', 'deporte', 'bienestar'] } },

  // ─── ABRIL ───────────────────────────────────────────────────────
  // Primavera, puentes de mayo, Día de la Madre (primer domingo de mayo)
  { month: 3,  from: 1,  to: 14, text: "🌷 Primavera: el momento de cuidarse y compartir planes al aire libre",                      path: "/perfil/sin-ocasion-especial", query: "primavera cuidarse bienestar",
    filter: { profiles: ['deportistas', 'sin_ocasion_especial', 'viajeros'], priceRanges: ['under15', '15-35', '35-70'], excludeGiftTypes: ['decorativo'], useContexts: ['aire_libre', 'deporte', 'bienestar'] } },
  { month: 3,  from: 15, to: 21, text: "✈️ Puentes de mayo a la vista: prepara la escapada con tiempo",                             path: "/perfil/viajeros",    query: "viajes escapada viajeros fin de semana",
    filter: { profiles: ['viajeros', 'deportistas'], priceRanges: ['15-35', '35-70'], excludeGiftTypes: ['decorativo', 'comida'], useContexts: ['escapada', 'viaje', 'equipaje'] } },
  { month: 3,  from: 22, to: 30, text: "🌸 Día de la Madre: demuestra que piensas en ella antes de que llegue el último momento",    path: "/perfil/mama",        query: "regalo para madre mamá",
    filter: { profiles: ['mama'], priceRanges: ['15-35', '35-70'], useContexts: ['autocuidado', 'recuerdo', 'detalle'] } },

  // ─── MAYO ────────────────────────────────────────────────────────
  // Día de la Madre (1.er domingo), comuniones, fin de curso (junio)
  { month: 4,  from: 1,  to: 4,  text: "🌸 Día de la Madre: aún estás a tiempo de acertar con un detalle especial",                 path: "/perfil/mama",        query: "regalo para madre mamá",
    filter: { profiles: ['mama'], priceRanges: ['15-35', '35-70'], useContexts: ['autocuidado', 'recuerdo', 'detalle'] } },
  { month: 4,  from: 5,  to: 15, text: "🌿 Mayo florece: ideas para celebrar comuniones y la primavera a lo grande",                path: "/perfil/ninos",       query: "celebraciones niños regalos",
    filter: { profiles: ['ninos'], priceRanges: ['15-35', '35-70'], useContexts: ['celebracion', 'juego', 'entretenimiento'] } },
  { month: 4,  from: 16, to: 23, text: "📚 Fin de curso (junio): adelanta el detalle para profesores y compañeros",                 path: "/perfil/companeros",  query: "fin de curso profesores compañeros",
    filter: { profiles: ['companeros', 'mejor_amigo'], priceRanges: ['under15', '15-35'], excludeGiftTypes: ['experiencia'], useContexts: ['detalle', 'oficina', 'despedida'] } },
  { month: 4,  from: 24, to: 31, text: "🎓 Graduaciones y fin de curso: el regalo que celebra el esfuerzo y marca el inicio",       path: "/perfil/companeros",  query: "graduación fin de curso compañeros",
    filter: { profiles: ['companeros', 'mejor_amigo'], priceRanges: ['15-35', '35-70'], excludeGiftTypes: ['experiencia'], useContexts: ['celebracion', 'detalle', 'recuerdo'] } },

  // ─── JUNIO ───────────────────────────────────────────────────────
  // Fin de curso, San Juan (23 jun), verano
  { month: 5,  from: 1,  to: 15, text: "🎓 Fin de curso: el detalle perfecto para profesores y compañeros",                         path: "/perfil/companeros",  query: "fin de curso profesores compañeros",
    filter: { profiles: ['companeros', 'mejor_amigo', 'sin_ocasion_especial'], priceRanges: ['under15', '15-35'], excludeGiftTypes: ['experiencia', 'comida'], excludeAsins: ['B0D8L7CRVK'], useContexts: ['detalle', 'oficina', 'despedida'], themes: ['despedida', 'detalle', 'oficina'] } },
  { month: 5,  from: 16, to: 23, text: "🔥 San Juan (23 jun): prepara la noche más mágica con los tuyos",                           path: "/perfil/quien-lo-tiene-todo/",   query: "san juan original sorpresa divertido",
    filter: { profiles: ['quien_lo_tiene_todo', 'mejor_amigo'], priceRanges: ['under15', '15-35', '35-70'], useContexts: ['fiesta', 'noche', 'compartir'], themes: ['verbena', 'noche-magica', 'fiesta'] } },
  { month: 5,  from: 24, to: 30, text: "🏖️ Verano a la vista: prepara las escapadas sin agobios de última hora",                   path: "/perfil/viajeros",    query: "verano viajes escapadas vacaciones",
    filter: { profiles: ['viajeros', 'deportistas'], priceRanges: ['15-35', '35-70'], excludeGiftTypes: ['decorativo'], useContexts: ['viaje', 'escapada', 'equipaje'], themes: ['viaje', 'escapada', 'aire-libre'] } },

  // ─── JULIO ───────────────────────────────────────────────────────
  // Vacaciones de verano
  { month: 6,  from: 1,  to: 15, text: "☀️ Verano: viajes, piscina y planes para disfrutar del calor con los que quieres",          path: "/perfil/viajeros",    query: "verano viajes vacaciones piscina",
    filter: { profiles: ['viajeros', 'deportistas'], priceRanges: ['15-35', '35-70'], excludeGiftTypes: ['decorativo'], useContexts: ['viaje', 'escapada', 'equipaje'], themes: ['viaje', 'escapada', 'aire-libre', 'playa'] } },
  { month: 6,  from: 16, to: 31, text: "🌊 Verano en la playa o la montaña: lo necesario para unos días libres perfectos",          path: "/perfil/basicos-utiles/",  query: "verano playa montaña prácticos",
    filter: { profiles: ['basicos_utiles', 'deportistas'], priceRanges: ['under15', '15-35'], excludeGiftTypes: ['decorativo'], useContexts: ['aire_libre', 'deporte', 'uso_diario'], themes: ['aire-libre', 'viaje', 'deporte', 'playa'] } },

  // ─── AGOSTO ──────────────────────────────────────────────────────
  // Vacaciones, vuelta al cole
  { month: 7,  from: 1,  to: 15, text: "🏖️ Agosto: el mes de las vacaciones largas, los viajes y los días sin prisa",               path: "/perfil/viajeros",    query: "agosto viajes vacaciones escapada",
    filter: { profiles: ['viajeros'], priceRanges: ['15-35', '35-70'], excludeGiftTypes: ['decorativo'], useContexts: ['viaje', 'escapada', 'equipaje'], themes: ['viaje', 'escapada', 'aire-libre'] } },
  { month: 7,  from: 16, to: 31, text: "🗂️ Vuelta al cole: organiza septiembre con calma y evita el caos de última hora",          path: "/perfil/ninos",       query: "vuelta al cole material escolar",
    filter: { profiles: ['ninos', 'basicos_utiles'], priceRanges: ['under15', '15-35'], excludeGiftTypes: ['comida', 'experiencia'], useContexts: ['uso_diario', 'juego'], themes: ['practico', 'organizacion', 'escolar'] } },

  // ─── SEPTIEMBRE ──────────────────────────────────────────────────
  // Vuelta al cole, nueva rutina
  { month: 8,  from: 1,  to: 15, text: "🎒 Vuelta al cole: todo a punto sin agobios de última hora",                                path: "/perfil/ninos",       query: "vuelta al cole material escolar",
    filter: { profiles: ['ninos', 'basicos_utiles'], priceRanges: ['under15', '15-35'], excludeGiftTypes: ['comida', 'experiencia'], useContexts: ['uso_diario', 'juego'], themes: ['practico', 'organizacion', 'escolar'] } },
  { month: 8,  from: 16, to: 30, text: "💼 Nueva rutina: empieza el curso con buen pie y los compañeros contentos",                 path: "/perfil/companeros",  query: "oficina compañeros trabajo rutina",
    filter: { profiles: ['companeros'], priceRanges: ['under15', '15-35'], excludeGiftTypes: ['experiencia'], useContexts: ['oficina', 'trabajo', 'uso_diario'], themes: ['trabajo', 'practico', 'detalle'] } },

  // ─── OCTUBRE ─────────────────────────────────────────────────────
  // Otoño, Halloween (31 oct), Día de Muertos (2 nov)
  { month: 9,  from: 1,  to: 14, text: "🍂 Otoño: días más cortos, tardes acogedoras y detalles que calientan el hogar",            path: "/perfil/nuevo_hogar", query: "hogar acogedor confort otoño",
    filter: { profiles: ['nuevo_hogar', 'cocinillas', 'vidaconsciente', 'basicos_utiles'], priceRanges: ['under15', '15-35', '35-70'], useContexts: ['casa', 'cocina', 'ambiente'], themes: ['hogar', 'bienestar', 'cocina'] } },
  { month: 9,  from: 15, to: 20, text: "🎃 Halloween (31 oct): adelántate para tener los detalles más originales",                  path: "/perfil/creativos",   query: "halloween original divertido",
    filter: { profiles: ['creativos', 'mejor_amigo'], priceRanges: ['under15', '15-35'], useContexts: ['fiesta', 'noche', 'compartir'], themes: ['fiesta', 'sorpresa', 'noche'] } },
  { month: 9,  from: 21, to: 31, text: "🎃 Halloween y Día de Muertos: celebra con estilo y da un toque único a tus planes",        path: "/perfil/creativos",   query: "halloween original divertido",
    filter: { profiles: ['creativos', 'mejor_amigo'], priceRanges: ['under15', '15-35'], useContexts: ['fiesta', 'noche', 'compartir'], themes: ['fiesta', 'sorpresa', 'noche'] } },

  // ─── NOVIEMBRE ───────────────────────────────────────────────────
  // Otoño avanzado, Navidad (25 dic)
  { month: 10, from: 1,  to: 14, text: "🍂 Noviembre es tiempo de cuidar a los tuyos antes de que llegue el ajetreo navideño",      path: "/perfil/nuevo_hogar", query: "hogar cuidado personal confort",
    filter: { profiles: ['nuevo_hogar', 'vidaconsciente', 'cocinillas'], priceRanges: ['15-35', '35-70'], useContexts: ['casa', 'autocuidado', 'calma'], themes: ['hogar', 'bienestar', 'descanso'] } },
  { month: 10, from: 15, to: 30, text: "🎄 Navidad (25 dic): adelántate y vive diciembre con calma, acierto y sin estrés",          path: "/perfil/amigo-invisible/", query: "navidad regalos amigo invisible",
    filter: { profiles: ['amigo_invisible', 'companeros', 'mejor_amigo', 'basicos_utiles'], priceRanges: ['under15', '15-35', '35-70'], useContexts: ['detalle', 'celebracion', 'compartir'], themes: ['navidad', 'celebracion', 'detalle', 'familia'] } },

  // ─── DICIEMBRE ───────────────────────────────────────────────────
  // Navidad (25 dic), Reyes (6 ene)
  { month: 11, from: 1,  to: 15, text: "🎄 Navidad: elige ahora desde el sofá y ahorra colas, envíos y estrés",                     path: "/perfil/amigo-invisible/", query: "navidad regalos amigo invisible",
    filter: { profiles: ['amigo_invisible', 'companeros', 'mejor_amigo', 'basicos_utiles'], priceRanges: ['under15', '15-35', '35-70'], useContexts: ['detalle', 'celebracion', 'compartir'] } },
  { month: 11, from: 16, to: 23, text: "🎅 Navidad: última llamada para pedir con envío estándar (revisa plazos)",                  path: "/perfil/amigo-invisible/", query: "navidad regalos",
    filter: { profiles: ['amigo_invisible', 'companeros', 'mejor_amigo', 'basicos_utiles'], priceRanges: ['under15', '15-35'], excludeGiftTypes: ['experiencia'], useContexts: ['detalle', 'celebracion'] } },
  { month: 11, from: 24, to: 31, text: "👑 Reyes Magos (6 ene): encarga hoy sin prisas ni compras impulsivas",                      path: "/perfil/ninos",       query: "reyes magos niños regalos",
    filter: REYES_LINKS[0].filter, links: REYES_LINKS },
];

export function getActiveCampaign(date) {
  const month = date.getMonth();
  const day = date.getDate();
  const candidates = BANNER_SCHEDULE.filter(
    e => e.month === month && day >= e.from && day <= e.to
  );
  if (candidates.length === 0) return null;
  return candidates.length === 1
    ? candidates[0]
    : candidates[(day - 1) % candidates.length];
}
