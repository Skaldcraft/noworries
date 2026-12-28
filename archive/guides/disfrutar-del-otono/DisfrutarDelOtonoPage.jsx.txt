import GuidePage from '@/components/GuidePage';
import { AMAZON_CONFIG } from '@/config';
import guideGifts from '@/data/guide-gifts.json';
import { disfrutarDelOtonoGuide } from '@/data/themed-guides';
import { useGifts } from '@/hooks/useGifts';

const config = { marketplace: AMAZON_CONFIG.MARKETPLACE, tag: AMAZON_CONFIG.PARTNER_TAG };

export default function DisfrutarDelOtonoPage() {
  const { gifts, isLoading } = useGifts();
  if (isLoading) return null;

  return <GuidePage guide={disfrutarDelOtonoGuide} gifts={gifts} guideGifts={guideGifts} config={config} />;
}