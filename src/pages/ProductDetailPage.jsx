/* eslint-disable no-unused-vars, react-hooks/set-state-in-effect, react-hooks/preserve-manual-memoization */
import { useEffect, useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ArrowLeft, ShieldCheck, Truck, Quote, Home } from 'lucide-react';
import AmazonMarkIcon from '@/components/AmazonMarkIcon';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useGifts } from '@/hooks/useGifts';
import { getGiftDetailByAsin } from '@/data/market-gifts';
import { getGiftSeoByAsin } from '@/lib/giftSeo';
import styleGuide from '@/config/style-guide-data.js';
import { getImageUrl } from '../utils/getImageUrl';
import { DEPLOYMENT_CONFIG } from '../../app-config.js';
import { getPriceColor, getPriceLabel, getPriceRank, getProfileIdFromGiftId, getProfileSlug, normalizePriceRange } from '@/lib/profiles';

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
    aire_libre: 'Aire libre',
    ambiente: 'Para crear ambiente',
    amigos: 'Quedada con amigos',
    animacion: 'Para animar',
    aniversario: 'Aniversario',
    armario: 'Armario y orden',
    autocuidado: 'Autocuidado',
    autonomia: 'Autonomía',
    aventura: 'Aventura',
    bienestar: 'Para bienestar diario',
    bricolaje: 'Bricolaje',
    calma: 'Calma y relax',
    casa: 'Para casa',
    celebracion: 'Celebración',
    compartir: 'Para compartir',
    coche: 'En el coche',
    cocina: 'En la cocina',
    confort: 'Para más confort',
    creacion: 'Creación',
    cuidado: 'Cuidado',
    cumpleanos: 'Cumpleaños',
    deporte: 'Deporte',
    desarrollo: 'Desarrollo',
    descanso: 'Para descansar mejor',
    despedida: 'Despedida',
    detalle: 'Detalle fácil de encajar',
    entreno: 'Entreno',
    entretenimiento: 'Entretenimiento',
    equipaje: 'En el equipaje',
    escapada: 'Escapada',
    escritorio: 'Para escritorio',
    familia: 'En familia',
    fiesta: 'Fiesta',
    invierno: 'Invierno',
    jardin: 'Jardín',
    juego: 'Juego',
    lectura: 'Para ratos de lectura',
    mochila: 'En la mochila',
    movil: 'Con el móvil',
    movilidad: 'Para llevar encima',
    movimiento: 'Movimiento',
    musica: 'Música',
    noche: 'Noche',
    oficina: 'En la oficina',
    parque: 'Al parque',
    paseo: 'Paseo',
    quedada: 'Quedada',
    recuerdo: 'Recuerdo',
    recuerdos: 'Recuerdos',
    recuperacion: 'Recuperación',
    reto: 'Reto',
    revision: 'Revisión',
    ruta: 'Ruta',
    rutina: 'Rutina',
    salida: 'Salida',
    seguridad: 'Seguridad',
    senderismo: 'Senderismo',
    setup: 'Para mejorar el setup',
    trabajo: 'Para trabajo diario',
    tv: 'En el sofá',
    uso_diario: 'Uso diario',
    viajar: 'Para viajar',
    viaje: 'Viaje',
    videollamada: 'Para videollamadas',
};

const EDITORIAL_SLOT_LABELS = {
    apuesta_segura: 'Fácil de acertar',
    con_personalidad: 'Con personalidad',
    practico: 'Muy útil',
    premium: 'Sensación premium',
    sorpresa: 'Efecto sorpresa',
    valor_percibido: 'Alta percepción de regalo',
};

function getProfileAudienceText(profileTitle = '') {
    const value = String(profileTitle || '').trim();

    if (!value) return '';

    return value
        .replace(/^regalos?\s+para\s+/i, '')
        .replace(/^para\s+/i, '')
        .trim()
        .toLowerCase();
}

function getPrimaryTerms(product) {
    const terms = Array.isArray(product?.searchTerms)
        ? product.searchTerms
        : String(product?.searchTerms || '').split(/[;,]/);

    return [...new Set(
        terms
            .map((term) => String(term || '').trim().toLowerCase())
            .filter(Boolean)
    )];
}

function getProductBadges(product) {
    if (!product) return [];

    const giftType = String(product?.classification?.gift_type || '').trim().toLowerCase();
    const useContext = Array.isArray(product?.classification?.use_contexts)
        ? String(product.classification.use_contexts[0] || '').trim().toLowerCase()
        : '';
    const editorialSlot = String(product?.derived?.editorial_slot || '').trim().toLowerCase();

    return [
        GIFT_TYPE_LABELS[giftType] || '',
        USE_CONTEXT_LABELS[useContext] || '',
        EDITORIAL_SLOT_LABELS[editorialSlot] || '',
    ].filter(Boolean).slice(0, 3);
}

function getPriceRangeHint(range) {
    const normalized = String(range || '').trim().toLowerCase();

    if (normalized === 'under-15' || normalized === 'under15') return 'Menos de 15 €';

    return normalized ? `${normalized} €` : '';
}

function ProductDetailPage() {
    const { asin } = useParams();
    const canonicalUrl = `${DEPLOYMENT_CONFIG.CANONICAL_DOMAIN}/producto/${asin}`;
    const { gifts: giftsData, isLoading: giftsLoading } = useGifts();
    const [detailGift, setDetailGift] = useState(null);
    const [detailLoading, setDetailLoading] = useState(Boolean(asin));
    const [seo, setSeo] = useState(null);

    useEffect(() => {
        if (!asin) {
            setDetailGift(null);
            setDetailLoading(false);
            return undefined;
        }

        let active = true;
        setDetailLoading(true);

        getGiftDetailByAsin(asin)
            .then((gift) => {
                if (active) {
                    setDetailGift(gift);
                }
            })
            .catch(() => {
                if (active) {
                    setDetailGift(null);
                }
            })
            .finally(() => {
                if (active) {
                    setDetailLoading(false);
                }
            });

        return () => {
            active = false;
        };
    }, [asin]);

    useEffect(() => {
        let active = true;
        setSeo(null);

        getGiftSeoByAsin(asin).then((entry) => {
            if (active) {
                setSeo(entry);
            }
        });

        return () => {
            active = false;
        };
    }, [asin]);

    const product = useMemo(() => {
        const baseGift = giftsData.find((item) => item.asin === asin);

        if (!baseGift) return null;
        if (!detailGift) return baseGift;

        return {
            ...baseGift,
            ...detailGift,
        };
    }, [asin, detailGift, giftsData]);

    const profileId = product ? getProfileIdFromGiftId(product.id) : null;
    const profile = profileId ? styleGuide.profiles[profileId] : null;
    const productDescription = product ? `${product.justification || ''} ${product.why_it_works || ''}`.trim() : '';
    // Metadatos SEO generados (src/data/gift-seo.json); sin ellos, se mantiene el comportamiento anterior.
    // Con título SEO no se añade sufijo: ya ocupa hasta 60 caracteres. Para añadirlo, concaténalo aquí.
    const metaTitle = seo?.meta_title || `${product?.product_name || ''} | noworries.gift`;
    const metaDescription = seo?.meta_description || productDescription;
    const ogTitle = seo?.meta_title || `${product?.product_name || ''} | Recomendación`;
    const schemaDescription = seo?.summary || productDescription;
    const faq = Array.isArray(seo?.faq) ? seo.faq.filter((item) => item?.question && item?.answer) : [];
    const profilePath = profileId ? `/perfil/${getProfileSlug(profileId)}` : '/';
    const productBadges = useMemo(
        () => getProductBadges(product),
        [product]
    );
    const keywords = useMemo(
        () => (product ? getPrimaryTerms(product).slice(0, 6) : []),
        [product]
    );
    const priceColor = product ? getPriceColor(product.price_range) : '#15803D';
    const priceRangeHint = product ? getPriceRangeHint(product.price_range) : '';
    const relatedGifts = useMemo(() => {
        if (!product || !profileId) return [];

        return giftsData
            .map((gift, index) => ({
                gift,
                index,
                priceRank: getPriceRank(normalizePriceRange(gift.price_range)),
            }))
            .filter(({ gift }) => (
                gift.asin
                && gift.asin !== product.asin
                && getProfileIdFromGiftId(gift.id) === profileId
            ))
            .sort((a, b) => (a.priceRank - b.priceRank) || (b.index - a.index))
            .slice(0, 3)
            .map(({ gift }) => gift);
    }, [giftsData, product, profileId]);
    const profileAudience = profile ? getProfileAudienceText(profile.title) : '';
    const productSchema = product ? {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: product.product_name,
        sku: product.asin,
        description: schemaDescription,
        url: canonicalUrl,
        image: product.image ? getImageUrl(product.image) : undefined,
        category: profile?.title,
        keywords: Array.isArray(product.searchTerms) ? product.searchTerms.join(', ') : undefined,
    } : null;
    const breadcrumbSchema = product ? {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
            {
                '@type': 'ListItem',
                position: 1,
                name: 'Inicio',
                item: DEPLOYMENT_CONFIG.CANONICAL_DOMAIN,
            },
            ...(profile ? [{
                '@type': 'ListItem',
                position: 2,
                name: profile.title,
                item: `${DEPLOYMENT_CONFIG.CANONICAL_DOMAIN}${profilePath}`,
            }] : []),
            {
                '@type': 'ListItem',
                position: profile ? 3 : 2,
                name: product.product_name,
                item: canonicalUrl,
            },
        ],
    } : null;

    if (giftsLoading) {
        return (
            <div className="min-h-screen bg-[#F5F5F4] flex flex-col">
                <Header />
                <main className="flex-grow py-12 px-6">
                    <div className="max-w-[1100px] mx-auto animate-pulse space-y-8">
                        <div className="h-6 bg-gray-200 rounded w-1/4" />
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
                            <div className="h-96 bg-gray-200 rounded-3xl" />
                            <div className="space-y-6">
                                <div className="h-8 bg-gray-200 rounded w-3/4" />
                                <div className="h-4 bg-gray-200 rounded w-1/2" />
                                <div className="h-32 bg-gray-200 rounded-3xl" />
                                <div className="h-20 bg-gray-200 rounded-3xl" />
                            </div>
                        </div>
                    </div>
                </main>
                <Footer />
            </div>
        );
    }

    if (!product) {
        return (
            <div className="min-h-screen bg-[#F5F5F4] flex flex-col">
                <Header />
                <main className="flex-grow flex items-center justify-center p-6 text-center">
                    <div>
                        <h2 className="text-2xl font-bold text-[#1C1917] mb-4">Producto no encontrado</h2>
                        <Link to="/" className="text-blue-600 hover:underline flex items-center justify-center gap-2">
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
                <title>{metaTitle}</title>
                <meta name="description" content={metaDescription} />
                <link rel="canonical" href={canonicalUrl} />
                <meta property="og:title" content={ogTitle} />
                <meta property="og:description" content={metaDescription} />
                <meta property="og:url" content={canonicalUrl} />
                {product.image && <meta property="og:image" content={getImageUrl(product.image)} />}
                <meta name="twitter:card" content="summary_large_image" />
                <script type="application/ld+json">{JSON.stringify(productSchema)}</script>
                <script type="application/ld+json">{JSON.stringify(breadcrumbSchema)}</script>
            </Helmet>

            <div className="min-h-screen bg-[#F5F5F4] flex flex-col overflow-x-hidden">
                <Header />

                <main className="flex-grow py-12 px-6">
                    <div className="max-w-[1100px] mx-auto">
                        {profile && (
                            <div className="flex items-center gap-3 mb-12">
                                <Link
                                    to="/"
                                    aria-label="Ir al inicio"
                                    className="inline-flex items-center gap-2 whitespace-nowrap text-[13px] sm:text-[14px] text-[#78716C] hover:text-[#1C1917] transition-colors uppercase tracking-widest font-bold"
                                >
                                    <ArrowLeft size={16} /> Inicio
                                </Link>
                            </div>
                        )}

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:items-start">
                            {/* Name + Price (first on mobile, right column on desktop) */}
                            <div className="lg:col-start-2">
                                <div className="space-y-4">
                                    {productBadges.length > 0 && (
                                        <div className="flex flex-wrap items-center gap-3">
                                            {productBadges.map((badge) => (
                                                <span
                                                    key={badge}
                                                    className="bg-amber-100 text-amber-700 text-[11px] font-black px-3 py-1 rounded-full uppercase tracking-widest"
                                                >
                                                    {badge}
                                                </span>
                                            ))}
                                        </div>
                                    )}

                                    <h1 className="text-[30px] sm:text-[34px] font-black text-[#1C1917] leading-tight tracking-tight">
                                        {product.product_name}
                                    </h1>

                                    <div className="flex flex-col gap-1.5">
                                        <div className="text-[28px] font-black" style={{ color: priceColor }}>
                                            {getPriceLabel(product.price_range)}
                                        </div>
                                        <div className="text-[14px] text-[#A8A29E] font-semibold tracking-wide">
                                            {priceRangeHint}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Image (second on mobile, left column on desktop) */}
                            <div className="lg:sticky lg:top-[100px]">
                                <a
                                    href={product.affiliate_url_format}
                                    target="_blank"
                                    rel="noopener noreferrer sponsored"
                                    className="block bg-white rounded-3xl shadow-xl p-12 border border-[#E7E5E4] transition-transform duration-200 hover:-translate-y-1 hover:shadow-2xl"
                                    style={{ textDecoration: 'none' }}
                                >
                                    <div className="flex items-center justify-center aspect-square">
                                        <img
                                            src={getImageUrl(product.image)}
                                            alt={product.product_name}
                                            className="max-h-full max-w-full object-contain"
                                            width="500"
                                            height="500"
                                            loading="eager"
                                            decoding="async"
                                        />
                                    </div>
                                </a>
                            </div>

                            {/* Rest of content (third on mobile, right column on desktop) */}
                            <div className="lg:col-start-2 space-y-10">
                                <div className="bg-amber-50 rounded-3xl p-10 border border-amber-100 relative shadow-inner">
                                    <Quote className="absolute top-6 left-6 text-amber-200" size={56} />
                                    <div className="relative z-10">
                                        <h3 className="text-[13px] font-black text-amber-900 uppercase tracking-[0.2em] mb-4">
                                            Análisis NoWorries
                                        </h3>
                                        <p className="text-[20px] text-amber-900 italic leading-relaxed font-serif">
                                            {(detailLoading || !product.justification) ? 'Cargando análisis...' : product.justification}
                                        </p>

                                        {keywords.length > 0 && (
                                            <div className="mt-6">
                                                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-amber-700/70 mb-2">
                                                    Palabras clave
                                                </p>
                                                <div className="flex flex-wrap gap-2">
                                                    {keywords.map((term) => (
                                                        <span
                                                            key={term}
                                                            className="inline-flex items-center rounded-full border border-amber-200 bg-white/70 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-amber-900"
                                                        >
                                                            {term}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="bg-white rounded-3xl p-10 border border-[#E7E5E4] shadow-sm">
                                    <h3 className="text-[13px] font-black text-[#78716C] uppercase tracking-[0.2em] mb-4">
                                        Por qué conviene
                                    </h3>
                                    <p className="text-[16px] text-[#57534E] leading-loose font-medium">
                                        {(detailLoading || !product.why_it_works) ? 'Cargando explicación...' : product.why_it_works}
                                    </p>
                                </div>

                                {faq.length > 0 && (
                                    <section className="bg-white rounded-3xl p-10 border border-[#E7E5E4] shadow-sm" aria-labelledby="faq-heading">
                                        <h3 id="faq-heading" className="text-[13px] font-black text-[#78716C] uppercase tracking-[0.2em] mb-6">
                                            Preguntas frecuentes
                                        </h3>
                                        <dl className="space-y-6">
                                            {faq.map((item) => (
                                                <div key={item.question}>
                                                    <dt className="text-[16px] font-bold text-[#1C1917] mb-2">{item.question}</dt>
                                                    <dd className="text-[16px] text-[#57534E] leading-loose font-medium">{item.answer}</dd>
                                                </div>
                                            ))}
                                        </dl>
                                    </section>
                                )}

                                <div className="space-y-8 py-4">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                                        <div className="flex items-center gap-4 group">
                                            <div className="w-12 h-12 rounded-2xl bg-white shadow-md border border-[#F5F5F4] flex items-center justify-center group-hover:bg-green-50 group-hover:border-green-100 transition-colors">
                                                <Truck className="text-[#15803D]" size={24} />
                                            </div>
                                            <div className="text-[13px] font-bold text-[#1C1917] uppercase tracking-wider">
                                                Envío Rápido <span className="block text-[11px] text-[#A8A29E] font-medium tracking-normal mt-1 italic">Gestionado por Amazon</span>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-4 group">
                                            <div className="w-12 h-12 rounded-2xl bg-white shadow-md border border-[#F5F5F4] flex items-center justify-center group-hover:bg-blue-50 group-hover:border-blue-100 transition-colors">
                                                <ShieldCheck className="text-blue-600" size={24} />
                                            </div>
                                            <div className="text-[13px] font-bold text-[#1C1917] uppercase tracking-wider">
                                                Compra Segura <span className="block text-[11px] text-[#A8A29E] font-medium tracking-normal mt-1 italic">Garantía oficial Amazon</span>
                                            </div>
                                        </div>
                                    </div>

                                    <a
                                        href={product.affiliate_url_format}
                                        target="_blank"
                                        rel="noopener noreferrer sponsored"
                                        className="flex items-center justify-center gap-3 w-full min-h-[64px] bg-[#1C1917] hover:bg-[#F59E0B] text-white px-6 py-4 rounded-2xl text-[17px] sm:text-[18px] text-center transition-all duration-300 shadow-xl hover:-translate-y-1 transform active:scale-95"
                                        style={{ textDecoration: 'none' }}
                                    >
                                        <span>Ver en Amazon</span>
                                        <AmazonMarkIcon size={22} className="text-white shrink-0" />
                                    </a>
                                </div>

                                {profileId && (
                                    <div className="flex items-stretch gap-3">
                                        <Link
                                            to={`/?profile=${encodeURIComponent(profileId)}`}
                                            state={{ skipHomeScrollRestore: true }}
                                            className="flex flex-1 items-center justify-center gap-2 min-h-[52px] px-5 py-3 rounded-2xl border border-[#E7E5E4] bg-white hover:bg-[#FAFAF9] text-[#1C1917] text-[14px] font-bold text-center leading-snug transition-colors"
                                            style={{ textDecoration: 'none' }}
                                        >
                                            <ArrowLeft size={16} className="shrink-0" />
                                            <span>Ver más para {profileAudience || 'este perfil'}</span>
                                        </Link>
                                        <Link
                                            to="/"
                                            aria-label="Ir al inicio"
                                            title="Ir al inicio"
                                            className="inline-flex items-center justify-center w-[52px] shrink-0 rounded-2xl border border-[#E7E5E4] bg-white hover:bg-[#FAFAF9] text-[#78716C] hover:text-[#1C1917] transition-colors"
                                            style={{ textDecoration: 'none' }}
                                        >
                                            <Home size={20} />
                                        </Link>
                                    </div>
                                )}

                                {relatedGifts.length > 0 && (
                                    <div className="mt-10 pt-8 border-t border-[#E7E5E4]">
                                        <p className="text-[11px] font-bold uppercase tracking-widest text-[#A8A29E] mb-4">
                                            Más opciones para este perfil
                                        </p>
                                        <div className="space-y-3">
                                            {relatedGifts.map((gift) => (
                                                <Link
                                                    key={gift.asin}
                                                    to={`/producto/${gift.asin}`}
                                                    className="flex items-center gap-4 p-3 rounded-2xl bg-white border border-[#E7E5E4] hover:border-[#1C1917] hover:shadow-md transition-all"
                                                    style={{ textDecoration: 'none' }}
                                                >
                                                    <div className="w-14 h-14 rounded-xl bg-[#FAFAF9] flex items-center justify-center overflow-hidden shrink-0">
                                                        {gift.image && (
                                                            <img
                                                                src={getImageUrl(gift.image)}
                                                                alt={gift.product_name}
                                                                className="w-full h-full object-contain p-1"
                                                                loading="lazy"
                                                            />
                                                        )}
                                                    </div>
                                                    <div className="min-w-0 flex-1">
                                                        <p className="text-[13px] font-bold text-[#1C1917] leading-snug line-clamp-2">
                                                            {gift.product_name}
                                                        </p>
                                                        <span
                                                            className="text-[12px] font-semibold"
                                                            style={{ color: getPriceColor(gift.price_range) }}
                                                        >
                                                            {getPriceLabel(gift.price_range)}
                                                        </span>
                                                    </div>
                                                    <ArrowLeft size={16} className="rotate-180 text-[#A8A29E] shrink-0" />
                                                </Link>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </main>

                <Footer />
            </div>
        </>
    );
}

export default ProductDetailPage;
