/**
 * estrella-products.js
 * ---------------------
 * Fuente única de verdad para los "Regalos Estrella" de la página /mundial-futbol-2026.
 *
 * Los datos viven en src/data/guide-products/estrella.json (esquema mínimo + campos editoriales).
 * Este módulo los carga y completa campos derivados (URL de afiliado, copy si falta).
 */

import estrellaData from '@/data/guide-products/estrella.json';
import { enrichGiftCopy } from '@/lib/giftCopy.js';

export const BADGE_VALUES = {
  REGALO_ESTRELLA: 'REGALO ESTRELLA',
  ANFITRION_INSUPERABLE: 'EL ANFITRIÓN INSUPERABLE',
  MAS_ALLA_DEL_MUNDIAL: 'MÁS ALLÁ DEL MUNDIAL',
  PARA_EL_VIAJE_DE_SU_VIDA: 'PARA EL VIAJE DE SU VIDA',
  EL_QUE_LO_SABE_TODO: 'EL QUE LO SABE TODO',
  PARA_CRECER_JUGANDO: 'PARA CRECER JUGANDO',
  UNA_VEZ_EN_LA_VIDA: 'UNA VEZ EN LA VIDA',
};

function enrichEstrellaProduct(entry = {}) {
  const asin = entry.asin || (String(entry.amazon_url || '').match(/\/dp\/([^/?]+)/)?.[1] ?? '');
  const amazon_url = entry.amazon_url || (asin ? `https://amazon.es/dp/${asin}/?tag=skaldcraft-21` : '');

  let description = entry.description;
  if (!description && entry.context) {
    const synthetic = {
      id: entry.id,
      product_name: entry.name,
      recipient: entry.context,
      price_range: entry.priceRange || '70-150',
      amazon_description: entry.amazon_description || entry.amazonDescription || '',
    };
    description = enrichGiftCopy(synthetic).justification;
  }

  return {
    ...entry,
    amazon_url,
    description: description || entry.name,
  };
}

export const estrella_products = (Array.isArray(estrellaData) ? estrellaData : []).map(enrichEstrellaProduct);