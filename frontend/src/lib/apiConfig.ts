/**
 * Default public Render backend URL used automatically in production builds
 * unless `VITE_API_BASE_URL` overrides it (set `'same-origin'` or `'/'`
 * to force relative `/api/*` requests).
 */
export const DEFAULT_DEPLOYED_BACKEND_URL = 'https://courtkalesh-1.onrender.com';

const HEALTH_WARM_TIMEOUT_MS = 18_000;
let warmPromise: Promise<void> | null = null;

/**
 * Resolves the backend API base URL from `VITE_API_BASE_URL`, automatically
 * falling back to the Render backend in production builds while preserving Vite's
 * `/api` proxy during local development.
 */
export function getApiBaseUrl(): string {
  const rawBase = import.meta.env?.VITE_API_BASE_URL;
  const configured =
    typeof rawBase === 'string' ? rawBase.trim().replace(/\/+$/, '') : '';
  if (configured) {
    if (configured === '/' || configured.toLowerCase() === 'same-origin') {
      return '';
    }
    return configured;
  }

  if (import.meta.env?.PROD) {
    return DEFAULT_DEPLOYED_BACKEND_URL;
  }
  return '';
}

/**
 * Builds an absolute or relative backend endpoint URL for `/api/...` routes.
 */
export function buildApiUrl(path: string): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const base = getApiBaseUrl();
  return base ? `${base}${normalizedPath}` : normalizedPath;
}

/**
 * Sends a single non-blocking `/api/health` warmup ping on app startup so a
 * sleeping Render free-tier service wakes while the user is still in setup.
 */
export function warmBackendConnection(): void {
  if (typeof window === 'undefined' || typeof fetch !== 'function') return;
  if (warmPromise) return;

  const healthUrl = buildApiUrl('/api/health');
  const controller =
    typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller
    ? window.setTimeout(() => controller.abort(), HEALTH_WARM_TIMEOUT_MS)
    : null;

  warmPromise = fetch(healthUrl, {
    method: 'GET',
    cache: 'no-store',
    signal: controller?.signal,
  })
    .then(() => undefined)
    .catch(() => undefined)
    .finally(() => {
      if (timer !== null) window.clearTimeout(timer);
    });
}
