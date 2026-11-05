import { useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ArrowLeft, Tag, ExternalLink } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import EmojiText from '@/components/EmojiText';
import { useGifts } from '@/hooks/useGifts';
import styleGuide from '@/config/style-guide.json' with { type: 'json' };
import { getImageUrl } from '@/utils/getImageUrl';
import { getProfileIdFromGiftId, getPriceColor, getPriceLabel, getProfileGiftCollections, profileFAQ, profileEmojis } from '@/lib/profiles';
import { buildProductPath } from '@/lib/seo-routes';
import { getEditorialSeoBrief } from '@/lib/content-seo-briefs';
import { DEPLOYMENT_CONFIG } from '../../app-config.js';

const PRICE_COPY = {
  under15: 'Hasta 15€',
  '15-35': '15€-35€',
  '35-70': '35€-70€',
  '70-150': '70€-150€',
};

const editorialSlugToProfile = {
  'regalos-despedida': 'nueva_etapa',
  'regalos-nuevo-trabajo': 'nueva_etapa',
  'regalos-para-gamers': 'para_videojugadores',
};

function EditorialPage() {
  const { editorialSlug } = useParams();
  const profileId = editorialSlugToProfile[editorialSlug];
  const { gifts: giftsData } = useGifts();
  const profileInfo = styleGuide.profiles?.[profileId];

  const { primary, displaced } = useMemo(
    () => getProfileGiftCollections(giftsData, profileId),
    [giftsData, profileId],
  );

  const profileGifts = useMemo(
    () => giftsData.filter((gift) => getProfileIdFromGiftId(gift.id) === profileId),
    [giftsData, profileId],
  );

  const currentGift = primary[0] || profileGifts[profileGifts.length - 1] || null;

  const historyProducts = useMemo(() => {
    const combined = [...primary, ...displaced].filter((gift) => gift.id !== currentGift?.id);
    return combined.map((gift) => ({
      ...gift,
      priceLabel: getPriceLabel(gift.price_range),
      priceCopy: PRICE_COPY[gift.price_range] || gift.price_range,
      priceColor: getPriceColor(gift.price_range),
    }));
  }, [currentGift, displaced, primary]);

  const editorialMeta = {
    'regalos-despedida': {
      title: 'Regalos de despedida: ideas con significado para una nueva etapa',
      h1: 'Regalos de despedida',
      subtitle: 'Para quien cierra una etapa',
      description: 'Una despedida —sea por jubilación, cambio de ciudad o nuevo proyecto— merece un detalle que perdure. Más allá del clásico ramo de flores o la caja de bombillos, los objetos que inspiran, organizan o simplemente recuerdan lo vivido son los que realmente se agradecen. Aquí encontrarás regalos pensados para ese momento agridulce: bonitos, funcionales y cargados de intención.',
      seoDescription: 'Regalos de despedida originales para jubilación, cambio de trabajo o mudanza. Ideas seleccionadas para cerrar una etapa con un detalle especial.',
      backLink: { to: '/ocasion/nueva-etapa', label: 'Volver a nueva etapa' },
    },
    'regalos-nuevo-trabajo': {
      title: 'Regalos por nuevo trabajo o ascenso: ideas para empezar con buen pie',
      h1: 'Regalos por nuevo trabajo o ascenso',
      subtitle: 'Para celebrar un logro',
      description: 'Un nuevo trabajo o un ascenso no ocurren todos los días. Es el momento de regalar algo que refleje el orgullo por lo conseguido y la ilusión por lo que viene. Objetos de escritorio con personalidad, herramientas que inspiren orden y confianza, o pequeños lujos que hagan más gratos los nuevos comienzos. Porque empezar con buen pie también es cuestión de detalles.',
      seoDescription: 'Regalos originales por nuevo trabajo o ascenso laboral. Ideas seleccionadas para felicitar y celebrar un logro profesional.',
      backLink: { to: '/ocasion/nueva-etapa', label: 'Volver a nueva etapa' },
    },
    'regalos-para-gamers': {
      title: 'Regalos para Gamers 2026 | Ideas Gaming Originales',
      h1: 'Regalos para gamers: ideas para videojugadores de todas las plataformas',
      subtitle: 'Para quienes disfrutan jugando',
      description: 'El gaming es hoy una afición universal: no solo jóvenes, sino jugadores de todas las edades en PC, consola, móvil o retro. Hay gamers casuales, competitivos, coleccionistas, streamers y nostálgicos. Y para cada tipo de jugador existe un regalo perfecto, desde periféricos gaming hasta merchandising exclusivo. Aquí encontrarás ideas seleccionadas para acertar con cualquier videojugador, sea cual sea su plataforma o estilo.',
      seoDescription: 'Descubre regalos para gamers de PC, consola y móvil: periféricos gaming, merchandising, accesorios para streaming y coleccionables. Encuentra el regalo perfecto para jugadores.',
      backLink: { to: '/', label: 'Volver al inicio' },
    },
  };

  const meta = editorialMeta[editorialSlug];
  const seoBrief = getEditorialSeoBrief(editorialSlug);
  const faqItems = profileFAQ[profileId] || [];
  const canonicalUrl = `${DEPLOYMENT_CONFIG.CANONICAL_DOMAIN}/editorial/${editorialSlug}`;

  if (!profileInfo || !meta) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <main className="flex-grow flex items-center justify-center p-6 text-center">
          <div>
            <h2 className="text-2xl font-bold text-foreground mb-4">Editorial no encontrada</h2>
            <Link to="/" className="text-primary hover:underline flex items-center justify-center gap-2 font-bold transition-all">
              <ArrowLeft size={18} /> Volver al Inicio
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>{meta.title} | noworries.gift</title>
        <meta name="description" content={meta.seoDescription} />
        {seoBrief?.primaryKeyword && <meta name="keywords" content={[seoBrief.primaryKeyword, seoBrief.secondaryIntent, seoBrief.targetEntity].filter(Boolean).join(', ')} />}
        <link rel="canonical" href={canonicalUrl} />
        <meta property="og:title" content={meta.title} />
        <meta property="og:description" content={meta.seoDescription} />
        <meta property="og:url" content={canonicalUrl} />
      </Helmet>

      <div className="min-h-screen bg-background flex flex-col">
        <Header />

        <div className="bg-card border-b border-border py-5 sm:py-6">
          <div className="max-w-[860px] mx-auto px-6 animate-in slide-in-from-bottom duration-700">
            <Link to={meta.backLink.to} className="inline-flex items-center gap-2 text-[13px] text-muted-foreground hover:text-foreground mb-4 transition-colors group">
              <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" /> {meta.backLink.label}
            </Link>
            <div className="flex flex-col items-center sm:items-start text-center sm:text-left">
              <div className="w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center bg-muted/5 rounded-full shrink-0 shadow-inner border border-border/50 mb-4">
                <EmojiText
                  value={profileEmojis[profileId] || currentGift?.emoji || '🎁'}
                  className="text-[40px] sm:text-[48px] leading-none shrink-0 filter drop-shadow-md"
                  ariaLabel={meta.h1}
                />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1 justify-center sm:justify-start">
                  <h1 className="text-[22px] sm:text-[28px] font-black text-foreground leading-tight uppercase tracking-tight">{meta.h1}</h1>
                  <span className="text-[9px] font-bold text-[#1B4332] bg-[#1B4332]/10 px-2 py-0.5 rounded-full uppercase tracking-wider">Selección cuidada</span>
                </div>
                {meta.subtitle && (
                  <p className="text-[12px] sm:text-[13px] font-semibold text-muted-foreground/60 uppercase tracking-[0.18em] mb-2">{meta.subtitle}</p>
                )}
                <div className="h-1.5 w-16 bg-primary mb-3 rounded-full mx-auto sm:mx-0" />
                <p className="text-[13px] sm:text-[14px] text-muted-foreground leading-relaxed max-w-[600px] font-medium">{meta.description}</p>
              </div>
            </div>
            {editorialSlug !== 'regalos-para-gamers' && (
              <div className="mt-4 flex justify-center sm:justify-start">
                <Link to="/ocasion/nueva-etapa" className="inline-flex items-center gap-1.5 text-[13px] font-bold text-primary hover:underline">
                  Ver todos los regalos para una nueva etapa →
                </Link>
              </div>
            )}

            {seoBrief && (
              <div className="mt-5 space-y-4">
                <div className="flex flex-wrap gap-2 justify-center sm:justify-start">
                  <span className="inline-flex items-center rounded-full border border-border bg-background px-3 py-1 text-[11px] font-black uppercase tracking-[0.18em] text-muted-foreground">
                    Keyword principal: {seoBrief.primaryKeyword}
                  </span>
                  <span className="inline-flex items-center rounded-full border border-border bg-background px-3 py-1 text-[11px] font-black uppercase tracking-[0.18em] text-muted-foreground">
                    Intención: {seoBrief.secondaryIntent}
                  </span>
                  <span className="inline-flex items-center rounded-full border border-border bg-background px-3 py-1 text-[11px] font-black uppercase tracking-[0.18em] text-muted-foreground">
                    Entidad: {seoBrief.targetEntity}
                  </span>
                </div>
                <p className="text-[14px] sm:text-[15px] text-foreground leading-relaxed max-w-[720px] font-medium">
                  {seoBrief.answerFirstIntro}
                </p>
              </div>
            )}
          </div>
        </div>

        <main className="flex-grow py-8 sm:py-10 px-4 sm:px-6">
          <div className="max-w-[920px] mx-auto space-y-10 sm:space-y-12">
            {currentGift && (
              <section>
                <p className="text-[11px] font-black text-muted-foreground/70 uppercase tracking-[0.26em] mb-3 flex items-center justify-center sm:justify-start gap-2">
                  <Tag size={12} /> Recomendación actual
                </p>
                <div className="bg-card rounded-2xl border border-border shadow-soft overflow-hidden p-4 sm:p-5 md:p-6 transition-all hover:shadow-xl group/card relative">
                  {currentGift.image && (
                    <div className="mb-5 flex justify-center bg-muted/5 rounded-xl p-4 border border-border/50 shadow-inner group-hover/card:bg-muted/10 transition-colors duration-500 overflow-hidden">
                      <img
                        src={getImageUrl(currentGift.image)}
                        alt={currentGift.product_name}
                        className="max-h-[220px] sm:max-h-[240px] w-full object-contain transition-transform duration-700 hover:scale-110"
                        width="400"
                        height="240"
                        loading="lazy"
                        onError={(e) => {
                          if (!e.target.src.includes('placeholder')) {
                            e.target.src = '/images/placeholder.jpg';
                          }
                        }}
                      />
                    </div>
                  )}
                  <Link to={buildProductPath(currentGift.asin) || canonicalUrl} className="text-[21px] sm:text-[26px] font-black text-foreground mb-2 leading-[1.1] text-center sm:text-left tracking-tight hover:text-primary transition-colors block">{currentGift.product_name}</Link>
                  <p className="text-[12px] font-bold uppercase tracking-[0.14em] mb-4 text-center sm:text-left inline-block px-0 py-0 rounded-none" style={{ color: '#1B1B1B', backgroundColor: 'transparent' }}>
                    Presupuesto: {getPriceLabel(currentGift.price_range)} · {PRICE_COPY[currentGift.price_range] || currentGift.price_range}
                  </p>
                  <blockquote className="border-l-4 border-primary pl-4 mb-6 py-2 bg-primary/5 rounded-r-xl">
                    <p className="text-[14px] sm:text-[16px] italic text-foreground font-medium leading-[1.7]">&ldquo;{currentGift.justification}&rdquo;</p>
                  </blockquote>
                  <div className="bg-muted/5 rounded-xl p-4 sm:p-5 mb-6 border border-border/50">
                    <p className="text-[11px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-2">Por qué funciona</p>
                    <p className="text-[14px] sm:text-[15px] text-muted-foreground leading-[1.7] font-medium">{currentGift.why_it_works}</p>
                    {currentGift.note && (
                      <p className="text-[13px] sm:text-[14px] text-muted-foreground/80 leading-[1.7] italic mt-3">{currentGift.note}</p>
                    )}
                  </div>
                  <div className="flex flex-col gap-3 max-w-xl mx-auto sm:mx-0">
                    <Link
                      to={buildProductPath(currentGift.asin) || canonicalUrl}
                      className="flex items-center justify-center gap-2 bg-[#1B4332] hover:bg-[#163527] text-white py-2 px-5 rounded-full transition-all shadow-md text-[1rem]"
                    >
                      <span style={{ fontWeight: 700 }}>Ver ficha</span>
                    </Link>
                    <p className="text-[12px] text-muted-foreground/75 font-medium leading-relaxed text-center sm:text-left">
                      La salida a Amazon queda dentro de la ficha, cuando ya has visto por qué encaja y qué otras alternativas relacionadas tienes.
                    </p>
                  </div>
                </div>
              </section>
            )}

            {historyProducts.length > 0 && (
              <section>
                <h2 className="text-[13px] font-black text-muted-foreground uppercase tracking-[0.25em] flex items-center gap-2 mb-1 opacity-70">
                  Más regalos {editorialSlug === 'regalos-despedida' ? 'de despedida' : editorialSlug === 'regalos-para-gamers' ? 'para gamers' : 'por nuevo trabajo'}
                </h2>
                <p className="text-[11px] text-muted-foreground/60 mb-6 font-medium">Pocas ideas, bien elegidas</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
                  {historyProducts.map((item) => (
                    <div key={item.id} className="bg-card rounded-2xl border border-border overflow-hidden flex flex-col p-5 shadow-sm hover:shadow-lg transition-all duration-500 hover:-translate-y-1">
                      {item.image && (
                        <div className="h-[170px] mb-5 flex items-center justify-center bg-muted/5 rounded-xl border border-border/50">
                          <img
                            src={getImageUrl(item.image)}
                            alt={item.product_name}
                            className="max-h-[135px] w-full object-contain transition-transform duration-700 hover:scale-110"
                            width="300"
                            height="135"
                            loading="lazy"
                            onError={(e) => {
                              if (!e.target.src.includes('placeholder')) {
                                e.target.src = '/images/placeholder.jpg';
                              }
                            }}
                          />
                        </div>
                      )}
                      <div className="mb-4 inline-flex items-center gap-2 rounded-full px-3 py-1" style={{ color: item.priceColor, backgroundColor: `${item.priceColor}14` }}>
                        <span className="text-[10px] font-black uppercase tracking-wider">{item.priceLabel}</span>
                        <span className="text-[10px] font-black uppercase tracking-wider opacity-90">·</span>
                        <span className="text-[10px] font-black uppercase tracking-wider">{item.priceCopy}</span>
                      </div>
                      <Link to={buildProductPath(item.asin) || canonicalUrl} className="text-[17px] font-black text-foreground mb-2.5 line-clamp-2 leading-[1.18] tracking-tight hover:text-primary transition-colors">{item.product_name}</Link>
                      <p className="text-[13px] sm:text-[14px] text-muted-foreground italic mb-5 line-clamp-3 font-medium opacity-80 leading-[1.7]">&ldquo;{item.justification}&rdquo;</p>
                      <div className="flex items-center justify-between mt-auto pt-5 border-t border-border/50">
                        <span className="text-[15px] sm:text-[16px] font-black" style={{ color: item.priceColor }}>{item.priceCopy}</span>
                        <Link
                          to={buildProductPath(item.asin) || canonicalUrl}
                          className="text-[14px] font-bold flex items-center gap-1 hover:gap-2 transition-all"
                          style={{ color: '#008000' }}
                        >
                          Ver ficha <ExternalLink size={14} />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {seoBrief && (
              <section className="space-y-6">
                <div>
                  <h2 className="text-[13px] font-black text-muted-foreground uppercase tracking-[0.25em] mb-2 opacity-70">
                    Claves para acertar
                  </h2>
                  <p className="text-[11px] text-muted-foreground/60 font-medium">Subtítulos pensados para responder rápido y enlazar mejor la intención de búsqueda</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {seoBrief.quotableSections.map((section) => (
                    <article key={section.title} className="bg-card rounded-2xl border border-border p-5 shadow-sm">
                      <h3 className="text-[15px] font-black text-foreground mb-3 leading-tight">{section.title}</h3>
                      <p className="text-[13px] text-muted-foreground leading-relaxed font-medium">{section.body}</p>
                    </article>
                  ))}
                </div>
              </section>
            )}

            {seoBrief?.relatedLinks?.length > 0 && (
              <section className="bg-muted/5 rounded-2xl border border-border/50 p-5 sm:p-6">
                <h2 className="text-[15px] font-black text-foreground mb-3">Sigue explorando esta intención</h2>
                <div className="space-y-3">
                  {seoBrief.relatedLinks.map((item) => (
                    <Link key={item.to} to={item.to} className="block p-3 rounded-xl bg-card border border-border hover:shadow-md transition-all">
                      <p className="text-[14px] font-bold text-foreground">{item.label}</p>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {editorialSlug === 'regalos-para-gamers' && (
              <section className="bg-muted/5 rounded-2xl border border-border/50 p-5 sm:p-6">
                <h2 className="text-[15px] font-black text-foreground mb-3">¿Necesitas más inspiración?</h2>
                <div className="space-y-3">
                  <Link to="/perfil/gente_tecnologica" className="block p-3 rounded-xl bg-card border border-border hover:shadow-md transition-all">
                    <p className="text-[14px] font-bold text-foreground">Si busca gadgets premium más allá del gaming</p>
                    <p className="text-[12px] text-muted-foreground font-medium">Tecnología de calidad para productividad y uso diario.</p>
                  </Link>
                  <Link to="/perfil/adolescentes" className="block p-3 rounded-xl bg-card border border-border hover:shadow-md transition-all">
                    <p className="text-[14px] font-bold text-foreground">Si el jugador es adolescente</p>
                    <p className="text-[12px] text-muted-foreground font-medium">Más ideas pensadas para jóvenes gamers.</p>
                  </Link>
                  <Link to="/perfil/creativos" className="block p-3 rounded-xl bg-card border border-border hover:shadow-md transition-all">
                    <p className="text-[14px] font-bold text-foreground">Si además crea contenido, diseña o edita vídeo</p>
                    <p className="text-[12px] text-muted-foreground font-medium">Herramientas para streamers y creadores.</p>
                  </Link>
                  <Link to="/perfil/nuevo_hogar" className="block p-3 rounded-xl bg-card border border-border hover:shadow-md transition-all">
                    <p className="text-[14px] font-bold text-foreground">Si disfruta de largas sesiones de juego en casa</p>
                    <p className="text-[12px] text-muted-foreground font-medium">Confort y bienestar para el hogar.</p>
                  </Link>
                </div>
              </section>
            )}

            {faqItems.length > 0 && (
              <section>
                <h2 className="text-[13px] font-black text-muted-foreground uppercase tracking-[0.25em] mb-4 opacity-70">
                  Preguntas frecuentes
                </h2>
                <div className="space-y-3">
                  {faqItems.map((faq, idx) => (
                    <details key={idx} className="bg-card rounded-xl border border-border/50 overflow-hidden group">
                      <summary className="cursor-pointer px-4 py-3.5 text-[14px] font-bold text-foreground hover:bg-muted/5 transition-colors list-none flex items-center justify-between">
                        {faq.q}
                      </summary>
                      <div className="px-4 pb-4 pt-1">
                        <p className="text-[13px] text-muted-foreground leading-relaxed font-medium">{faq.a}</p>
                      </div>
                    </details>
                  ))}
                </div>
              </section>
            )}
          </div>
        </main>

        <Footer />
      </div>
    </>
  );
}

export default EditorialPage;
