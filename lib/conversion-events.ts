/** Only bounded product dimensions; never file names, prompts, URLs or customer identifiers. */
export const FUNNEL_EVENTS = ['signup_complete', 'quota_notice_view', 'quota_plan_click', 'pricing_view', 'plan_select', 'checkout_login_required', 'checkout_return',
  'checkout_cancel', 'checkout_redirect', 'checkout_failure', 'image_selected', 'upload_start', 'upload_success', 'upload_failure',
  'generation_request_error', 'generation_start', 'generation_success', 'generation_failure', 'download_click'] as const;
export type FunnelEvent = typeof FUNNEL_EVENTS[number];
const choices: Record<string, readonly string[]> = {
  error_reason: [
    'insufficient_credits', 'daily_limit', 'upload_limit', 'concurrency_limit',
    'PROMPT_NOT_APPROVED', 'account_missing', 'network_or_put', 'invalid_file_name',
    'oversize', 'provider_422', 'provider_404', 'provider_5xx', 'timeout',
    'provider_error', 'rate_limited', 'unknown',
  ],
  plan: ['free', 'pro', 'team'], provider: ['waffo'],
  intent: ['upload', 'sample', 'download'], result: ['generation', 'sample'],
  source: ['free_sample', 'uploaded_image'],
  tool: ['edit', 'enhance', 'together', 'interior', 'retouch', 'makeup', 'tryon', 'cutout', 'erase', 'vectorize', 'game-character-style', 'headshot', 'fetch'],
  error_category: ['network', 'credits', 'rate_limit', 'validation', 'authentication', 'provider', 'unknown'],
  auth_method: ['email', 'google', 'unknown'],
  acq_source: ['dlss5_app', 'github', 'google', 'bing', 'x', 'reddit', 'direct', 'other'],
  acq_page: ['home', 'gpu_detail', 'supported_cards', 'games', 'compare', 'visual_enhancer', 'video_enhancer', 'open_source', 'blog_list', 'blog_post', 'studio', 'updates', 'site_info', 'other'],
  acq_placement: ['hero_cta', 'quota_pill', 'quota_gate', 'result_upsell', 'next_step_card', 'download_cta', 'pricing_cta', 'sticky_bar', 'inline_link', 'footer_link', 'other'],
};

/** Map raw UTM/referrer strings into strictly bounded acquisition enums (zero PII). */
export function normalizeAcquisition(raw: {
  utm_source?: string;
  utm_campaign?: string;
  utm_content?: string;
  referrer_domain?: string;
}): { acq_source: string; acq_page: string; acq_placement: string } {
  const src = (raw.utm_source || '').toLowerCase();
  const ref = (raw.referrer_domain || '').toLowerCase();
  let acq_source = 'direct';
  if (src === 'dlss5_app' || src === 'dlss5app' || ref.endsWith('dlss5.app')) acq_source = 'dlss5_app';
  else if (src.includes('github') || ref.endsWith('github.com')) acq_source = 'github';
  else if (src.includes('google') || ref.includes('google.')) acq_source = 'google';
  else if (src.includes('bing') || ref.includes('bing.com')) acq_source = 'bing';
  else if (src === 'x' || src === 'twitter' || ref === 't.co' || ref.endsWith('x.com') || ref.endsWith('twitter.com')) acq_source = 'x';
  else if (src.includes('reddit') || ref.endsWith('reddit.com')) acq_source = 'reddit';
  else if (src || (ref && ref !== 'direct')) acq_source = 'other';

  const camp = (raw.utm_campaign || '').toLowerCase();
  const acq_page = choices.acq_page.includes(camp) ? camp : 'other';

  const content = (raw.utm_content || '').toLowerCase();
  const acq_placement = choices.acq_placement.includes(content) ? content : 'other';

  return { acq_source, acq_page, acq_placement };
}
export function funnelFields(value: unknown): Record<string, string> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  return Object.fromEntries(Object.entries(value).filter(([k,v]) => typeof v === 'string' && choices[k]?.includes(v)));
}
export function parseFunnelEvent(body: unknown) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;
  const b = body as Record<string, unknown>;
  if (!FUNNEL_EVENTS.includes(b.event as FunnelEvent) || typeof b.id !== 'string' ||
    !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(b.id)) return null;
  return { event: b.event as FunnelEvent, id: b.id, dimensions: funnelFields(b.dimensions) };
}

/** Classify only the transport status, never the provider message or prompt. */
export function funnelErrorCategory(status?: number) {
  return status === 402 ? 'credits' : status === 429 ? 'rate_limit' : status === 401 ? 'authentication'
    : status === 400 || status === 413 || status === 422 ? 'validation' : status && status >= 500 ? 'provider' : 'network';
}

/** Map a raw provider/job error code string into strictly bounded enum dimensions (zero raw text). */
export function classifyGenerationError(rawError?: unknown): { error_category: string; error_reason: string } {
  const msg = typeof rawError === 'string' ? rawError.trim() : '';
  if (!msg) return { error_category: 'unknown', error_reason: 'unknown' };
  if (/422|width must be between|height must be between|invalid|validation/i.test(msg)) {
    return { error_category: 'validation', error_reason: 'provider_422' };
  }
  if (/provider_404|\b404\b/i.test(msg)) {
    return { error_category: 'provider', error_reason: 'provider_404' };
  }
  if (/timeout|timed out|abort/i.test(msg)) {
    return { error_category: 'network', error_reason: 'timeout' };
  }
  if (/429|rate.?limit|daily_limit/i.test(msg)) {
    return { error_category: 'rate_limit', error_reason: 'rate_limited' };
  }
  if (/provider_5|\b50[0234]\b/i.test(msg)) {
    return { error_category: 'provider', error_reason: 'provider_5xx' };
  }
  return { error_category: 'provider', error_reason: 'provider_error' };
}

/** Only explicit application quota codes justify a plans link. Never infer it from HTTP429 alone. */
export function quotaPlanReason(error: unknown): 'insufficient_credits' | 'daily_limit' | null {
  if (!error || typeof error !== 'object') return null;
  const e = error as {status?: unknown; code?: unknown};
  return e.status === 402 && e.code === 'insufficient_credits' ? 'insufficient_credits'
    : e.status === 429 && e.code === 'daily_limit' ? 'daily_limit' : null;
}
