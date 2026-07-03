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
    title: 'Qué regalar(se) para vivir mejor el Mundial 2026',
    introHtml:
      'Si buscas ideas para el Mundial 2026, aquí la lógica es simple: elegir según cómo se va a vivir. En casa, viajando a una sede, animando cada partido o montando planes entre encuentros. Y, cuando la ocasión lo pide de verdad, también hay espacio para una o dos opciones especiales.',
    anchorLinks: [
      { href: '#productos-animar', label: 'Selección para animar' },
      { href: '#perfiles', label: 'Perfiles de aficionado' },
      { href: '#productos-casa', label: 'Selección para casa' },
      { href: '#productos-viaje', label: 'Selección para viajar' },
      { href: '#productos-compartir', label: 'Selección para compartir' },
      { href: '#regalos-estrella', label: 'Opciones especiales' },
    ],
  },
  profilesSection: {
    id: 'perfiles',
    label: 'Perfiles de aficionado',
    title: 'Elige según cómo se va a vivir el Mundial',
    columns: 2,
    introHtml:
      'Aquí no hace falta pensar en “regalos de fútbol” en abstracto. Funciona mejor bajar un nivel y decidir si el plan real es ver partidos en casa, viajar, animar cada encuentro o llenar de ambiente los ratos entre partidos.',
    cards: [
      {
        title: 'El Anfitrión del Mundial',
        html: 'Quiere que su casa sea el sitio al que todo el mundo quiere volver cuando hay partido grande.',
        detailHtml:
          '<strong>Qué le va bien:</strong> sonido, orden, comodidad y algún detalle que haga más fácil reunirse sin improvisarlo todo cada vez.',
        ctaText: 'Ver regalos para casa',
        href: '#productos-casa',
      },
      {
        title: 'El Viajero Mundialista',
        html: 'Va a cruzar aeropuertos, controles y trayectos largos para vivir al menos una parte del torneo en directo.',
        detailHtml:
          '<strong>Qué le va bien:</strong> accesorios ligeros, fáciles de guardar y útiles para moverse mejor, hidratarse y no perder tiempo con el equipaje.',
        ctaText: 'Ver kit del viajero',
        href: '#productos-viaje',
      },
      {
        title: 'Quien anima cada partido',
        html: 'No se conforma con ver el encuentro: quiere vestir colores, grabar recuerdos, montar ambiente y que el partido se note antes, durante y después.',
        detailHtml:
          '<strong>Qué le va bien:</strong> accesorios para animar, grabar y hacer visible la experiencia, no solo para consumirla.',
        ctaText: 'Ver regalos para animar',
        href: '#productos-animar',
      },
      {
        title: 'Quien vive el Mundial entre partidos',
        html: 'Le importan tanto las previas, la sobremesa y las risas como el partido en sí. Quiere que la experiencia no se corte cuando el árbitro pita el final.',
        detailHtml:
          '<strong>Qué le va bien:</strong> juegos, dinámicas y detalles que alargan el ambiente y convierten cada quedada en un plan completo.',
        ctaText: 'Ver juegos y regalos',
        href: '#productos-compartir',
      },
    ],
  },
  specialSection: {
    id: 'regalos-estrella',
    label: 'Opciones especiales',
    title: 'El siguiente nivel',
    subtitle: 'Si este Mundial se va a vivir de verdad, aquí sí tiene sentido ir más allá.',
    introHtml:
      'Hay mundiales que se ven y mundiales que se viven. Lo que marca la diferencia no siempre es el billete de avión: a veces es una decisión que sigue dando juego mucho después del pitido final.<br /><br />Un regalo así —o un autorregalo bien elegido— multiplica el Mundial mientras dura y sigue dando mucho después de que termine.',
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
        'El Mundial dura poco más de un mes. Los recuerdos duran toda la vida.<br /><strong>Elige los accesorios que harán que cada partido sea una experiencia completa y memorable</strong>',
      ],
      listItemsHtml: [
        'Un <strong>altavoz bluetooth</strong> potente para sentir los cantos de la afición en casa',
        'Un <strong>juego de mesa</strong> divertido para alargar las risas después del pitido final',
        'Unos <strong>organizadores de maleta</strong> o una <strong>botella plegable</strong> para tus aventuras y desplazamientos',
      ],
      ctaButtons: [
        {
          href: '#productos-casa',
          text: 'Mundial en casa',
          variant: 'editorial',
        },
        {
          href: '#productos-viaje',
          text: 'Mundial en vivo',
          variant: 'editorial',
        },
      ],
    },
  ],
  faqSection: {
    id: 'criterio-seleccion',
    label: 'CRITERIO DE SELECCIÓN',
    title: 'Lo que sí tiene sentido regalar(se) aquí',
    items: [],
    criterioHtml: `<p>En una guía del Mundial no todo lo que «suena a fútbol» merece estar. Lo que de verdad compensa es lo que mejora una parte concreta de la experiencia: ver mejor los partidos, moverse mejor si hay viaje, o hacer que el plan siga teniendo sentido cuando el encuentro termina.</p><p>Por eso esta selección mezcla cosas muy distintas entre sí, pero con una lógica clara. Algunas sirven para entrar en ambiente; otras resuelven comodidad, organización o uso real; y unas pocas merecen subir de nivel porque no se agotan en el torneo y siguen teniendo recorrido después.</p><p><strong>Para casa:</strong> cuando el Mundial se va a vivir reuniendo gente, lo importante no es "decorar" el partido, sino verlo y compartirlo mejor.</p><p><strong>Para viajar:</strong> aquí mandan la ligereza, el orden y la facilidad de uso; todo lo que estorba o complica, sobra.</p><p><strong>Para compartir:</strong> funcionan mejor los regalos que prolongan la experiencia entre partidos que los que se consumen en cinco minutos.</p><p><strong>Opciones especiales:</strong> solo tienen sentido cuando cambian de verdad cómo se vive el plan y siguen justificándose después del Mundial.</p>`,
    criterioLinks: [
      { href: '#productos-casa', label: 'Ver regalos para casa' },
      { href: '#productos-viaje', label: 'Ver regalos para viajar' },
      { href: '#productos-compartir', label: 'Ver regalos para compartir' },
      { href: '#regalos-estrella', label: 'Ver opciones especiales' },
    ],
  },
};