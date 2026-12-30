function isBrowser() {
  return typeof window !== 'undefined' && typeof document !== 'undefined';
}

function isObject(value) {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function toSafeString(value) {
  if (typeof value !== 'string') return '';
  return value.trim();
}

function parseHostname(url) {
  try {
    return new URL(url).hostname || '';
  } catch {
    return '';
  }
}

const CONSENT_COOKIE_NAMES = [
  'cookiealert_consent',
  'cookiealert_consent_us',
  'cookiealert_consent_ca',
];

let analyticsConsentGranted = false;
let listenerRegistered = false;
let flushTimer = null;
const queuedEvents = [];

function readCookieConsent() {
  if (!isBrowser()) return null;

  const cookieJar = String(document.cookie || '');
  if (!cookieJar) return null;

  const parts = cookieJar.split(';');
  for (const rawPart of parts) {
    const part = rawPart.trim();
    for (const name of CONSENT_COOKIE_NAMES) {
      if (!part.startsWith(`${name}=`)) continue;
      try {
        const parsed = JSON.parse(decodeURIComponent(part.slice(name.length + 1)));
        if (typeof parsed?.analytics === 'boolean') return parsed.analytics;
      } catch {
        return null;
      }
    }
  }

  return null;
}

function isGtmReady() {
  if (!isBrowser()) return false;
  return !!window.google_tag_manager && Array.isArray(window.dataLayer);
}

function queueFlush() {
  if (!isBrowser()) return;
  if (flushTimer !== null) return;

  flushTimer = window.setTimeout(() => {
    flushTimer = null;
    flushQueuedEvents();
  }, 250);
}

function flushQueuedEvents() {
  if (!analyticsConsentGranted || !isGtmReady()) return;

  while (queuedEvents.length > 0) {
    const eventData = queuedEvents.shift();
    window.dataLayer.push(eventData);
  }
}

function setConsentState(granted) {
  analyticsConsentGranted = granted === true;
  if (!analyticsConsentGranted) {
    queuedEvents.length = 0;
    return;
  }
  flushQueuedEvents();
  if (queuedEvents.length > 0) queueFlush();
}

function ensureConsentListener() {
  if (!isBrowser() || listenerRegistered) return;
  listenerRegistered = true;

  const initialCookieConsent = readCookieConsent();
  if (initialCookieConsent !== null) {
    analyticsConsentGranted = initialCookieConsent;
  }

  window.addEventListener('cookiealert:updated', (event) => {
    const detail = event?.detail;
    setConsentState(detail?.analytics === true);
  });
}

function sanitizePayload(payload) {
  if (!isObject(payload)) return {};

  const cleanPayload = {};
  Object.entries(payload).forEach(([key, value]) => {
    if (typeof value === 'string') {
      const trimmed = value.trim();
      if (trimmed) cleanPayload[key] = trimmed;
      return;
    }

    if (typeof value === 'number' || typeof value === 'boolean') {
      cleanPayload[key] = value;
    }
  });
  return cleanPayload;
}

export function trackConsentEvent(eventName, payload = {}) {
  ensureConsentListener();

  const name = toSafeString(eventName);
  if (!name || !analyticsConsentGranted) return false;

  const eventData = {
    event: name,
    ...sanitizePayload(payload),
  };

  if (isGtmReady()) {
    window.dataLayer.push(eventData);
    return true;
  }

  queuedEvents.push(eventData);
  queueFlush();
  return true;
}

export function trackProfileSelected({ profileId, profileName, source }) {
  return trackConsentEvent('select_profile', {
    profile_id: profileId,
    profile_name: profileName,
    source,
  });
}

export function trackProfileViewed({ profileId, profileName, source }) {
  return trackConsentEvent('view_profile', {
    profile_id: profileId,
    profile_name: profileName,
    source,
  });
}

/** Clic en una ficha («Por qué elegirlo»). Todos los campos se envían siempre para que GTM no herede valores anteriores. */
export function trackGiftSelected({ productId, productName, profileId, priceRange, position, listType }) {
  return trackConsentEvent('select_gift', {
    product_id: toSafeString(productId) || 'desconocido',
    product_name: toSafeString(productName) || 'desconocido',
    profile_id: toSafeString(profileId) || 'desconocido',
    price_range: toSafeString(priceRange) || 'desconocido',
    position: Number.isInteger(position) ? position : 0,
    list_type: toSafeString(listType) || 'perfil',
  });
}

export function trackOutboundClick({ destinationUrl, profileId, profileName, productId, productName, linkType }) {
  const url = toSafeString(destinationUrl);
  if (!url) return false;

  return trackConsentEvent('outbound_click', {
    destination_url: url,
    destination_host: parseHostname(url),
    profile_id: toSafeString(profileId),
    profile_name: toSafeString(profileName),
    product_id: toSafeString(productId),
    product_name: toSafeString(productName),
    link_type: toSafeString(linkType),
  });
}

