import { useMemo } from 'react';
import ThemedPageTemplate from '@/components/ThemedPageTemplate';
import { useGifts } from '@/hooks/useGifts';
import { eclipseAgosto2026Guide } from '@/data/themed-guides/eclipse-agosto-2026';

export default function EclipseAgosto2026Page() {
  const { gifts } = useGifts();
  return <ThemedPageTemplate guide={eclipseAgosto2026Guide} gifts={gifts} />;
}
