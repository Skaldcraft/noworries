import React from 'react';
import { Helmet } from 'react-helmet';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import GuidesSection from '@/components/GuidesSection';
import ThemedProductGroups from '@/components/ThemedProductGroups';

/**
 * Reusable template for themed landing pages.
 * Props:
 *  - pageTitle: string – title for <title> and H1.
 *  - metaDescription: string – meta description.
 *  - heroTagline: string – small tagline above the H1.
 *  - heroSubtitle: string (optional) – paragraph under the H1.
 *  - anchorLinks: [{ href, label }]
 *  - ctaButtons: [{ href, text, className? }]
 *  - profileCards: [{ title, description, ctaText?, productsAnchor }]
 *  - productEventTag: string – tag passed to ThemedProductGroups.
 *  - children: ReactNode – additional editorial content.
 *  - closingCta: [{ href, text, primary? }]
 */
export default function ThemedPageTemplate({
  pageTitle,
  metaDescription,
  heroTagline,
  heroSubtitle,
  anchorLinks = [],
  ctaButtons = [],
  profileCards = [],
  productEventTag,
  children,
  closingCta = [],
}) {
  return (
    <div className="worldcup-guide">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={metaDescription} />
        <link rel="canonical" href="https://noworries.gift" />
      </Helmet>
      <Header />
      <main className="worldcup-guide__main">
        {/* HERO */}
        <section id="hero" className="worldcup-guide__hero">
          <div className="worldcup-guide__tagline">{heroTagline}</div>
          <h1>{pageTitle}</h1>
          {heroSubtitle && <p>{heroSubtitle}</p>}
          <nav className="worldcup-guide__anchor-nav" aria-label="Secciones de la guía">
            {anchorLinks.map((link) => (
              <a key={link.href} href={link.href}>{link.label}</a>
            ))}
          </nav>
          <div className="worldcup-guide__cta-row worldcup-guide__cta-row--center">
            {ctaButtons.map((btn) => (
              <a
                key={btn.href}
                href={btn.href}
                className={btn.className || 'worldcup-guide__btn worldcup-guide__btn--primary'}
              >
                {btn.text}
              </a>
            ))}
          </div>
        </section>
        {/* PERFILES */}
        <section id="perfiles" className="worldcup-guide__section">
          <div className="worldcup-guide__section-label">Perfiles de aficionado</div>
          <h2>¿Cómo vives el Mundial?</h2>
          <div className="worldcup-guide__grid worldcup-guide__grid--2">
            {profileCards.map((card) => (
              <article className="worldcup-guide__card" key={card.title}>
                <h3>{card.title}</h3>
                <p>{card.description}</p>
                <div className="worldcup-guide__cta-row">
                  <a
                    href={card.productsAnchor}
                    className="worldcup-guide__btn worldcup-guide__btn--outline"
                  >
                    {card.ctaText || 'Ver regalos'}
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>
        {/* PRODUCT GROUPS */}
        <ThemedProductGroups eventTag={productEventTag} />
        {/* EDITORIAL CONTENT */}
        {children}
        {/* CLOSING SECTION */}
        <section id="momentos-juntos" className="worldcup-guide__section">
          <div className="worldcup-guide__section-label">Momentos compartidos</div>
          <h2>El Mundial como excusa para reunirse</h2>
          <p>
            Los mejores productos no son los más caros, sino los que hacen que cada partido sea más
            cómodo, más emocionante o más memorable.
          </p>
          <ul>
            <li><strong>altavoz bluetooth</strong> potente para sentir los cantos de la afición en casa</li>
            <li><strong>juego de mesa</strong> divertido para alargar las risas después del pitido final</li>
            <li>
              <strong>organizador de maleta</strong> o <strong>botella plegable</strong> para tus aventuras
            </li>
          </ul>
          <p>
            El Mundial dura poco más de un mes. Los recuerdos duran toda la vida.<br />
            <strong>Elige los accesorios que harán que cada partido cuente.</strong>
          </p>
          <div className="worldcup-guide__cta-row">
            {closingCta.map((cta) => (
              <a
                key={cta.href}
                href={cta.href}
                className={`worldcup-guide__btn ${cta.primary ? 'worldcup-guide__btn--primary' : 'worldcup-guide__btn--outline'}`}
              >
                {cta.text}
              </a>
            ))}
          </div>
        </section>
      </main>
      <GuidesSection />
      <Footer />
    </div>
  );
}
