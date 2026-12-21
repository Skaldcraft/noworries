import { Suspense, lazy } from 'react';
import { Navigate, Route, Routes, BrowserRouter as Router, useLocation } from 'react-router-dom';
import { Helmet, HelmetProvider } from 'react-helmet-async';
import ScrollToTop from './components/ScrollToTop';
import CampaignSchema from './components/CampaignSchema';
import { AMAZON_CONFIG } from '@/config';
import { getAlternateLinks } from '@/lib/variant-seo';
import EnglishInfoPage from './pages/EnglishInfoPage';


const HomePage = lazy(() => import('./pages/HomePage'));
const EnglishHomePage = lazy(() => import('./pages/EnglishHomePage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const EnglishProfilePage = lazy(() => import('./pages/EnglishProfilePage'));
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage'));
const EnglishProductPage = lazy(() => import('./pages/EnglishProductPage'));
const PromotionPage = lazy(() => import('./pages/PromotionPage'));
const ComoFuncionaPage = lazy(() => import('./pages/ComoFuncionaPage'));
const SobreNosotrosPage = lazy(() => import('./pages/SobreNosotrosPage'));
const AvisoLegalPage = lazy(() => import('./pages/AvisoLegalPage'));
const PoliticaPrivacidadPage = lazy(() => import('./pages/PoliticaPrivacidadPage'));
const PoliticaCookiesPage = lazy(() => import('./pages/PoliticaCookiesPage'));


const NuevaEtapaPage = lazy(() => import('./pages/NuevaEtapaPage'));
const EditorialPage = lazy(() => import('./pages/EditorialPage'));
const GuideRoute = lazy(() => import('./pages/GuideRoute'));

function VariantAlternates() {
  const location = useLocation();
  const links = getAlternateLinks(AMAZON_CONFIG.SITE_VARIANT, location.pathname, location.search);
  if (!links.length) return null;
  return (
    <Helmet>
      {links.map((link) => (
        <link key={link.hreflang} rel="alternate" hrefLang={link.hreflang} href={link.href} />
      ))}
    </Helmet>
  );
}

function App() {
  const basename = import.meta.env.BASE_URL.replace(/\/$/, '');
  const isEnglish = AMAZON_CONFIG.SITE_VARIANT === 'en';
  const domain = AMAZON_CONFIG.CANONICAL_DOMAIN;
  const globalSchema = isEnglish ? {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${domain}/#organization`,
        name: 'NoWorries',
        url: domain,
        description: 'Practical gift ideas by person and budget for shoppers in the United States and Canada.',
        founder: { '@type': 'Person', name: 'Skaldcraft' },
      },
      {
        '@type': 'WebSite',
        '@id': `${domain}/#website`,
        url: domain,
        name: 'NoWorries.gift',
        description: 'Gift ideas by person, occasion and budget. Clear picks for the US and Canada.',
        inLanguage: 'en',
        potentialAction: {
          '@type': 'SearchAction',
          target: { '@type': 'EntryPoint', urlTemplate: `${domain}/?q={search_term_string}` },
          'query-input': 'required name=search_term_string',
        },
      },
    ],
  } : {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': 'https://noworries.gift/#organization',
        name: 'NoWorries',
        url: 'https://noworries.gift',
        description: 'Encuentra el regalo perfecto sin estrés. Recomendaciones personalizadas por perfil y presupuesto.',
        founder: { '@type': 'Person', name: 'Skaldcraft' },
      },
      {
        '@type': 'WebSite',
        '@id': 'https://noworries.gift/#website',
        url: 'https://noworries.gift',
        name: 'NoWorries.gift',
        description: 'Recomendaciones de regalos personalizadas por perfil y presupuesto.',
        inLanguage: 'es-ES',
        potentialAction: {
          '@type': 'SearchAction',
          target: { '@type': 'EntryPoint', urlTemplate: 'https://noworries.gift/?q={search_term_string}' },
          'query-input': 'required name=search_term_string',
        },
      },
    ],
  };

  return (
    <HelmetProvider>
      <Router basename={basename}>
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(globalSchema)}</script>
      </Helmet>
      <VariantAlternates />
      {!isEnglish && <CampaignSchema />}
      <ScrollToTop />
      <Suspense fallback={<div className="min-h-[40vh]" />}>
        <Routes>
          <Route path="/" element={isEnglish ? <EnglishHomePage /> : <HomePage />} />
          {isEnglish
            ? <Route path="/profile/:profileId" element={<EnglishProfilePage />} />
            : <Route path="/perfil/:profileId" element={<ProfilePage />} />}
          <Route path="/producto/:asin" element={isEnglish ? <EnglishProductPage /> : <ProductDetailPage />} />
          <Route path="/regalos-sin-estrés" element={<PromotionPage />} />
          <Route path="/regalos-sin-estres" element={<PromotionPage />} />


          <Route path="/ocasion/nueva-etapa" element={<NuevaEtapaPage />} />
          <Route path="/editorial/:editorialSlug" element={<EditorialPage />} />
          <Route path="/aviso-legal" element={isEnglish ? <Navigate to="/legal-notice" replace /> : <AvisoLegalPage />} /> <Route path="/legal-notice" element={isEnglish ? <EnglishInfoPage /> : <Navigate to="/aviso-legal" replace />} />
          <Route path="/como-funciona" element={isEnglish ? <Navigate to="/how-it-works" replace /> : <ComoFuncionaPage />} />          <Route path="/how-it-works" element={isEnglish ? <EnglishInfoPage /> : <Navigate to="/como-funciona" replace />} />
          <Route path="/sobre-nosotros" element={isEnglish ? <Navigate to="/about-us" replace /> : <SobreNosotrosPage />} /> <Route path="/about-us" element={isEnglish ? <EnglishInfoPage /> : <Navigate to="/sobre-nosotros" replace />} />
          <Route path="/politica-privacidad" element={isEnglish ? <Navigate to="/privacy-policy" replace /> : <PoliticaPrivacidadPage />} /> <Route path="/privacy-policy" element={isEnglish ? <EnglishInfoPage /> : <Navigate to="/politica-privacidad" replace />} />
          <Route path="/politica-cookies" element={isEnglish ? <Navigate to="/cookie-policy" replace /> : <PoliticaCookiesPage />} /> <Route path="/cookie-policy" element={isEnglish ? <EnglishInfoPage /> : <Navigate to="/politica-cookies" replace />} />
          <Route path="/:guideSlug" element={<GuideRoute />} />
        </Routes>
      </Suspense>
      </Router>
    </HelmetProvider>
  );
}


export default App;
