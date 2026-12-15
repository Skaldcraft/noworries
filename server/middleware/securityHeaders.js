/**
 * Shared security headers middleware — single source of truth.
 * Import in all server entrypoints (static-server.js, api-proxy.js, ping-only.js)
 * to avoid drift (SEC-004).
 */
export function securityHeaders(req, res, next) {
  res.set('X-Content-Type-Options', 'nosniff');
  res.set('X-Frame-Options', 'DENY');
  res.set('X-XSS-Protection', '1; mode=block');
  res.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  res.set(
    'Content-Security-Policy',
    [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' https://consent.cookiebot.com https://consentcdn.cookiebot.com https://www.googletagmanager.com https://www.google-analytics.com https://static.cloudflareinsights.com",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com",
      "img-src 'self' data: https: blob:",
      "connect-src 'self' https://www.google-analytics.com https://analytics.google.com https://consent.cookiebot.com https://consentcdn.cookiebot.com https://cloudflareinsights.com",
      "frame-src https://consent.cookiebot.com https://consentcdn.cookiebot.com",
      "object-src 'none'",
      "base-uri 'self'",
    ].join('; ')
  );
  next();
}
