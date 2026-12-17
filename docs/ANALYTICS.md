# Analytics status

Last updated: 2026-12-17.

## Current setup

Google Tag Manager container `GTM-PLFGPH3F` is installed in `index.html`, consent-gated by the site's own CookieAlert banner:

- The inline `dataLayer` initialization and the external GTM loader are both marked `type="text/plain"` with `data-cookiealert-category="analytics"`; the external loader uses `data-cookiealert-src="https://www.googletagmanager.com/gtm.js?id=GTM-PLFGPH3F"` and `data-cookiealert-async="true"`.
- The initial HTML therefore contains the guarded `GTM-PLFGPH3F` reference, but `gtm.js` does not load until the visitor accepts the Analytics category. There is no GTM `noscript` fallback, so nothing loads without consent.
- CookieAlert `consentVersion` was bumped from 1 to 2 when the container was added, so consent given while no analytics tool was active is asked for again.
- No GA4 Measurement ID is recorded in this repository. The tags inside the container are managed in Google Tag Manager, not here; do not claim a specific GA4 property from this codebase.
- The banner copy, cookie policy and privacy policy state that GTM loads only after Analytics consent and that no marketing tool is active.

## Consent mechanism

CookieAlert exposes three categories: necessary, analytics and marketing. Guarded scripts stay inert as `text/plain` placeholders and are only turned into real scripts when their category is accepted, following the same pattern used on ecochance.net. Revoking a category prevents future loads; a script already loaded in the current page view needs a reload to stop, which the banner copy explains.

## Security headers

The Content-Security-Policy in `server/middleware/securityHeaders.js` already allows the Google Tag Manager and Google Analytics domains needed once consent is given.

## Verification

- Initial HTML contains the guarded `GTM-PLFGPH3F` reference.
- Without accepting Analytics, no `gtm.js` request is made.
- After accepting Analytics, `gtm.js?id=GTM-PLFGPH3F` loads.
- Filters, product cards and the CookieAlert banner keep working.
