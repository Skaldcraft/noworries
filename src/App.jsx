import { Suspense, lazy } from 'react';
import { Route, Routes, BrowserRouter as Router } from 'react-router-dom';
import { Helmet, HelmetProvider } from 'react-helmet-async';
import ScrollToTop from './components/ScrollToTop';
import CampaignSchema from './components/CampaignSchema';


const HomePage = lazy(() => import('./pages/HomePage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage'));
const PromotionPage = lazy(() => import('./pages/PromotionPage'));
const ComoFuncionaPage = lazy(() => import('./pages/ComoFuncionaPage'));
const AvisoLegalPage = lazy(() => import('./pages/AvisoLegalPage'));
const PoliticaPrivacidadPage = lazy(() => import('./pages/PoliticaPrivacidadPage'));
const PoliticaCookiesPage = lazy(() => import('./pages/PoliticaCookiesPage'));
const EclipseAgosto2026Page = lazy(() => import('./pages/EclipseAgosto2026Page'));
const MundialFutbol2026Page = lazy(() => import('./pages/MundialFutbol2026Page'));
const RegalosContraElCalorPage = lazy(() => import('./pages/RegalosContraElCalorPage'));
const DisfrutarDelOtonoPage = lazy(() => import('./pages/DisfrutarDelOtonoPage'));
const NuevaEtapaPage = lazy(() => import('./pages/NuevaEtapaPage'));
const EditorialPage = lazy(() => import('./pages/EditorialPage'));

function App() {
  const basename = import.meta.env.BASE_URL.replace(/\/$/, '');

  return (
    <HelmetProvider>
      <Router basename={basename}>
      <Helmet>
        <script type="application/ld+json">{JSON.stringify({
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
        })}</script>
      </Helmet>
      <CampaignSchema />
      <ScrollToTop />
      <Suspense fallback={<div className="min-h-[40vh]" />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/perfil/:profileId" element={<ProfilePage />} />
          <Route path="/producto/:asin" element={<ProductDetailPage />} />
          <Route path="/regalos-sin-estrés" element={<PromotionPage />} />
          <Route path="/regalos-sin-estres" element={<PromotionPage />} />
          <Route path="/eclipse-agosto-2026" element={<EclipseAgosto2026Page />} />
          <Route path="/mundial-futbol-2026" element={<MundialFutbol2026Page />} />
          <Route path="/regalos-contra-el-calor" element={<RegalosContraElCalorPage />} />
          <Route path="/disfrutar-del-otono" element={<DisfrutarDelOtonoPage />} />
          <Route path="/ocasion/nueva-etapa" element={<NuevaEtapaPage />} />
          <Route path="/editorial/:editorialSlug" element={<EditorialPage />} />
          <Route path="/aviso-legal" element={<AvisoLegalPage />} />
          <Route path="/como-funciona" element={<ComoFuncionaPage />} />
          <Route path="/politica-privacidad" element={<PoliticaPrivacidadPage />} />
          <Route path="/politica-cookies" element={<PoliticaCookiesPage />} />
        </Routes>
      </Suspense>
      </Router>
    </HelmetProvider>
  );
}


export default App;
