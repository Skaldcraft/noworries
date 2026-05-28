import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import Footer from '@/components/Footer';
import GuidesSection from '@/components/GuidesSection';
import ThemedProductGroups from '@/components/ThemedProductGroups';
import EstrellaCard from '@/components/EstrellaCard';
import { estrella_products } from '@/data/estrella-products';
import { getMarketGifts } from '@/data/market-gifts';
import { DEPLOYMENT_CONFIG } from '../../app-config.js';

export default function MundialFutbol2026Page() {
  const gifts = useMemo(() => getMarketGifts(), []);
  const canonicalUrl = `${DEPLOYMENT_CONFIG.CANONICAL_DOMAIN}/mundial-futbol-2026`;
  const socialImage = `${DEPLOYMENT_CONFIG.CANONICAL_DOMAIN}/images/tv-mundial-620x400.webp`;

  const faqItems = [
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
  ];

  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Guía Mundial 2026: regalos y accesorios para vivir mejor la Copa del Mundo',
    description: 'Selección editorial para ver el Mundial en casa, viajar a una sede, animar cada partido y elegir opciones especiales cuando la ocasión justifica ir un paso más allá.',
    url: canonicalUrl,
    image: socialImage,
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
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqItems.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  };



  return (
    <div className="worldcup-guide">
      <Helmet>
        <title>Regalos para el Mundial 2026: guía para verlo, viajar y celebrarlo mejor</title>
        <meta
          name="description"
          content="Guía del Mundial 2026 con ideas para verlo en casa, viajar a una sede, montar ambiente entre partidos y elegir opciones especiales cuando la ocasión sí justifica subir de nivel."
        />
        <meta name="keywords" content="regalos mundial 2026, accesorios mundial fútbol, qué regalar para ver el mundial, regalos para viajar al mundial, ideas para aficionados al fútbol" />
        <link rel="canonical" href={canonicalUrl} />
        <meta property="og:title" content="Regalos para el Mundial 2026: guía para verlo, viajar y celebrarlo mejor" />
        <meta property="og:description" content="Selección editorial para vivir el Mundial 2026 en casa, en ruta o entre amigos, con opciones especiales cuando la ocasión realmente lo pide." />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:type" content="article" />
        <meta property="og:image" content={socialImage} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Regalos para el Mundial 2026: guía para verlo, viajar y celebrarlo mejor" />
        <meta name="twitter:description" content="Ideas para vivir el Mundial 2026 con mejor ambiente, mejor logística y alguna opción especial cuando aquí sí tiene sentido ir un paso más allá." />
        <meta name="twitter:image" content={socialImage} />
        <script type="application/ld+json">{JSON.stringify(collectionSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>
      </Helmet>

      <main className="worldcup-guide__main">
        <header style={{ padding: '1.8rem 0 1rem', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.1rem' }}>
            <span style={{ fontSize: '1.32rem', color: 'var(--ink2)', fontFamily: "'Playfair Display', serif", fontWeight: 700, letterSpacing: '0.01em', textTransform: 'lowercase' }}>vuelve a ⮕</span>
            <Link to="/"
              style={{ textDecoration: 'none', color: 'inherit', fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: '1.75rem', letterSpacing: '-0.05em', display: 'inline-block' }}>
              noworries.gift 🎁
            </Link>
          </div>
        </header>
        <section id="hero" className="worldcup-guide__hero">
          <div className="worldcup-guide__tagline">Guía Mundial 2026</div>
          <h1>Qué regalar para vivir mejor el Mundial 2026</h1>
          <p>
            Si buscas ideas para el Mundial 2026, aquí la lógica es simple: elegir según cómo se va a vivir. En casa, viajando a una sede, animando cada partido o montando planes entre encuentros. Y, cuando la ocasión lo pide de verdad, también hay espacio para una o dos opciones especiales.
          </p>

          <div className="worldcup-guide__grid worldcup-guide__grid--2" style={{ marginTop: '1.75rem', textAlign: 'left' }}>
            <article className="worldcup-guide__card">
              <h2 style={{ fontSize: '1.1rem' }}>Qué resuelve esta guía</h2>
              <p>Te orienta rápido según el contexto real: ver el Mundial con amigos, viajar, crear ambiente o alargar la experiencia entre partidos.</p>
            </article>
            <article className="worldcup-guide__card">
              <h2 style={{ fontSize: '1.1rem' }}>Cómo está organizada</h2>
              <p>Primero van las ideas prácticas y fáciles de usar. Después, las recomendaciones especiales que solo entran cuando aquí sí tiene sentido subir de nivel.</p>
            </article>
          </div>

          <nav className="worldcup-guide__anchor-nav" aria-label="Secciones de la guía">
            <a href="#perfiles">¿Para quién es el regalo?</a>
            <a href="#productos-casa">Para ver el Mundial en casa</a>
            <a href="#productos-viaje">Para viajar al Mundial</a>
            <a href="#productos-compartir">Entre partidos y animación</a>
            <a href="#regalos-estrella">Opciones para ir un paso más allá</a>
          </nav>

          <div className="worldcup-guide__cta-row worldcup-guide__cta-row--center">
            <a href="#productos-casa" className="worldcup-guide__btn worldcup-guide__btn--primary">Ver regalos para casa</a>
            <a href="#productos-viaje" className="worldcup-guide__btn worldcup-guide__btn--primary">Ver regalos para viajar</a>
            <a href="#regalos-estrella" className="worldcup-guide__btn worldcup-guide__btn--outline">Ver opciones especiales</a>
          </div>
        </section>

        <section id="perfiles" className="worldcup-guide__section">
          <div className="worldcup-guide__section-label">Perfiles de aficionado</div>
          <h2>Elige según cómo se va a vivir el Mundial</h2>
          <p style={{ maxWidth: 860, margin: '0 auto 1.5rem', textAlign: 'center' }}>
            Aquí no hace falta pensar en “regalos de fútbol” en abstracto. Funciona mejor bajar un nivel y decidir si el plan real es ver partidos en casa, viajar, animar cada encuentro o llenar de ambiente los ratos entre partidos.
          </p>
          <div className="worldcup-guide__grid worldcup-guide__grid--2">
            <article className="worldcup-guide__card">
              <h3>El Anfitrión del Mundial</h3>
              <p>Quiere que su casa sea el sitio al que todo el mundo quiere volver cuando hay partido grande.</p>
              <p><strong>Qué suele encajar mejor:</strong> sonido, orden, comodidad y algún detalle que haga más fácil reunirse sin improvisarlo todo cada vez.</p>
              <div className="worldcup-guide__cta-row">
                <a href="#productos-casa" className="worldcup-guide__btn worldcup-guide__btn--outline">Ver regalos para casa</a>
              </div>
            </article>

            <article className="worldcup-guide__card">
              <h3>El Viajero Mundialista</h3>
              <p>Va a cruzar aeropuertos, controles y trayectos largos para vivir al menos una parte del torneo en directo.</p>
              <p><strong>Qué suele encajar mejor:</strong> accesorios ligeros, fáciles de guardar y útiles para moverse mejor, hidratarse y no perder tiempo con el equipaje.</p>
              <div className="worldcup-guide__cta-row">
                <a href="#productos-viaje" className="worldcup-guide__btn worldcup-guide__btn--outline">Ver kit del viajero</a>
              </div>
            </article>

            <article className="worldcup-guide__card">
              <h3>Quien anima cada partido</h3>
              <p>No se conforma con ver el encuentro: quiere vestir colores, grabar recuerdos, montar ambiente y que el partido se note antes, durante y después.</p>
              <p><strong>Qué suele encajar mejor:</strong> accesorios para animar, grabar y hacer visible la experiencia, no solo para consumirla.</p>
              <div className="worldcup-guide__cta-row">
                <a href="#productos-animar" className="worldcup-guide__btn worldcup-guide__btn--outline">Ver regalos para animar</a>
              </div>
            </article>

            <article className="worldcup-guide__card">
              <h3>Quien vive el Mundial entre partidos</h3>
              <p>Le importan tanto las previas, la sobremesa y las risas como el partido en sí. Quiere que la experiencia no se corte cuando el árbitro pita el final.</p>
              <p><strong>Qué suele encajar mejor:</strong> juegos, dinámicas y detalles que alargan el ambiente y convierten cada quedada en un plan completo.</p>
              <div className="worldcup-guide__cta-row">
                <a href="#productos-compartir" className="worldcup-guide__btn worldcup-guide__btn--outline">Ver juegos y regalos</a>
              </div>
            </article>
          </div>
        </section>

        <ThemedProductGroups eventTag="mundial-2026" gifts={gifts} />

        <section id="regalos-estrella" className="worldcup-guide__section">
          <div className="worldcup-guide__section-label">Opciones especiales</div>
          <h2>Si este Mundial se va a vivir de verdad, aquí sí puede tener sentido ir un paso más allá</h2>
          <p style={{ maxWidth: 920, margin: '0 auto 1.25rem', textAlign: 'center' }}>
            Estos productos no están aquí por ser más caros, sino porque en esta guía cumplen una función distinta: convierten el salón en punto de encuentro, hacen mucho más cómodo un viaje largo o elevan de verdad la experiencia compartida del torneo. Son excepciones justificadas, no catálogo paralelo.
          </p>
          <div className="worldcup-guide__grid worldcup-guide__grid--2" style={{ marginBottom: '1.5rem' }}>
            <article className="worldcup-guide__card">
              <h3>Cuándo sí compensa</h3>
              <p>Cuando el producto mejora claramente cómo se vive el Mundial y además seguirá teniendo sentido después del torneo: más reuniones, más viajes, más ocio o más uso en casa.</p>
            </article>
            <article className="worldcup-guide__card">
              <h3>Cuándo no tanto</h3>
              <p>Si solo buscas un detalle rápido, un presupuesto contenido o algo sin recorrido posterior. Para eso, las selecciones normales de la guía suelen resolver mejor.</p>
            </article>
          </div>
          <div className="worldcup-guide__product-grid" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
            {estrella_products.map((product) => (
              <EstrellaCard key={product.id} product={product} />
            ))}
          </div>
        </section>

        <section id="contexto-editorial" className="worldcup-guide__section">
          <div className="worldcup-guide__section-label">Contexto y preparación</div>
          <h2>Qué hace distinta esta Copa del Mundo y cómo influye en lo que conviene regalar</h2>
          <p style={{ maxWidth: 920, margin: '0 auto 1.5rem', textAlign: 'center' }}>
            El Mundial 2026 no es solo un evento deportivo grande: es un torneo repartido entre tres países, más sedes, más partidos y más momentos de reunión. Por eso aquí encajan tan bien los regalos que mejoran el viaje, el ambiente o el plan compartido.
          </p>
          
          <div className="worldcup-guide__grid worldcup-guide__grid--2">
            <article className="worldcup-guide__card">
              <h3>El mayor torneo de la historia</h3>
              <p>
                La Copa Mundial de Fútbol 2026 será un evento histórico: 48 selecciones que disputarán 104 partidos en tres países anfitriones —México, Estados Unidos y Canadá—. Más partidos significa también más oportunidades de reunión y disfrute, tanto en casa como si tienes la suerte de viajar a alguna sede.
              </p>
            </article>

            <article className="worldcup-guide__card">
              <h3>Ambiente y favoritos</h3>
              <p>
                Con grandes potencias europeas y americanas disputándose la copa, cada partido promete máxima tensión. Para disfrutar del ambiente, unos buenos <strong>auriculares con cancelación de ruido</strong> o un <strong>altavoz portátil</strong> en casa te permitirán no perderte ningún cántico de la grada.
              </p>
            </article>

            <article className="worldcup-guide__card">
              <h3>Preparación del viaje</h3>
              <p>
                Si vas a viajar al Mundial, la organización es clave. Contar con una <strong>botella de agua plegable de silicona</strong> para mantenerte hidratado en el estadio y un <strong>set de organizadores de maleta</strong> te ahorrará espacio y tiempo entre trayectos.
              </p>
            </article>

            <article className="worldcup-guide__card">
              <h3>Entre partidos</h3>
              <p>
                Los ratos libres entre jornadas o durante el descanso son el momento ideal para rebajar la tensión. Los <strong>juegos de mesa temáticos o de cartas</strong> mantienen viva la diversión en grupo y las risas antes del próximo pitido inicial.
              </p>
            </article>
          </div>
        </section>

        <section id="momentos-juntos" className="worldcup-guide__section">
          <div className="worldcup-guide__section-label">Momentos compartidos</div>
          <h2>El Mundial como excusa para reunirse mejor</h2>
          <p>La <strong>Copa Mundial de la FIFA</strong> de este año será mucho más que un torneo: será una excusa perfecta para ver partidos juntos, montar planes, viajar y crear recuerdos que seguirán teniendo sentido mucho después de la final.</p>
          <p>Por eso los mejores regalos aquí no son los más llamativos sin más, sino los que mejoran algo real: ver mejor, viajar mejor, animar más o convertir la quedada en una experiencia más completa.</p>
          <ul>
            <li>Un <strong>altavoz bluetooth</strong> potente para sentir los cantos de la afición en casa</li>
            <li>Un <strong>juego de mesa</strong> divertido para alargar las risas después del pitido final</li>
            <li>Unos <strong>organizadores de maleta</strong> o una <strong>botella plegable</strong> para tus aventuras y desplazamientos</li>
          </ul>
          <p>
            El Mundial dura poco más de un mes. Los recuerdos duran toda la vida.<br />
            <strong>Elige los accesorios que harán que cada partido cuente.</strong>
          </p>
          <div className="worldcup-guide__cta-row">
            <a href="#productos-casa" className="worldcup-guide__btn worldcup-guide__btn--primary">Explorar productos para ver el Mundial</a>
            <a href="#productos-viaje" className="worldcup-guide__btn worldcup-guide__btn--outline">Explorar productos para viajar al Mundial</a>
          </div>
        </section>

        <section id="faq-mundial" className="worldcup-guide__section">
          <div className="worldcup-guide__section-label">Preguntas frecuentes</div>
          <h2>Dudas rápidas antes de elegir</h2>
          <div className="worldcup-guide__grid worldcup-guide__grid--2">
            {faqItems.map((item) => (
              <article key={item.q} className="worldcup-guide__card">
                <h3>{item.q}</h3>
                <p>{item.a}</p>
              </article>
            ))}
          </div>
        </section>
      </main>

      <GuidesSection />

      <Footer />
    </div>
  );
}
