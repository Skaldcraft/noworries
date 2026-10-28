import ThemedPageTemplate from '@/components/ThemedPageTemplate';
import './RegalosContraElCalorPage.css';
import { disfrutarDelOtonoGuide } from '@/data/themed-guides';
import { useGifts } from '@/hooks/useGifts';

export default function DisfrutarDelOtonoPage() {
  const { gifts } = useGifts();
  return <ThemedPageTemplate guide={disfrutarDelOtonoGuide} gifts={gifts} />;
}