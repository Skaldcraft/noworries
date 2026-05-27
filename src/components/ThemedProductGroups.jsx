import { estrella_products } from '@/data/estrella-products';
import { useMemo } from 'react';
import ThemedGiftCard from '@/components/ThemedGiftCard';
import EstrellaCard from '@/components/EstrellaCard';
import { themePages } from '@/data/theme-pages';
import { getThemeGiftGroups } from '@/lib/themeGifts';

export default function ThemedProductGroups({ eventTag, gifts }) {
  const themeConfig = themePages[eventTag];
  const groups = useMemo(() => {
    if (!themeConfig) return [];
    return getThemeGiftGroups(gifts, themeConfig, eventTag);
  }, [eventTag, gifts, themeConfig]);

  if (!groups.length) return null;

  return groups.map((group) => (
    <section key={group.id} id={group.id} className="worldcup-guide__section worldcup-guide__section--products">
      <div className="worldcup-guide__section-label">{group.label}</div>
      <h2>{group.title}</h2>
          <div className="worldcup-guide__product-grid">
            {group.products.map((gift) => (
              <ThemedGiftCard key={gift.id} gift={gift} />
            ))}
          </div>
          {/* Estrella products inline */}
          {(() => {
            const stars = estrella_products.filter((p) => p.section === group.id);
            if (!stars.length) return null;
            return (
              <>
                <hr className="estrella-divider" />
                <p className="estrella-label">Si en esta parte del Mundial quieres ir un paso más allá</p>
                <div className="worldcup-guide__product-grid">
                  {stars.slice(0, 2).map((star) => (
                    <EstrellaCard key={star.id} product={star} />
                  ))}
                </div>
              </>
            );
          })()}

    </section>
  ));
}
