import type { Firestore } from 'firebase-admin/firestore';

export interface AcquisitionRow {
  key: string;
  acqSource: string;
  acqPage: string;
  signups: number;
  uniqueActivatedUsers: number;
  genSuccess: number;
  pricingViews: number;
  checkoutRedirects: number;
}

export interface DailySignupPoint {
  day: string;
  signups: number;
}

export interface OwnerMetricsReport {
  checkedAt: string;
  windowHours: number;
  sampleFloor: {
    minUploadStart: number;
    minSignupSample: number;
  };
  usersSummary: {
    totalRealUsers: number;
    signups24h: number;
    signups7d: number;
    signupsWindow: number;
    activePaidSubscribers: number;
    dailySignups7d: DailySignupPoint[];
  };
  revenueSummary: {
    paidOrdersTotal: number;
    paidOrdersWindow: number;
    grossUsdTotal: number;
    grossUsdWindow: number;
    refundsWindow: number;
  };
  guestTrySummary: {
    runsWindow: number;
    succeededWindow: number;
  };
  uploadGate: {
    verdict: 'PASS' | 'WATCH' | 'FAIL' | 'INSUFFICIENT_SAMPLE';
    uploadStart: number;
    uploadSuccess: number;
    uploadFailure: number;
    failureRatePct: number | null;
  };
  generationSummary: {
    generationStart: number;
    generationSuccess: number;
    generationFailure: number;
    generationRequestError: number;
    dailyLimitHits: number;
    networkSubmitErrors: number;
  };
  monetizationSummary: {
    signupsAttributed: number;
    signupSampleVerdict: 'SUFFICIENT_SAMPLE' | 'INSUFFICIENT_SAMPLE';
    quotaNoticeView: number;
    quotaPlanClick: number;
    pricingView: number;
    planSelect: number;
    checkoutLoginRequired: number;
    checkoutRedirect: number;
  };
  acquisitionFunnel: AcquisitionRow[];
  errorBreakdown: Record<string, number>;
}

const MIN_UPLOAD_SAMPLE = 40;
const MIN_SIGNUP_SAMPLE = 20;

const TEST_UID_RE = /^(conversion-qa|test|qa|smoke|waffo|highlights-smoke|acceptance)/i;
const TEST_EMAIL_RE = /(example\.com|example\.invalid|desktop-smoke-|conversion-qa|^smoke)/i;

function toMs(val: unknown): number {
  if (typeof val === 'number') return val;
  if (val && typeof (val as { toMillis?: () => number }).toMillis === 'function') {
    return (val as { toMillis: () => number }).toMillis();
  }
  if (typeof val === 'string') {
    const parsed = Date.parse(val);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

function dayKey(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

/**
 * Aggregates zero-PII business and reliability KPIs across `users`, `billing_orders`,
 * `guest_try_results`, and `conversion_events`. Shared between `/api/admin/overview`
 * and `scripts/gate-metrics.mjs` so browser and CLI report identical truth.
 */
export async function collectOwnerMetrics(
  db: Firestore,
  options: { windowHours?: number; excludedUids?: Set<string>; excludedEmails?: Set<string> } = {},
): Promise<OwnerMetricsReport> {
  const windowHours = Math.max(1, Math.min(720, Math.floor(options.windowHours ?? 72)));
  const excludedUids = options.excludedUids ?? new Set<string>();
  const excludedEmails = options.excludedEmails ?? new Set<string>();

  const now = Date.now();
  const cutoffWindow = now - windowHours * 3600e3;
  const cutoff24h = now - 24 * 3600e3;
  const cutoff7d = now - 7 * 24 * 3600e3;

  const isRealUid = (uid: unknown): uid is string =>
    typeof uid === 'string' && uid.length > 0 && !excludedUids.has(uid) && !TEST_UID_RE.test(uid);

  const [usersSnap, ordersSnap, guestSnap, eventsSnap] = await Promise.all([
    db
      .collection('users')
      .select('email', 'tier', 'createdAt', 'waffoSubscriptionStatus', 'currentPeriodEnd')
      .limit(10000)
      .get(),
    db
      .collection('billing_orders')
      .select('uid', 'kind', 'amountTotal', 'currency', 'createdAt', 'stale')
      .limit(5000)
      .get()
      .catch(() => ({ docs: [] })),
    db
      .collection('guest_try_results')
      .select('status', 'createdAt')
      .limit(5000)
      .get()
      .catch(() => ({ docs: [] })),
    db
      .collection('conversion_events')
      .select('uid', 'createdAt', 'event', 'dimensions')
      .limit(15000)
      .get(),
  ]);

  // Build last-7-days calendar buckets (oldest -> today)
  const dailyMap = new Map<string, number>();
  for (let i = 6; i >= 0; i -= 1) {
    dailyMap.set(dayKey(now - i * 86400e3), 0);
  }

  let totalRealUsers = 0;
  let signups24h = 0;
  let signups7d = 0;
  let signupsWindow = 0;
  let activePaidSubscribers = 0;
  const realUserIds = new Set<string>();

  for (const doc of usersSnap.docs) {
    const uid = doc.id;
    const data = doc.data() as Record<string, unknown>;
    const email = typeof data.email === 'string' ? data.email.trim().toLowerCase() : '';
    if (!isRealUid(uid) || (email && (excludedEmails.has(email) || TEST_EMAIL_RE.test(email)))) {
      excludedUids.add(uid);
      continue;
    }
    realUserIds.add(uid);
    totalRealUsers += 1;

    const createdMs = toMs(data.createdAt);
    if (createdMs >= cutoff24h) signups24h += 1;
    if (createdMs >= cutoff7d) {
      signups7d += 1;
      const d = dayKey(createdMs);
      if (dailyMap.has(d)) dailyMap.set(d, (dailyMap.get(d) || 0) + 1);
    }
    if (createdMs >= cutoffWindow) signupsWindow += 1;

    const tier = typeof data.tier === 'string' ? data.tier : 'free';
    const periodEndSec = Number(data.currentPeriodEnd || 0);
    const expired = periodEndSec > 0 && periodEndSec <= now / 1000;
    if (tier !== 'free' && !expired) {
      activePaidSubscribers += 1;
    }
  }

  let paidOrdersTotal = 0;
  let paidOrdersWindow = 0;
  let grossUsdTotal = 0;
  let grossUsdWindow = 0;
  let refundsWindow = 0;

  for (const doc of ordersSnap.docs) {
    const data = doc.data() as Record<string, unknown>;
    if (data.stale === true) continue;
    if (data.uid && !isRealUid(data.uid)) continue;
    const kind = String(data.kind || '');
    const amountRaw = Number(data.amountTotal || 0);
    // Waffo stores cents when >= 100 or USD integer; guard safely
    const amountUsd = Number.isFinite(amountRaw) ? (amountRaw >= 100 ? amountRaw / 100 : amountRaw) : 0;
    const createdMs = toMs(data.createdAt);
    if (kind === 'subscription' || kind === 'purchase') {
      paidOrdersTotal += 1;
      grossUsdTotal += amountUsd;
      if (createdMs >= cutoffWindow) {
        paidOrdersWindow += 1;
        grossUsdWindow += amountUsd;
      }
    } else if (kind === 'refund' && createdMs >= cutoffWindow) {
      refundsWindow += 1;
    }
  }

  let runsWindow = 0;
  let succeededWindow = 0;
  for (const doc of guestSnap.docs) {
    const data = doc.data() as Record<string, unknown>;
    const createdMs = toMs(data.createdAt);
    if (createdMs < cutoffWindow) continue;
    runsWindow += 1;
    if (data.status === 'SUCCEEDED') succeededWindow += 1;
  }

  const counts: Record<string, number> = {};
  const errorBreakdown: Record<string, number> = {};
  const acqBuckets = new Map<
    string,
    {
      acqSource: string;
      acqPage: string;
      signups: number;
      genSuccess: number;
      pricingViews: number;
      checkoutRedirects: number;
      activatedUids: Set<string>;
    }
  >();

  for (const doc of eventsSnap.docs) {
    const data = doc.data() as Record<string, unknown>;
    if (!isRealUid(data.uid) || toMs(data.createdAt) < cutoffWindow) continue;
    const ev = String(data.event || '');
    if (!ev) continue;
    counts[ev] = (counts[ev] || 0) + 1;

    const dim = (data.dimensions && typeof data.dimensions === 'object' ? data.dimensions : {}) as Record<
      string,
      string
    >;

    if (dim.acq_source || dim.acq_page) {
      const acqSource = dim.acq_source || 'unknown';
      const acqPage = dim.acq_page || 'other';
      const key = `${acqSource}|${acqPage}`;
      let row = acqBuckets.get(key);
      if (!row) {
        row = {
          acqSource,
          acqPage,
          signups: 0,
          genSuccess: 0,
          pricingViews: 0,
          checkoutRedirects: 0,
          activatedUids: new Set(),
        };
        acqBuckets.set(key, row);
      }
      if (ev === 'signup_complete') row.signups += 1;
      if (ev === 'generation_success') {
        row.genSuccess += 1;
        row.activatedUids.add(data.uid);
      }
      if (ev === 'pricing_view') row.pricingViews += 1;
      if (ev === 'checkout_redirect') row.checkoutRedirects += 1;
    }

    if (ev === 'upload_failure' || ev === 'generation_request_error' || ev === 'generation_failure') {
      const errKey = `${ev}|cat=${dim.error_category || '?'}|reason=${dim.error_reason || '?'}`;
      errorBreakdown[errKey] = (errorBreakdown[errKey] || 0) + 1;
    }
  }

  const uploadStart = counts.upload_start || 0;
  const uploadFail = counts.upload_failure || 0;
  const uploadFailRate = uploadStart > 0 ? Number(((uploadFail / uploadStart) * 100).toFixed(2)) : null;

  let uploadVerdict: OwnerMetricsReport['uploadGate']['verdict'] = 'INSUFFICIENT_SAMPLE';
  if (uploadStart >= MIN_UPLOAD_SAMPLE && uploadFailRate !== null) {
    uploadVerdict = uploadFailRate <= 10 ? 'PASS' : uploadFailRate <= 18 ? 'WATCH' : 'FAIL';
  }

  const genNetErr = Object.entries(errorBreakdown)
    .filter(([k]) => k.startsWith('generation_request_error|cat=network'))
    .reduce((sum, [, v]) => sum + v, 0);
  const dailyLimitHits = Object.entries(errorBreakdown)
    .filter(([k]) => k.includes('reason=daily_limit'))
    .reduce((sum, [, v]) => sum + v, 0);

  const signupsAttributed = counts.signup_complete || 0;

  const acquisitionFunnel: AcquisitionRow[] = [...acqBuckets.entries()]
    .map(([key, b]) => ({
      key,
      acqSource: b.acqSource,
      acqPage: b.acqPage,
      signups: b.signups,
      uniqueActivatedUsers: b.activatedUids.size,
      genSuccess: b.genSuccess,
      pricingViews: b.pricingViews,
      checkoutRedirects: b.checkoutRedirects,
    }))
    .sort((a, b) => b.signups - a.signups || b.checkoutRedirects - a.checkoutRedirects || b.genSuccess - a.genSuccess);

  return {
    checkedAt: new Date(now).toISOString(),
    windowHours,
    sampleFloor: {
      minUploadStart: MIN_UPLOAD_SAMPLE,
      minSignupSample: MIN_SIGNUP_SAMPLE,
    },
    usersSummary: {
      totalRealUsers,
      signups24h,
      signups7d,
      signupsWindow,
      activePaidSubscribers,
      dailySignups7d: [...dailyMap.entries()].map(([day, signups]) => ({ day, signups })),
    },
    revenueSummary: {
      paidOrdersTotal,
      paidOrdersWindow,
      grossUsdTotal: Number(grossUsdTotal.toFixed(2)),
      grossUsdWindow: Number(grossUsdWindow.toFixed(2)),
      refundsWindow,
    },
    guestTrySummary: {
      runsWindow,
      succeededWindow,
    },
    uploadGate: {
      verdict: uploadVerdict,
      uploadStart,
      uploadSuccess: counts.upload_success || 0,
      uploadFailure: uploadFail,
      failureRatePct: uploadFailRate,
    },
    generationSummary: {
      generationStart: counts.generation_start || 0,
      generationSuccess: counts.generation_success || 0,
      generationFailure: counts.generation_failure || 0,
      generationRequestError: counts.generation_request_error || 0,
      dailyLimitHits,
      networkSubmitErrors: genNetErr,
    },
    monetizationSummary: {
      signupsAttributed,
      signupSampleVerdict: signupsAttributed >= MIN_SIGNUP_SAMPLE ? 'SUFFICIENT_SAMPLE' : 'INSUFFICIENT_SAMPLE',
      quotaNoticeView: counts.quota_notice_view || 0,
      quotaPlanClick: counts.quota_plan_click || 0,
      pricingView: counts.pricing_view || 0,
      planSelect: counts.plan_select || 0,
      checkoutLoginRequired: counts.checkout_login_required || 0,
      checkoutRedirect: counts.checkout_redirect || 0,
    },
    acquisitionFunnel,
    errorBreakdown,
  };
}
