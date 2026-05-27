/* eslint-disable no-unused-vars */
import { useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { ArrowLeft, Calendar, ShieldCheck, Truck, Quote } from 'lucide-react';
import AmazonMarkIcon from '@/components/AmazonMarkIcon';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { getMarketGifts } from '@/data/market-gifts';
import styleGuide from '@/config/style-guide.json';
import { getImageUrl } from '../utils/getImageUrl';
import { DEPLOYMENT_CONFIG } from '../../app-config.js';
import { getPriceLabel, getProfileIdFromGiftId, getProfileSlug } from '@/lib/profiles';


function ProductDetailPage() {
    const { asin } = useParams();
    const canonicalUrl = `${DEPLOYMENT_CONFIG.CANONICAL_DOMAIN}/producto/${asin}`;
    const giftsData = useMemo(() => getMarketGifts(), []);

    const product = useMemo(() => giftsData.find((item) => item.asin === asin), [asin, giftsData]);
    const profileId = product ? getProfileIdFromGiftId(product.id) : null;
    const profile = profileId ? styleGuide.profiles[profileId] : null;
    const productDescription = product ? `${product.justification} ${product.why_it_works}`.trim() : '';
    const profilePath = profileId ? `/perfil/${getProfileSlug(profileId)}` : '/';
    const productSchema = product ? {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: product.product_name,
        sku: product.asin,
        description: productDescription,
        url: canonicalUrl,
        image: product.image ? getImageUrl(product.image) : undefined,
        category: profile?.title,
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
                            <Link
                                to={profilePath}
                                className="inline-flex items-center gap-2 text-[14px] text-[#78716C] hover:text-[#1C1917] mb-12 transition-colors uppercase tracking-widest font-bold"
                            >
                                <ArrowLeft size={16} /> Volver a {profile.title}
                            </Link>
                        )}

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:items-start">
                            {/* Product Image Section */}
                            <div className="bg-white rounded-3xl shadow-xl p-12 flex items-center justify-center aspect-square border border-[#E7E5E4] sticky top-[100px]">
                                <img
                                    src={getImageUrl(product.image)}
                                    alt={product.product_name}
                                    className="max-h-full max-w-full object-contain"
                                />
                            </div>

                            {/* Product Info Section */}
                            <div className="space-y-10">
                                <div className="space-y-6">
                                    <div className="flex items-center gap-4">
                                        <span className="bg-amber-100 text-amber-700 text-[11px] font-black px-3 py-1 rounded-full uppercase tracking-widest">
                                            Selección Curada
                                        </span>
                                        <span className="flex items-center gap-1.5 text-[12px] text-[#A8A29E] font-medium uppercase tracking-widest">
                                            <Calendar size={14} /> {getPriceLabel(product.price_range)}
                                        </span>
                                    </div>

                                    <h1 className="text-[36px] font-black text-[#1C1917] leading-tight tracking-tight">
                                        {product.product_name}
                                    </h1>

                                    <div className="flex items-end gap-3 text-[28px] font-black text-[#15803D]">
                                        {getPriceLabel(product.price_range)}
                                        <span className="text-[14px] text-[#A8A29E] font-semibold mb-2 uppercase italic tracking-widest">
                                            Rango de presupuesto
                                        </span>
                                    </div>
                                </div>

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
                                        Por qué funciona
                                    </h3>
                                    <p className="text-[16px] text-[#57534E] leading-loose font-medium">
                                        {product.why_it_works}
                                    </p>
                                </div>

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
                                    <div className="pt-8 border-t border-[#E7E5E4]">
                                        <h4 className="text-[13px] font-bold text-[#78716C] uppercase tracking-widest mb-4 italic">
                                            ¿Por qué encaja con {profile.title}?
                                        </h4>
                                        <p className="text-[14px] text-[#57534E] leading-loose">
                                            Basado en el perfil estratégico de {profile.title}, este producto prioriza {profile.keywords.slice(0, 3).join(', ')} para asegurar un acierto rotundo, evitando lo genérico y buscando la excelencia en lo cotidiano.
                                        </p>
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
