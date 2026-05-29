import { useMemo } from 'react';
import ThemedPageTemplate from '@/components/ThemedPageTemplate';
import './MundialFutbol2026Page.css';
import { getMarketGifts } from '@/data/market-gifts';
import { mundialFutbol2026Guide } from '@/data/themed-guides';

export default function MundialFutbol2026Page() {
  const gifts = useMemo(() => getMarketGifts(), []);
  return <ThemedPageTemplate guide={mundialFutbol2026Guide} gifts={gifts} />;
}
