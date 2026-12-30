import { useEffect, useMemo, useState } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ArrowLeft, Clock, Share2, Check, ExternalLink, Home } from 'lucide-react';

import EmojiText from '@/components/EmojiText';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import styleGuide from '@/config/style-guide-data.js';
import { useGifts } from '@/hooks/useGifts';
import { getImageUrl } from '../utils/getImageUrl';
import { DEPLOYMENT_CONFIG } from '../../app-config.js';
import { AMAZON_CONFIG } from '@/config';
import {
  getPriceColor,
  getPriceLabel,
  getProfileGiftCollections,
  getProfileIdFromGiftId,
  getProfileSlug,
  getProfileIdFromSlug,
  profileDisplayLabels,
  relatedProfilesMap,
  profileSEOTitles,
  profileMetaDescriptions,
  profileFAQ,
  profileEmojis,
  normalizePriceRange,
  getPriceRank,
} from '@/lib/profiles';
import { buildProductPath, buildProfilePath } from '@/lib/seo-routes';
import { MemoGiftCard } from '@/components/GiftCard';
import { getProfilePilotContent } from '@/lib/profilePilotContent';
import { trackProfileViewed } from '@/lib/consented-analytics';

const PRICE_COPY = AMAZON_CONFIG.SITE_VARIANT === 'en'
  ? {
      under15: 'Under $15',
      '15-35': '$15–$35',
      '35-70': '$35–$70',
      '70-150': '$70–$150',
    }
  : {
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
  const isEnglish = AMAZON_CONFIG.SITE_VARIANT === 'en';
  if (normalized === 'under15' || normalized === 'under-15') return isEnglish ? 'Under $15' : 'Menos de 15 €';
  if (!normalized) return '';
  if (isEnglish) return `$${normalized.replace('-', '–')}`;
  return `${normalized} €`;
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
  const legacyProfileSlugMap = {
    'regalos-autocuidado': 'vidaconsciente',
    'sin-ocasion-especial': 'detalle',
    detalle: 'detalle',
    solo_porque_si: 'detalle',
    'nueva-etapa': 'nueva_etapa',
    despedida: 'nueva_etapa',
    'nuevo-trabajo': 'nueva_etapa',
    manitas: 'papa',
    'para-manitas': 'papa',
    'para-lectores': 'creativos',
    'para-ecologistas': 'vidaconsciente',
    'amantes-de-los-animales': 'mascotas',
    'gente-casera': 'basicos_utiles',
    'basicos-utiles': 'basicos_utiles',
  };
  const profileId = getProfileIdFromSlug(slug) || legacyProfileSlugMap[slug] || slug;
	const pilotContent = getProfilePilotContent(slug);
	const [budgetRange, setBudgetRange] = useState('all');
  const [searchParams] = useSearchParams();
  const selectedId = searchParams.get('id');
  const [copied, setCopied] = useState(false);

  const { gifts: giftsData } = useGifts();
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

    return combined
      .map((gift) => ({
        ...gift,
        priceLabel: getPriceLabel(gift.price_range),
        priceCopy: PRICE_COPY[gift.price_range] || gift.price_range,
        priceColor: getPriceColor(gift.price_range),
      }))
      .sort((a, b) => (b.__sourceIndex || 0) - (a.__sourceIndex || 0));
  }, [currentGift, displaced, primary]);

  const curatedAlternatives = useMemo(() => historyProducts.slice(0, 3), [historyProducts]);
  const remainingIdeasCount = Math.max(0, historyProducts.length - curatedAlternatives.length);

  const relatedProfiles = useMemo(() => {
    const ids = relatedProfilesMap[profileId];
    if (!ids) return [];

    return ids
      .map((id) => ({
        id,
        title: profileDisplayLabels[id] || styleGuide.profiles[id]?.title || id,
      }))
      .filter((profile) => styleGuide.profiles[profile.id]);
  }, [profileId]);

  const faqItems = useMemo(() => profileFAQ[profileId] || [], [profileId]);

  const isQuickPick = profileId === 'basicos_utiles';
  const isToughPick = profileId === 'quien_lo_tiene_todo';
  const pageTitle = pilotContent?.heading || (isQuickPick ? 'El detalle funcional' : isToughPick ? '¿Ya tiene de todo?' : profileInfo?.title);
  const pageSubtitle = isQuickPick ? 'Ideas que resuelven y muestran atención' : isToughPick ? 'El reto de regalar a quien parece tenerlo todo' : null;
  const profileAudience = getProfileAudienceText(profileInfo?.title || pageTitle);
  const canonicalPath = pilotContent?.canonicalPath || `/perfil/${getProfileSlug(profileId)}`;
  const canonicalUrl = `${DEPLOYMENT_CONFIG.CANONICAL_DOMAIN}${canonicalPath}`;
  const getGiftDetailPath = (gift) => buildProductPath(gift?.asin) || `/perfil/${getProfileSlug(profileId)}?id=${gift?.id}`;
  const profileDescription = pilotContent?.metaDescription || profileMetaDescriptions[profileId] || profileInfo.public_description;

  useEffect(() => {
    if (!profileInfo) return;
    trackProfileViewed({
      profileId,
      profileName: profileDisplayLabels[profileId] || profileInfo.title || profileId,
      source: 'profile_page',
    });
  }, [profileId, profileInfo]);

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
      <div className="min-h-screen bg-[#F5F5F4] flex flex-col">
        <Header />
        <main className="flex-grow flex items-center justify-center p-6 text-center">
          <div>
            <h2 className="text-2xl font-bold text-[#1C1917] mb-4">{profileId ? 'Perfil no configurado o en construcción' : 'Perfil no encontrado'}</h2>
            <Link to="/" className="text-[#7C2D12] hover:underline flex items-center justify-center gap-2 font-bold transition-all">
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
        <title>{pilotContent?.metaTitle || `${profileSEOTitles[profileId] || profileInfo.title} | noworries.gift`}</title>
        <link rel="canonical" href={canonicalUrl} />
        <meta name="description" content={profileDescription} />
        <meta property="og:title" content={pilotContent?.metaTitle || `${profileSEOTitles[profileId] || profileInfo.title} | noworries.gift`} />
        <meta property="og:description" content={profileDescription} />
        <meta property="og:url" content={canonicalUrl} />
        <script type="application/ld+json">{JSON.stringify(profileCollectionSchema)}</script>
        {profileFaqSchema && <script type="application/ld+json">{JSON.stringify(profileFaqSchema)}</script>}
      </Helmet>

      <div className="min-h-screen bg-[#F5F5F4] flex flex-col overflow-x-hidden">
        <Header />

        <main className="flex-grow py-12 px-6">
          <div className="max-w-[1100px] mx-auto space-y-10">
            <section className="rounded-[32px] border border-[#E7E5E4] bg-white shadow-sm overflow-hidden">
              <div className="bg-[linear-gradient(135deg,#fffdf7_0%,#ffffff_55%,#f7f4ea_100%)] px-8 py-8 sm:px-10 sm:py-10 lg:px-12">
                <div className="flex items-center gap-3 mb-6">
                  <Link to="/" className="inline-flex items-center gap-2 text-[13px] text-[#78716C] hover:text-[#1C1917] transition-colors uppercase tracking-widest font-bold">
                    <ArrowLeft size={14} /> Volver a la selección
                  </Link>
                  <Link
                    to="/"
                    aria-label="Ir a inicio"
                    className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-[#E7E5E4] bg-white hover:bg-[#FAFAF9] text-[#78716C] hover:text-[#1C1917] transition-colors"
                  >
                    <Home size={16} />
                  </Link>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-[auto,1fr] gap-6 lg:gap-8 items-start">
                  <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-[28px] border border-[#E7E5E4] bg-[#FAFAF9] shadow-inner flex items-center justify-center shrink-0">
                    <EmojiText
                      value={profileEmojis[profileId] || currentGift?.emoji || '🎁'}
                      className="text-[50px] sm:text-[58px] leading-none shrink-0"
                      ariaLabel={pageTitle}
                    />
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="bg-amber-100 text-amber-700 text-[11px] font-black px-3 py-1 rounded-full uppercase tracking-widest">
                          Perfil editorial
                        </span>
                        {pageSubtitle && (
                          <span className="text-[11px] font-black text-[#78716C] uppercase tracking-[0.18em]">
                            {pageSubtitle}
                          </span>
                        )}
                      </div>

                      <h1 className="text-[34px] sm:text-[42px] font-black text-[#1C1917] leading-tight tracking-tight ${pilotContent ? '' : 'uppercase'}">
                        {pageTitle}
                      </h1>
                    </div>

                    <p className="text-[16px] text-[#57534E] leading-loose max-w-[760px] font-medium">
                      {pilotContent ? pilotContent.introParagraphs.map((paragraph) => (<span key={paragraph} className="mb-4 block last:mb-0">{paragraph}</span>)) : profileInfo.public_description}
                    </p>

                    {!pilotContent && profileInfo.support_text && (
                      <p className="text-[15px] text-[#78716C] leading-loose max-w-[760px]">
                        {profileInfo.support_text}
                      </p>
                    )}

                    <div className="flex flex-wrap gap-3 pt-1">
                      <span className="inline-flex items-center rounded-full border border-[#E7E5E4] bg-[#FAFAF9] px-4 py-2 text-[12px] font-bold uppercase tracking-wide text-[#78716C]">
                        {pilotContent ? 'Ideas por presupuesto' : 'Recomendación principal + alternativas curadas'}
                      </span>
                      {relatedProfiles.length > 0 && (
                        <span className="inline-flex items-center rounded-full border border-[#E7E5E4] bg-[#FAFAF9] px-4 py-2 text-[12px] font-bold uppercase tracking-wide text-[#78716C]">
                          {relatedProfiles.length} perfiles relacionados
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </section>

                        {pilotContent && (
                <section aria-label="Ideas por presupuesto" className="space-y-6">
                    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filtrar por presupuesto">
                        <span className="text-sm font-bold text-[#57534E] mr-1">Presupuesto:</span>
                        {[['all', 'Todos'], ['under15', 'Menos de 15 €'], ['15-35', '15–35 €'], ['35-70', '35–70 €'], ['70-150', '70–150 €'], ['over150', 'Más de 150 €']].map(([value, label]) => (
                            <button key={value} type="button" onClick={() => setBudgetRange(value)} aria-pressed={budgetRange === value} className={`px-4 py-2 rounded-full text-sm font-bold border transition-colors ${budgetRange === value ? 'bg-[#1C1917] text-white border-[#1C1917]' : 'bg-white text-[#57534E] border-[#E7E5E4] hover:border-[#1C1917]'}`}>{label}</button>
                        ))}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[...primary, ...displaced].filter((gift) => budgetRange === 'all' || normalizePriceRange(gift.price_range) === budgetRange).sort((a, b) => getPriceRank(normalizePriceRange(a.price_range)) - getPriceRank(normalizePriceRange(b.price_range))).map((gift) => (
                            <MemoGiftCard key={gift.id} gift={gift} />
                        ))}
                    </div>
                    {budgetRange !== 'all' && [...primary, ...displaced].every((gift) => normalizePriceRange(gift.price_range) !== budgetRange) && (
                        <p className="text-[#57534E]">En esta franja no hay ideas ahora mismo. Prueba con otro presupuesto.</p>
                    )}
                    <nav aria-label="Perfiles cercanos" className="pt-6 border-t border-[#E7E5E4]">
                        <h2 className="text-xl font-extrabold text-[#1C1917]">¿Buscas para otra persona?</h2>
                        <ul className="flex flex-wrap gap-3 mt-4">
                            {pilotContent.relatedLinks.map((link) => (
                                <li key={link.href}>
                                    <Link to={link.href} className="inline-flex px-5 py-2.5 rounded-full bg-white border border-[#E7E5E4] font-bold text-[#1C1917] hover:border-[#1C1917] transition-colors">{link.label}</Link>
                                </li>
                            ))}
                        </ul>
                    </nav>
                </section>
            )}

	{!pilotContent && currentGift && (
              <section className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:items-start">
                <div className="bg-white rounded-3xl shadow-xl p-8 sm:p-10 flex items-center justify-center min-h-[300px] sm:min-h-[400px] border border-[#E7E5E4]">
                  {currentGift.image && (
                    <img
                      src={getImageUrl(currentGift.image)}
                      alt={currentGift.product_name}
                      className="max-h-full max-w-full object-contain"
                      width="400"
                      height="400"
                      loading="lazy"
                      onError={(e) => {
                        if (!e.target.src.includes('placeholder')) {
                          e.target.src = '/images/placeholder.jpg';
                        }
                      }}
                    />
                  )}
                </div>

                <div className="space-y-8">
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="bg-[#E7F7E7] text-[#166534] text-[11px] font-black px-3 py-1 rounded-full uppercase tracking-widest">
                        Selección principal
                      </span>
                      {currentGiftBadges.map((badge) => (
                        <span
                          key={badge}
                          className="bg-amber-100 text-amber-700 text-[11px] font-black px-3 py-1 rounded-full uppercase tracking-widest"
                        >
                          {badge}
                        </span>
                      ))}
                    </div>

                    <Link to={getGiftDetailPath(currentGift)} className="block text-[32px] sm:text-[38px] font-black text-[#1C1917] leading-tight tracking-tight hover:text-[#44403C] transition-colors">
                      {currentGift.product_name}
                    </Link>

                    <div className="flex flex-col gap-1.5">
                      <div className="text-[28px] font-black" style={{ color: currentGiftPriceColor }}>
                        {getPriceLabel(currentGift.price_range)}
                      </div>
                      <div className="text-[14px] text-[#A8A29E] font-semibold tracking-wide">
                        {currentGiftPriceHint}
                      </div>
                    </div>
                  </div>

                  <div className="bg-amber-50 rounded-3xl p-8 sm:p-10 border border-amber-100 relative shadow-inner">
                    <div className="relative z-10">
                      <h2 className="text-[13px] font-black text-amber-900 uppercase tracking-[0.2em] mb-4">
                        Por qué la hemos puesto arriba
                      </h2>
                      <p className="text-[19px] text-amber-900 italic leading-relaxed font-serif">
                        {currentGift.justification}
                      </p>
                    </div>
                  </div>

                  <div className="bg-white rounded-3xl p-8 border border-[#E7E5E4] shadow-sm">
                    <h2 className="text-[13px] font-black text-[#78716C] uppercase tracking-[0.2em] mb-4">
                      Por qué conviene
                    </h2>
                    <p className="text-[15px] text-[#57534E] leading-loose font-medium">
                      {currentGift.why_it_works}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Link
                      to={getGiftDetailPath(currentGift)}
                      className="flex items-center justify-center gap-2 bg-[#1C1917] hover:bg-[#F59E0B] text-white py-4 px-5 rounded-2xl transition-all shadow-lg text-[16px] font-bold"
                    >
                      Ver ficha completa
                    </Link>
                    <button
                      type="button"
                      onClick={handleShare}
                      className={`flex items-center justify-center gap-2 py-4 px-5 rounded-2xl border transition-all text-[16px] font-bold ${copied ? 'bg-white border-green-400 text-green-600' : 'bg-white text-[#57534E] border-[#E7E5E4] hover:border-[#D6D3D1] hover:text-[#1C1917]'}`}
                    >
                      {copied ? (<><Check size={18} /> ¡Copiado!</>) : (<><Share2 size={18} /> Compartir perfil</>)}
                    </button>
                  </div>

                  <p className="text-[13px] text-[#78716C] leading-relaxed font-medium">
                    Esta página sirve para orientarte y comparar. La salida a Amazon solo aparece dentro de cada ficha, después del análisis del producto.
                  </p>
                </div>
              </section>
            )}

            {relatedProfiles.length > 0 && (
              <section className="bg-white rounded-3xl p-8 sm:p-10 border border-[#E7E5E4] shadow-sm">
                <h2 className="text-[13px] font-black text-[#78716C] uppercase tracking-[0.2em] mb-3">
                  También puede interesarte
                </h2>
                <p className="text-[15px] text-[#57534E] leading-loose font-medium mb-5 max-w-[760px]">
                  Si {profileAudience ? `este universo para ${profileAudience}` : 'este perfil'} no encaja del todo, estos caminos cercanos te ayudan a seguir explorando sin volver al inicio.
                </p>
                <div className="flex flex-wrap gap-3">
                  {relatedProfiles.map((profile) => (
                    <Link
                      key={profile.id}
                      to={buildProfilePath(profile.id)}
                      className="inline-flex items-center rounded-full border border-[#E7E5E4] bg-[#FAFAF9] px-4 py-2 text-[13px] font-semibold text-[#44403C] shadow-[0_1px_0_rgba(28,25,23,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#FCD34D] hover:bg-[#FFF7ED] hover:text-[#9A3412]"
                    >
                      {profile.title}
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {!pilotContent && curatedAlternatives.length > 0 && (
              <section className="space-y-5">
                <div>
                  <h2 className="text-[13px] font-black text-[#78716C] uppercase tracking-[0.25em] flex items-center gap-2 mb-2">
                    <Clock size={16} /> Otras ideas en esta línea
                  </h2>
                  <p className="text-[14px] text-[#78716C] leading-relaxed font-medium max-w-[760px]">
                    Selección breve para comparar sin convertir esta página en un archivo de catálogo.
                    {remainingIdeasCount > 0 ? ` ${remainingIdeasCount} ideas más siguen accesibles desde búsqueda y navegación interna.` : ''}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {curatedAlternatives.map((item) => (
                    <article key={item.id} className="bg-white rounded-3xl border border-[#E7E5E4] overflow-hidden flex flex-col p-5 shadow-sm transition-transform duration-200 hover:-translate-y-1 hover:shadow-lg">
                      {item.image && (
                        <div className="h-[180px] mb-5 flex items-center justify-center bg-[#FAFAF9] rounded-2xl border border-[#E7E5E4] p-4">
                          <img
                            src={getImageUrl(item.image)}
                            alt={item.product_name}
                            className="max-h-[140px] w-full object-contain"
                            width="300"
                            height="300"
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

                      <Link to={getGiftDetailPath(item)} className="block text-[18px] font-black text-[#1C1917] mb-3 leading-[1.2] tracking-tight hover:text-[#44403C] transition-colors">
                        {item.product_name}
                      </Link>

                      <p className="text-[14px] text-[#57534E] italic mb-5 line-clamp-4 font-medium leading-[1.7]">
                        &ldquo;{item.justification}&rdquo;
                      </p>

                      <div className="flex items-center justify-between mt-auto pt-4 border-t border-[#E7E5E4]">
                        <span className="text-[15px] font-black" style={{ color: item.priceColor }}>{item.priceCopy}</span>
                        <Link to={getGiftDetailPath(item)} className="text-[14px] font-bold flex items-center gap-1 text-[#7C2D12] hover:gap-2 transition-all">
                          Ver ficha <ExternalLink size={14} />
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )}

            {faqItems.length > 0 && (
              <section className="bg-white rounded-3xl p-8 sm:p-10 border border-[#E7E5E4] shadow-sm">
                <h2 className="text-[13px] font-black text-[#78716C] uppercase tracking-[0.25em] mb-5">
                  Preguntas frecuentes
                </h2>
                <div className="space-y-3">
                  {faqItems.map((faq, idx) => (
                    <details key={idx} className="rounded-2xl border border-[#E7E5E4] bg-[#FAFAF9] overflow-hidden group">
                      <summary className="cursor-pointer px-5 py-4 text-[15px] font-bold text-[#1C1917] hover:bg-white transition-colors list-none flex items-center justify-between">
                        {faq.q}
                      </summary>
                      <div className="px-5 pb-5 pt-1">
                        <p className="text-[14px] text-[#57534E] leading-loose font-medium">{faq.a}</p>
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
