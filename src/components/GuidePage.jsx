/**
 * Página de guía: pinta `guide.sections` en el orden en que están definidas.
 * Sustituye a ThemedPageTemplate + ThemedProductGroups + EstrellaCard.
 * Reutiliza las clases CSS de ThemedPageTemplate.css.
 */
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import Footer from '@/components/Footer';
import GuidesSection from '@/components/GuidesSection';
import GuideProductCard from '@/components/GuideProductCard';
import { DEPLOYMENT_CONFIG } from '../../app-config.js';
import { resolveGuide } from '@/lib/guides';
import './ThemedPageTemplate.css';

function HtmlBlock({ as: Tag = 'p', className, html }) {
  if (!html) return null;
  return <Tag className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}

const buttonClass = (variant = 'primary') => `worldcup-guide__btn worldcup-guide__btn--${['outline', 'editorial'].includes(variant) ? variant : 'primary'}`;

function chunkLinks(links = [], size = 4) {
  const rows = [];
  for (let i = 0; i < links.length; i += size) rows.push(links.slice(i, i + size));
  return rows;
}

function SectionHead({ section }) {
  return (
    <>
      {section.label ? <div className="worldcup-guide__section-label">{section.label}</div> : null}
      {section.title ? <h2>{section.title}</h2> : null}
      {section.subtitle ? <p className="worldcup-guide__section-intro" style={{ fontWeight: 700 }}>{section.subtitle}</p> : null}
      <HtmlBlock className="worldcup-guide__section-intro" html={section.introHtml} />
    </>
  );
}

function ProductsSection({ section }) {
  if (!section.cards?.length) return null;
  const featured = section.layout === 'featured';
  return (
    <section id={section.id} className="worldcup-guide__section worldcup-guide__section--products">
      <SectionHead section={section} />
      <div className="worldcup-guide__product-grid" style={featured ? { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' } : undefined}>
        {section.cards.map((card) => (
          <GuideProductCard key={card.id} card={card} featured={featured} />
        ))}
      </div>
    </section>
  );
}

function EditorialCards({ cards = [], columns = 2 }) {
  if (!cards.length) return null;
  return (
    <div className={`worldcup-guide__grid worldcup-guide__grid--${columns}`}>
      {cards.map((card) => (
        <article className="worldcup-guide__card" key={card.title}>
          <h3>{card.title}</h3>
          <HtmlBlock html={card.html} />
          <HtmlBlock html={card.detailHtml} />
          {card.href ? (
            <div className="worldcup-guide__cta-row">
              <a href={card.href} className="worldcup-guide__btn worldcup-guide__btn--outline">{card.ctaText || 'Ver regalos'}</a>
            </div>
          ) : null}
        </article>
      ))}
    </div>
  );
}

function Section({ section }) {
  switch (section.type) {
    case 'products':
      return <ProductsSection section={section} />;
    case 'cards':
      return (
        <section id={section.id} className="worldcup-guide__section">
          <SectionHead section={section} />
          <EditorialCards cards={section.cards} columns={section.columns || 2} />
        </section>
      );
    case 'text':
      return (
        <section id={section.id} className="worldcup-guide__section">
          <SectionHead section={section} />
          {section.paragraphsHtml?.map((paragraph, index) => <HtmlBlock key={`${section.id}-p-${index}`} html={paragraph} />)}
          {section.listItemsHtml?.length ? (
            <ul>{section.listItemsHtml.map((item, index) => <HtmlBlock key={`${section.id}-li-${index}`} as="li" html={item} />)}</ul>
          ) : null}
          {section.ctaButtons?.length ? (
            <div className="worldcup-guide__cta-row worldcup-guide__cta-row--center">
              {section.ctaButtons.map((button) => (
                <a key={button.href} href={button.href} className={buttonClass(button.variant)}>{button.text}</a>
              ))}
            </div>
          ) : null}
        </section>
      );
    case 'criterio':
      return (
        <section id={section.id} className="worldcup-guide__section">
          <SectionHead section={section} />
          <HtmlBlock as="div" html={section.html} />
          {section.links?.length ? (
            <div className="worldcup-guide__cta-row worldcup-guide__cta-row--center" style={{ marginTop: '1.5rem' }}>
              {section.links.map((link) => <a key={link.href} href={link.href} className={buttonClass('outline')}>{link.label}</a>)}
            </div>
          ) : null}
        </section>
      );
    case 'faq':
      return (
        <section id={section.id} className="worldcup-guide__section">
          <SectionHead section={section} />
          <div className="worldcup-guide__grid worldcup-guide__grid--2">
            {(section.items || []).map((item) => (
              <article key={item.q} className="worldcup-guide__card"><h3>{item.q}</h3><p>{item.a}</p></article>
            ))}
          </div>
        </section>
      );
    default:
      return null;
  }
}

export default function GuidePage({ guide, gifts = [], guideGifts = [], config, preview = false }) {
  const resolved = useMemo(() => resolveGuide(guide, { catalog: gifts, guideGifts, config }), [guide, gifts, guideGifts, config]);
  if (import.meta.env?.DEV && gifts.length && resolved.missing.length) {
    console.warn(`[guía ${guide.slug}] productos que no existen: ${resolved.missing.join(', ')}`);
  }

  const canonicalUrl = `${DEPLOYMENT_CONFIG.CANONICAL_DOMAIN}/${guide.slug}`;
  const socialImage = guide.seo.socialImagePath ? `${DEPLOYMENT_CONFIG.CANONICAL_DOMAIN}${guide.seo.socialImagePath}` : undefined;
  const collectionSchema = { '@context': 'https://schema.org', '@type': 'CollectionPage', ...guide.collectionSchema, url: canonicalUrl, image: socialImage };
  const faqItems = guide.sections.filter((section) => section.type === 'faq').flatMap((section) => section.items || []);
  const faqSchema = faqItems.length
    ? { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqItems.map((item) => ({ '@type': 'Question', name: item.q, acceptedAnswer: { '@type': 'Answer', text: item.a } })) }
    : null;

  return (
    <div className="worldcup-guide">
      <Helmet>
        <title>{guide.seo.title}</title>
        <meta name="description" content={guide.seo.description} />
        {guide.seo.keywords ? <meta name="keywords" content={guide.seo.keywords} /> : null}
        {preview ? <meta name="robots" content="noindex, nofollow" /> : null}
        <link rel="canonical" href={canonicalUrl} />
        <meta property="og:title" content={guide.seo.ogTitle} />
        <meta property="og:description" content={guide.seo.ogDescription} />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:type" content="article" />
        {socialImage ? <meta property="og:image" content={socialImage} /> : null}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={guide.seo.twitterTitle} />
        <meta name="twitter:description" content={guide.seo.twitterDescription} />
        {socialImage ? <meta name="twitter:image" content={socialImage} /> : null}
        <script type="application/ld+json">{JSON.stringify(collectionSchema)}</script>
        {faqSchema ? <script type="application/ld+json">{JSON.stringify(faqSchema)}</script> : null}
      </Helmet>

      <main className="worldcup-guide__main">
        <header style={{ padding: '1.8rem 0 1rem', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.1rem' }}>
            <span style={{ fontSize: '1.32rem', color: 'var(--ink2)', fontFamily: "'Outfit', serif", fontWeight: 700, letterSpacing: '0.01em', textTransform: 'lowercase' }}>vuelve a ⮕</span>
            <Link to="/" style={{ textDecoration: 'none', color: 'inherit', fontFamily: "'Outfit', serif", fontWeight: 700, fontSize: '1.75rem', letterSpacing: '-0.05em', display: 'inline-block' }}>
              noworries.gift 🎁
            </Link>
          </div>
        </header>

        <section id="hero" className="worldcup-guide__hero">
          <div className="worldcup-guide__tagline">{guide.hero.tagline}</div>
          <h1>{guide.hero.title}</h1>
          <HtmlBlock html={guide.hero.introHtml} />
          {guide.hero.overviewCards?.length ? (
            <div className="worldcup-guide__grid worldcup-guide__grid--2" style={{ marginTop: '1.75rem', textAlign: 'left' }}>
              {guide.hero.overviewCards.map((card) => (
                <article className="worldcup-guide__card" key={card.title}>
                  <h2 style={{ fontSize: '1.1rem' }}>{card.title}</h2>
                  <HtmlBlock html={card.html} />
                </article>
              ))}
            </div>
          ) : null}
          {chunkLinks(guide.hero.anchorLinks).map((row, rowIndex) => (
            <nav key={`nav-${rowIndex}`} className="worldcup-guide__cta-row worldcup-guide__cta-row--center" aria-label="Secciones de la guía" style={rowIndex > 0 ? { marginTop: '6px' } : undefined}>
              {row.map((link) => <a key={link.href} href={link.href} className="worldcup-guide__btn worldcup-guide__btn--primary">{link.label}</a>)}
            </nav>
          ))}
        </section>

        {resolved.sections.map((section) => <Section key={section.id} section={section} />)}
      </main>

      <GuidesSection />
      <Footer />
    </div>
  );
}
