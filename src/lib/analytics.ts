import { FUNNEL_EVENTS, funnelFields, normalizeAcquisition, type FunnelEvent } from '../../lib/conversion-events';
import { apiUrl } from './api';
/**
 * Privacy-conscious event bridge for the existing Google Analytics loader.
 * Events contain product dimensions only: never prompts, filenames, UIDs or image URLs.
 */
export type AnalyticsValue = string | number | boolean;

declare global {
  interface Window {
    dataLayer?: unknown[];
    // Defined by the inline bootstrap in index.html before this bundle runs.
    gtag?: (command: 'event', eventName: string, parameters: Record<string, AnalyticsValue>) => void;
  }
}

type VisitorState = 'anonymous' | 'authenticated';
type Attribution = Record<string, string>;

const ATTRIBUTION_KEY = 'dlss:analytics:attribution:v1';
const FIRST_TOUCH_KEY = 'dlss:analytics:first_touch:v1';
const FIRST_TOUCH_TTL_MS = 30 * 86400 * 1000;
const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'] as const;
const recentOnce = new Map<string, number>();
const ROUTE_EVENT_NAMES = new Set(['page_view', 'studio_open', 'use_case_view', 'micro_tool_view']);
let funnelUser: { getIdToken(): Promise<string> } | null = null;
let visitorState: VisitorState = 'anonymous';

/**
 * Keep the account state as a coarse dimension only.  No uid, email or Firebase token is ever
 * sent to analytics; AuthContext calls this when Firebase settles.
 */
export function setAnalyticsAuthState(state: VisitorState, user: { getIdToken(): Promise<string> } | null = null) {
  visitorState = state;
  funnelUser = user;
}

const safeAttribution = (value: string) => value.trim().replace(/[^a-zA-Z0-9._~-]/g, '_').slice(0, 80);

function attribution(): Attribution {
  if (typeof window === 'undefined') return {};
  const current = new URL(window.location.href);
  const fromUrl: Attribution = {};
  for (const key of UTM_KEYS) {
    const value = current.searchParams.get(key);
    if (value) fromUrl[key] = safeAttribution(value);
  }
  // Persist only campaign labels, never the full URL. This lets a CTA on a later route (or a
  // return visit after OAuth / tab close within 30 days) retain the originating dlss5.app page.
  if (Object.keys(fromUrl).length) {
    try { window.sessionStorage.setItem(ATTRIBUTION_KEY, JSON.stringify(fromUrl)); } catch { /* private mode */ }
    try {
      window.localStorage.setItem(FIRST_TOUCH_KEY, JSON.stringify({ ...fromUrl, savedAt: Date.now() }));
    } catch { /* private mode */ }
  }
  let stored: Attribution = {};
  try {
    const raw = window.sessionStorage.getItem(ATTRIBUTION_KEY);
    if (raw) stored = JSON.parse(raw) as Attribution;
  } catch { /* private mode or malformed old value */ }
  let persisted: Attribution = {};
  try {
    const raw = window.localStorage.getItem(FIRST_TOUCH_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      const savedAt = Number(parsed.savedAt || 0);
      if (savedAt > 0 && Date.now() - savedAt <= FIRST_TOUCH_TTL_MS) {
        for (const key of UTM_KEYS) {
          if (typeof parsed[key] === 'string' && parsed[key]) persisted[key] = parsed[key] as string;
        }
      }
    }
  } catch { /* private mode or malformed old value */ }
  const referrer = document.referrer;
  let referrerDomain = 'direct';
  try {
    if (referrer) {
      const host = new URL(referrer).hostname;
      if (host && host !== current.hostname) referrerDomain = safeAttribution(host);
    }
  } catch { /* ignore malformed referrers */ }
  const merged = { ...persisted, ...stored, ...fromUrl, referrer_domain: referrerDomain };
  return { ...merged, ...normalizeAcquisition(merged) };
}

export const fileSizeBucket = (bytes: number) => {
  if (!Number.isFinite(bytes) || bytes < 0) return 'unknown';
  if (bytes < 1024 * 1024) return '<1MB';
  if (bytes < 5 * 1024 * 1024) return '1-5MB';
  if (bytes < 10 * 1024 * 1024) return '5-10MB';
  return '>10MB';
};

export const pixelBucket = (width: number, height: number) => {
  const pixels = width * height;
  if (!Number.isFinite(pixels) || pixels <= 0) return 'unknown';
  if (pixels <= 1024 * 1024) return '<=1MP';
  if (pixels <= 4 * 1024 * 1024) return '1-4MP';
  if (pixels <= 16 * 1024 * 1024) return '4-16MP';
  return '>16MP';
};

/**
 * Send one command to the GA dataLayer in the shape gtag.js actually consumes.
 *
 * gtag.js only reads `arguments` objects — that is what `index.html`'s own `gtag()` pushes. A plain
 * Array looks identical to us (same 0/1/2 slots, same length) and is silently dropped, which is why
 * every custom event on this site was missing from GA4 while `page_view` still appeared: GA4's own
 * automatic hit was the only thing arriving. Verified from the outside on 2026-10-13 by pushing both
 * shapes into the live dataLayer and watching google-analytics.com/g/collect.
 */
function gtag(...args: unknown[]) {
  const dataLayer = (window.dataLayer ??= []);
  const push = function () { dataLayer.push(arguments); };
  push.apply(null, args);
}

/**
 * Send one product event to GA4.
 *
 * Two traps, both measured from the outside on the live page on 2026-10-13 while watching
 * google-analytics.com/g/collect:
 *
 * 1. **Shape.** A plain Array pushed into `dataLayer` is not a gtag command and gtag.js ignores it —
 *    that is why every custom event was missing from GA4 while its own `page_view` still showed up.
 *    The `arguments` shape that `index.html`'s own `gtag()` pushes does arrive.
 * 2. **Order.** gtag.js only forwards `event` commands it finds *after* a `config` command, so the
 *    queue has to exist before this bundle runs: `index.html` now bootstraps `js`/`config`
 *    synchronously in the head. The loader script itself still waits for `window.load`, because
 *    googletagmanager.com is unreachable from mainland China and a hanging request there used to
 *    delay every visitor's load event. While the loader is still in flight the command simply queues
 *    inside `dataLayer` — that is the normal gtag contract and needs no help from here.
 */
function sendEvent(name: string, params: Record<string, AnalyticsValue>) {
  if (typeof window.gtag === 'function') {
    window.gtag('event', name, params);
    return;
  }
  // The inline bootstrap defines window.gtag before this bundle loads; if it is somehow missing,
  // fall back to pushing the same command in the shape gtag.js understands.
  gtag('event', name, params);
}

/** Push a gtag-compatible event without a hard dependency on the GA script. */
export function trackEvent(name: string, params: Record<string, AnalyticsValue | undefined> = {}) {
  if (typeof window === 'undefined') return;
  const clean = Object.fromEntries(Object.entries(params).filter(([, value]) => value !== undefined));
  const context: Record<string, AnalyticsValue> = {
    ...attribution(),
    visitor_state: visitorState,
    locale: document.documentElement.lang || navigator.language.split('-')[0] || 'en',
    page_path: window.location.pathname,
  };
  // React StrictMode intentionally mounts effects twice in development. Route/open events are
  // visits, not button actions, so suppress the duplicate while preserving a later revisit.
  if (ROUTE_EVENT_NAMES.has(name)) {
    const key = `${name}:${window.location.pathname}:${String(clean.tool || clean.use_case || '')}`;
    const now = Date.now();
    const previous = recentOnce.get(key);
    if (previous && now - previous < 1500) return;
    recentOnce.set(key, now);
  }
  sendEvent(name, { ...context, ...clean });
  // Authenticated first-party events survive blocked Google scripts. No anonymous fingerprinting.
  if (funnelUser && FUNNEL_EVENTS.includes(name as FunnelEvent)) {
    const id = crypto.randomUUID(), actor = funnelUser;
    const acq = {
      acq_source: context.acq_source,
      acq_page: context.acq_page,
      acq_placement: context.acq_placement,
    };
    void actor.getIdToken().then(token => fetch(apiUrl('/api/me/funnel'), {
      method: 'POST', keepalive: true, signal: AbortSignal.timeout(8000),
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
      body: JSON.stringify({ id, event: name, dimensions: funnelFields({ ...acq, ...clean, tool: clean.tool ?? clean.mode, result: clean.result === 'free_sample' ? 'sample' : clean.result }) }),
    })).catch(() => { /* Measurement never blocks the product. */ });
  }
}

/** StrictMode can mount a route effect twice; suppress only same-tick duplicates. */
export function trackEventOnce(key: string, name: string, params: Record<string, AnalyticsValue | undefined> = {}) {
  const now = Date.now();
  const previous = recentOnce.get(key);
  if (previous && now - previous < 1500) return;
  recentOnce.set(key, now);
  trackEvent(name, params);
}

export function trackRouteView(path: string) {
  trackEventOnce(`route:${path}`, 'page_view', { page_path: path });
}

/** Public share links can be added without changing this tracker. A share token is never emitted. */
export function trackShareLinkAccess(path = window.location.pathname) {
  trackEventOnce(`share-link:${path}`, 'share_link_access', { share_surface: 'public_preview' });
}
