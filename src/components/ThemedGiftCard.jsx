import { getImageUrl } from '@/utils/getImageUrl';

export default function ThemedGiftCard({ gift }) {
  const displayTitle = (gift.product_name || '').replace(/ \(ASIN: .*\)/g, '');
  const amazonUrl = gift.affiliate_url_format;

  return (
    <article className="themed-gift-card">
      <div className="themed-gift-card__image-wrap">
        {gift.image ? (
          <a
            href={amazonUrl}
            target="_blank"
            rel="noopener noreferrer sponsored"
            className="themed-gift-card__image-action"
            aria-label={`Abrir producto en Amazon: ${displayTitle}`}
          >
            <img
              src={getImageUrl(gift.image)}
              alt={displayTitle}
              className="themed-gift-card__image"
              loading="lazy"
              width="300"
              height="300"
              onError={(event) => {
                if (!event.currentTarget.src.includes('/images/placeholder.jpg')) {
                  event.currentTarget.src = getImageUrl('/images/placeholder.jpg');
                }
              }}
            />
          </a>
        ) : (
          <div className="themed-gift-card__placeholder">Sin imagen</div>
        )}
      </div>

      <h3 className="themed-gift-card__title">{displayTitle}</h3>

      {gift.fitSnippet && (
        <p className="themed-gift-card__snippet">{gift.fitSnippet}</p>
      )}

      <a
        href={amazonUrl}
        target="_blank"
        rel="noopener noreferrer sponsored"
        className="themed-gift-card__button"
        aria-label={`Ver en Amazon: ${displayTitle}`}
      >
        Ver en Amazon
      </a>
    </article>
  );
}
