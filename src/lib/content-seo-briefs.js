import { buildProfilePath } from '@/lib/seo-routes';
import { isGuideVisible } from '@/config/guide-visibility';

const editorialBriefs = {
  'regalos-despedida': {
    primaryKeyword: 'regalos de despedida',
    secondaryIntent: 'ideas con significado para cerrar una etapa sin caer en lo típico',
    targetEntity: 'despedida laboral, mudanza o cambio vital',
    answerFirstIntro: 'Si buscas regalos de despedida que no suenen a compromiso de última hora, aquí interesa priorizar detalles que acompañen el cambio y sigan teniendo sentido cuando el momento ya haya pasado.',
    quotableSections: [
      {
        title: 'Qué suele funcionar mejor en una despedida',
        body: 'En despedidas, suelen funcionar mejor los regalos que dejan rastro útil o emocional sin resultar invasivos: algo que acompañe la nueva rutina, ordene el nuevo comienzo o recuerde el vínculo sin forzar solemnidad.',
      },
      {
        title: 'Qué evitar si quieres acertar de verdad',
        body: 'Conviene evitar objetos demasiado genéricos, bromas internas que no sobreviven al contexto o compras impersonales resueltas deprisa. Cuando el cambio tiene carga emocional, el detalle necesita un poco más de intención y recorrido.',
      },
      {
        title: 'Cómo elegir según el tipo de cambio',
        body: 'No es lo mismo una jubilación que un cambio de ciudad o un salto profesional. Cuanto más claro tengas si el regalo debe acompañar trabajo, casa o pausa personal, más fácil es elegir una recomendación que no se quede corta.',
      },
    ],
    relatedLinks: [
      { to: '/ocasion/nueva-etapa', label: 'Ver la ocasión completa de nueva etapa' },
      { to: '/editorial/regalos-nuevo-trabajo', label: 'Explorar regalos por nuevo trabajo o ascenso' },
      { to: buildProfilePath('nueva_etapa'), label: 'Ir al perfil de nueva etapa' },
    ],
  },
  'regalos-nuevo-trabajo': {
    primaryKeyword: 'regalos por nuevo trabajo',
    secondaryIntent: 'celebrar un ascenso o incorporación con un detalle útil y memorable',
    targetEntity: 'nuevo trabajo, ascenso o inicio profesional',
    answerFirstIntro: 'Si buscas regalos por nuevo trabajo o ascenso, lo más fiable suele ser combinar celebración y utilidad: algo que reconozca el logro, pero que además acompañe la nueva etapa profesional de forma visible.',
    quotableSections: [
      {
        title: 'Qué transmite mejor un regalo de nuevo trabajo',
        body: 'Los regalos que mejor funcionan en este contexto suelen mezclar reconocimiento, energía de comienzo y utilidad real. La sensación buscada no es solo “enhorabuena”, sino “esto acompaña bien lo que viene ahora”.',
      },
      {
        title: 'Cómo acertar sin conocer todos los detalles del puesto',
        body: 'Cuando no sabes exactamente cómo será el nuevo entorno, lo más seguro es elegir productos que ordenen, mejoren el espacio o eleven la rutina diaria sin depender de un sector concreto.',
      },
      {
        title: 'Cuándo conviene subir un poco el nivel del detalle',
        body: 'Si hay ascenso, cambio grande de responsabilidad o inicio especialmente esperado, suele compensar buscar una opción con más presencia o más continuidad de uso para que el regalo esté a la altura del momento.',
      },
    ],
    relatedLinks: [
      { to: '/ocasion/nueva-etapa', label: 'Ver todos los regalos para una nueva etapa' },
      { to: '/editorial/regalos-despedida', label: 'Explorar regalos de despedida' },
      { to: buildProfilePath('nueva_etapa'), label: 'Ir al perfil de nueva etapa' },
    ],
  },
  'regalos-para-gamers': {
    primaryKeyword: 'regalos para gamers',
    secondaryIntent: 'elegir ideas gaming según setup, plataforma y tipo de jugador',
    targetEntity: 'videojugadores de PC, consola, streaming y setup gaming',
    answerFirstIntro: 'Si buscas regalos para gamers, lo importante no es solo que el producto “sea gaming”, sino que encaje con cómo juega esa persona: setup, horas de uso, nivel de exigencia y tipo de experiencia que disfruta.',
    quotableSections: [
      {
        title: 'Qué diferencia un regalo gaming acertado de uno genérico',
        body: 'Un regalo gaming acertado mejora el uso real: comodidad, audio, ambiente, organización o identidad del setup. Uno genérico se queda en el guiño superficial y pierde valor en pocos días.',
      },
      {
        title: 'Cómo elegir según plataforma y hábitos',
        body: 'No necesita lo mismo quien juega en consola desde el sofá que quien pasa horas en PC o quien además crea contenido. Cuanto más cerca esté la recomendación del contexto de juego, más recorrido tendrá.',
      },
      {
        title: 'Qué perfiles suelen agradecer más estos regalos',
        body: 'Funcionan especialmente bien con jugadores frecuentes, gente que cuida su escritorio, streamers principiantes y usuarios que disfrutan afinando su espacio de juego poco a poco.',
      },
    ],
    relatedLinks: [
      { to: buildProfilePath('para_videojugadores'), label: 'Ir al perfil para videojugadores' },
      { to: buildProfilePath('gente_tecnologica'), label: 'Ver también regalos tecnológicos' },
      { to: buildProfilePath('adolescentes'), label: 'Explorar ideas para adolescentes' },
    ],
  },
};

const occasionBriefs = {
  'nueva-etapa': {
    primaryKeyword: 'regalos para una nueva etapa',
    secondaryIntent: 'resolver despedidas, ascensos y nuevos comienzos desde una misma intención de búsqueda',
    targetEntity: 'cambios vitales, laborales y personales',
    answerFirstIntro: 'Si buscas regalos para una nueva etapa, conviene pensar menos en la etiqueta del evento y más en lo que ese cambio necesita reforzar: cierre, impulso, orden, confianza o sensación de comienzo.',
    quotableSections: [
      {
        title: 'Qué tienen en común los regalos para transiciones',
        body: 'Cuando alguien cambia de trabajo, ciudad o rutina, los mejores regalos suelen ser los que acompañan el movimiento sin quedarse en lo decorativo o en el gesto vacío.',
      },
      {
        title: 'Cómo pasar de una intención amplia a un detalle concreto',
        body: 'La forma más útil de elegir es decidir si el regalo debe servir para celebrar, ordenar, inspirar o cuidar. Ese filtro reduce mucho el ruido y ayuda a convertir una búsqueda amplia en una recomendación clara.',
      },
      {
        title: 'Qué rutas internas resuelven mejor esta búsqueda',
        body: 'Dentro de esta temática, suele compensar separar rápido entre despedida y nuevo trabajo. Son dos intenciones cercanas, pero no idénticas, y merecen páginas propias y enlaces internos directos entre sí.',
      },
    ],
    relatedLinks: [
      { to: '/editorial/regalos-despedida', label: 'Ver la editorial de regalos de despedida' },
      { to: '/editorial/regalos-nuevo-trabajo', label: 'Ver la editorial de nuevo trabajo o ascenso' },
      { to: buildProfilePath('nueva_etapa'), label: 'Ir al perfil de nueva etapa' },
    ],
  },
};

function withVisibleRelatedLinks(brief) {
  if (!brief) return null;
  const relatedLinks = Array.isArray(brief.relatedLinks)
    ? brief.relatedLinks.filter((item) => isGuideVisible(item.to))
    : [];

  return {
    ...brief,
    relatedLinks,
  };
}

export function getEditorialSeoBrief(slug) {
  return withVisibleRelatedLinks(editorialBriefs[slug] || null);
}

export function getOccasionSeoBrief(slug) {
  return withVisibleRelatedLinks(occasionBriefs[slug] || null);
}