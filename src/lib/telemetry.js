/**
 * Lightweight telemetry and logging for NoWorries.
 * Centralizes error reporting and performance tracking for production.
 * Sentry is loaded lazily only when SENTRY_DSN is configured — never blocks
 * module evaluation with top-level await.
 */

const IS_PROD = import.meta.env.PROD;

let _sentryInitPromise = null;
let _sentryClient = null;

async function _ensureSentry() {
  if (_sentryInitPromise) return _sentryClient;
  _sentryInitPromise = (async () => {
    try {
      const dsn = import.meta.env.VITE_SENTRY_DSN;
      if (!dsn) return;
      const SentryModule = await import('@sentry/react');
      SentryModule.init({
        dsn,
        environment: IS_PROD ? 'production' : 'development',
        tracesSampleRate: 0.1,
        integrations: [SentryModule.browserTracingIntegration()],
      });
      _sentryClient = SentryModule;
    } catch (_) { /* Sentry not available — safe fallback */ }
  })();
  await _sentryInitPromise;
  return _sentryClient;
}

export const telemetry = {
  /**
   * Log an error to the console and potentially to Sentry
   */
  error: async (context, message, data = {}) => {
    console.error(`[Telemetry][${context}] ${message}`, data);

    const sentry = await _ensureSentry();
    if (sentry) {
      sentry.captureException(new Error(message), {
        tags: { context },
        extra: data,
      });
    }
  },

  /**
   * Track performance metrics (like API response times)
   */
  trackTiming: async (name, durationMs, data = {}) => {
    if (!IS_PROD) {
      console.log(`[Telemetry][Timing] ${name}: ${durationMs.toFixed(1)}ms`, data);
    }

    const sentry = await _ensureSentry();
    if (sentry) {
      sentry.metrics?.distribution?.(name, durationMs, { unit: 'millisecond', tags: data });
    }
  },

  /**
   * Log user-facing events or business logic checkpoints
   */
  log: async (context, message, data = {}) => {
    if (!IS_PROD) {
      console.log(`[Telemetry][${context}] ${message}`, data);
    }

    const sentry = await _ensureSentry();
    if (sentry && IS_PROD) {
      sentry.addBreadcrumb({
        category: context,
        message,
        data,
        level: 'info',
      });
    }
  }
};
