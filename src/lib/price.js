import { AMAZON_CONFIG } from '../config.js';

const EN_LABELS = {
  us: {
    under15: 'Under $15',
    '15-35': '$15–$35',
    '35-70': '$35–$70',
    '70-150': '$70–$150',
  },
  ca: {
    under15: 'Under C$15',
    '15-35': 'C$15–C$35',
    '35-70': 'C$35–C$70',
    '70-150': 'C$70–C$150',
  },
};

const ES_LABELS = {
  under15: 'Hasta 15€',
  '15-35': '15€–35€',
  '35-70': '35€–70€',
  '70-150': '70€–150€',
};

function normalizeRange(range) {
  const value = String(range || '');
  if (value === 'under-15' || value === '0-15') return 'under15';
  return value;
}

export function isEnglishSite() {
  return AMAZON_CONFIG.SITE_VARIANT === 'en';
}

export function getPriceRangeLabelForMarket(variant = 'es', market = 'es', range = '') {
  const key = normalizeRange(range);
  if (variant === 'en') {
    const marketLabels = EN_LABELS[market] || EN_LABELS.us;
    return marketLabels[key] || String(range || '');
  }
  return ES_LABELS[key] || String(range || '');
}

export function getBudgetLabelsForMarket(variant = 'es', market = 'es') {
  if (variant === 'en') {
    return {
      all: 'All budgets',
      ...(EN_LABELS[market] || EN_LABELS.us),
    };
  }
  return { all: 'Todos', ...ES_LABELS };
}

export function formatCurrencyForMarket(variant = 'es', market = 'es', amount = 0) {
  if (variant === 'en') {
    const locale = market === 'ca' ? 'en-CA' : 'en-US';
    const currency = market === 'ca' ? 'CAD' : 'USD';
    try {
      return new Intl.NumberFormat(locale, { style: 'currency', currency, maximumFractionDigits: 0 }).format(Number(amount));
    } catch {
      return `${market === 'ca' ? 'C$' : '$'}${Number(amount).toFixed(0)}`;
    }
  }
  return `${Number(amount).toFixed(0)}€`;
}

export function getCurrencyCode() {
  return AMAZON_CONFIG.CURRENCY || (isEnglishSite() ? 'USD' : 'EUR');
}

export function getCurrencySymbol() {
  const code = getCurrencyCode();
  if (code === 'CAD') return 'C$';
  if (code === 'USD') return '$';
  return '€';
}

export function getPriceRangeLabel(range) {
  return getPriceRangeLabelForMarket(AMAZON_CONFIG.SITE_VARIANT, AMAZON_CONFIG.MARKET, range);
}

export function getBudgetLabels() {
  return getBudgetLabelsForMarket(AMAZON_CONFIG.SITE_VARIANT, AMAZON_CONFIG.MARKET);
}

export function formatCurrency(amount) {
  return formatCurrencyForMarket(AMAZON_CONFIG.SITE_VARIANT, AMAZON_CONFIG.MARKET, amount);
}
