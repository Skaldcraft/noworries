/**
 * Ruta única para todas las guías: /:guideSlug
 * - Solo muestra guías activas (published y dentro de su ventana).
 * - En desarrollo, ?preview=1 permite ver borradores y archivadas (con noindex).
 */
import { Navigate, useParams } from 'react-router-dom';
import GuidePage from '@/components/GuidePage';
import { AMAZON_CONFIG } from '@/config';
import { getGuide } from '@/data/guides';
import guideGifts from '@/data/guide-gifts.json';
import { useGifts } from '@/hooks/useGifts';
import { isGuideLive } from '@/lib/guides';

const config = { marketplace: AMAZON_CONFIG.MARKETPLACE, tag: AMAZON_CONFIG.PARTNER_TAG };
const wantsPreview = () => import.meta.env.DEV && new URLSearchParams(window.location.search).has('preview');

export default function GuideRoute({ slug }) {
  const params = useParams();
  const guide = getGuide(slug || params.guideSlug);
  const { gifts, isLoading } = useGifts();

  if (!guide) return <Navigate to="/" replace />;
  const live = isGuideLive(guide);
  if (!live && !wantsPreview()) return <Navigate to="/" replace />;
  if (isLoading) return null;

  return <GuidePage guide={guide} gifts={gifts} guideGifts={guideGifts} config={config} preview={!live} />;
}
