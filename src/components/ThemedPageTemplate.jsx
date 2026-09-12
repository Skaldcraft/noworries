import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import Footer from '@/components/Footer';
import GuidesSection from '@/components/GuidesSection';
import ThemedProductGroups from '@/components/ThemedProductGroups';
import EstrellaCard from '@/components/EstrellaCard';
import { DEPLOYMENT_CONFIG } from '../../app-config.js';
import { getImageUrl } from '@/utils/getImageUrl';
import './ThemedPageTemplate.css';

function HtmlBlock({ as: Tag = 'p', className, html }) {
  if (!html) return null;

  return <Tag className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}

function getButtonClassName(variant = 'primary') {
  if (variant === 'outline') return 'worldcup-guide__btn worldcup-guide__btn--outline';
  if (variant === 'editorial') return 'worldcup-guide__btn worldcup-guide__btn--editorial';
  return 'worldcup-guide__btn worldcup-guide__btn--primary';
}

function chunkLinks(links = [], size = 3) {
  const rows = [];
  for (let i = 0; i < links.length; i += size) {
    rows.push(links.slice(i, i + size));
  }
  return rows;
}

function SectionCards({ cards = [], columns = 2 }) {
  if (!cards.length) return null;

  return (
    <div className={`worldcup-guide__grid worldcup-guide__grid--${columns}`}>
      {cards.map((card) => {
        if (card.amazon_url) {
          return (
            <article className="themed-gift-card" key={card.title}>
              <div className="themed-gift-card__image-wrap">
                <a
                  href={card.amazon_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="themed-gift-card__image-action"
                  aria-label={`Abrir producto en Amazon: ${card.title}`}
                >
                  <img
                    src={getImageUrl(card.image_url)}
                    alt={card.title}
                    className="themed-gift-card__image"
                    loading="lazy"
                    width="300"
                    height="300"
                  />
                </a>
              </div>
              <h3 className="themed-gift-card__title">{card.title}</h3>
              <p className="themed-gift-card__snippet">{card.html}</p>
              <a
                href={card.amazon_url}
                target="_blank"
                rel="noopener noreferrer"
                className="themed-gift-card__button"
                aria-label={`Ver en Amazon: ${card.title}`}
              >
                Ver en Amazon
              </a>
            </article>
          );
        }
        return (
          <article className="worldcup-guide__card" key={card.title}>
            <h3>{card.title}</h3>
            <HtmlBlock html={card.html} />
            <HtmlBlock html={card.detailHtml} />
            {card.href && (
              <div className="worldcup-guide__cta-row">
                <a href={card.href} className="worldcup-guide__btn worldcup-guide__btn--outline">
                  {card.ctaText || 'Ver regalos'}
                </a>
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}

function EditorialSection({ section }) {
  return (
    <section id={section.id} className="worldcup-guide__section">
      <div className="worldcup-guide__section-label">{section.label}</div>
      <h2>{section.title}</h2>
      <HtmlBlock
        className="worldcup-guide__section-intro"
        html={section.introHtml}
      />
      <SectionCards cards={section.cards} />
      {section.paragraphsHtml?.map((paragraph, index) => (
        <HtmlBlock key={`${section.id}-paragraph-${index}`} html={paragraph} />
      ))}
      {section.listItemsHtml?.length ? (
        <ul>
          {section.listItemsHtml.map((item, index) => (
            <HtmlBlock key={`${section.id}-item-${index}`} as="li" html={item} />
          ))}
        </ul>
      ) : null}
      {section.ctaButtons?.length ? (
        <div className="worldcup-guide__cta-row worldcup-guide__cta-row--center">
          {section.ctaButtons.map((button) => (
            <a key={button.href} href={button.href} className={getButtonClassName(button.variant)}>
              {button.text}
            </a>
          ))}
        </div>
      ) : null}
    </section>
  );
}

export default function ThemedPageTemplate({ guide, gifts = [] }) {
  const canonicalUrl = `${DEPLOYMENT_CONFIG.CANONICAL_DOMAIN}/${guide.slug}`;
  const socialImage = guide.seo?.socialImagePath
    ? `${DEPLOYMENT_CONFIG.CANONICAL_DOMAIN}${guide.seo.socialImagePath}`
    : undefined;
  const collectionSchema = guide.collectionSchema
    ? {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        ...guide.collectionSchema,
        url: canonicalUrl,
        image: socialImage,
      }
    : null;
  const faqSchema = guide.faqSection?.items?.length
    ? {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: guide.faqSection.items.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.a,
          },
        })),
      }
    : null;

  return (
    <div className="worldcup-guide">
      <Helmet>
        <title>{guide.seo.title}</title>
        <meta name="description" content={guide.seo.description} />
        {guide.seo.keywords ? <meta name="keywords" content={guide.seo.keywords} /> : null}
        <link rel="canonical" href={canonicalUrl} />
        <meta property="og:title" content={guide.seo.ogTitle || guide.seo.title} />
        <meta property="og:description" content={guide.seo.ogDescription || guide.seo.description} />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:type" content="article" />
        {socialImage ? <meta property="og:image" content={socialImage} /> : null}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={guide.seo.twitterTitle || guide.seo.ogTitle || guide.seo.title} />
        <meta name="twitter:description" content={guide.seo.twitterDescription || guide.seo.ogDescription || guide.seo.description} />
        {socialImage ? <meta name="twitter:image" content={socialImage} /> : null}
        {collectionSchema ? <script type="application/ld+json">{JSON.stringify(collectionSchema)}</script> : null}
        {faqSchema ? <script type="application/ld+json">{JSON.stringify(faqSchema)}</script> : null}
      </Helmet>

      <main className="worldcup-guide__main">
        <header style={{ padding: '1.8rem 0 1rem', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.1rem' }}>
            <span style={{ fontSize: '1.32rem', color: 'var(--ink2)', fontFamily: "'Outfit', serif", fontWeight: 700, letterSpacing: '0.01em', textTransform: 'lowercase' }}>vuelve a ⮕</span>
            <Link
              to="/"
              style={{ textDecoration: 'none', color: 'inherit', fontFamily: "'Outfit', serif", fontWeight: 700, fontSize: '1.75rem', letterSpacing: '-0.05em', display: 'inline-block' }}
            >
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
          {chunkLinks(guide.hero.anchorLinks, 4).map((row, rowIndex) => (
            <nav
              key={`hero-nav-row-${rowIndex}`}
              className="worldcup-guide__cta-row worldcup-guide__cta-row--center"
              aria-label="Secciones de la guía"
              style={rowIndex > 0 ? { marginTop: '6px' } : undefined}
            >
              {row.map((link) => (
                <a key={link.href} href={link.href} className="worldcup-guide__btn worldcup-guide__btn--primary">{link.label}</a>
              ))}
            </nav>
          ))}
        </section>

        <ThemedProductGroups eventTag={guide.eventTag} gifts={gifts} filterGroupId="productos-animar" />

        <section id={guide.profilesSection.id} className="worldcup-guide__section">
          <div className="worldcup-guide__section-label">{guide.profilesSection.label}</div>
          <h2>{guide.profilesSection.title}</h2>
          <HtmlBlock
            className="worldcup-guide__section-intro"
            html={guide.profilesSection.introHtml}
          />
          <SectionCards cards={guide.profilesSection.cards} columns={guide.profilesSection.columns || 3} />
        </section>

        <ThemedProductGroups eventTag={guide.eventTag} gifts={gifts} excludeGroupId="productos-animar" />

        {guide.editorialSections?.map((section) => (
          <EditorialSection key={section.id} section={section} />
        ))}

        {guide.specialSection ? (
          <section id={guide.specialSection.id} className="worldcup-guide__section">
            <div className="worldcup-guide__section-label">{guide.specialSection.label}</div>
            <h2>{guide.specialSection.title}</h2>
            {guide.specialSection.subtitle ? (
              <p className="worldcup-guide__section-intro" style={{ fontWeight: 700 }}>{guide.specialSection.subtitle}</p>
            ) : null}
            <HtmlBlock
              className="worldcup-guide__section-intro"
              html={guide.specialSection.introHtml}
            />
            {guide.specialSection.infoCards?.length ? (
              <div className="worldcup-guide__grid worldcup-guide__grid--2" style={{ marginBottom: '1.5rem' }}>
                {guide.specialSection.infoCards.map((card) => {
                  if (card.amazon_url) {
                    return (
                      <article className="themed-gift-card" key={card.title}>
                        <div className="themed-gift-card__image-wrap">
                          <a
                            href={card.amazon_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="themed-gift-card__image-action"
                            aria-label={`Abrir producto en Amazon: ${card.title}`}
                          >
                            <img
                              src={getImageUrl(card.image_url)}
                              alt={card.title}
                              className="themed-gift-card__image"
                              loading="lazy"
                              width="300"
                              height="300"
                            />
                          </a>
                        </div>
                        <h3 className="themed-gift-card__title">{card.title}</h3>
                        <p className="themed-gift-card__snippet">{card.html}</p>
                        <a
                          href={card.amazon_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="themed-gift-card__button"
                          aria-label={`Ver en Amazon: ${card.title}`}
                        >
                          Ver en Amazon
                        </a>
                      </article>
                    );
                  }
                  return (
                    <article className="worldcup-guide__card" key={card.title}>
                      <h3>{card.title}</h3>
                      <HtmlBlock html={card.html} />
                    </article>
                  );
                })}
              </div>
            ) : null}
            {guide.specialSection.products?.length ? (
              <div className="worldcup-guide__product-grid" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
                {guide.specialSection.products.map((product) => (
                  <EstrellaCard key={product.id} product={product} />
                ))}
              </div>
            ) : null}
          </section>
        ) : null}

        {guide.faqSection?.criterioHtml ? (
          <section id={guide.faqSection.id} className="worldcup-guide__section">
            <div className="worldcup-guide__section-label">{guide.faqSection.label}</div>
            <h2>{guide.faqSection.title}</h2>
            <div dangerouslySetInnerHTML={{ __html: guide.faqSection.criterioHtml }} />
            {guide.faqSection.criterioLinks?.length ? (
              <div className="worldcup-guide__cta-row worldcup-guide__cta-row--center" style={{ marginTop: '1.5rem' }}>
                {guide.faqSection.criterioLinks.map((link) => (
                  <a key={link.href} href={link.href} className="worldcup-guide__btn worldcup-guide__btn--outline">
                    {link.label}
                  </a>
                ))}
              </div>
            ) : null}
          </section>
        ) : guide.faqSection?.items?.length ? (
          <section id={guide.faqSection.id} className="worldcup-guide__section">
            <div className="worldcup-guide__section-label">{guide.faqSection.label}</div>
            <h2>{guide.faqSection.title}</h2>
            <div className="worldcup-guide__grid worldcup-guide__grid--2">
              {guide.faqSection.items.map((item) => (
                <article key={item.q} className="worldcup-guide__card">
                  <h3>{item.q}</h3>
                  <p>{item.a}</p>
                </article>
              ))}
            </div>
          </section>
        ) : null}
      </main>

      <GuidesSection />
      <Footer />
    </div>
  );
}
