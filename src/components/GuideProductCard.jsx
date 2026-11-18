/**
 * Tarjeta de producto de las guías. Una sola para todas las secciones `products`:
 * con `featured` añade el estilo destacado (insignia y "es ideal si / mejor otra opción si").
 */
import { getImageUrl } from '@/utils/getImageUrl';

const PLACEHOLDER = '/images/placeholder.jpg';

export default function GuideProductCard({ card, featured = false }) {
  const { title, image_url, amazon_url, note, badge, bestFor, notFor } = card;
  const link = {
    href: amazon_url,
    target: '_blank',
    rel: 'sponsored noopener noreferrer', // enlace de afiliado
  };

  return (
    <article className={`themed-gift-card${featured ? ' estrella-card' : ''}`}>
      {badge ? (
        <div className="estrella-card__badge-wrap">
          <span className="worldcup-guide__badge estrella-card__badge">{badge}</span>
        </div>
      ) : null}

      <div className="themed-gift-card__image-wrap">
        {image_url ? (
          <a {...link} className="themed-gift-card__image-action" aria-label={`Abrir producto en Amazon: ${title}`}>
            <img
              src={getImageUrl(image_url)}
              alt={title}
              className="themed-gift-card__image"
              loading="lazy"
              width="300"
              height="300"
              onError={(event) => {
                if (!event.currentTarget.src.includes(PLACEHOLDER)) event.currentTarget.src = getImageUrl(PLACEHOLDER);
              }}
            />
          </a>
        ) : (
          <div className="themed-gift-card__placeholder">🎁</div>
        )}
      </div>

      <h3 className={`themed-gift-card__title${featured ? ' estrella-card__title' : ''}`}>{title}</h3>
      {note ? <p className={featured ? 'estrella-card__description' : 'themed-gift-card__snippet'}>{note}</p> : null}
      {bestFor ? <p className="estrella-card__description"><strong>Es ideal si…</strong> {bestFor}</p> : null}
      {notFor ? <p className="estrella-card__description"><strong>Mejor mira otra opción si…</strong> {notFor}</p> : null}

      <a {...link} className={`themed-gift-card__button${featured ? ' estrella-card__cta' : ''}`} aria-label={`Ver en Amazon: ${title}`}>
        Ver en Amazon
      </a>
    </article>
  );
}
