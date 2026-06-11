import { estrella_products } from '@/data/estrella-products';
import { useMemo } from 'react';
import ThemedGiftCard from '@/components/ThemedGiftCard';
import EstrellaCard from '@/components/EstrellaCard';
import { themePages } from '@/data/theme-pages';
import { getThemeGiftGroups } from '@/lib/themeGifts';
import { eventDirectProducts } from '@/data/event-direct-products';
import { getImageUrl } from '@/utils/getImageUrl';

function resolveDirectEventItems(items, gifts) {
  return items.map((item) => {
    if (!item.sourceGiftId) return item;

    const sourceGift = gifts.find((gift) => gift.id === item.sourceGiftId);
    if (!sourceGift) return item;

    return {
      ...item,
      title: item.titleOverride || sourceGift.product_name,
      href: sourceGift.affiliate_url_format,
      image: sourceGift.image,
      placeholderLabel: item.placeholderLabel,
      placeholderHint: item.placeholderHint,
      ctaLabel: item.ctaLabel || 'Ver en Amazon',
    };
  });
}

function DirectEventCard({ item }) {
  return (
    <article className="event-direct-card">
      <div className="event-direct-card__media">
        {item.image ? (
          <>
            <img
              src={getImageUrl(item.image)}
              alt={item.title}
              className="event-direct-card__image"
              loading="lazy"
              width="300"
              height="180"
              onError={(event) => {
                event.currentTarget.style.display = 'none';
                const fallback = event.currentTarget.nextElementSibling;
                if (fallback) fallback.hidden = false;
              }}
            />
            <div className="event-direct-card__placeholder" hidden>
              <span>{item.placeholderLabel || 'Imagen pendiente'}</span>
              {item.placeholderHint && <small>{item.placeholderHint}</small>}
            </div>
          </>
        ) : (
          <div className="event-direct-card__placeholder">
            <span>{item.placeholderLabel || 'Imagen pendiente'}</span>
            {item.placeholderHint && <small>{item.placeholderHint}</small>}
          </div>
        )}
      </div>

      <h3 className="event-direct-card__title">{item.title}</h3>
      <p className="event-direct-card__text">{item.blurb}</p>
      <a
        href={item.href}
        target="_blank"
        rel="noreferrer noopener"
        className="event-direct-card__button"
      >
        {item.ctaLabel || 'Ver en Amazon'}
      </a>
    </article>
  );
}

export default function ThemedProductGroups({ eventTag, gifts, filterGroupId, excludeGroupId }) {
  const themeConfig = themePages[eventTag];
  const groups = useMemo(() => {
    if (!themeConfig) return [];
    let result = getThemeGiftGroups(gifts, themeConfig, eventTag);
    if (filterGroupId) result = result.filter(g => g.id === filterGroupId);
    if (excludeGroupId) result = result.filter(g => g.id !== excludeGroupId);
    return result;
  }, [eventTag, gifts, themeConfig, filterGroupId, excludeGroupId]);

  if (!groups.length) return null;

  return groups.map((group) => (
    <section key={group.id} id={group.id} className="worldcup-guide__section worldcup-guide__section--products">
      <div className="worldcup-guide__section-label">{group.label}</div>
      <h2>{group.title}</h2>
      {(() => {
        const directConfig = eventDirectProducts[eventTag]?.[group.id];
        const directItems = directConfig ? resolveDirectEventItems(directConfig.items, gifts) : null;

        if (directItems?.length) {
          return (
            <>
              <p className="worldcup-guide__event-direct-intro">{directConfig.intro}</p>
              <div className="worldcup-guide__event-direct-grid">
                {directItems.map((item) => (
                  <DirectEventCard key={item.id} item={item} />
                ))}
              </div>
            </>
          );
        }

        return (
          <>
            <div className="worldcup-guide__product-grid">
              {group.products.map((gift) => (
                <ThemedGiftCard key={gift.id} gift={gift} />
              ))}
            </div>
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
          </>
        );
      })()}
    </section>
  ));
}
