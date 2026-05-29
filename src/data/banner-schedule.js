export const BANNER_SCHEDULE = [
  { month: 0,  from: 1,  to: 3,  text: "👑 Última oportunidad Reyes: solo si usas envío urgente",                                   path: "/perfil/ninos" },
  { month: 0,  from: 4,  to: 15, text: "❄️ Rebajas y Básicos: el momento de renovar lo que usas a diario",                          path: "/perfil/basicos_utiles" },
  { month: 0,  from: 16, to: 24, text: "🏃‍♂️ Un empujón al eterno propósito de ponerse en forma",                                     path: "/perfil/deportistas" },
  { month: 0,  from: 25, to: 31, text: "💖 San Valentín a la vista: regala sin las prisas de última hora",                          path: "/perfil/pareja" },
  { month: 1,  from: 1,  to: 9,  text: "💘 San Valentín: elige ahora para asegurar que llegue a tiempo",                            path: "/perfil/pareja" },
  { month: 1,  from: 10, to: 13, text: "💘 Última llamada San Valentín: solo envíos garantizados o te la juegas",                   path: "/perfil/pareja" },
  { month: 1,  from: 14, to: 28, text: "🎁 Día del Padre: este año anticípate y acierta de verdad",                                path: "/perfil/papa" },
  { month: 2,  from: 1,  to: 14, text: "👔 Día del Padre (19 mar): asegura el detalle con tiempo logístico",                        path: "/perfil/papa" },
  { month: 2,  from: 15, to: 18, text: "👔 Última llamada Día del Padre: compras de última hora (revisa plazos)",                  path: "/perfil/papa" },
  { month: 2,  from: 19, to: 31, text: "🌷 Ya es primavera: detalles sorpresa para celebrar el buen tiempo",                        path: "/perfil/sin-ocasion-especial" },
  { month: 3,  from: 15, to: 30, text: "🌷 Abril con ganas de cuidar: ideas bonitas para sorprender sin esperar al último momento",   path: "/perfil/sin-ocasion-especial" },
  { month: 4,  from: 1,  to: 20, text: "🛍️ Época de eventos: pequeños detalles para celebrar lo cotidiano",                          path: "/perfil/sin-ocasion-especial" },
  { month: 4,  from: 21, to: 31, text: "📸 Que las fotos no se queden en el móvil: dales vida y orden",                             path: "/perfil/basicos_utiles" },
  { month: 5,  from: 1,  to: 20, text: "🎓 Fin de curso: detalles para profes y compis con margen de tiempo",                       path: "/perfil/companeros" },
  { month: 5,  from: 21, to: 30, text: "🏖️ Verano a la vista: prepara tus escapadas sin agobios",                                   path: "/perfil/viajeros" },
  { month: 6,  from: 1,  to: 20, text: "☀️ Verano: viajes, piscina y excusas para un pequeño regalo",                               path: "/perfil/viajeros" },
  { month: 6,  from: 21, to: 31, text: "😎 Verano tranquilo: libros, juegos y planes para desconectar",                             path: "/perfil/creativos" },
  { month: 7,  from: 1,  to: 15, text: "🌊 Agosto: pequeños caprichos para playa, montaña o sofá",                                  path: "/perfil/basicos_utiles" },
  { month: 7,  from: 16, to: 31, text: "🗂️ Vuelta suave: adelántate al caos de septiembre y anticípate",                            path: "/perfil/basicos_utiles" },
  { month: 8,  from: 1,  to: 15, text: "🎒 Vuelta al cole: todo a punto sin los bloqueos logísticos de última hora",                path: "/perfil/ninos" },
  { month: 8,  from: 16, to: 30, text: "💼 Nuevo curso y oficina: empieza con buen pie con los compañeros",                         path: "/perfil/companeros" },
  { month: 9,  from: 1,  to: 20, text: "🎃 Octubre todavía deja hueco para planes tranquilos y pequeños caprichos",                   path: "/perfil/basicos_utiles" },
  { month: 9,  from: 21, to: 31, text: "🕯️ Todo listo para el frío: detalles para una casa más acogedora",                          path: "/perfil/nuevo_hogar" },
  { month: 10, from: 1,  to: 14, text: "🍂 Noviembre empieza suave: regalos útiles para cuidar a los tuyos",                         path: "/perfil/sin-ocasion-especial" },
  { month: 10, from: 15, to: 30, text: "🎄 Navidad se acerca: adelántate para vivir diciembre con menos estrés",                     path: "/perfil/amigo_invisible" },
  { month: 11, from: 1,  to: 15, text: "🎄 Navidad: pide ahora, en tu sofá, y ahorra el estrés de los retrasos por mensajería",     path: "/perfil/amigo_invisible" },
  { month: 11, from: 16, to: 23, text: "🎅 ¡Última llamada Navidad!: busca entregas exprés o no llegarán a tiempo",                 path: "/perfil/amigo_invisible" },
  { month: 11, from: 24, to: 31, text: "👑 Reyes Magos: encarga hoy tus regalos y evita las compras impulsivas",                    path: "/perfil/ninos" },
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
