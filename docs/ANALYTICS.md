# Analytics status

Last updated: 2026-12-17.

## Current setup

Google Tag Manager container `GTM-PLFGPH3F` is installed in `index.html`, consent-gated by the site's own CookieAlert banner:

- The inline `dataLayer` initialization and the external GTM loader are both marked `type="text/plain"` with `data-cookiealert-category="analytics"`; the external loader uses `data-cookiealert-src="https://www.googletagmanager.com/gtm.js?id=GTM-PLFGPH3F"` and `data-cookiealert-async="true"`.
- The initial HTML therefore contains the guarded `GTM-PLFGPH3F` reference, but `gtm.js` does not load until the visitor accepts the Analytics category. There is no GTM `noscript` fallback, so nothing loads without consent.
- CookieAlert `consentVersion` was bumped from 1 to 2 when the container was added, so consent given while no analytics tool was active is asked for again.
- Google Analytics 4 property `noworries.gift` (property ID `570858435`) in Analytics account `Skaldcraft` (`51596008`), web data stream `https://noworries.gift` (stream ID `16573209855`), timezone `Europe/Madrid`, currency `EUR`.
- GA4 Measurement ID `G-NTXV4LLQK8`: tag `GA4 - noworries.gift` (Google Analytics tag) in `GTM-PLFGPH3F` fires on All Pages with no additional consent check in GTM (CookieAlert loads GTM only after Analytics consent), published as container version 3 on 2026-12-17.
- The banner copy, cookie policy and privacy policy name Google Analytics 4 (`G-NTXV4LLQK8`) and state that GTM loads only after Analytics consent and that no marketing tool is active.

## Consent mechanism

CookieAlert exposes three categories: necessary, analytics and marketing. Guarded scripts stay inert as `text/plain` placeholders and are only turned into real scripts when their category is accepted, following the same pattern used on ecochance.net. Revoking a category prevents future loads; a script already loaded in the current page view needs a reload to stop, which the banner copy explains.

## Security headers

The Content-Security-Policy in `server/middleware/securityHeaders.js` already allows the Google Tag Manager and Google Analytics domains needed once consent is given.

## Verification

- Initial HTML contains the guarded `GTM-PLFGPH3F` reference.
- Without accepting Analytics, no `gtm.js` request is made.
- After accepting Analytics, `gtm.js?id=GTM-PLFGPH3F` loads.
- Filters, product cards and the CookieAlert banner keep working.

## Eventos de la web

La web añade estos eventos a `dataLayer` solo con consentimiento de Analítica. Para que lleguen a GA4, cada uno necesita en GTM un activador de evento personalizado y su etiqueta de evento de GA4.

| Evento | Cuándo | Parámetros |
|---|---|---|
| `select_gift` | Clic en «Por qué elegirlo» | `product_id`, `product_name`, `profile_id`, `price_range`, `position`, `list_type` (`portada`, `filtro`, `perfil`) |
| `outbound_click` | Clic hacia Amazon u otra tienda | `product_id`, `product_name`, `profile_id`, `link_type`, `destination_host` |

`position` vale 0 fuera de la portada y de los resultados filtrados.
