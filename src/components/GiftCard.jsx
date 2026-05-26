import React from 'react';
import { motion } from 'framer-motion';
import { AlertCircle } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { getImageUrl } from '../utils/getImageUrl';
import { getProfileIdFromGiftId, profileEmojis } from '@/lib/profiles';

function GiftCard({ gift, productData, loading, compact = false, eager = false }) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const navigate = useNavigate();
  const { t } = useTranslation();

  const isUnavailable = !loading && productData && !productData.available && !productData.hasApiError && !productData.isMock;
  const hasError = !loading && productData?.hasApiError;
  const isLive = !loading && productData && !productData.isMock && !productData.hasApiError;
  const profileId = getProfileIdFromGiftId(gift.id);
  const isNewParents = profileId === 'bebes';
  const isGrandparents = profileId === 'abuelos';
  const isCoworkers = profileId === 'companeros';
  const isTeens = profileId === 'adolescentes';
  const isKids = profileId === 'ninos';
  const displayEmoji = (profileId && profileEmojis[profileId]) || gift.emoji || '🎁';

  const displayTitle = (gift.product_name || productData?.title || '').replace(/ \(ASIN: .*\)/g, '');

  const getPriceLabel = (range) => {
    const labels = {
      'under15': 'Hasta 15€',
      '15-35': '15€–35€',
      '35-70': '35€–70€',
      '70-150': '70€–150€'
    };
    return labels[range] || range;
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -8, scale: 1.01 }}
      transition={{ type: "spring", stiffness: 300, damping: 25 }}
      className="bg-card rounded-2xl shadow-soft hover:shadow-xl transition-shadow duration-500 p-3 sm:p-4 flex flex-col relative overflow-hidden h-full border border-[#C8E63A] group/card"
      style={{ minHeight: 420, maxWidth: 340 }}
    >
      {!compact && (
        <div className="flex flex-col items-center justify-center mb-3 mt-1">
          <div className="w-12 h-12 flex items-center justify-center bg-muted/5 rounded-full mb-2 group-hover/card:scale-110 transition-transform duration-500">
            {isKids ? (
              <span
                className="text-[34px] leading-none filter drop-shadow-sm flex flex-row items-center justify-center gap-0 whitespace-nowrap"
                role="img"
                aria-label={gift.recipient}
              >
                <span style={{marginRight: '1px'}}>👦</span><span>👧</span>
              </span>
            ) : isNewParents || isTeens ? (
              <span
                className={`leading-none filter drop-shadow-sm flex flex-row items-center justify-center gap-0 whitespace-nowrap ${isTeens ? 'text-[34px]' : 'text-[32px]'}`}
                role="img"
                aria-label={gift.recipient}
              >
                {displayEmoji}
              </span>
            ) : isGrandparents ? (
              <span
                className="text-[32px] leading-none filter drop-shadow-sm flex flex-row items-center justify-center gap-0 whitespace-nowrap"
                role="img"
                aria-label={gift.recipient}
              >
                <span style={{marginRight: '1px'}}>👴</span><span>👵</span>
              </span>
            ) : isCoworkers ? (
              <span
                className="text-[32px] leading-none filter drop-shadow-sm flex flex-row items-center justify-center gap-0 whitespace-nowrap"
                role="img"
                aria-label={gift.recipient}
              >
                <span style={{marginRight: '1px'}}>👨‍💼</span><span>👩‍💼</span>
              </span>
            ) : (
              <span
                className="text-[40px] leading-none filter drop-shadow-sm"
                role="img"
                aria-label={gift.recipient}
              >
                {displayEmoji}
              </span>
            )}
          </div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-foreground font-black text-center opacity-80">
            {gift.recipient}
          </p>
          <div className="flex items-center gap-1 mt-1">
            <p className="text-[11px] text-primary font-black uppercase tracking-wider bg-primary/10 px-2 py-0.5 rounded-full">
                            {gift.badge && (
                <span className="text-[10px] text-blue-600 font-bold uppercase tracking-wider bg-blue-100 px-2 py-0.5 rounded-full">
                  {gift.badge}
                </span>
              )}
            </p>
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
              <source srcSet={getImageUrl(gift.image.replace(/\.(jpg|jpeg|png)$/i, '.webp'))} type="image/webp" />
              <img
                src={getImageUrl(gift.image)}
                alt={displayTitle}
                className={`gift-card-image max-h-[160px] max-w-[90%] object-contain transition-[opacity,transform] duration-700 group-hover:scale-105 mx-auto ${imageLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}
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

      {gift.fitSnippet && (
        <p className="text-[11px] text-muted-foreground leading-snug text-center mt-1 mb-2 opacity-75">
          {gift.fitSnippet}
        </p>
      )}

      {/* 4. Botón: Ver características */}
      <div className="flex flex-col gap-1 mt-auto">
        <button
          onClick={() => {
            if (gift.is_external && gift.url) {
              window.open(gift.url, '_blank', 'noopener,noreferrer');
            } else {
              const profileId = getProfileIdFromGiftId(gift.id);
              sessionStorage.setItem('homeScrollY', String(window.scrollY || window.pageYOffset || 0));
              sessionStorage.setItem('homeShouldRestoreScroll', '1');
              navigate(`/perfil/${profileId}?id=${gift.id}`);
            }
          }}
          aria-label={`Por qué elegirlo: ${displayTitle}`}
          className="gift-button font-semibold text-white hover:opacity-90 transition-all duration-300 shadow-md shadow-emerald-900/20 transform active:scale-[0.98] ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          style={{ backgroundColor: '#1B4332', minHeight: '34px', display: 'flex', alignItems: 'center', justifyContent: 'center', letterSpacing: '0.01em', fontSize: '0.92em' }}
        >
          <span style={{ textAlign: 'center', width: '100%' }}>{gift.is_external ? t('card.view_store') : t('card.view_details')}</span>
        </button>
      </div>
    </motion.div>
  );
}

export default GiftCard;

export const MemoGiftCard = React.memo(GiftCard, (prev, next) => {
  return (
    prev.gift === next.gift &&
    prev.productData === next.productData &&
    prev.loading === next.loading &&
    prev.compact === next.compact &&
    prev.eager === next.eager
  );
});
