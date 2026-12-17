# Analytics status

Last checked: 2026-12-17.

## Diagnosis

The initial HTML for noworries.gift contains no Google Tag Manager container and no Google Analytics tag. That is expected with the current configuration: there is no measurement setup to load.

Checked on 2026-12-17:

- Repository code search for `gtag`, `googletagmanager`, `GTM-`, `measurement`, `Google Analytics` and a GA4 Measurement ID pattern (`G-` followed by 8 or more uppercase letters or digits): no Measurement ID and no GTM container ID found. The only `gtag` reference is a guarded event call in `src/components/SeasonalBanner.jsx`; it does nothing while `window.gtag` is undefined.
- `.env.example`, `VITE_` / `import.meta.env` / `process.env` references, and the names of the repository Actions variables and secrets: no analytics variable.
- Cookie policy and privacy policy: both named Google Analytics, but neither contained a Measurement ID. Their copy has been corrected to state that no analytics or marketing tool is currently active.
- The Content Security Policy in `server/middleware/securityHeaders.js` already allows the Google Analytics and Google Tag Manager domains. Allowing a domain in the CSP does not load anything by itself.

Do not invent a Measurement ID, and do not reintroduce Cookiebot. CookieAlert is the consent manager for this site.

## What is needed to enable Google Analytics

1. Create (or locate) a Google Analytics 4 property for `noworries.gift` and provide its Measurement ID (`G-...`).
2. Add the tag to `index.html` behind CookieAlert consent, following the ecochance.net pattern: both the external script and the inline snippet use `type="text/plain"` and `data-cookiealert-category="analytics"`, so nothing loads until the visitor accepts the Analytics category. Do not add Google Tag Manager unless a container owned by this site already exists.
3. Update the consent banner copy, the cookie policy and the privacy policy in the same change so they name the active tool again, and make sure returning visitors are asked again if their stored consent predates the tool.
4. Verify in production: the initial HTML contains the consent-gated reference; rejecting loads no Google Analytics request; accepting the Analytics category loads it; filters and cards still work.
