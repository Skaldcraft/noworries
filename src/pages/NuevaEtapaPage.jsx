import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { ArrowLeft, ExternalLink, ChevronRight } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { getMarketGifts } from '@/data/market-gifts';
import { getProfileIdFromGiftId, getPriceColor, getPriceLabel } from '@/lib/profiles';
import { getImageUrl } from '@/utils/getImageUrl';
import { buildProductPath } from '@/lib/seo-routes';
import { getOccasionSeoBrief } from '@/lib/content-seo-briefs';
import { DEPLOYMENT_CONFIG } from '../../app-config.js';

const PRICE_COPY = {
  under15: 'Hasta 15€',
  '15-35': '15€-35€',
  '35-70': '35€-70€',
  '70-150': '70€-150€',
};

function NuevaEtapaPage() {
  const giftsData = useMemo(() => getMarketGifts(), []);
  const canonicalUrl = `${DEPLOYMENT_CONFIG.CANONICAL_DOMAIN}/ocasion/nueva-etapa`;
  const seoBrief = getOccasionSeoBrief('nueva-etapa');

  const combinedGifts = useMemo(() => {
    return giftsData.filter((gift) => getProfileIdFromGiftId(gift.id) === 'nueva_etapa');
  }, [giftsData]);

  return (
    <>
      <Helmet>
        <title>Regalos para una nueva etapa: despedidas y nuevos comienzos | noworries.gift</title>
        <meta name="description" content="Encuentra regalos para despedidas, nuevos trabajos y nuevos comienzos con una selección útil y con intención." />
        {seoBrief?.primaryKeyword && <meta name="keywords" content={[seoBrief.primaryKeyword, seoBrief.secondaryIntent, seoBrief.targetEntity].filter(Boolean).join(', ')} />}
        <link rel="canonical" href={canonicalUrl} />
        <meta property="og:title" content="Regalos para una nueva etapa: despedidas y nuevos comienzos" />
        <meta property="og:description" content="Encuentra el regalo perfecto para celebrar un nuevo trabajo, un ascenso o una despedida. Ideas seleccionadas para momentos de transición." />
        <meta property="og:url" content={canonicalUrl} />
      </Helmet>

      <div className="min-h-screen bg-background flex flex-col">
        <Header />

        <div className="bg-card border-b border-border py-5 sm:py-6">
          <div className="max-w-[860px] mx-auto px-6 animate-in slide-in-from-bottom duration-700">
            <Link to="/" className="inline-flex items-center gap-2 text-[13px] text-muted-foreground hover:text-foreground mb-4 transition-colors group">
              <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" /> Volver a la selección
            </Link>
            <div className="flex flex-col items-center text-center">
              <h1 className="text-[22px] sm:text-[28px] font-black text-foreground leading-tight uppercase tracking-tight">Regalos para una nueva etapa</h1>
              <span className="text-[9px] font-bold text-[#1B4332] bg-[#1B4332]/10 px-2 py-0.5 rounded-full uppercase tracking-wider mt-2">Selección cuidada</span>
              <div className="h-1.5 w-16 bg-primary mb-3 rounded-full mt-3" />
              <p className="text-[13px] sm:text-[14px] text-muted-foreground leading-relaxed max-w-[600px] font-medium">
                Tanto si alguien se despide como si empieza algo nuevo, estos regalos le recordarán que el cambio también es motivo de celebración.
              </p>
              {seoBrief && (
                <div className="mt-5 space-y-4 max-w-[760px]">
                  <div className="flex flex-wrap gap-2 justify-center">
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
                  <p className="text-[14px] sm:text-[15px] text-foreground leading-relaxed font-medium">
                    {seoBrief.answerFirstIntro}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        <main className="flex-grow py-8 sm:py-10 px-4 sm:px-6">
          <div className="max-w-[920px] mx-auto space-y-8 sm:space-y-10">

            <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Link to="/editorial/regalos-despedida" className="bg-card rounded-2xl border border-border p-5 shadow-sm hover:shadow-lg transition-all hover:-translate-y-0.5 group">
                <h2 className="text-[15px] font-black text-foreground mb-1">🎯 Regalos de despedida</h2>
                <p className="text-[12px] text-muted-foreground font-medium leading-relaxed">Para quien cierra una etapa y merece un recuerdo especial.</p>
                <span className="inline-flex items-center gap-1 text-[13px] font-bold text-primary mt-2 group-hover:gap-2 transition-all">Ver editorial <ChevronRight size={14} /></span>
              </Link>
              <Link to="/editorial/regalos-nuevo-trabajo" className="bg-card rounded-2xl border border-border p-5 shadow-sm hover:shadow-lg transition-all hover:-translate-y-0.5 group">
                <h2 className="text-[15px] font-black text-foreground mb-1">🚀 Regalos por nuevo trabajo o ascenso</h2>
                <p className="text-[12px] text-muted-foreground font-medium leading-relaxed">Para celebrar un logro y empezar con energía la nueva etapa.</p>
                <span className="inline-flex items-center gap-1 text-[13px] font-bold text-primary mt-2 group-hover:gap-2 transition-all">Ver editorial <ChevronRight size={14} /></span>
              </Link>
            </section>

            {seoBrief && (
              <section className="space-y-6">
                <div>
                  <h2 className="text-[13px] font-black text-muted-foreground uppercase tracking-[0.25em] mb-2 opacity-70">
                    Cómo resolver esta búsqueda
                  </h2>
                  <p className="text-[11px] text-muted-foreground/60 font-medium">Subtítulos claros para orientar la intención antes de entrar en producto</p>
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

            {combinedGifts.length > 0 && (
              <section>
                <h2 className="text-[13px] font-black text-muted-foreground uppercase tracking-[0.25em] flex items-center gap-2 mb-1 opacity-70">
                  Ideas para una nueva etapa
                </h2>
                <p className="text-[11px] text-muted-foreground/60 mb-6 font-medium">Pocas ideas, bien elegidas</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
                  {combinedGifts.map((gift) => (
                    <div key={gift.id} className="bg-card rounded-2xl border border-border overflow-hidden flex flex-col p-5 shadow-sm hover:shadow-lg transition-all duration-500 hover:-translate-y-1">
                      {gift.image && (
                        <div className="h-[170px] mb-5 flex items-center justify-center bg-muted/5 rounded-xl border border-border/50">
                          <img
                            src={getImageUrl(gift.image)}
                            alt={gift.product_name}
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
                      <div className="mb-4 inline-flex items-center gap-2 rounded-full px-3 py-1" style={{ color: getPriceColor(gift.price_range), backgroundColor: `${getPriceColor(gift.price_range)}14` }}>
                        <span className="text-[10px] font-black uppercase tracking-wider">{getPriceLabel(gift.price_range)}</span>
                        <span className="text-[10px] font-black uppercase tracking-wider opacity-90">·</span>
                        <span className="text-[10px] font-black uppercase tracking-wider">{PRICE_COPY[gift.price_range] || gift.price_range}</span>
                      </div>
                      <Link to={buildProductPath(gift.asin) || canonicalUrl} className="text-[17px] font-black text-foreground mb-2.5 line-clamp-2 leading-[1.18] tracking-tight hover:text-primary transition-colors">
                        {gift.product_name}
                      </Link>
                      <p className="text-[13px] sm:text-[14px] text-muted-foreground italic mb-5 line-clamp-3 font-medium opacity-80 leading-[1.7]">&ldquo;{gift.justification}&rdquo;</p>
                      <div className="flex items-center justify-between mt-auto pt-5 border-t border-border/50">
                        <span className="text-[15px] sm:text-[16px] font-black" style={{ color: getPriceColor(gift.price_range) }}>{PRICE_COPY[gift.price_range] || gift.price_range}</span>
                        <Link
                          to={buildProductPath(gift.asin) || canonicalUrl}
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

            {seoBrief?.relatedLinks?.length > 0 && (
              <section className="bg-muted/5 rounded-2xl border border-border/50 p-5 sm:p-6">
                <h2 className="text-[15px] font-black text-foreground mb-3">Rutas relacionadas</h2>
                <div className="space-y-3">
                  {seoBrief.relatedLinks.map((item) => (
                    <Link key={item.to} to={item.to} className="block p-3 rounded-xl bg-card border border-border hover:shadow-md transition-all">
                      <p className="text-[14px] font-bold text-foreground">{item.label}</p>
                    </Link>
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

export default NuevaEtapaPage;
