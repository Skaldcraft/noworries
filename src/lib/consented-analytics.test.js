import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';

async function loadModule() {
  vi.resetModules();
  return import('./consented-analytics.js');
}

describe('consented analytics', () => {
  beforeEach(() => {
    document.cookie = 'cookiealert_consent=; Max-Age=0; path=/';
    document.cookie = 'cookiealert_consent_us=; Max-Age=0; path=/';
    document.cookie = 'cookiealert_consent_ca=; Max-Age=0; path=/';
    window.dataLayer = undefined;
    window.google_tag_manager = undefined;
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('records a gift selection only with consent, with every field filled', async () => {
    window.dataLayer = [];
    window.google_tag_manager = { 'GTM-PLFGPH3F': {} };

    const withoutConsent = await loadModule();
    expect(withoutConsent.trackGiftSelected({ productId: 'B0001' })).toBe(false);
    expect(window.dataLayer).toEqual([]);

    document.cookie = `cookiealert_consent=${encodeURIComponent(JSON.stringify({ analytics: true }))}; path=/`;
    const withConsent = await loadModule();
    withConsent.trackGiftSelected({ productId: 'B0001', position: 3, listType: 'portada' });

    expect(window.dataLayer).toEqual([{
      event: 'select_gift',
      product_id: 'B0001',
      product_name: 'desconocido',
      profile_id: 'desconocido',
      price_range: 'desconocido',
      position: 3,
      list_type: 'portada',
    }]);
  });

  it('does not send events when analytics consent is not granted', async () => {
    const { trackProfileSelected } = await loadModule();

    const tracked = trackProfileSelected({
      profileId: 'viajeros',
      profileName: 'Viajeros',
      source: 'test',
    });

    expect(tracked).toBe(false);
    expect(window.dataLayer).toBeUndefined();
  });

  it('sends events immediately when consent exists and GTM is ready', async () => {
    document.cookie = `cookiealert_consent=${encodeURIComponent(JSON.stringify({
      necessary: true,
      analytics: true,
      marketing: false,
      version: 2,
    }))}; path=/`;
    window.dataLayer = [];
    window.google_tag_manager = { 'GTM-PLFGPH3F': {} };

    const { trackOutboundClick } = await loadModule();
    const tracked = trackOutboundClick({
      destinationUrl: 'https://www.amazon.es/dp/B0001/?tag=skaldcraft-21',
      profileId: 'viajeros',
      profileName: 'Viajeros',
      productId: 'B0001',
      productName: 'Producto',
      linkType: 'affiliate',
    });

    expect(tracked).toBe(true);
    expect(window.dataLayer).toHaveLength(1);
    expect(window.dataLayer[0]).toMatchObject({
      event: 'outbound_click',
      destination_host: 'www.amazon.es',
      profile_id: 'viajeros',
      link_type: 'affiliate',
    });
  });

  it('queues events until GTM is available after consent', async () => {
    vi.useFakeTimers();
    document.cookie = `cookiealert_consent=${encodeURIComponent(JSON.stringify({
      necessary: true,
      analytics: true,
      marketing: false,
      version: 2,
    }))}; path=/`;

    const { trackProfileViewed } = await loadModule();
    const tracked = trackProfileViewed({
      profileId: 'mama',
      profileName: 'Mamá',
      source: 'profile_page',
    });

    expect(tracked).toBe(true);
    expect(window.dataLayer).toBeUndefined();

    window.dataLayer = [];
    window.google_tag_manager = { 'GTM-PLFGPH3F': {} };
    vi.advanceTimersByTime(300);

    expect(window.dataLayer).toHaveLength(1);
    expect(window.dataLayer[0]).toMatchObject({
      event: 'view_profile',
      profile_id: 'mama',
    });
  });
});

