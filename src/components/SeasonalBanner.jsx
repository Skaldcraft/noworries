/* eslint-disable no-unused-vars */
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

import { useState, useEffect } from 'react';

const BANNER_SCHEDULE = [
  // ENERO
  { month: 0,  from: 1,  to: 3,  text: "👑 Última oportunidad Reyes: solo si usas envío urgente",                                   path: "/perfil/festividades" },
  { month: 0,  from: 4,  to: 15, text: "❄️ Rebajas y Básicos: el momento de renovar lo que usas a diario",                          path: "/perfil/basicos_utiles" },
  { month: 0,  from: 16, to: 24, text: "🏃‍♂️ Un empujón al eterno propósito de ponerse en forma",                                     path: "/perfil/deportistas" },
  { month: 0,  from: 25, to: 31, text: "💖 San Valentín a la vista: regala sin las prisas de última hora",                          path: "/perfil/pareja" },

  // FEBRERO
  { month: 1,  from: 1,  to: 9,  text: "💘 San Valentín: elige ahora para asegurar que llegue a tiempo",                            path: "/perfil/pareja" },
  { month: 1,  from: 10, to: 13, text: "💘 Última llamada San Valentín: solo envíos garantizados o te la juegas",                   path: "/perfil/pareja" },
  { month: 1,  from: 14, to: 28, text: "🎁 Día del Padre: este año anticípate y acierta de verdad",                                 path: "/perfil/papa" },

  // MARZO
  { month: 2,  from: 1,  to: 14, text: "👔 Día del Padre (19 mar): asegura el detalle con tiempo logístico",                        path: "/perfil/papa" },
  { month: 2,  from: 15, to: 18, text: "👔 Última llamada Día del Padre: compras de última hora (revisa plazos)",                   path: "/perfil/papa" },
  { month: 2,  from: 19, to: 31, text: "🌷 Ya es primavera: detalles sorpresa para celebrar el buen tiempo",                        path: "/perfil/solo_porque_si" },

  // ABRIL
  { month: 3,  from: 15, to: 30, text: "🌷 Abril con ganas de cuidar: ideas bonitas para sorprender sin esperar al último momento",   path: "/perfil/detalle" },

  // MAYO
  { month: 4,  from: 1,  to: 20, text: "🛍️ Época de eventos: pequeños detalles para celebrar lo cotidiano",                          path: "/perfil/detalle" },
  { month: 4,  from: 21, to: 31, text: "📸 Que las fotos no se queden en el móvil: dales vida y orden",                             path: "/perfil/basicos_utiles" },

  // JUNIO
  { month: 5,  from: 1,  to: 20, text: "🎓 Fin de curso: detalles para profes y compis con margen de tiempo",                       path: "/perfil/companeros" },
  { month: 5,  from: 21, to: 30, text: "🏖️ Verano a la vista: prepara tus escapadas sin agobios",                                   path: "/perfil/viajeros" },

  // JULIO
  { month: 6,  from: 1,  to: 20, text: "☀️ Verano: viajes, piscina y excusas para un pequeño regalo",                               path: "/perfil/viajeros" },
  { month: 6,  from: 21, to: 31, text: "😎 Verano tranquilo: libros, juegos y planes para desconectar",                             path: "/perfil/lectores" },

  // AGOSTO
  { month: 7,  from: 1,  to: 15, text: "🌊 Agosto: pequeños caprichos para playa, montaña o sofá",                                  path: "/perfil/gente_casera" },
  { month: 7,  from: 16, to: 31, text: "🗂️ Vuelta suave: adelántate al caos de septiembre y anticípate",                            path: "/perfil/basicos_utiles" },

  // SEPTIEMBRE
  { month: 8,  from: 1,  to: 15, text: "🎒 Vuelta al cole: todo a punto sin los bloqueos logísticos de última hora",                path: "/perfil/ninos" },
  { month: 8,  from: 16, to: 30, text: "💼 Nuevo curso y oficina: empieza con buen pie con los compañeros",                         path: "/perfil/companeros" },

  // OCTUBRE
  { month: 9,  from: 1,  to: 15, text: "🎃 La vuelta a la rutina y la calma antes de la locura de fin de año",                      path: "/perfil/gente_casera" },
  { month: 9,  from: 16, to: 31, text: "🕯️ Todo listo para el frío: detalles para una casa más acogedora",                          path: "/perfil/nuevo_hogar" },

  // NOVIEMBRE
  { month: 10, from: 1,  to: 14, text: "🍂 Noviembre empieza suave: regalos útiles para cuidar a los tuyos",                         path: "/perfil/detalle" },
  { month: 10, from: 15, to: 30, text: "🎄 Navidad se acerca: adelántate para vivir diciembre con menos estrés",                     path: "/perfil/festividades" },

  // DICIEMBRE
  { month: 11, from: 1,  to: 15, text: "🎄 Navidad: pide ahora, en tu sofá, y ahorra el estrés de los retrasos por mensajería",     path: "/perfil/festividades" },
  { month: 11, from: 16, to: 23, text: "🎅 ¡Última llamada Navidad!: busca entregas exprés o no llegarán a tiempo",                 path: "/perfil/festividades" },
  { month: 11, from: 24, to: 31, text: "👑 Reyes Magos: encarga hoy tus regalos y evita las compras impulsivas",                    path: "/perfil/festividades" },
];

function createDate(year, month, day) {
  // 12:00 local avoids DST edge cases around midnight.
  return new Date(year, month, day, 12, 0, 0, 0);
}

function addDays(date, days) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function isBetween(date, start, end) {
  return date >= start && date <= end;
}

function getEasterSunday(year) {
  // Meeus/Jones/Butcher algorithm for Gregorian calendar.
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31); // 3 = March, 4 = April
  const day = ((h + l - 7 * m + 114) % 31) + 1;

  return createDate(year, month - 1, day);
}

function getFirstSundayOfMay(year) {
  const mayFirst = createDate(year, 4, 1);
  const dayOfWeek = mayFirst.getDay();
  const offset = (7 - dayOfWeek) % 7;
  return addDays(mayFirst, offset);
}

function getBlackFriday(year) {
  const novemberFirst = createDate(year, 10, 1);
  const dayOfWeek = novemberFirst.getDay();
  const firstThursdayOffset = (4 - dayOfWeek + 7) % 7;
  const fourthThursday = addDays(novemberFirst, firstThursdayOffset + 21);
  return addDays(fourthThursday, 1);
}

function selectDynamicBanner(date) {
  const year = date.getFullYear();
  const easterSunday = getEasterSunday(year);
  const holyThursday = addDays(easterSunday, -3);
  const holyWednesday = addDays(easterSunday, -4);

  // More anticipation before Easter, ending before Holy Thursday.
  const easterCampaignStart = addDays(easterSunday, -28);
  if (isBetween(date, easterCampaignStart, holyWednesday)) {
    return {
      text: '🐣 Pascua (' + easterSunday.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }) + '): prepara ese detalle que ilusiona antes de que llegue la prisa',
      path: '/perfil/ninos'
    };
  }

  // Gap filler from Holy Thursday up to April 14.
  const april14 = createDate(year, 3, 14);
  if (isBetween(date, holyThursday, april14)) {
    const transitionBanners = [
      {
        text: '🌿 Abril invita a moverse: prepara una escapada de fin de semana y desconecta de verdad',
        path: '/perfil/viajeros'
      },
      {
        text: '🏃‍♀️ Más luz, más energía: regálate aire libre con ideas para deporte y planes activos',
        path: '/perfil/deportistas'
      }
    ];

    return {
      ...transitionBanners[date.getDate() % transitionBanners.length]
    };
  }

  const mothersDay = getFirstSundayOfMay(year);
  const mothersUrgencyStart = addDays(mothersDay, -7);
  const mothersPreparationStart = createDate(year, 3, 15);

  // Stronger anticipation from April 15.
  if (isBetween(date, mothersPreparationStart, addDays(mothersUrgencyStart, -1))) {
    return {
      text: '🌸 Día de la Madre: quien siempre está, también merece un regalo pensado con corazón',
      path: '/perfil/mama'
    };
  }

  if (isBetween(date, mothersUrgencyStart, mothersDay)) {
    return {
      text: '🌸 Día de la Madre ya está aquí: aún estás a tiempo de recordarle cuánto la quieres',
      path: '/perfil/mama'
    };
  }

  const blackFriday = getBlackFriday(year);
  const blackFridayWarmupStart = addDays(blackFriday, -14);
  const cyberMonday = addDays(blackFriday, 3);

  if (isBetween(date, blackFridayWarmupStart, addDays(blackFriday, -1))) {
    return {
      text: '🖤 Black Friday (' + blackFriday.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }) + '): prepara tu lista con calma y compra con cabeza',
      path: '/perfil/gente_tecnologica'
    };
  }

  if (isBetween(date, blackFriday, cyberMonday)) {
    return {
      text: '🛍️ Días de ofertas: aprovecha para adelantar regalos y ahorrar preocupaciones de diciembre',
      path: '/perfil/basicos_utiles'
    };
  }

  return null;
}

function selectBanner(date) {
  const dynamicBanner = selectDynamicBanner(date);
  if (dynamicBanner) return dynamicBanner;

  const month = date.getMonth();
  const day = date.getDate();
  const candidates = BANNER_SCHEDULE.filter(
    e => e.month === month && day >= e.from && day <= e.to
  );
  if (candidates.length === 0) return null;
  if (candidates.length === 1) return candidates[0];
  // Rotación determinista: mismo resultado todo el día, distinto cada día del periodo
  return candidates[(day - 1) % candidates.length];
}

function SeasonalBanner() {
  const [isDismissed, setIsDismissed] = useState(false);
  const [banner, setBanner] = useState({ text: '', path: '' });

  useEffect(() => {
    if (sessionStorage.getItem('seasonalBannerDismissed') === 'true') {
      setIsDismissed(true);
      return;
    }
    const now = new Date();
    const selected = selectBanner(now);
    if (selected) setBanner({ text: selected.text, path: selected.path });
  }, []);

  const handleDismiss = () => {
    sessionStorage.setItem('seasonalBannerDismissed', 'true');
    setIsDismissed(true);
  };

  if (isDismissed || !banner.text) return null;

  return (
    <div
      className="sticky top-0 z-40 py-2 px-0 border-b border-zinc-200 transition-colors"
      style={{ fontFamily: "'Montserrat', system-ui, -apple-system, sans-serif", background: "rgba(0,0,0,0.8)" }}
    >
      <div className="max-w-[1100px] mx-auto flex items-center justify-between relative group">
        <Link
          to={banner.path}
          className="flex-grow flex items-center justify-center gap-2 text-[13px] font-medium leading-[1.4] text-white group-hover:text-white transition-colors py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#444]/20 focus-visible:ring-offset-2 focus-visible:ring-offset-white rounded"
        >
          <span className="line-clamp-1 sm:line-clamp-none text-center">{banner.text}</span>
          <ArrowRight size={14} className="hidden sm:block opacity-0 group-hover:opacity-100 transition-all -translate-x-2 group-hover:translate-x-0 shrink-0 text-white" />
        </Link>
        <button
          onClick={handleDismiss}
          className="ml-4 flex items-center justify-center w-7 h-7 rounded-full border border-white/60 bg-transparent hover:bg-white/10 transition-colors opacity-90 hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
          aria-label="Cerrar banner estacional"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="8" cy="8" r="7" stroke="white" strokeWidth="1.2" fill="none" />
            <line x1="5" y1="5" x2="11" y2="11" />
            <line x1="11" y1="5" x2="5" y2="11" />
          </svg>
        </button>
      </div>
    </div>
  );
}

export default SeasonalBanner;
