import { Helmet } from 'react-helmet';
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
        name: '¿Qué es NoWorries.gift?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Es una web para encontrar ideas de regalo por perfil y presupuesto sin tener que revisar cientos de productos.',
        },
      },
      {
        '@type': 'Question',
        name: '¿Cómo decide qué mostrar?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Priorizando ideas que encajen mejor con la persona, la ocasión y el rango de precio que has elegido.',
        },
      },
      {
        '@type': 'Question',
        name: '¿Se compra dentro de NoWorries?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'No. NoWorries te ayuda a descubrir ideas y después te dirige a la tienda donde puedes ver el producto y completar la compra.',
        },
      },
      {
        '@type': 'Question',
        name: '¿Hay enlaces de afiliado?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Sí. Algunos enlaces, especialmente a Amazon, pueden generar una pequeña comisión para NoWorries sin que el precio cambie para ti.',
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

      <main className="nw-page nw-page--como-funciona">
        <header className="nw-page__header">
          <span className="nw-page__eyebrow">Guía rápida ✨</span>
          <h1>Cómo funciona NoWorries</h1>
          <p className="nw-page__intro">
            Encontrar un buen regalo no debería llevarte una tarde entera. En NoWorries eliges para quién es y cuánto quieres gastar, y te mostramos unas pocas ideas de regalo bien seleccionadas para ayudarte a decidir más rápido.
          </p>
          <p className="nw-page__intro">
            NoWorries.gift está pensado para esos momentos en los que sabes que quieres quedar bien, pero no quieres perder tiempo navegando entre cientos de productos parecidos.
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
              <span className="nw-step-block__badge">1️⃣</span>
              <h3>Elige cuánto quieres gastar 💸</h3>
            </div>
            <p>
              Primero seleccionas un rango de precio. No hace falta afinar al céntimo: solo queremos enseñarte opciones que encajen con lo que tienes en mente y evitar que pierdas tiempo viendo regalos fuera de rango.
            </p>
            <p>Así la búsqueda empieza ya enfocada y resulta mucho más útil desde el primer momento.</p>
          </article>

          <article className="nw-step-block">
            <div className="nw-step-block__header">
              <span className="nw-step-block__badge">2️⃣</span>
              <h3>Indica para quién es 🎯</h3>
            </div>
            <p>
              Después eliges para quién es el regalo, cómo es esa persona o qué ocasión quieres cubrir. Puedes explorar por perfiles, estilos o momentos concretos, según lo que te resulte más natural.
            </p>
            <p>Esto permite pasar de una búsqueda genérica a una selección bastante más relevante.</p>
          </article>

          <article className="nw-step-block">
            <div className="nw-step-block__header">
              <span className="nw-step-block__badge">3️⃣</span>
              <h3>Recibe pocas ideas, pero con criterio 🎁</h3>
            </div>
            <p>
              En lugar de enseñarte cientos de productos, priorizamos una selección reducida de ideas que puedan funcionar bien como regalo en ese contexto.
            </p>
            <p>
              El objetivo no es que compares sin parar, sino que encuentres antes una opción con la que te sientas cómodo y seguro.
            </p>
          </article>
        </section>

        <section className="nw-section">
          <h2>Qué verás en cada recomendación 👀</h2>
          <p>
            Cada idea incluye un resumen claro y una breve explicación para que entiendas rápidamente por qué puede encajar. Así puedes decidir de forma más ágil o profundizar solo en los productos que realmente te interesan.
          </p>
          <p>
            Si una opción te convence, puedes ir directamente a la tienda para ver más detalles, comprobar el precio actualizado y completar la compra allí.
          </p>
        </section>

        <section className="nw-section">
          <h2>Qué hace diferente a NoWorries ✨</h2>
          <ul className="nw-list">
            <li>Menos cantidad y más criterio.</li>
            <li>Ideas pensadas para perfiles, ocasiones y presupuestos concretos.</li>
            <li>Selecciones enfocadas en ahorrar tiempo y reducir la indecisión.</li>
            <li>Recomendaciones que buscan ser útiles de verdad, no solo llenar una lista.</li>
          </ul>
          <p>NoWorries no intenta enseñarte todo lo que existe. Intenta ayudarte a llegar antes a una buena elección.</p>
        </section>

        <section className="nw-section nw-section--disclaimer">
          <h2>Sobre los enlaces y la afiliación 💬</h2>
          <p>
            Algunas recomendaciones de NoWorries incluyen enlaces de afiliado, principalmente a Amazon. Eso significa que, si compras a través de uno de ellos, la web puede recibir una pequeña comisión sin coste adicional para ti.
          </p>
          <p>
            Esta comisión ayuda a mantener el proyecto, revisar nuevas ideas y seguir mejorando la selección. Aun así, el objetivo no es mostrar más productos, sino mostrar opciones que merezca la pena considerar.
          </p>
          <p>Si lo prefieres, también puedes usar NoWorries simplemente para inspirarte y buscar después el producto por tu cuenta.</p>
        </section>

        <section className="nw-section nw-section--summary">
          <h2>En resumen 🧠 + 🎁 = 🙂</h2>
          <p>
            Tú pones el contexto: para quién es el regalo y cuánto quieres gastar. NoWorries se encarga de reducir el ruido y enseñarte unas pocas ideas con más sentido.
          </p>
          <p>Menos tiempo buscando, menos dudas al decidir y más posibilidades de acertar con el regalo.</p>
        </section>

        <section className="nw-section">
          <h2>Preguntas frecuentes ❓</h2>
          <div className="nw-list" style={{listStyle: 'none', paddingLeft: 0}}>
            <p><strong>¿Qué es NoWorries.gift?</strong> Es una web para encontrar ideas de regalo por perfil y presupuesto sin tener que revisar cientos de productos.</p>
            <p><strong>¿Cómo decide qué mostrar?</strong> Priorizando ideas que encajen mejor con la persona, la ocasión y el rango de precio que has elegido.</p>
            <p><strong>¿Se compra dentro de NoWorries?</strong> No. NoWorries te ayuda a descubrir ideas y después te dirige a la tienda donde puedes ver el producto y completar la compra.</p>
            <p><strong>¿Hay enlaces de afiliado?</strong> Sí. Algunos enlaces, especialmente a Amazon, pueden generar una pequeña comisión para NoWorries sin que el precio cambie para ti.</p>
          </div>
        </section>
      </main>
    </>
  );
}

export default ComoFuncionaPage;