import ThemedPageTemplate from '@/components/ThemedPageTemplate';
import './RegalosContraElCalorPage.css';
import { regalosContraElCalorGuide } from '@/data/themed-guides';
import { useGifts } from '@/hooks/useGifts';

export default function RegalosContraElCalorPage() {
  const { gifts } = useGifts();
  return <ThemedPageTemplate guide={regalosContraElCalorGuide} gifts={gifts} />;
}
