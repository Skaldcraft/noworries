import { Helmet } from 'react-helmet-async';
import Footer from '@/components/Footer';
import Header from '@/components/Header';
import { DEPLOYMENT_CONFIG } from '../../app-config.js';

export function ComoFuncionaPage() {
  const canonicalUrl = `${DEPLOYMENT_CONFIG.CANONICAL_DOMAIN}/como-funciona`;
  const pageTitle = 'Cómo funciona NoWorries: regalos por perfil y presupuesto | noworries.gift';
  const pageDescription = 'Descubre cómo funciona NoWorries.gift: eliges presupuesto y perfil, y recibes pocas ideas de regalo bien seleccionadas, con transparencia sobre afiliación y criterios.';
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: '¿Cómo encontrar un regalo sin perder una tarde entera?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Usando NoWorries.gift eliges presupuesto y tipo de persona, y recibes solo unas pocas ideas de regalo filtradas, en lugar de tener que revisar cientos de productos por tu cuenta.',
        },
      },
      {
        '@type': 'Question',
        name: '¿Cómo elegir un regalo según el presupuesto?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Primero marcas cuánto quieres gastar y NoWorries solo te muestra opciones que encajan en ese rango, para evitar perder tiempo viendo regalos demasiado caros o demasiado baratos para lo que tenías en mente.',
        },
      },
      {
        '@type': 'Question',
        name: '¿Cómo elegir un regalo según la persona o la ocasión?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Indicas para quién es el regalo (por ejemplo, pareja, madre, amigo, profesor) o el momento (cumpleaños, Navidad, detalle puntual) y la web prioriza ideas que tengan sentido para ese perfil concreto.',
        },
      },
      {
        '@type': 'Question',
        name: '¿Qué me enseña exactamente NoWorries.gift?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Te muestra una selección reducida de ideas de regalo con una explicación breve de por qué pueden encajar, más el enlace a la tienda donde ver detalles, precio actualizado y completar la compra si te interesa.',
        },
      },
      {
        '@type': 'Question',
        name: '¿NoWorries es una tienda online?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'No. NoWorries.gift no vende directamente; funciona como buscador de ideas de regalo y, cuando una opción te convence, te lleva a la tienda correspondiente (por ejemplo, Amazon) para que la compres allí.',
        },
      },
      {
        '@type': 'Question',
        name: '¿Usáis enlaces de afiliado? ¿Me afecta al precio?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Sí, algunos enlaces son de afiliado y pueden generar una pequeña comisión para NoWorries si acabas comprando, pero el precio es el mismo para ti. Esa comisión ayuda a mantener y mejorar la selección de regalos.',
        },
      },
      {
        '@type': 'Question',
        name: '¿Puedo usar NoWorries solo para inspirarme?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Por supuesto. Puedes usar la web para encontrar ideas, tomar nota y buscar luego el producto donde prefieras, sin necesidad de comprar a través de los enlaces recomendados.',
        },
      },
    ],
  };

  return (
    <>
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDescription} />
        <link rel="canonical" href={canonicalUrl} />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={pageDescription} />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:type" content="article" />
        <script type="application/ld+json">
          {JSON.stringify(faqSchema)}
        </script>
      </Helmet>

      <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--nw-bg)' }}>
        <Header />
        <main className="nw-page nw-page--como-funciona flex-1">
          <header className="nw-page__header">
            <span className="nw-page__eyebrow">Guía rápida ✨</span>
            <p className="nw-page__intro">Buscador de ideas de regalo por presupuesto y perfil.</p>
            <h1>Cómo funciona NoWorries</h1>
            <p className="nw-page__intro">
              NoWorries.gift te ayuda a encontrar ideas de regalo por presupuesto y por tipo de persona. En lugar de mostrar cientos de productos, te enseña unas pocas opciones más relevantes para decidir más rápido.
            </p>
            <div className="nw-page__tags">
              <span className="nw-tag">💸 Menos tiempo perdido</span>
              <span className="nw-tag">🧠 Menos decisiones raras</span>
              <span className="nw-tag">🎁 Más ideas que encajan</span>
            </div>
          </header>

          <section className="nw-section">
            <h2>Por qué existe NoWorries</h2>
            <p>
              Buscar un regalo suele acabar igual: demasiadas opciones, muchas dudas y poco tiempo. Entras en una tienda online, buscas algo genérico y terminas comparando sin criterio, con varias pestañas abiertas y sin tener claro qué elegir.
            </p>
            <p>
              NoWorries nace para simplificar ese momento. La idea es ayudarte a encontrar opciones con más sentido según la persona y el presupuesto, sin obligarte a revisar un catálogo infinito.
            </p>
          </section>

          <section className="nw-section">
            <h2>Cómo funciona, paso a paso</h2>

            <article className="nw-step-block">
              <div className="nw-step-block__header">
                <span className="nw-step-block__badge">1</span>
                <h3>Cómo encontrar regalos por presupuesto</h3>
              </div>
              <p>
                Primero seleccionas un rango de precio. No hace falta afinar al céntimo: solo queremos enseñarte opciones que encajen con lo que tienes en mente y evitar que pierdas tiempo viendo regalos fuera de rango.
              </p>
              <p>Así la búsqueda empieza ya enfocada y resulta mucho más útil desde el primer momento.</p>
            </article>

            <article className="nw-step-block">
              <div className="nw-step-block__header">
                <span className="nw-step-block__badge">2</span>
                <h3>Cómo elegir regalos según la persona</h3>
              </div>
              <p>
                Después eliges para quién es el regalo (madre, pareja, amigo), qué le gusta a esa persona (gamer, deportista, cocinillas) o de qué ocasión se trata (amigo invisible, mudanza, celebración...).
              </p>
              <p>Esto permite pasar de una búsqueda genérica a una selección bastante más relevante.</p>
            </article>

            <article className="nw-step-block">
              <div className="nw-step-block__header">
                <span className="nw-step-block__badge">3</span>
                <h3>Recibe pocas ideas, pero con criterio</h3>
              </div>
              <p>
                Te mostramos solo unas pocas opciones para decidir algo que encaje de forma rápida y sencilla, sin comparar decenas de productos.
              </p>
              <p>
                De todas formas, las opciones se van añadiendo a cada perfil para que tengas más opciones dentro de un camino ya trazado por ti.
              </p>
            </article>
          </section>

          <section className="nw-section">
            <h2>Qué verás en cada recomendación 👀</h2>
            <p>
              No mostramos productos al azar: priorizamos ideas que tengan sentido por tipo de persona, ocasión y rango de precio.
            </p>
            <p>
              Si una opción te convence, clica para ir directamente a Amazon donde podrás ver más detalles, comprobar el precio actualizado y completar la compra.
            </p>
          </section>

          <section className="nw-section">
            <h2>Qué hace diferente a NoWorries ✨</h2>
            <ul className="nw-list">
              <li>menos confusión</li>
              <li>más contexto</li>
              <li>decisión más rápida</li>
              <li>enlaces claros a tienda</li>
            </ul>
            <p>NoWorries no intenta enseñarte todo lo que existe. Intenta ayudarte a llegar antes a una buena elección.</p>
          </section>

          <section className="nw-section nw-section--disclaimer">
            <h2>Cuándo usar NoWorries</h2>
            <p>
              Tú pones el contexto: para quién es el regalo y cuánto quieres gastar. NoWorries se encarga de reducir el ruido y enseñarte unas pocas ideas con más sentido.
            </p>
            <p>Menos tiempo buscando, menos dudas al decidir y más posibilidades de acertar con el regalo.</p>
          </section>

          <section className="nw-section">
            <h2>Preguntas frecuentes ❓</h2>
            <div className="nw-list" style={{listStyle: 'none', paddingLeft: 0}}>
              <p className="nw-faq-question"><strong>¿Cómo encontrar un regalo sin perder una tarde entera?</strong></p>
              <p className="nw-faq-answer">Usando NoWorries.gift eliges presupuesto y tipo de persona, y recibes solo unas pocas ideas de regalo filtradas, en lugar de tener que revisar cientos de productos por tu cuenta.</p>

              <p className="nw-faq-question"><strong>¿Cómo elegir un regalo según el presupuesto?</strong></p>
              <p className="nw-faq-answer">Primero marcas cuánto quieres gastar y NoWorries solo te muestra opciones que encajan en ese rango, para evitar perder tiempo viendo regalos demasiado caros o demasiado baratos para lo que tenías en mente.</p>

              <p className="nw-faq-question"><strong>¿Cómo elegir un regalo según la persona o la ocasión?</strong></p>
              <p className="nw-faq-answer">Indicas para quién es el regalo (por ejemplo, pareja, madre, amigo, profesor) o el momento (cumpleaños, Navidad, detalle puntual) y la web prioriza ideas que tengan sentido para ese perfil concreto.</p>

              <p className="nw-faq-question"><strong>¿Qué me enseña exactamente NoWorries.gift?</strong></p>
              <p className="nw-faq-answer">Te muestra una selección reducida de ideas de regalo con una explicación breve de por qué pueden encajar, más el enlace a la tienda donde ver detalles, precio actualizado y completar la compra si te interesa.</p>

              <p className="nw-faq-question"><strong>¿NoWorries es una tienda online?</strong></p>
              <p className="nw-faq-answer">No. NoWorries.gift no vende directamente; funciona como buscador de ideas de regalo y, cuando una opción te convence, te lleva a la tienda correspondiente (por ejemplo, Amazon) para que la compres allí.</p>

              <p className="nw-faq-question"><strong>¿Usáis enlaces de afiliado? ¿Me afecta al precio?</strong></p>
              <p className="nw-faq-answer">Sí, algunos enlaces son de afiliado y pueden generar una pequeña comisión para NoWorries si acabas comprando, pero el precio es el mismo para ti. Esa comisión ayuda a mantener y mejorar la selección de regalos.</p>

              <p className="nw-faq-question"><strong>¿Puedo usar NoWorries solo para inspirarme?</strong></p>
              <p className="nw-faq-answer">Por supuesto. Puedes usar la web para encontrar ideas, tomar nota y buscar luego el producto donde prefieras, sin necesidad de comprar a través de los enlaces recomendados.</p>
            </div>
          </section>
        </main>
        <Footer />
      </div>
    </>
  );
}

export default ComoFuncionaPage;