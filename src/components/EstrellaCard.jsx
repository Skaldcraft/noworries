/**
 * EstrellaCard.jsx
 * -----------------
 * Tarjeta de producto para los "Regalos Estrella" de /mundial-futbol-2026.
 * Usa el mismo sistema visual que ThemedGiftCard (clases themed-gift-card)
 * más el badge y el precio específicos de esta feature.
 *
 * EXCLUSIVA de esta página. No importar desde fuera de MundialFutbol2026Page
 * ni de ThemedProductGroups.
 */

import { BADGE_VALUES } from '@/data/estrella-products';
import { getImageUrl } from '@/utils/getImageUrl';

const sanitizeDescription = (value = '') =>
  String(value ?? '')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<\/?[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

export default function EstrellaCard({ product }) {
  const { name, description, amazon_url, image_url, why_here, best_for, not_ideal_for } = product;

  return (
    <article className="themed-gift-card estrella-card">
      {/* Badge */}
      <div className="estrella-card__badge-wrap">
        <span className="worldcup-guide__badge estrella-card__badge">
          {product.badge === BADGE_VALUES.MAS_ALLA_DEL_MUNDIAL ? 'Para muchos eventos' : product.badge}
        </span>
      </div>

      {/* Imagen */}
      <div className="themed-gift-card__image-wrap">
        {image_url && image_url !== 'placeholder' ? (
          <a
            href={amazon_url}
            target="_blank"
            rel="noopener noreferrer"
            className="themed-gift-card__image-action"
            aria-label={`Abrir producto en Amazon: ${name}`}
          >
            <img
              src={getImageUrl(image_url)}
              alt={name}
              className="themed-gift-card__image"
              loading="lazy"
              width="300"
              height="300"
              onError={(e) => {
                if (!e.currentTarget.src.includes('/images/placeholder.jpg')) {
                  e.currentTarget.src = getImageUrl('/images/placeholder.jpg');
                }
              }}
            />
          </a>
        ) : (
          <div className="themed-gift-card__placeholder estrella-card__placeholder-icon">
            ⭐
          </div>
        )}
      </div>

      {/* Nombre y descripción */}
      <h3 className="themed-gift-card__title estrella-card__title">{name}</h3>

      <p className="estrella-card__description">{sanitizeDescription(description)}</p>

      {why_here && (
        <p className="estrella-card__description"><strong>Por qué puede merecer la pena:</strong> {why_here}</p>
      )}

      {best_for && (
        <p className="estrella-card__description"><strong>Es ideal si...</strong> {best_for}</p>
      )}

      {not_ideal_for && (
        <p className="estrella-card__description"><strong>Mejor mira otra sección si...</strong> {not_ideal_for}</p>
      )}

      <a
        href={amazon_url}
        target="_blank"
        rel="noopener noreferrer"
        className="themed-gift-card__button estrella-card__cta"
        aria-label={`Ver en Amazon: ${name}`}
      >
        Ver en Amazon
      </a>
    </article>
  );
}