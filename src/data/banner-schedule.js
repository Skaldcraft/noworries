export const BANNER_SCHEDULE = [

  // ─── ENERO ───────────────────────────────────────────────────────
  // Reyes (6 ene), rebajas, propósitos, San Valentín (14 feb)
  { month: 0,  from: 1,  to: 3,  text: "👑 Reyes Magos (6 ene): última llamada — solo envío urgente garantiza que llegue",       path: "/perfil/ninos",       query: "reyes magos niños regalos" },
  { month: 0,  from: 4,  to: 6,  text: "👑 Reyes Magos: encárgalo ahora con entrega urgente",                                      path: "/perfil/ninos",       query: "reyes magos niños regalos" },
  { month: 0,  from: 7,  to: 15, text: "💰 Rebajas de enero: renueva lo esencial con los mejores precios del año",                  path: "/perfil/basicos_utiles",  query: "rebajas prácticos esenciales hogar" },
  { month: 0,  from: 16, to: 23, text: "🏃 Enero es empezar: orden, rutina y bienestar para todo el año",                           path: "/perfil/deportistas", query: "deporte bienestar salud rutina" },
  { month: 0,  from: 24, to: 31, text: "💘 San Valentín (14 feb): adelántate y acierta sin las prisas de última hora",               path: "/perfil/pareja",      query: "san valentin pareja romántico amor" },

  // ─── FEBRERO ──────────────────────────────────────────────────────
  // San Valentín, Día del Padre (19 mar)
  { month: 1,  from: 1,  to: 9,  text: "💘 San Valentín: sorprende con un regalo pensado sin dejarlo para el final",                path: "/perfil/pareja",      query: "san valentin pareja romántico amor" },
  { month: 1,  from: 10, to: 14, text: "💘 San Valentín: última llamada para pedir con envío estándar",                             path: "/perfil/pareja",      query: "san valentin pareja romántico amor" },
  { month: 1,  from: 15, to: 20, text: "🌱 La primavera se asoma: planes al aire libre y pequeños caprichos",                       path: "/perfil/sin-ocasion-especial", query: "primavera aire libre planes" },
  { month: 1,  from: 21, to: 28, text: "👔 Día del Padre (19 mar): este año anticípate y acierta de verdad",                        path: "/perfil/papa",        query: "regalo para padre papá" },

  // ─── MARZO ───────────────────────────────────────────────────────
  // Día del Padre (19 mar), primavera, Semana Santa (variable)
  { month: 2,  from: 1,  to: 14, text: "👔 Día del Padre: elige con calma el detalle que le haga ilusión",                          path: "/perfil/papa",        query: "regalo para padre papá" },
  { month: 2,  from: 15, to: 18, text: "👔 Día del Padre: última llamada para que llegue a tiempo",                                 path: "/perfil/papa",        query: "regalo para padre papá" },
  { month: 2,  from: 19, to: 31, text: "🌸 Primavera: renueva rutinas, disfruta del buen tiempo y celébralo con los tuyos",          path: "/perfil/deportistas", query: "primavera deporte aire libre" },

  // ─── ABRIL ───────────────────────────────────────────────────────
  // Primavera, puentes de mayo, Día de la Madre (primer domingo de mayo)
  { month: 3,  from: 1,  to: 14, text: "🌷 Primavera: el momento de cuidarse y compartir planes al aire libre",                      path: "/perfil/sin-ocasion-especial", query: "primavera cuidarse bienestar" },
  { month: 3,  from: 15, to: 21, text: "✈️ Puentes de mayo a la vista: prepara la escapada con tiempo",                             path: "/perfil/viajeros",    query: "viajes escapada viajeros fin de semana" },
  { month: 3,  from: 22, to: 30, text: "🌸 Día de la Madre: demuestra que piensas en ella antes de que llegue el último momento",    path: "/perfil/mama",        query: "regalo para madre mamá" },

  // ─── MAYO ────────────────────────────────────────────────────────
  // Día de la Madre (1.er domingo), comuniones, fin de curso (junio)
  { month: 4,  from: 1,  to: 4,  text: "🌸 Día de la Madre: aún estás a tiempo de acertar con un detalle especial",                 path: "/perfil/mama",        query: "regalo para madre mamá" },
  { month: 4,  from: 5,  to: 15, text: "🌿 Mayo florece: ideas para celebrar comuniones y la primavera a lo grande",                path: "/perfil/ninos",       query: "celebraciones niños regalos" },
  { month: 4,  from: 16, to: 23, text: "📚 Fin de curso (junio): adelanta el detalle para profesores y compañeros",                 path: "/perfil/companeros",  query: "fin de curso profesores compañeros" },
  { month: 4,  from: 24, to: 31, text: "🎓 Graduaciones y fin de curso: el regalo que celebra el esfuerzo y marca el inicio",       path: "/perfil/companeros",  query: "graduación fin de curso compañeros" },

  // ─── JUNIO ───────────────────────────────────────────────────────
  // Fin de curso, San Juan (23 jun), verano
  { month: 5,  from: 1,  to: 15, text: "🎓 Fin de curso: el detalle perfecto para profesores y compañeros",                         path: "/perfil/companeros",  query: "fin de curso profesores compañeros" },
  { month: 5,  from: 16, to: 23, text: "🔥 San Juan (23 jun): prepara la noche más mágica con los tuyos",                           path: "/perfil/creativos",   query: "san juan original sorpresa divertido" },
  { month: 5,  from: 24, to: 30, text: "🏖️ Verano a la vista: prepara las escapadas sin agobios de última hora",                   path: "/perfil/viajeros",    query: "verano viajes escapadas vacaciones" },

  // ─── JULIO ───────────────────────────────────────────────────────
  // Vacaciones de verano
  { month: 6,  from: 1,  to: 15, text: "☀️ Verano: viajes, piscina y planes para disfrutar del calor con los que quieres",          path: "/perfil/viajeros",    query: "verano viajes vacaciones piscina" },
  { month: 6,  from: 16, to: 31, text: "🌊 Verano en la playa o la montaña: lo necesario para unos días libres perfectos",          path: "/perfil/basicos_utiles",  query: "verano playa montaña prácticos" },

  // ─── AGOSTO ──────────────────────────────────────────────────────
  // Vacaciones, vuelta al cole
  { month: 7,  from: 1,  to: 15, text: "🏖️ Agosto: el mes de las vacaciones largas, los viajes y los días sin prisa",               path: "/perfil/viajeros",    query: "agosto viajes vacaciones escapada" },
  { month: 7,  from: 16, to: 31, text: "🗂️ Vuelta al cole: organiza septiembre con calma y evita el caos de última hora",          path: "/perfil/ninos",       query: "vuelta al cole material escolar" },

  // ─── SEPTIEMBRE ──────────────────────────────────────────────────
  // Vuelta al cole, nueva rutina
  { month: 8,  from: 1,  to: 15, text: "🎒 Vuelta al cole: todo a punto sin agobios de última hora",                                path: "/perfil/ninos",       query: "vuelta al cole material escolar" },
  { month: 8,  from: 16, to: 30, text: "💼 Nueva rutina: empieza el curso con buen pie y los compañeros contentos",                 path: "/perfil/companeros",  query: "oficina compañeros trabajo rutina" },

  // ─── OCTUBRE ─────────────────────────────────────────────────────
  // Otoño, Halloween (31 oct), Día de Muertos (2 nov)
  { month: 9,  from: 1,  to: 14, text: "🍂 Otoño: días más cortos, tardes acogedoras y detalles que calientan el hogar",            path: "/perfil/nuevo_hogar", query: "hogar acogedor confort otoño" },
  { month: 9,  from: 15, to: 20, text: "🎃 Halloween (31 oct): adelántate para tener los detalles más originales",                  path: "/perfil/creativos",   query: "halloween original divertido" },
  { month: 9,  from: 21, to: 31, text: "🎃 Halloween y Día de Muertos: celebra con estilo y da un toque único a tus planes",        path: "/perfil/creativos",   query: "halloween original divertido" },

  // ─── NOVIEMBRE ───────────────────────────────────────────────────
  // Otoño avanzado, Navidad (25 dic)
  { month: 10, from: 1,  to: 14, text: "🍂 Noviembre es tiempo de cuidar a los tuyos antes de que llegue el ajetreo navideño",      path: "/perfil/nuevo_hogar", query: "hogar cuidado personal confort" },
  { month: 10, from: 15, to: 30, text: "🎄 Navidad (25 dic): adelántate y vive diciembre con calma, acierto y sin estrés",          path: "/perfil/amigo_invisible", query: "navidad regalos amigo invisible" },

  // ─── DICIEMBRE ───────────────────────────────────────────────────
  // Navidad (25 dic), Reyes (6 ene)
  { month: 11, from: 1,  to: 15, text: "🎄 Navidad: elige ahora desde el sofá y ahorra colas, envíos y estrés",                     path: "/perfil/amigo_invisible", query: "navidad regalos amigo invisible" },
  { month: 11, from: 16, to: 23, text: "🎅 Navidad: última llamada para pedir con envío estándar (revisa plazos)",                  path: "/perfil/amigo_invisible", query: "navidad regalos" },
  { month: 11, from: 24, to: 31, text: "👑 Reyes Magos (6 ene): encarga hoy sin prisas ni compras impulsivas",                      path: "/perfil/ninos",       query: "reyes magos niños regalos" },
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
