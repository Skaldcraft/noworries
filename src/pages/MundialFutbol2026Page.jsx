import { useMemo } from 'react';
import { Helmet } from 'react-helmet';
import Footer from '@/components/Footer';
import GuidesSection from '@/components/GuidesSection';
import GiftCard from '@/components/GiftCard';
import ThemedProductGroups from '@/components/ThemedProductGroups';
import EstrellaCard from '@/components/EstrellaCard';
import { estrella_products } from '@/data/estrella-products';
import { getMarketGifts } from '@/data/market-gifts';

export default function MundialFutbol2026Page() {
  const gifts = useMemo(() => getMarketGifts(), []);



  return (
    <div className="worldcup-guide">
      <Helmet>
        <title>Mundial 2026: Guía y productos para vivir la Copa del Mundo</title>
        <meta
          name="description"
          content="Guía completa del Mundial 2026: cómo vivir la Copa del Mundo desde casa o viajando, con productos y accesorios recomendados para aficionados al fútbol."
        />
        <link rel="canonical" href="https://noworries.gift/mundial-futbol-2026" />
      </Helmet>

      <main className="worldcup-guide__main">
        <header style={{ padding: '1.8rem 0 1rem', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.1rem' }}>
            <span style={{ fontSize: '1.32rem', color: 'var(--ink2)', fontFamily: "'Playfair Display', serif", fontWeight: 700, letterSpacing: '0.01em', textTransform: 'lowercase' }}>visita ⮕</span>
            <a href="https://noworries.gift/" target="_blank" rel="noopener noreferrer"
              style={{ textDecoration: 'none', color: 'inherit', fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: '1.75rem', letterSpacing: '-0.05em', display: 'inline-block' }}>
              noworries.gift 🎁
            </a>
          </div>
        </header>
        <section id="hero" className="worldcup-guide__hero">
          <div className="worldcup-guide__tagline">Guía Mundial</div>
          <h1>Mundial 2026: guía para vivir la Copa del Mundo</h1>
          <p>
            Aquí empieza tu manera de vivir el Mundial de este año: un mes para celebrar, reunirse y crear recuerdos que durarán años.
          </p>

          <nav className="worldcup-guide__anchor-nav" aria-label="Secciones de la guía">
            <a href="#perfiles">¿Para quién es el regalo?</a>
            <a href="#productos-casa">Para ver el Mundial en casa</a>
            <a href="#productos-viaje">Para viajar al Mundial</a>
            <a href="#productos-compartir">Entre partidos y animación</a>
          </nav>

          <div className="worldcup-guide__cta-row worldcup-guide__cta-row--center">
            <a href="#perfiles" className="worldcup-guide__btn worldcup-guide__btn--primary">Ver regalos para casa</a>
            <a href="#perfiles" className="worldcup-guide__btn worldcup-guide__btn--primary">Ver regalos para viajar</a>
          </div>
        </section>

        <section id="perfiles" className="worldcup-guide__section">
          <div className="worldcup-guide__section-label">Perfiles de aficionado</div>
          <h2>¿Cómo vives el Mundial: anfitrión, viajero, experto, soñador...?</h2>
          <div className="worldcup-guide__grid worldcup-guide__grid--2">
            <article className="worldcup-guide__card">
              <h3>El Anfitrión del Mundial</h3>
              <p>Convierte su casa en punto de encuentro para amigos y familia.</p>
              <p><strong>Productos ideales:</strong> altavoz bluetooth, auriculares, organizador de cables o de reposabrazos.</p>
              <div className="worldcup-guide__cta-row">
                <a href="#productos-casa" className="worldcup-guide__btn worldcup-guide__btn--outline">Ver regalos para casa</a>
              </div>
            </article>

            <article className="worldcup-guide__card">
              <h3>El Viajero Mundialista</h3>
              <p>Quiere vivir al menos un partido en directo en Estados Unidos, México o Canadá.</p>
              <p><strong>Productos ideales:</strong> botella plegable de silicona, organizadores de maleta o infusor de té y fruta.</p>
              <div className="worldcup-guide__cta-row">
                <a href="#productos-viaje" className="worldcup-guide__btn worldcup-guide__btn--outline">Ver kit del viajero</a>
              </div>
            </article>

            <article className="worldcup-guide__card">
              <h3>El Aficionado Experto</h3>
              <p>Le encanta analizar cada detalle, crear recuerdos visuales y vestir los colores de su selección.</p>
              <p><strong>Productos ideales:</strong> kit de vlogging con trípode, camiseta de animación.</p>
              <div className="worldcup-guide__cta-row">
                <a href="#productos-animar" className="worldcup-guide__btn worldcup-guide__btn--outline">Ver regalos para animar</a>
              </div>
            </article>

            <article className="worldcup-guide__card">
              <h3>El Futbolero Joven</h3>
              <p>Vive el Mundial compartiendo con amigos, previas y momentos entre partidos llenos de risas.</p>
              <p><strong>Productos ideales:</strong> juegos de mesa temáticos y divertidos de cartas. Y algún partido que otro.</p>
              <div className="worldcup-guide__cta-row">
                <a href="#productos-compartir" className="worldcup-guide__btn worldcup-guide__btn--outline">Ver juegos y regalos</a>
              </div>
            </article>
          </div>
        </section>

        <ThemedProductGroups eventTag="mundial-2026" gifts={gifts} />

      <section id="regalos-estrella" className="worldcup-guide__section">
        <div className="worldcup-guide__section-label">Regalos estrella</div>
        <h2>Regalos premium: más allá del Mundial</h2>
        <div className="worldcup-guide__product-grid" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
          {estrella_products.map(product => (
            <EstrellaCard key={product.id} product={product} />
          ))}
        </div>
      </section>

        <section id="contexto-editorial" className="worldcup-guide__section">
          <div className="worldcup-guide__section-label">Contexto y preparación</div>
          <h2>Guía rápida y detalles del torneo</h2>
          
          <div className="worldcup-guide__grid worldcup-guide__grid--2">
            <article className="worldcup-guide__card">
              <h3>El mayor torneo de la historia</h3>
              <p>
                La Copa Mundial de Fútbol 2026 será un evento histórico: 48 selecciones disputando 104 partidos en tres países anfitriones —México, Estados Unidos y Canadá—. Más partidos significa también más oportunidades de reunión y disfrute, tanto en casa como si tienes la suerte de viajar a alguna sede.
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
          <h2>El Mundial como excusa para reunirse</h2>
          <p>La <strong>Copa Mundial de la FIFA</strong> de este año será mucho más que un torneo: será una oportunidad para juntarse, compartir momentos y crear recuerdos que durarán años.</p>
          <p>Los mejores productos no son los más caros, sino los que hacen que cada partido sea más cómodo, más emocionante o más memorable:</p>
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
      </main>

      <GuidesSection />

      <Footer />
    </div>
  );
}
