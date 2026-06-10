import { useMemo } from 'react';
import ThemedPageTemplate from '@/components/ThemedPageTemplate';
import './MundialFutbol2026Page.css';
import { mundialFutbol2026Guide } from '@/data/themed-guides';
import { useGifts } from '@/hooks/useGifts';

export default function MundialFutbol2026Page() {
  const { gifts } = useGifts();
  return <ThemedPageTemplate guide={mundialFutbol2026Guide} gifts={gifts} />;
}
