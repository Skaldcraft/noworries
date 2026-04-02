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
  { month: 3,  from: 1,  to: 14, text: "🐣 Pascua: detalles dulces y pequeños regalos para peques",                                 path: "/perfil/ninos" },
  { month: 3,  from: 15, to: 25, text: "🌸 Día de la Madre: empieza a mirar con calma lo que se merece",                            path: "/perfil/mama" },
  { month: 3,  from: 26, to: 30, text: "🌸 Día de la Madre: asegura tu regalo antes de que terminen los plazos de envío",           path: "/perfil/mama" },

  // MAYO
  { month: 4,  from: 1,  to: 5,  text: "🌸 Última oportunidad Madre: revisa bien las fechas de entrega antes de pedir",             path: "/perfil/mama" },
  { month: 4,  from: 6,  to: 20, text: "🛍️ Época de eventos: temporada alta de detalles y cosas útiles",                           path: "/perfil/detalle" },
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
  { month: 10, from: 1,  to: 15, text: "🖤 Pre-Black Friday: haz tu lista con calma antes de que colapse el transporte",            path: "/perfil/gente_tecnologica" },
  { month: 10, from: 16, to: 30, text: "🛍️ Ofertas Black Friday: aprovecha el momento, asumiendo que los envíos tardan",           path: "/perfil/basicos_utiles" },

  // DICIEMBRE
  { month: 11, from: 1,  to: 15, text: "🎄 Navidad: pide ahora, en tu sofá, y ahorra el estrés de los retrasos por mensajería",     path: "/perfil/festividades" },
  { month: 11, from: 16, to: 23, text: "🎅 ¡Última llamada Navidad!: busca entregas exprés o no llegarán a tiempo",                 path: "/perfil/festividades" },
  { month: 11, from: 24, to: 31, text: "👑 Reyes Magos: encarga hoy tus regalos y evita las compras impulsivas",                    path: "/perfil/festividades" },
];

function selectBanner(month, day) {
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
    const selected = selectBanner(now.getMonth(), now.getDate());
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
