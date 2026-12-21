import React from 'react';
import { AlertCircle } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { getImageUrl } from '../utils/getImageUrl';
import { getProfileIdFromGiftId, profileDisplayLabels, profileEmojis } from '@/lib/profiles';
import { buildProductPath, buildProfilePathFromGiftId } from '@/lib/seo-routes';
import EmojiText from '@/components/EmojiText';
import styleGuide from '@/config/style-guide-data.js';

const addSizeSuffix = (path, suffix) => {
  if (!path) return path;
  const dot = path.lastIndexOf('.');
  if (dot === -1) return path;
  return path.slice(0, dot) + suffix + path.slice(dot);
};

function GiftCard({ gift, productData, loading, compact = false, eager = false, useAffiliateLink = false }) {
  const [imageLoaded, setImageLoaded] = useState(true);
  const navigate = useNavigate();
  const { t } = useTranslation();

  const isUnavailable = !loading && productData && !productData.available && !productData.hasApiError && !productData.isMock;
  const hasError = !loading && productData?.hasApiError;
  const isLive = !loading && productData && !productData.isMock && !productData.hasApiError;
  const profileId = getProfileIdFromGiftId(gift.id);
  const displayEmoji = (profileId && profileEmojis[profileId]) || gift.emoji || '🎁';

  const displayTitle = (gift.product_name || productData?.title || '').replace(/ \(ASIN: .*\)/g, '');
  // When no product URL is available, keep the card informational (no outbound
  // link and no link into the Spanish product-detail route).
  const infoOnly = useAffiliateLink && !gift.affiliate_url_format;
  // English cards keep the NoWorries journey: the visitor reads the analysis and
  // the "why it works" before the outbound Amazon link. ES cards are unchanged.
  const hasEditorial = useAffiliateLink && Boolean(gift.justification || gift.why_it_works);

  return (
    <div
      className="bg-card rounded-2xl shadow-soft hover:shadow-xl transition-all duration-500 p-3 sm:p-4 flex flex-col relative overflow-hidden h-full border border-[#C8E63A] group/card hover:-translate-y-2 hover:scale-[1.01]"
      style={{ minHeight: 420 }}
    >
      {!compact && (
        <div className="flex flex-col items-center justify-center mb-3 mt-1">
          <div className="w-12 h-12 flex items-center justify-center bg-muted/5 rounded-full mb-2 group-hover/card:scale-110 transition-transform duration-500">
            <EmojiText
              value={displayEmoji}
              className="text-[36px] leading-none filter drop-shadow-sm"
              ariaLabel={gift.profileLabel || profileDisplayLabels[profileId] ||
  styleGuide.profiles?.[profileId]?.title ||
  null}
            />
          </div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-foreground font-black text-center opacity-80">
            {gift.profileLabel || profileDisplayLabels[profileId] ||
  styleGuide.profiles?.[profileId]?.title ||
  null}
          </p>
          <div className="flex items-center gap-1 mt-1">
            {gift.badge && (
              <span className="text-[10px] text-blue-600 font-bold uppercase tracking-wider bg-blue-100 px-2 py-0.5 rounded-full">
                {gift.badge}
              </span>
            )}
            {isLive && (
              <span className="flex h-2 w-2 rounded-full bg-green-500 animate-pulse" title="Precio en vivo de Amazon"></span>
            )}
            {gift.is_external && (
              <span className="text-[10px] text-orange-600 font-bold uppercase tracking-wider bg-orange-100 px-2 py-0.5 rounded-full">
                {t('card.external')}
              </span>
            )}
          </div>
        </div>
      )}

      {/* 2. Imagen — se carga desde assets locales inmediatamente, sin esperar a PAAPI */}
      <div className="relative bg-muted/5 rounded-2xl mb-4 flex items-center justify-center overflow-hidden group shadow-inner border border-border/50" style={{ minHeight: compact ? 210 : 180, maxHeight: compact ? 230 : 200, padding: 12 }}>
        {gift.image ? (
          <>
            <picture>
              {(() => {
                const webpPath = gift.image.replace(/\.(jpg|jpeg|png)$/i, '.webp');
                const smallWebp = addSizeSuffix(webpPath, '-320');
                const largeWebp = webpPath;
                return (
                  <source
                    srcSet={`${getImageUrl(smallWebp)} 320w, ${getImageUrl(largeWebp)} 480w`}
                    sizes="(max-width: 480px) 90vw, 252px"
                    type="image/webp"
                  />
                );
              })()}
              <img
                src={getImageUrl(gift.image)}
                alt={displayTitle}
                width="480"
                height="480"
                className="gift-card-image max-h-[160px] max-w-[90%] object-contain transition-[opacity,transform] duration-700 group-hover:scale-105 mx-auto opacity-100"
                style={{ display: 'block', margin: '0 auto', maxHeight: 160, maxWidth: '90%', minHeight: 100, minWidth: 80 }}
                loading={eager ? 'eager' : 'lazy'}
                fetchPriority={eager ? 'high' : 'auto'}
                decoding="async"
                onLoad={() => setImageLoaded(true)}
                onError={(e) => {
                  setImageLoaded(true);
                  if (!e.target.src.includes('placeholder')) {
                      e.target.src = '/images/placeholder.jpg';
                  }
                }}
              />
            </picture>
            {loading && (
              <div className="absolute top-2 right-2 w-6 h-6 border-[3px] border-primary/20 border-t-primary rounded-full animate-spin" title={t('card.verifying')} />
            )}
            {hasError && (
              <div className="absolute top-2 right-2">
                <AlertCircle className="text-destructive/70" size={20} />
              </div>
            )}
            {isUnavailable && (
              <div className="absolute inset-0 bg-background/60 backdrop-blur-[2px] flex items-center justify-center rounded-lg">
                <p className="bg-card text-foreground px-4 py-2 rounded-lg font-black text-[12px] shadow-lg uppercase tracking-wider border border-border">
                  {t('card.unavailable')}
                </p>
              </div>
            )}
          </>
        ) : loading ? (
          <div className="w-full h-[180px] flex flex-col items-center justify-center rounded-lg p-4 bg-white/50 backdrop-blur-sm">
            <div className="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin mb-3"></div>
            <p className="text-[10px] text-primary font-bold tracking-widest uppercase animate-pulse">
              {t('card.verifying')}
            </p>
          </div>
        ) : hasError ? (
          <div className="w-full h-[180px] bg-destructive/5 flex flex-col items-center justify-center rounded-lg p-4 text-center">
            <AlertCircle className="text-destructive/50 mb-2" size={32} />
            <p className="text-destructive text-xs font-bold uppercase tracking-tight">{t('card.error')}</p>
          </div>
        ) : (
          <div className="w-full h-[160px] bg-muted/10 flex items-center justify-center rounded-lg text-muted-foreground font-medium text-xs">
            {t('card.no_image')}
          </div>
        )}
      </div>

      {/* 3. Nombre del producto */}
      <div className="flex-grow flex flex-col justify-end mt-2">
        <h3 className="title text-foreground line-clamp-2 text-center group-hover/card:text-primary transition-colors duration-300 max-h-[2.7em] overflow-hidden" style={{ minHeight: 38 }}>
          {displayTitle}
        </h3>
      </div>

      {/* 3b. Recorrido editorial EN: análisis mejorado + "por qué elegirlo" antes del enlace */}
      {hasEditorial && (
        <details className="mt-3 rounded-xl border border-[#E7E5E4] bg-[#FAFAF9] px-3 py-2 text-left">
          <summary className="cursor-pointer list-none text-[11px] font-black uppercase tracking-[0.14em] text-[#1a7431]">
            Why choose it
          </summary>
          <div className="pt-2 space-y-2">
            {gift.justification && (
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-[#78716C]">Why we picked it</p>
                <p className="text-[12px] leading-relaxed text-[#57534E] italic">{gift.justification}</p>
              </div>
            )}
            {gift.why_it_works && (
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-[#78716C]">Why it works</p>
                <p className="text-[12px] leading-relaxed text-[#57534E]">{gift.why_it_works}</p>
              </div>
            )}
          </div>
        </details>
      )}

      {/* 4. Acción: enlace de afiliado cuando exista; tarjeta informativa mientras no haya tag */}
      <div className="flex flex-col gap-1 mt-auto">
        {infoOnly ? (
          <div
            aria-label={`Product details: ${displayTitle}`}
            className="gift-button font-semibold text-white text-center"
            style={{ backgroundColor: '#1B4332', minHeight: '34px', display: 'flex', alignItems: 'center', justifyContent: 'center', letterSpacing: '0.01em', fontSize: '0.92em' }}
          >
            <span style={{ textAlign: 'center', width: '100%' }}>Product details · check retailer for price</span>
          </div>
        ) : (
          <button
            onClick={() => {
              if (useAffiliateLink && gift.affiliate_url_format) {
                window.open(gift.affiliate_url_format, '_blank', 'noopener,noreferrer');
              } else if (gift.is_external && gift.url) {
                window.open(gift.url, '_blank', 'noopener,noreferrer');
              } else {
                sessionStorage.setItem('homeScrollY', String(window.scrollY || window.pageYOffset || 0));
                sessionStorage.setItem('homeShouldRestoreScroll', '1');
                const productPath = buildProductPath(gift.asin);
                const profilePath = buildProfilePathFromGiftId(gift.id);

                if (productPath) {
                  navigate(productPath);
                  return;
                }

                if (profilePath) {
                  navigate(`${profilePath}?id=${gift.id}`);
                }
              }
            }}
            aria-label={`${useAffiliateLink ? 'View on Amazon' : 'Por qué elegirlo'}: ${displayTitle}`}
            className="gift-button font-semibold text-white hover:opacity-90 transition-all duration-300 shadow-md shadow-emerald-900/20 transform active:scale-[0.98] ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            style={{ backgroundColor: '#1B4332', minHeight: '34px', display: 'flex', alignItems: 'center', justifyContent: 'center', letterSpacing: '0.01em', fontSize: '0.92em' }}
          >
            <span style={{ textAlign: 'center', width: '100%' }}>{useAffiliateLink ? 'View on Amazon' : gift.is_external ? t('card.view_store') : t('card.view_details')}</span>
          </button>
        )}
      </div>
    </div>
  );
}

export default GiftCard;

export const MemoGiftCard = React.memo(GiftCard, (prev, next) => {
  return (
    prev.gift === next.gift &&
    prev.productData === next.productData &&
    prev.loading === next.loading &&
    prev.compact === next.compact &&
    prev.eager === next.eager &&
    prev.useAffiliateLink === next.useAffiliateLink
  );
});
