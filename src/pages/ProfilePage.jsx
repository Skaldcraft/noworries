import { useMemo, useState } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { ArrowLeft, Clock, Share2, Check, Tag, ExternalLink, ChevronRight } from 'lucide-react';

import AmazonMarkIcon from '@/components/AmazonMarkIcon';
import EmojiText from '@/components/EmojiText';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { getMarketGifts } from '@/data/market-gifts';
import styleGuide from '@/config/style-guide.json';
import { getImageUrl } from '../utils/getImageUrl';
import { DEPLOYMENT_CONFIG } from '../../app-config.js';
import {
  getPriceColor,
  getPriceLabel,
  getProfileGiftCollections,
  getProfileIdFromGiftId,
  getProfileSlug,
  profileSegmentById,
  profileDisplayLabels,
  relatedProfilesMap,
  profileSEOTitles,
  profileMetaDescriptions,
  profileFAQ,
  profileEmojis,
} from '@/lib/profiles';
import { buildProductPath } from '@/lib/seo-routes';

const PRICE_COPY = {
  under15: 'Hasta 15€',
  '15-35': '15€-35€',
  '35-70': '35€-70€',
  '70-150': '70€-150€',
};

const GIFT_TYPE_LABELS = {
  accesorio: 'Accesorio útil',
  autocuidado: 'Autocuidado',
  comida: 'Regalo gastronómico',
  decorativo: 'Decoración para casa',
  experiencia: 'Regalo experiencia',
  gadget: 'Gadget útil',
  hobby: 'Para hobby',
  practico: 'Regalo práctico',
};

const USE_CONTEXT_LABELS = {
  ambiente: 'Para crear ambiente',
  bienestar: 'Para bienestar diario',
  casa: 'Para casa',
  compartir: 'Para compartir',
  confort: 'Para más confort',
  descanso: 'Para descansar mejor',
  detalle: 'Detalle fácil de encajar',
  escritorio: 'Para escritorio',
  lectura: 'Para ratos de lectura',
  movilidad: 'Para llevar encima',
  setup: 'Para mejorar el setup',
  trabajo: 'Para trabajo diario',
  uso_diario: 'Uso diario',
};

function getPriceRangeHint(range) {
  const normalized = String(range || '').trim().toLowerCase();
  if (normalized === 'under15' || normalized === 'under-15') return 'Menos de 15 €';
  return normalized ? `${normalized} €` : '';
}

function getProfileAudienceText(profileTitle = '') {
  const value = String(profileTitle || '').trim();

  if (!value) return '';

  return value
    .replace(/^regalos?\s+para\s+/i, '')
    .replace(/^para\s+/i, '')
    .trim()
    .toLowerCase();
}

function getProductBadges(gift, profileInfo) {
  if (!gift) return [];

  const profileAudience = getProfileAudienceText(profileInfo?.title);
  const profileLabel = profileAudience ? `Regalo para ${profileAudience}` : '';
  const giftType = String(gift?.classification?.gift_type || '').trim().toLowerCase();
  const useContext = Array.isArray(gift?.classification?.use_contexts)
    ? String(gift.classification.use_contexts[0] || '').trim().toLowerCase()
    : '';

  return [
    profileLabel,
    GIFT_TYPE_LABELS[giftType] || '',
    USE_CONTEXT_LABELS[useContext] || '',
  ].filter(Boolean).slice(0, 3);
}

function ProfilePage() {
  const { profileId: slug } = useParams();
  const profileSlugMap = {
    'regalos-autocuidado': 'vidaconsciente',
    'sin-ocasion-especial': 'sin_ocasion_especial',
    'detalle': 'sin_ocasion_especial',
    'solo_porque_si': 'sin_ocasion_especial',
    'nueva-etapa': 'nueva_etapa',
    'despedida': 'nueva_etapa',
    'nuevo-trabajo': 'nueva_etapa',
    'manitas': 'papa',
    'para-manitas': 'papa',
    'para-lectores': 'creativos',
    'para-ecologistas': 'vidaconsciente',
    'amantes-de-los-animales': 'mascotas',
    'gente-casera': 'basicos_utiles',
    'basicos-utiles': 'basicos_utiles',
  };
  const profileId = profileSlugMap[slug] || slug;
  const [searchParams] = useSearchParams();
  const selectedId = searchParams.get('id');
  const [copied, setCopied] = useState(false);

  const giftsData = useMemo(() => getMarketGifts(), []);
  const profileInfo = styleGuide.profiles[profileId];

  const profileGifts = useMemo(
    () => giftsData.filter((gift) => getProfileIdFromGiftId(gift.id) === profileId),
    [giftsData, profileId],
  );

  const { primary, displaced } = useMemo(
    () => getProfileGiftCollections(giftsData, profileId),
    [giftsData, profileId],
  );

  const currentGift = useMemo(() => {
    if (selectedId) {
      return profileGifts.find((gift) => gift.id === selectedId) || primary[0] || profileGifts[profileGifts.length - 1] || null;
    }

    return primary[0] || profileGifts[profileGifts.length - 1] || null;
  }, [primary, profileGifts, selectedId]);

  const currentGiftBadges = useMemo(
    () => getProductBadges(currentGift, profileInfo),
    [currentGift, profileInfo],
  );

  const currentGiftPriceColor = currentGift ? getPriceColor(currentGift.price_range) : '#1B4332';
  const currentGiftPriceHint = currentGift ? getPriceRangeHint(currentGift.price_range) : '';

  const historyProducts = useMemo(() => {
    const combined = [...primary, ...displaced].filter((gift) => gift.id !== currentGift?.id);

    return combined.map((gift) => ({
      ...gift,
      priceLabel: getPriceLabel(gift.price_range),
      priceCopy: PRICE_COPY[gift.price_range] || gift.price_range,
      priceColor: getPriceColor(gift.price_range),
    }));
  }, [currentGift, displaced, primary]);

  const relatedProfiles = useMemo(() => {
    const ids = relatedProfilesMap[profileId];
    if (!ids) return [];
    return ids
      .map((id) => ({
        id,
        title: id === 'basicos_utiles' ? 'Voy con prisa' : (profileDisplayLabels[id] || styleGuide.profiles[id]?.title || id),
      }))
      .filter((p) => styleGuide.profiles[p.id]);
  }, [profileId]);

  const faqItems = useMemo(() => {
    return profileFAQ[profileId] || [];
  }, [profileId]);

  const isQuickPick = profileId === 'basicos_utiles';
  const isToughPick = profileId === 'quien_lo_tiene_todo';
  const pageTitle = isQuickPick ? 'Voy con prisa' : isToughPick ? '¿Ya tiene de todo?' : profileInfo?.title;
  const pageSubtitle = isQuickPick ? 'Ideas seguras que siempre funcionan' : isToughPick ? 'El reto de regalar a quien parece tenerlo todo' : null;
  const canonicalUrl = `${DEPLOYMENT_CONFIG.CANONICAL_DOMAIN}/perfil/${getProfileSlug(profileId)}`;
  const getGiftDetailPath = (gift) => buildProductPath(gift?.asin) || `/perfil/${getProfileSlug(profileId)}?id=${gift?.id}`;
  const profileDescription = profileMetaDescriptions[profileId] || profileInfo.public_description;
  const profileCollectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `${profileSEOTitles[profileId] || profileInfo.title} | noworries.gift`,
    url: canonicalUrl,
    description: profileDescription,
    inLanguage: 'es',
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: [currentGift, ...historyProducts.slice(0, 5)].filter(Boolean).map((gift, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: gift.product_name,
        url: `${DEPLOYMENT_CONFIG.CANONICAL_DOMAIN}${getGiftDetailPath(gift)}`,
      })),
    },
  };
  const profileFaqSchema = faqItems.length > 0 ? {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqItems.map((faq) => ({
      '@type': 'Question',
      name: faq.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.a,
      },
    })),
  } : null;

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      window.prompt('Copia este enlace:', window.location.href);
    }
  };

  if (!profileInfo) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <main className="flex-grow flex items-center justify-center p-6 text-center">
          <div>
            <h2 className="text-2xl font-bold text-foreground mb-4">{profileId ? 'Perfil no configurado o en construcción' : 'Perfil no encontrado'}</h2>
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
        <title>{profileSEOTitles[profileId] || profileInfo.title} | noworries.gift</title>
        <link rel="canonical" href={canonicalUrl} />
        <meta name="description" content={profileDescription} />
        <meta property="og:title" content={`${profileSEOTitles[profileId] || profileInfo.title} | Ideas de Regalo`} />
        <meta property="og:description" content={profileDescription} />
        <meta property="og:url" content={canonicalUrl} />
        <script type="application/ld+json">{JSON.stringify(profileCollectionSchema)}</script>
        {profileFaqSchema && <script type="application/ld+json">{JSON.stringify(profileFaqSchema)}</script>}
      </Helmet>

      <div className="min-h-screen bg-background flex flex-col">
        <Header />

        <div className="bg-card border-b border-border py-5 sm:py-6">
          <div className="max-w-[860px] mx-auto px-6 animate-in slide-in-from-bottom duration-700">
            <Link to="/" className="inline-flex items-center gap-2 text-[13px] text-muted-foreground hover:text-foreground mb-4 transition-colors group">
              <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" /> Volver a la selección
            </Link>
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-6 text-center sm:text-left">
              <div className="w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center bg-muted/5 rounded-full shrink-0 shadow-inner border border-border/50">
                <EmojiText
                  value={profileEmojis[profileId] || currentGift?.emoji || '🎁'}
                  className="text-[40px] sm:text-[48px] leading-none shrink-0 filter drop-shadow-md"
                  ariaLabel={pageTitle}
                />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1 justify-center sm:justify-start">
                  <h1 className="text-[22px] sm:text-[28px] font-black text-foreground leading-tight uppercase tracking-tight">{pageTitle}</h1>
                  <span className="text-[9px] font-bold text-[#1B4332] bg-[#1B4332]/10 px-2 py-0.5 rounded-full uppercase tracking-wider">Selección cuidada</span>
                </div>
                {pageSubtitle && (
                  <p className="text-[12px] sm:text-[13px] font-semibold text-muted-foreground/60 uppercase tracking-[0.18em] mb-2">{pageSubtitle}</p>
                )}
                <div className="h-1.5 w-16 bg-primary mb-3 rounded-full mx-auto sm:mx-0" />
                <p className="text-[13px] sm:text-[14px] text-muted-foreground leading-relaxed max-w-[600px] font-medium">{profileInfo.public_description}</p>
                {profileInfo.support_text && (
                  <p className="text-[13px] sm:text-[14px] text-muted-foreground/75 leading-relaxed max-w-[600px] font-normal mt-2">{profileInfo.support_text}</p>
                )}
              </div>
            </div>
          </div>
        </div>

        <main className="flex-grow py-8 sm:py-10 px-4 sm:px-6">
          <div className="max-w-[920px] mx-auto space-y-10 sm:space-y-12">
            {currentGift && (
              <motion.section initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 100, damping: 20 }}>
                <p className="text-[11px] font-black text-muted-foreground/70 uppercase tracking-[0.26em] mb-3 flex items-center justify-center sm:justify-start gap-2">
                  <Tag size={12} /> Recomendación actual
                </p>
                <motion.div layout whileHover={{ y: -4 }} className="bg-card rounded-2xl border border-border shadow-soft overflow-hidden p-4 sm:p-5 md:p-6 transition-all hover:shadow-xl group/card relative">
                  {currentGift.image && (
                    <div className="mb-5 flex justify-center bg-muted/5 rounded-xl p-4 border border-border/50 shadow-inner group-hover/card:bg-muted/10 transition-colors duration-500 overflow-hidden">
                      <motion.img
                        layoutId={`gift-image-${currentGift.id}`}
                        src={getImageUrl(currentGift.image)}
                        alt={currentGift.product_name}
                        className="max-h-[220px] sm:max-h-[240px] w-full object-contain"
                        whileHover={{ scale: 1.05 }}
                        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                        onError={(e) => {
                          if (!e.target.src.includes('placeholder')) {
                            e.target.src = '/images/placeholder.jpg';
                          }
                        }}
                      />
                    </div>
                  )}
                  <div className="flex flex-wrap items-center gap-2 mb-4">
                    {currentGiftBadges.map((badge) => (
                      <span
                        key={badge}
                        className="bg-amber-100 text-amber-700 text-[11px] font-black px-3 py-1 rounded-full uppercase tracking-widest"
                      >
                        {badge}
                      </span>
                    ))}
                  </div>
                  <Link to={getGiftDetailPath(currentGift)} className="text-[21px] sm:text-[26px] font-black text-foreground mb-2 leading-[1.1] text-center sm:text-left tracking-tight hover:text-primary transition-colors block">{currentGift.product_name}</Link>
                  <div className="mb-5 text-center sm:text-left">
                    <div className="text-[24px] sm:text-[26px] font-black" style={{ color: currentGiftPriceColor }}>
                      {getPriceLabel(currentGift.price_range)}
                    </div>
                    <div className="text-[13px] text-muted-foreground font-semibold tracking-wide mt-1">
                      {currentGiftPriceHint}
                    </div>
                  </div>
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
                  <div className="flex flex-col gap-4">
                    <div className="flex flex-col sm:flex-row gap-4">
                    <Link
                      to={getGiftDetailPath(currentGift)}
                      className="flex-1 flex items-center justify-center gap-2 bg-[#1B4332] hover:bg-[#163527] text-white py-1 px-5 rounded-full transition-all shadow-md text-[1rem]"
                    >
                      <span style={{ fontWeight: 700 }}>Ver ficha</span>
                    </Link>
                    <motion.button
                      whileTap={{ scale: 0.98 }}
                      onClick={handleShare}
                      className={`flex-1 flex items-center justify-center gap-2 font-bold py-1 px-5 rounded-full border transition-all text-[1rem] ${copied ? 'bg-white border-green-400 text-green-600' : 'bg-white text-muted-foreground border-[#C8E63A] hover:border-[#A8C420]'}`}
                    >
                      {copied ? (<><Check size={20} /> <span style={{ fontWeight: 800 }}>¡Copiado!</span></>) : (<><Share2 size={20} /> <span style={{ fontWeight: 800 }}>Compartir</span></>)}
                    </motion.button>
                    </div>
                    <p className="text-[12px] text-muted-foreground/75 font-medium leading-relaxed text-center sm:text-left">
                      La compra en Amazon se abre dentro de la ficha, después del análisis y de las recomendaciones relacionadas.
                    </p>
                  </div>
                </motion.div>
              </motion.section>
            )}

            {historyProducts.length > 0 && (
              <section>
                <h2 className="text-[13px] font-black text-muted-foreground uppercase tracking-[0.25em] flex items-center gap-2 mb-1 opacity-70">
                  <Clock size={16} /> Más regalos para este perfil
                </h2>
                <p className="text-[11px] text-muted-foreground/60 mb-6 font-medium">Pocas ideas, bien elegidas</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
                  {historyProducts.map((item, index) => (
                    <div key={item.id} className={`bg-card rounded-2xl border border-border overflow-hidden flex flex-col p-5 shadow-sm hover:shadow-lg transition-all duration-500 hover:-translate-y-1 animate-in slide-in-from-bottom stagger-${(index % 5) + 1}`}>
                      {item.image && (
                        <div className="h-[170px] mb-5 flex items-center justify-center bg-muted/5 rounded-xl border border-border/50">
                          <img
                            src={getImageUrl(item.image)}
                            alt={item.product_name}
                            className="max-h-[135px] w-full object-contain transition-transform duration-700 hover:scale-110"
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
                      <Link to={getGiftDetailPath(item)} onClick={() => window.scrollTo(0, 0)} className="text-[17px] font-black text-foreground mb-2.5 line-clamp-2 leading-[1.18] tracking-tight hover:text-primary transition-colors">{item.product_name}</Link>
                      <p className="text-[13px] sm:text-[14px] text-muted-foreground italic mb-5 line-clamp-3 font-medium opacity-80 leading-[1.7]">&ldquo;{item.justification}&rdquo;</p>
                      <div className="flex items-center justify-between mt-auto pt-5 border-t border-border/50">
                        <span className="text-[15px] sm:text-[16px] font-black" style={{ color: item.priceColor }}>{item.priceCopy}</span>
                        <Link to={getGiftDetailPath(item)} onClick={() => window.scrollTo(0, 0)} className="text-[14px] font-bold flex items-center gap-1 hover:gap-2 transition-all" style={{ color: '#008000' }}>
                          Ver ficha <ExternalLink size={14} />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {styleGuide.profiles?.basicos_utiles && (
              <section className="bg-muted/5 rounded-2xl border border-border/50 p-5 sm:p-6">
                <h2 className="text-[15px] font-black text-foreground mb-2">Si quieres algo fácil de acertar</h2>
                <p className="text-[13px] sm:text-[14px] text-muted-foreground leading-relaxed font-medium mb-3">
                  {styleGuide.profiles.basicos_utiles.public_description}
                </p>
                <Link to={`/perfil/${getProfileSlug('basicos_utiles')}`} className="inline-flex items-center gap-1.5 text-[14px] font-bold transition-all hover:gap-2" style={{ color: '#008000' }}>
                  Ver ideas seguras <ChevronRight size={14} />
                </Link>
              </section>
            )}

            {styleGuide.profiles?.quien_lo_tiene_todo && (
              <section className="bg-muted/5 rounded-2xl border border-border/50 p-5 sm:p-6" style={{ borderColor: 'rgba(123, 45, 38, 0.2)' }}>
                <h2 className="text-[15px] font-black text-foreground mb-2">El clásico «tiene de todo»</h2>
                <p className="text-[13px] sm:text-[14px] text-muted-foreground leading-relaxed font-medium mb-3">
                  {styleGuide.profiles.quien_lo_tiene_todo.public_description}
                </p>
                <Link to={`/perfil/${getProfileSlug('quien_lo_tiene_todo')}`} className="inline-flex items-center gap-1.5 text-[14px] font-bold transition-all hover:gap-2" style={{ color: '#7B2D26' }}>
                  Ver ideas originales <ChevronRight size={14} />
                </Link>
              </section>
            )}

            {relatedProfiles.length > 0 && (
              <section>
                <h2 className="text-[13px] font-black text-muted-foreground uppercase tracking-[0.25em] mb-4 opacity-70">
                  También te puede interesar
                </h2>
                <div className="flex flex-wrap gap-2">
                  {relatedProfiles.map((profile) => (
                    <Link
                      key={profile.id}
                      to={`/perfil/${getProfileSlug(profile.id)}`}
                      className="px-4 py-2 rounded-full border border-[#C8E63A] bg-[#f7f7f2] text-[12px] font-medium hover:bg-[#c8e63a] transition-colors"
                      style={{ fontFamily: "'Montserrat', system-ui, -apple-system, sans-serif" }}
                    >
                      {profile.title}
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {['vidaconsciente', 'deportistas'].includes(profileId) && (
              <section className="bg-muted/5 rounded-2xl border border-border/50 p-5 sm:p-6">
                <h2 className="text-[15px] font-black text-foreground mb-3">También puede interesarte</h2>
                <div className="space-y-3">
                  {profileId === 'vidaconsciente' && (
                    <>
                      <Link to="/perfil/mama" className="block p-3 rounded-xl bg-card border border-border hover:shadow-md transition-all">
                        <p className="text-[14px] font-bold text-foreground">Si buscas regalos para mamá</p>
                        <p className="text-[12px] text-muted-foreground font-medium">Los regalos de bienestar son de los más buscados para madres.</p>
                      </Link>
                      <Link to="/perfil/mejor_amigo" className="block p-3 rounded-xl bg-card border border-border hover:shadow-md transition-all">
                        <p className="text-[14px] font-bold text-foreground">Si buscas regalos para tu mejor amigo/a</p>
                        <p className="text-[12px] text-muted-foreground font-medium">El autocuidado es un regalo muy habitual entre amigas.</p>
                      </Link>
                      <Link to="/perfil/sin-ocasion-especial" className="block p-3 rounded-xl bg-card border border-border hover:shadow-md transition-all">
                        <p className="text-[14px] font-bold text-foreground">Si buscas un detalle sin más</p>
                        <p className="text-[12px] text-muted-foreground font-medium">Muchos productos de bienestar son perfectos como detalle sin ocasión.</p>
                      </Link>
                    </>
                  )}
                  {profileId === 'deportistas' && (
                    <>
                      <Link to={`/perfil/${getProfileSlug('vidaconsciente')}`} className="block p-3 rounded-xl bg-card border border-border hover:shadow-md transition-all">
                        <p className="text-[14px] font-bold text-foreground">Si buscas regalos de bienestar y autocuidado</p>
                        <p className="text-[12px] text-muted-foreground font-medium">Wellness, cuidado personal y pequeños lujos cotidianos.</p>
                      </Link>
                      <Link to="/perfil/papa" className="block p-3 rounded-xl bg-card border border-border hover:shadow-md transition-all">
                        <p className="text-[14px] font-bold text-foreground">Si buscas regalos para papá</p>
                        <p className="text-[12px] text-muted-foreground font-medium">Ideas prácticas, herramientas y caprichos de calidad.</p>
                      </Link>
                      <Link to="/perfil/viajeros" className="block p-3 rounded-xl bg-card border border-border hover:shadow-md transition-all">
                        <p className="text-[14px] font-bold text-foreground">Si buscas regalos para gente viajera</p>
                        <p className="text-[12px] text-muted-foreground font-medium">Accesorios para viajar mejor y más organizado.</p>
                      </Link>
                    </>
                  )}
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

export default ProfilePage;
