import { useNavigate } from 'react-router-dom';
import { getProfileIdFromGiftId } from '@/lib/profiles';
import { getImageUrl } from '@/utils/getImageUrl';
import { buildProductPath } from '@/lib/seo-routes';

export default function ThemedGiftCard({ gift }) {
  const navigate = useNavigate();
  const displayTitle = (gift.product_name || '').replace(/ \(ASIN: .*\)/g, '');
  const profileId = getProfileIdFromGiftId(gift.id);

  const handleClick = () => {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('homeScrollY', String(window.scrollY || window.pageYOffset || 0));
      sessionStorage.setItem('homeShouldRestoreScroll', '1');
    }

    const productPath = buildProductPath(gift.asin);
    if (productPath) {
      navigate(productPath);
      return;
    }

    if (profileId) {
      navigate(`/perfil/${profileId}?id=${gift.id}`);
    }
  };

  return (
    <article className="themed-gift-card">
      <div className="themed-gift-card__image-wrap">
        {gift.image ? (
          <img
            src={getImageUrl(gift.image)}
            alt={displayTitle}
            className="themed-gift-card__image"
            loading="lazy"
            onError={(event) => {
              if (!event.currentTarget.src.includes('/images/placeholder.jpg')) {
                event.currentTarget.src = getImageUrl('/images/placeholder.jpg');
              }
            }}
          />
        ) : (
          <div className="themed-gift-card__placeholder">Sin imagen</div>
        )}
      </div>

      <h3 className="themed-gift-card__title">{displayTitle}</h3>

      {gift.fitSnippet && (
        <p className="themed-gift-card__snippet">{gift.fitSnippet}</p>
      )}

      <button
        type="button"
        onClick={handleClick}
        className="themed-gift-card__button"
        aria-label={`Por qué elegirlo: ${displayTitle}`}
      >
        Por qué elegirlo
      </button>
    </article>
  );
}
