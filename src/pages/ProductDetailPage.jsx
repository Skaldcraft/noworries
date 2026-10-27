/* eslint-disable no-unused-vars */
import { useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ArrowLeft, ShieldCheck, Truck, Quote, Home } from 'lucide-react';
import AmazonMarkIcon from '@/components/AmazonMarkIcon';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useGifts } from '@/hooks/useGifts';
import styleGuide from '@/config/style-guide.json' with { type: 'json' };
import { getImageUrl } from '../utils/getImageUrl';
import { DEPLOYMENT_CONFIG } from '../../app-config.js';
import { getPriceColor, getPriceLabel, getProfileIdFromGiftId, getProfileSlug, hiddenProfiles } from '@/lib/profiles';

const EXPERIENCE_PATTERN = /smartbox|escapada|spa|caja regalo|experiencia|hotel|masaje/i;
const TECH_PATTERN = /wifi|bluetooth|usb|digital|pantalla|smart|webcam|teclado|auriculares|camara|proyector|monitor/i;
const DECOR_PATTERN = /escultura|marco|figura|lampara|maceta|cuadro|vela/i;
const ORGANIZATION_PATTERN = /organizador|maleta|mochila|botella|soporte|cable|set|kit/i;
const WELLNESS_PATTERN = /masaje|descanso|almohada|manta|aroma|difusor|spa/i;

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

function toSentenceCase(text = '') {
    const value = String(text || '').trim();
    if (!value) return '';
    return value.charAt(0).toUpperCase() + value.slice(1);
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

function getReadableProfileTitle(profileTitle = '') {
    const audience = getProfileAudienceText(profileTitle);
    return audience ? toSentenceCase(audience) : '';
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

function detectArchetype(productName = '') {
    if (EXPERIENCE_PATTERN.test(productName)) return 'experience';
    if (TECH_PATTERN.test(productName)) return 'tech';
    if (DECOR_PATTERN.test(productName)) return 'decor';
    if (ORGANIZATION_PATTERN.test(productName)) return 'practical';
    if (WELLNESS_PATTERN.test(productName)) return 'wellness';
    return 'general';
}

function getEditorialData(product, profile) {
    const productName = String(product?.product_name || '').trim();
    const profileTitle = profile?.title || toSentenceCase(String(product?.recipient || '').toLowerCase());
    const profileAudience = getProfileAudienceText(profileTitle) || String(profileTitle).toLowerCase();
    const profileKeywords = Array.isArray(profile?.keywords) ? profile.keywords.slice(0, 3) : [];
    const searchTerms = getPrimaryTerms(product);
    const highlightedTerms = searchTerms.slice(0, 4);
    const priceLabel = getPriceLabel(product?.price_range).toLowerCase();
    const archetype = detectArchetype(productName);

    const summaryMap = {
        experience: `Si buscas una recomendación con salida real del catálogo al plan, ${productName} destaca porque se convierte rápido en experiencia compartida y no se queda en un objeto pasivo.`,
        tech: `Si quieres una recomendación con uso frecuente y presencia diaria, ${productName} gana puntos porque mezcla utilidad clara con sensación de mejora visible.`,
        decor: `Si el objetivo es dejar huella en el espacio y no solo resolver una compra correcta, ${productName} entra bien porque tiene presencia y carga simbólica desde el primer día.`,
        practical: `Si prefieres acertar con algo que simplifique rutinas en lugar de buscar un efecto sorpresa breve, ${productName} funciona porque aporta utilidad concreta desde el arranque.`,
        wellness: `Si el regalo tiene que sentirse como pausa, cuidado o alivio cotidiano, ${productName} destaca por aterrizar bienestar en una rutina real.`,
        general: `Si quieres una opción equilibrada entre intención, uso y recuerdo, ${productName} sostiene bien esa mezcla sin depender solo del efecto novedad.`,
    };

    const fitMap = {
        experience: `Encaja sobre todo para ${profileAudience} que valoran tiempo compartido, planes fáciles de activar y regalos que se recuerdan más por lo vivido que por lo acumulado.`,
        tech: `Encaja mejor para ${profileAudience} que agradecen mejoras tangibles en su setup, su escritorio o su rutina digital, especialmente si usan el producto de forma constante.`,
        decor: `Encaja especialmente para ${profileAudience} que disfrutan teniendo detalles visibles en casa y prefieren regalos con presencia continua en vez de consumo rápido.`,
        practical: `Encaja muy bien para ${profileAudience} que priorizan comodidad, orden o facilidad diaria y suelen valorar más el uso repetido que el gesto teatral.`,
        wellness: `Encaja mejor para ${profileAudience} que necesitan una excusa legítima para bajar ritmo, cuidarse y convertir el regalo en un pequeño ritual útil.`,
        general: `Encaja para ${profileAudience} cuando la prioridad es acertar con una recomendación que se use, se vea y siga teniendo sentido semanas después.`,
    };

    const contextMap = {
        experience: `Tiene más sentido cuando quieres regalar algo de presupuesto ${priceLabel} que ya nazca con plan dentro: aniversario, celebración puntual, reconciliación o simple necesidad de salir de la rutina.`,
        tech: `Tiene más sentido cuando el contexto es trabajo, estudio, ocio digital o espacio personal y quieres que la mejora se note desde el primer uso sin esperar meses para amortizarla.`,
        decor: `Tiene más sentido cuando quieres acompañar un hogar, una habitación o un rincón concreto con una pieza que siga diciendo algo incluso cuando ya ha pasado el momento del regalo.`,
        practical: `Tiene más sentido cuando la compra busca aliviar una necesidad concreta: viajar mejor, ordenar, facilitar una tarea o hacer más agradable una rutina repetida.`,
        wellness: `Tiene más sentido cuando el momento vital pide descanso, autocuidado o bajar revoluciones y quieres que el regalo entre en una rutina relajante de forma natural.`,
        general: `Tiene más sentido cuando buscas una recomendación con encaje amplio y quieres equilibrar percepción de acierto, utilidad real y presupuesto ${priceLabel}.`,
    };

    const limitsMap = {
        experience: 'No es la mejor opción si la otra persona prefiere abrir algo tangible en el momento o si sabes que luego le cuesta reservar, canjear o fijar fecha.',
        tech: 'Pierde fuerza si el destinatario evita cualquier mínima configuración o si buscas un regalo puramente emocional sin componente funcional claro.',
        decor: 'No es la mejor opción si la otra persona cambia mucho de estilo, tiene poco espacio o tiende a valorar más lo práctico que lo simbólico.',
        practical: 'Puede quedarse corto si la ocasión pide impacto emocional fuerte, un acabado más aspiracional o una sensación de capricho más marcada.',
        wellness: 'No es la mejor opción si la persona rechaza este tipo de rituales o si la ocasión pide algo más social, exhibible o compartible.',
        general: 'Pierde encaje si lo que necesitas es una recomendación hiperpersonal o una sorpresa de nicho muy marcada.',
    };

    const differentialMap = {
        experience: 'Su ángulo diferencial frente a otros regalos correctos es que promete un recuerdo futuro, no solo una entrega presente.',
        tech: 'Su ángulo diferencial está en que mejora una rutina concreta y por eso acumula valor cada vez que se usa.',
        decor: 'Su ángulo diferencial es la permanencia visual: sigue diciendo algo del gesto incluso cuando ya nadie habla del regalo.',
        practical: 'Su ángulo diferencial es la fricción que elimina: el regalo se vuelve valioso porque hace más fácil algo repetido.',
        wellness: 'Su ángulo diferencial es que convierte bienestar abstracto en una acción cotidiana fácil de mantener.',
        general: 'Su ángulo diferencial es el equilibrio entre utilidad, intención y continuidad de uso.',
    };

    const signals = [
        `Se mueve en un presupuesto ${priceLabel}, útil para filtrar expectativas desde el principio.`,
        profileKeywords.length
            ? `Conecta con claves del perfil como ${profileKeywords.join(', ')}.`
            : `Parte de una recomendación editorial enfocada a ${profileAudience}.`,
        highlightedTerms.length
            ? `También encaja con búsquedas e intenciones como ${highlightedTerms.join(', ')}.`
            : `Su encaje no depende de una sola ocasión puntual, sino de un uso reconocible.`,
    ];

    return {
        summary: summaryMap[archetype],
        fit: fitMap[archetype],
        context: contextMap[archetype],
        limits: limitsMap[archetype],
        differential: differentialMap[archetype],
        signals,
        highlightedTerms,
    };
}

function getProductBadges(product, profile) {
    if (!product) return [];

    const profileAudience = getProfileAudienceText(profile?.title);
    const profileLabel = profileAudience
        ? `Regalo para ${profileAudience}`
        : '';
    const giftType = String(product?.classification?.gift_type || '').trim().toLowerCase();
    const useContext = Array.isArray(product?.classification?.use_contexts)
        ? String(product.classification.use_contexts[0] || '').trim().toLowerCase()
        : '';
    const editorialSlot = String(product?.derived?.editorial_slot || '').trim().toLowerCase();

    return [
        profileLabel,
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

function getRelatedProfilesForProduct(product, primaryProfileId) {
    const secondaryProfiles = Array.isArray(product?.classification?.secondary_profiles)
        ? product.classification.secondary_profiles
        : [];

    return [...new Set(
        secondaryProfiles
            .map((value) => String(value || '').trim())
            .filter(Boolean)
    )]
        .filter((profileId) => profileId !== primaryProfileId)
        .filter((profileId) => !hiddenProfiles.includes(profileId))
        .map((profileId) => {
            const profileData = styleGuide.profiles?.[profileId];

            if (!profileData?.title) return null;

            return {
                id: profileId,
                title: getReadableProfileTitle(profileData.title) || profileData.title,
                path: `/perfil/${getProfileSlug(profileId)}`,
            };
        })
        .filter(Boolean)
        .slice(0, 2);
}

function ProductDetailPage() {
    const { asin } = useParams();
    const canonicalUrl = `${DEPLOYMENT_CONFIG.CANONICAL_DOMAIN}/producto/${asin}`;
    const { gifts: giftsData, isLoading: giftsLoading } = useGifts();

    const product = useMemo(() => giftsData.find((item) => item.asin === asin), [asin, giftsData]);
    const profileId = product ? getProfileIdFromGiftId(product.id) : null;
    const profile = profileId ? styleGuide.profiles[profileId] : null;
    const productDescription = product ? `${product.justification} ${product.why_it_works}`.trim() : '';
    const profilePath = profileId ? `/perfil/${getProfileSlug(profileId)}` : '/';
    const editorialData = useMemo(
        () => (product ? getEditorialData(product, profile) : null),
        [product, profile]
    );
    const productBadges = useMemo(
        () => getProductBadges(product, profile),
        [product, profile]
    );
    const priceColor = product ? getPriceColor(product.price_range) : '#15803D';
    const priceRangeHint = product ? getPriceRangeHint(product.price_range) : '';
    const relatedProfiles = useMemo(
        () => (product ? getRelatedProfilesForProduct(product, profileId) : []),
        [product, profileId]
    );
    const profileAudience = profile ? getProfileAudienceText(profile.title) : '';
    const productSchema = product ? {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: product.product_name,
        sku: product.asin,
        description: productDescription,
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
                <title>{product.product_name} | noworries.gift</title>
                <meta name="description" content={productDescription} />
                <link rel="canonical" href={canonicalUrl} />
                <meta property="og:title" content={`${product.product_name} | Recomendación`} />
                <meta property="og:description" content={productDescription} />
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
                                    to={profilePath}
                                    className="inline-flex items-center gap-2 text-[14px] text-[#78716C] hover:text-[#1C1917] transition-colors uppercase tracking-widest font-bold"
                                >
                                    <ArrowLeft size={16} /> Volver a {profile.title}
                                </Link>
                                <Link
                                    to="/"
                                    aria-label="Ir a inicio"
                                    className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-[#E7E5E4] bg-white hover:bg-[#FAFAF9] text-[#78716C] hover:text-[#1C1917] transition-colors"
                                >
                                    <Home size={16} />
                                </Link>
                            </div>
                        )}

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:items-start">
                            {/* Name + Price (first on mobile, right column on desktop) */}
                            <div className="lg:col-start-2">
                                <div className="space-y-4">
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
                                            {product.justification}
                                        </p>
                                    </div>
                                </div>

                                <div className="bg-white rounded-3xl p-10 border border-[#E7E5E4] shadow-sm">
                                    <h3 className="text-[13px] font-black text-[#78716C] uppercase tracking-[0.2em] mb-4">
                                        Por qué conviene
                                    </h3>
                                    <p className="text-[16px] text-[#57534E] leading-loose font-medium">
                                        {product.why_it_works}
                                    </p>
                                </div>

                                {editorialData && (
                                    <div className="space-y-6">
                                        <div className="bg-[#FDFCF8] rounded-3xl p-8 border border-[#E7E5E4] shadow-sm">
                                            <h3 className="text-[13px] font-black text-[#78716C] uppercase tracking-[0.2em] mb-4">
                                                En pocas palabras
                                            </h3>
                                            <p className="text-[16px] text-[#44403C] leading-loose font-medium">
                                                {editorialData.summary}
                                            </p>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div className="bg-white rounded-3xl p-8 border border-[#E7E5E4] shadow-sm">
                                                <h3 className="text-[13px] font-black text-[#78716C] uppercase tracking-[0.2em] mb-4">
                                                    Para quién
                                                </h3>
                                                <p className="text-[15px] text-[#57534E] leading-loose font-medium">
                                                    {editorialData.fit}
                                                </p>
                                            </div>

                                            <div className="bg-white rounded-3xl p-8 border border-[#E7E5E4] shadow-sm">
                                                <h3 className="text-[13px] font-black text-[#78716C] uppercase tracking-[0.2em] mb-4">
                                                    Contexto de uso
                                                </h3>
                                                <p className="text-[15px] text-[#57534E] leading-loose font-medium">
                                                    {editorialData.context}
                                                </p>
                                            </div>

                                            <div className="bg-white rounded-3xl p-8 border border-[#E7E5E4] shadow-sm md:col-span-2">
                                                <h3 className="text-[13px] font-black text-[#78716C] uppercase tracking-[0.2em] mb-4">
                                                    Señales objetivas
                                                </h3>
                                                <ul className="space-y-3 text-[15px] text-[#57534E] leading-loose font-medium">
                                                    {editorialData.signals.map((signal) => (
                                                        <li key={signal} className="flex items-start gap-3">
                                                            <span className="mt-2 h-2.5 w-2.5 rounded-full bg-[#F59E0B] shrink-0" />
                                                            <span>{signal}</span>
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        </div>

                                        <div className="bg-white rounded-3xl p-8 border border-[#E7E5E4] shadow-sm">
                                            <h3 className="text-[13px] font-black text-[#78716C] uppercase tracking-[0.2em] mb-4">
                                                Ángulo diferencial
                                            </h3>
                                            <p className="text-[15px] text-[#57534E] leading-loose font-medium mb-5">
                                                {editorialData.differential}
                                            </p>
                                            {editorialData.highlightedTerms.length > 0 && (
                                                <div className="flex flex-wrap gap-2">
                                                    {editorialData.highlightedTerms.map((term) => (
                                                        <span
                                                            key={term}
                                                            className="inline-flex items-center rounded-full border border-[#E7E5E4] bg-[#FAFAF9] px-3 py-1 text-[12px] font-bold uppercase tracking-wide text-[#78716C]"
                                                        >
                                                            {term}
                                                        </span>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </div>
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
                                        className="flex items-center justify-center gap-3 w-full bg-[#1C1917] hover:bg-[#F59E0B] text-white py-5 rounded-2xl text-[18px] transition-all duration-300 shadow-xl hover:-translate-y-1 transform active:scale-95 group"
                                        style={{ textDecoration: 'none' }}
                                    >
                                        Ver en Amazon <AmazonMarkIcon size={22} className="text-white transition-transform group-hover:translate-x-1" />
                                    </a>
                                </div>

{profile && (
                                <div className="flex items-center gap-3 mb-6">
                                    <button
                                        onClick={() => {
                                            sessionStorage.setItem('homeScrollY', String(window.scrollY || window.pageYOffset || 0));
                                            sessionStorage.setItem('homeShouldRestoreScroll', '1');
                                            window.close();
                                        }}
                                        className="flex items-center justify-center gap-2 bg-[#7C2D12] hover:bg-[#9D4022] text-white py-3 rounded-2xl text-[14px] font-bold transition-all"
                                    >
                                        <ArrowLeft size={16} /> Volver a selección
                                    </button>
                                    <a
                                        href={product.affiliate_url_format}
                                        target="_blank"
                                        rel="noopener noreferrer sponsored"
                                        className="flex items-center justify-center gap-2 bg-[#1C1917] hover:bg-[#F59E0B] text-white py-3 rounded-2xl text-[16px] font-bold transition-all"
                                        style={{ textDecoration: 'none' }}
                                    >
                                        Ver en Amazon <AmazonMarkIcon size={20} className="text-white transition-transform group-hover:translate-x-1" />
                                    </a>
                                </div>
                            )}

                            {/* Productos sugeridos del mismo perfil - compacto */}
                            {profile && relatedProfiles.length > 0 && (
                                <div className="mt-8 border-t pt-8 text-center">
                                    <p className="text-[12px] text-[#78716C] mb-4">
                                        También te pueden gustar
                                    </p>
                                    <div className="flex flex-wrap justify-center gap-4">
                                        {relatedProfiles.slice(0, 3).map((p) => (
                                            <a
                                                key={p.id}
                                                href={`/perfil/${getProfileSlug(p.id)}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="px-4 py-2 bg-[#F5F5F4] text-[#7C2D12] rounded text-[12px] font-semibold hover:bg-[#E7E5E4] transition-colors"
                                            >
                                                {p.title}
                                            </a>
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
