import { Suspense, lazy } from 'react';
import { Route, Routes, BrowserRouter as Router } from 'react-router-dom';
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
const NuevaEtapaPage = lazy(() => import('./pages/NuevaEtapaPage'));
const EditorialPage = lazy(() => import('./pages/EditorialPage'));

function App() {
  const basename = import.meta.env.BASE_URL.replace(/\/$/, '');

  return (
    <Router basename={basename}>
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
          <Route path="/ocasion/nueva-etapa" element={<NuevaEtapaPage />} />
          <Route path="/editorial/:editorialSlug" element={<EditorialPage />} />
          <Route path="/aviso-legal" element={<AvisoLegalPage />} />
          <Route path="/como-funciona" element={<ComoFuncionaPage />} />
          <Route path="/politica-privacidad" element={<PoliticaPrivacidadPage />} />
          <Route path="/politica-cookies" element={<PoliticaCookiesPage />} />
        </Routes>
      </Suspense>
    </Router>
  );
}


export default App;
