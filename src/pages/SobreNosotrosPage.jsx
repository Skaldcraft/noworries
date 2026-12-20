import { Helmet } from 'react-helmet-async';
import Footer from '@/components/Footer';
import Header from '@/components/Header';
import { DEPLOYMENT_CONFIG } from '../../app-config.js';

export function SobreNosotrosPage() {
  const canonicalUrl = `${DEPLOYMENT_CONFIG.CANONICAL_DOMAIN}/sobre-nosotros`;
  const pageTitle = 'Sobre nosotros y contacto | noworries.gift';
  const pageDescription = 'Qué es noworries.gift, quién está detrás, cómo se financia con enlaces de afiliación de Amazon y cómo contactar con Skaldcraft.';
  const aboutSchema = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: pageTitle,
    description: pageDescription,
    url: canonicalUrl,
    inLanguage: 'es-ES',
    isPartOf: {
      '@type': 'WebSite',
      name: 'noworries.gift',
      url: DEPLOYMENT_CONFIG.CANONICAL_DOMAIN,
    },
    mainEntity: {
      '@type': 'Organization',
      name: 'Skaldcraft',
      email: 'skald@skaldcraft.com',
    },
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
        <meta property="og:type" content="website" />
        <script type="application/ld+json">
          {JSON.stringify(aboutSchema)}
        </script>
      </Helmet>

      <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--nw-bg)' }}>
        <Header />
        <main className="nw-page flex-1">
          <header className="nw-page__header">
            <span className="nw-page__eyebrow">Sobre nosotros</span>
            <h1>Sobre nosotros y contacto</h1>
            <p className="nw-page__intro">
              noworries.gift es un proyecto de Skaldcraft para encontrar ideas de regalo por perfil y presupuesto, sin registro.
            </p>
          </header>

          <section className="nw-section">
            <h2>Qué es noworries.gift</h2>
            <p>
              Eliges para quién es el regalo y cuánto quieres gastar, y la web te enseña unas pocas ideas que encajan con ese perfil y ese presupuesto. Puedes usarla directamente, sin crear una cuenta.
            </p>
            <p>
              Si quieres ver el proceso con más detalle, consulta <a href="/como-funciona">cómo funciona NoWorries</a>.
            </p>
          </section>

          <section className="nw-section">
            <h2>Quién está detrás</h2>
            <p>noworries.gift es un proyecto de Skaldcraft.</p>
          </section>

          <section className="nw-section">
            <h2>Cómo gana dinero</h2>
            <p>
              La web se financia con enlaces de afiliación de Amazon. Si compras a través de uno de esos enlaces, Amazon puede pagar una comisión a Skaldcraft, sin coste extra para ti: el precio que pagas es el mismo.
            </p>
            <p>
              La compra se hace en Amazon, no en noworries.gift. Puedes leer el detalle en el <a href="/aviso-legal">aviso legal</a>.
            </p>
          </section>

          <section className="nw-section">
            <h2>Contacto</h2>
            <p>
              Para cualquier duda, propuesta o corrección, escribe a <a href="mailto:skald@skaldcraft.com">skald@skaldcraft.com</a>.
            </p>
          </section>
        </main>
        <Footer />
      </div>
    </>
  );
}

export default SobreNosotrosPage;
