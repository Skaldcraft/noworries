import { estrella_products } from '@/data/estrella-products';

export const mundialFutbol2026Guide = {
  slug: 'mundial-futbol-2026',
  eventTag: 'mundial-2026',
  guideCard: {
    url: '/mundial-futbol-2026',
    tag: 'EVENTO · 11 JUN 2026',
    emoji: '⚽',
    title: 'Mundial de Fútbol 2026',
    desc: 'Guía para vivir la Copa del Mundo desde casa o viajando: accesorios, ideas y productos para aficionados.',
    highlight: false,
  },
  seo: {
    title: 'Regalos para el Mundial 2026: guía para verlo, viajar y celebrarlo mejor',
    description:
      'Guía del Mundial 2026 con ideas para verlo en casa, viajar a una sede, montar ambiente entre partidos y elegir opciones especiales cuando la ocasión sí justifica subir de nivel.',
    keywords:
      'regalos mundial 2026, accesorios mundial fútbol, qué regalar para ver el mundial, regalos para viajar al mundial, ideas para aficionados al fútbol',
    ogTitle: 'Regalos para el Mundial 2026: guía para verlo, viajar y celebrarlo mejor',
    ogDescription:
      'Selección editorial para vivir el Mundial 2026 en casa, en ruta o entre amigos, con opciones especiales cuando la ocasión realmente lo pide.',
    twitterTitle: 'Regalos para el Mundial 2026: guía para verlo, viajar y celebrarlo mejor',
    twitterDescription:
      'Ideas para vivir el Mundial 2026 con mejor ambiente, mejor logística y alguna opción especial cuando aquí sí tiene sentido ir un paso más allá.',
    socialImagePath: '/images/tv-mundial-620x400.webp',
  },
  collectionSchema: {
    name: 'Guía Mundial 2026: regalos y accesorios para vivir mejor la Copa del Mundo',
    description:
      'Selección editorial para ver el Mundial en casa, viajar a una sede, animar cada partido y elegir opciones especiales cuando la ocasión justifica ir un paso más allá.',
    about: [
      {
        '@type': 'SportsEvent',
        name: 'Copa Mundial de la FIFA 2026',
      },
      {
        '@type': 'Thing',
        name: 'Regalos y accesorios para el Mundial',
      },
    ],
  },
  hero: {
    tagline: 'Guía Mundial 2026',
    title: 'Qué regalar para vivir mejor el Mundial 2026',
    introHtml:
      'Si buscas ideas para el Mundial 2026, aquí la lógica es simple: elegir según cómo se va a vivir. En casa, viajando a una sede, animando cada partido o montando planes entre encuentros. Y, cuando la ocasión lo pide de verdad, también hay espacio para una o dos opciones especiales.',
    overviewCards: [
      {
        title: 'Qué resuelve esta guía',
        html: 'Te orienta rápido según el contexto real: ver el Mundial con amigos, viajar, crear ambiente o alargar la experiencia entre partidos.',
      },
      {
        title: 'Cómo está organizada',
        html: 'Primero van las ideas prácticas y fáciles de usar. Después, las recomendaciones especiales que solo entran cuando aquí sí tiene sentido subir de nivel.',
      },
    ],
    anchorLinks: [
      { href: '#perfiles', label: '¿Para quién es el regalo?' },
      { href: '#productos-casa', label: 'Para ver el Mundial en casa' },
      { href: '#productos-viaje', label: 'Para viajar al Mundial' },
      { href: '#productos-compartir', label: 'Entre partidos y animación' },
      { href: '#regalos-estrella', label: 'Opciones para ir un paso más allá' },
    ],
    ctaButtons: [
      {
        href: '#productos-casa',
        text: 'Ver regalos para casa',
        variant: 'primary',
      },
      {
        href: '#productos-viaje',
        text: 'Ver regalos para viajar',
        variant: 'primary',
      },
      {
        href: '#regalos-estrella',
        text: 'Ver opciones especiales',
        variant: 'outline',
      },
    ],
  },
  profilesSection: {
    id: 'perfiles',
    label: 'Perfiles de aficionado',
    title: 'Elige según cómo se va a vivir el Mundial',
    introHtml:
      'Aquí no hace falta pensar en “regalos de fútbol” en abstracto. Funciona mejor bajar un nivel y decidir si el plan real es ver partidos en casa, viajar, animar cada encuentro o llenar de ambiente los ratos entre partidos.',
    cards: [
      {
        title: 'El Anfitrión del Mundial',
        html: 'Quiere que su casa sea el sitio al que todo el mundo quiere volver cuando hay partido grande.',
        detailHtml:
          '<strong>Qué suele encajar mejor:</strong> sonido, orden, comodidad y algún detalle que haga más fácil reunirse sin improvisarlo todo cada vez.',
        ctaText: 'Ver regalos para casa',
        href: '#productos-casa',
      },
      {
        title: 'El Viajero Mundialista',
        html: 'Va a cruzar aeropuertos, controles y trayectos largos para vivir al menos una parte del torneo en directo.',
        detailHtml:
          '<strong>Qué suele encajar mejor:</strong> accesorios ligeros, fáciles de guardar y útiles para moverse mejor, hidratarse y no perder tiempo con el equipaje.',
        ctaText: 'Ver kit del viajero',
        href: '#productos-viaje',
      },
      {
        title: 'Quien anima cada partido',
        html: 'No se conforma con ver el encuentro: quiere vestir colores, grabar recuerdos, montar ambiente y que el partido se note antes, durante y después.',
        detailHtml:
          '<strong>Qué suele encajar mejor:</strong> accesorios para animar, grabar y hacer visible la experiencia, no solo para consumirla.',
        ctaText: 'Ver regalos para animar',
        href: '#productos-animar',
      },
      {
        title: 'Quien vive el Mundial entre partidos',
        html: 'Le importan tanto las previas, la sobremesa y las risas como el partido en sí. Quiere que la experiencia no se corte cuando el árbitro pita el final.',
        detailHtml:
          '<strong>Qué suele encajar mejor:</strong> juegos, dinámicas y detalles que alargan el ambiente y convierten cada quedada en un plan completo.',
        ctaText: 'Ver juegos y regalos',
        href: '#productos-compartir',
      },
    ],
  },
  specialSection: {
    id: 'regalos-estrella',
    label: 'Opciones especiales',
    title: 'Si este Mundial se va a vivir de verdad, aquí sí puede tener sentido ir un paso más allá',
    introHtml:
      'Estos productos no están aquí por ser más caros, sino porque en esta guía cumplen una función distinta: convierten el salón en punto de encuentro, hacen mucho más cómodo un viaje largo o elevan de verdad la experiencia compartida del torneo. Son excepciones justificadas, no catálogo paralelo.',
    infoCards: [
      {
        title: 'Cuándo sí compensa',
        html: 'Cuando el producto mejora claramente cómo se vive el Mundial y además seguirá teniendo sentido después del torneo: más reuniones, más viajes, más ocio o más uso en casa.',
      },
      {
        title: 'Cuándo no tanto',
        html: 'Si solo buscas un detalle rápido, un presupuesto contenido o algo sin recorrido posterior. Para eso, las selecciones normales de la guía suelen resolver mejor.',
      },
    ],
    products: estrella_products,
  },
  editorialSections: [
    {
      id: 'contexto-editorial',
      label: 'Contexto y preparación',
      title: 'Qué hace distinta esta Copa del Mundo y cómo influye en lo que conviene regalar',
      introHtml:
        'El Mundial 2026 no es solo un evento deportivo grande: es un torneo repartido entre tres países, más sedes, más partidos y más momentos de reunión. Por eso aquí encajan tan bien los regalos que mejoran el viaje, el ambiente o el plan compartido.',
      cards: [
        {
          title: 'El mayor torneo de la historia',
          html: 'La Copa Mundial de Fútbol 2026 será un evento histórico: 48 selecciones que disputarán 104 partidos en tres países anfitriones —México, Estados Unidos y Canadá—. Más partidos significa también más oportunidades de reunión y disfrute, tanto en casa como si tienes la suerte de viajar a alguna sede.',
        },
        {
          title: 'Ambiente y favoritos',
          html: 'Con grandes potencias europeas y americanas disputándose la copa, cada partido promete máxima tensión. Para disfrutar del ambiente, unos buenos <strong>auriculares con cancelación de ruido</strong> o un <strong>altavoz portátil</strong> en casa te permitirán no perderte ningún cántico de la grada.',
        },
        {
          title: 'Preparación del viaje',
          html: 'Si vas a viajar al Mundial, la organización es clave. Contar con una <strong>botella de agua plegable de silicona</strong> para mantenerte hidratado en el estadio y un <strong>set de organizadores de maleta</strong> te ahorrará espacio y tiempo entre trayectos.',
        },
        {
          title: 'Entre partidos',
          html: 'Los ratos libres entre jornadas o durante el descanso son el momento ideal para rebajar la tensión. Los <strong>juegos de mesa temáticos o de cartas</strong> mantienen viva la diversión en grupo y las risas antes del próximo pitido inicial.',
        },
      ],
    },
    {
      id: 'momentos-juntos',
      label: 'Momentos compartidos',
      title: 'El Mundial como excusa para reunirse mejor',
      paragraphsHtml: [
        'La <strong>Copa Mundial de la FIFA</strong> de este año será mucho más que un torneo: será una excusa perfecta para ver partidos juntos, montar planes, viajar y crear recuerdos que seguirán teniendo sentido mucho después de la final.',
        'Por eso los mejores regalos aquí no son los más llamativos sin más, sino los que mejoran algo real: ver mejor, viajar mejor, animar más o convertir la quedada en una experiencia más completa.',
        'El Mundial dura poco más de un mes. Los recuerdos duran toda la vida.<br /><strong>Elige los accesorios que harán que cada partido cuente.</strong>',
      ],
      listItemsHtml: [
        'Un <strong>altavoz bluetooth</strong> potente para sentir los cantos de la afición en casa',
        'Un <strong>juego de mesa</strong> divertido para alargar las risas después del pitido final',
        'Unos <strong>organizadores de maleta</strong> o una <strong>botella plegable</strong> para tus aventuras y desplazamientos',
      ],
      ctaButtons: [
        {
          href: '#productos-casa',
          text: 'Explorar productos para ver el Mundial',
          variant: 'primary',
        },
        {
          href: '#productos-viaje',
          text: 'Explorar productos para viajar al Mundial',
          variant: 'outline',
        },
      ],
    },
  ],
  faqSection: {
    id: 'faq-mundial',
    label: 'Preguntas frecuentes',
    title: 'Dudas rápidas antes de elegir',
    items: [
      {
        q: 'Qué regalar a alguien que vive el Mundial con amigos en casa',
        a: 'Lo que mejor funciona suele mejorar la experiencia compartida del partido: sonido, organización, ambiente o algún plan para alargar la reunión cuando termina el encuentro.',
      },
      {
        q: 'Tiene sentido incluir opciones más caras en una guía del Mundial',
        a: 'Sí, pero solo cuando mejoran de verdad cómo se vive el evento. No se trata de subir precio porque sí, sino de señalar productos que aquí sí pueden tener una justificación especial, como una pantalla grande o una solución premium para viajar.',
      },
      {
        q: 'Cómo elegir entre regalos para casa, viaje o entre partidos',
        a: 'La forma más rápida es pensar en el contexto principal: ver los partidos en grupo, desplazarse a una sede o llenar los ratos entre encuentros con ambiente, juego y recuerdo compartido.',
      },
    ],
  },
};