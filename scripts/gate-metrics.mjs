#!/usr/bin/env node
/**
 * Gate 3: Sample-Gated First-Party Executive Metrics Scorecard (Read-Only Firestore).
 *
 * Reads ONLY aggregated enum dimensions & counts across `users`, `billing_orders`,
 * `guest_try_results`, and `conversion_events` (zero PII). Writes a readable Markdown
 * scorecard to `docs/metrics-reports/YYYY-MM-DD.md` alongside stdout JSON.
 *
 * Usage:
 *   HTTPS_PROXY=http://127.0.0.1:1082 NODE_USE_ENV_PROXY=1 node scripts/gate-metrics.mjs [--hours 72]
 */

import { createRequire } from 'node:module';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const req = createRequire(resolve(root, 'package.json'));

const envCandidates = [
  resolve(root, '.env.local'),
  resolve(process.env.HOME || '', 'code/shou/dlss5main/.env.local'),
];
const envPath = envCandidates.find((p) => existsSync(p));
if (!envPath) {
  console.error('GATE-METRICS ERROR: No .env.local found for read-only Firestore credentials.');
  process.exit(2);
}
req('dotenv').config({ path: envPath, quiet: true });

const hoursArgIdx = process.argv.indexOf('--hours');
const windowHours = hoursArgIdx !== -1 ? Math.max(1, Number(process.argv[hoursArgIdx + 1]) || 72) : 72;
const MIN_UPLOAD_SAMPLE = 40;
const MIN_SIGNUP_SAMPLE = 20;

const { initializeApp, cert } = req('firebase-admin/app');
const { getFirestore } = req('firebase-admin/firestore');
const { getAuth } = req('firebase-admin/auth');

const app = initializeApp(
  {
    credential: cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON)),
    projectId: process.env.FIREBASE_PROJECT_ID,
  },
  'gate-metrics-read',
);
const db = getFirestore(app, process.env.FIREBASE_DATABASE_ID);
db.settings({ preferRest: true });

const ownerEmail = 'wustwangsheng@gmail.com';
const ownerUid = (await getAuth(app).getUserByEmail(ownerEmail)).uid;
const excludedUids = new Set([ownerUid]);
const TEST_UID_RE = /^(conversion-qa|test|qa|smoke|waffo|highlights-smoke|acceptance)/i;
const TEST_EMAIL_RE = /(example\.com|example\.invalid|desktop-smoke-|conversion-qa|^smoke)/i;

const toMs = (x) => (typeof x === 'number' ? x : x?.toMillis ? x.toMillis() : Date.parse(x || '') || 0);
const dayKey = (ms) => new Date(ms).toISOString().slice(0, 10);
const isRealUid = (u) => typeof u === 'string' && u.length > 0 && !excludedUids.has(u) && !TEST_UID_RE.test(u);

const now = Date.now();
const cutoffWindow = now - windowHours * 3600e3;
const cutoff24h = now - 24 * 3600e3;
const cutoff7d = now - 7 * 24 * 3600e3;

const [usersSnap, ordersSnap, guestSnap, eventsSnap] = await Promise.all([
  db.collection('users').select('email', 'tier', 'createdAt', 'waffoSubscriptionStatus', 'currentPeriodEnd').limit(10000).get(),
  db.collection('billing_orders').select('uid', 'kind', 'amountTotal', 'currency', 'createdAt', 'stale').limit(5000).get().catch(() => ({ docs: [] })),
  db.collection('guest_try_results').select('status', 'createdAt').limit(5000).get().catch(() => ({ docs: [] })),
  db.collection('conversion_events').select('uid', 'createdAt', 'event', 'dimensions').limit(15000).get(),
]);

const dailyMap = new Map();
for (let i = 6; i >= 0; i -= 1) dailyMap.set(dayKey(now - i * 86400e3), 0);

let totalRealUsers = 0;
let signups24h = 0;
let signups7d = 0;
let signupsWindow = 0;
let activePaidSubscribers = 0;

for (const doc of usersSnap.docs) {
  const uid = doc.id;
  const x = doc.data();
  const email = typeof x.email === 'string' ? x.email.trim().toLowerCase() : '';
  if (!isRealUid(uid) || (email && (email === ownerEmail || TEST_EMAIL_RE.test(email)))) {
    excludedUids.add(uid);
    continue;
  }
  totalRealUsers += 1;
  const createdMs = toMs(x.createdAt);
  if (createdMs >= cutoff24h) signups24h += 1;
  if (createdMs >= cutoff7d) {
    signups7d += 1;
    const dk = dayKey(createdMs);
    if (dailyMap.has(dk)) dailyMap.set(dk, dailyMap.get(dk) + 1);
  }
  if (createdMs >= cutoffWindow) signupsWindow += 1;
  const periodEndSec = Number(x.currentPeriodEnd || 0);
  const expired = periodEndSec > 0 && periodEndSec <= now / 1000;
  if ((x.tier || 'free') !== 'free' && !expired) activePaidSubscribers += 1;
}

let paidOrdersTotal = 0;
let paidOrdersWindow = 0;
let grossUsdTotal = 0;
let grossUsdWindow = 0;
let refundsWindow = 0;

for (const doc of ordersSnap.docs) {
  const x = doc.data();
  if (x.stale === true) continue;
  if (x.uid && !isRealUid(x.uid)) continue;
  const amtRaw = Number(x.amountTotal || 0);
  const amtUsd = Number.isFinite(amtRaw) ? (amtRaw >= 100 ? amtRaw / 100 : amtRaw) : 0;
  const createdMs = toMs(x.createdAt);
  if (x.kind === 'subscription' || x.kind === 'purchase') {
    paidOrdersTotal += 1;
    grossUsdTotal += amtUsd;
    if (createdMs >= cutoffWindow) {
      paidOrdersWindow += 1;
      grossUsdWindow += amtUsd;
    }
  } else if (x.kind === 'refund' && createdMs >= cutoffWindow) {
    refundsWindow += 1;
  }
}

let guestRunsWindow = 0;
let guestSucceededWindow = 0;
for (const doc of guestSnap.docs) {
  const x = doc.data();
  if (toMs(x.createdAt) < cutoffWindow) continue;
  guestRunsWindow += 1;
  if (x.status === 'SUCCEEDED') guestSucceededWindow += 1;
}

const counts = {};
const errorBreakdown = {};
const byAcq = {};
const activeGenUsersByAcq = {};

for (const doc of eventsSnap.docs) {
  const x = doc.data();
  if (!isRealUid(x.uid) || toMs(x.createdAt) < cutoffWindow) continue;
  counts[x.event] = (counts[x.event] || 0) + 1;
  const dim = x.dimensions || {};
  if (dim.acq_source || dim.acq_page) {
    const acqKey = `${dim.acq_source || 'unknown'}|${dim.acq_page || 'other'}`;
    if (!byAcq[acqKey]) {
      byAcq[acqKey] = { signups: 0, genSuccess: 0, pricingViews: 0, checkoutRedirects: 0 };
      activeGenUsersByAcq[acqKey] = new Set();
    }
    if (x.event === 'signup_complete') byAcq[acqKey].signups += 1;
    if (x.event === 'generation_success') {
      byAcq[acqKey].genSuccess += 1;
      activeGenUsersByAcq[acqKey].add(x.uid);
    }
    if (x.event === 'pricing_view') byAcq[acqKey].pricingViews += 1;
    if (x.event === 'checkout_redirect') byAcq[acqKey].checkoutRedirects += 1;
  }
  if (x.event === 'upload_failure' || x.event === 'generation_request_error' || x.event === 'generation_failure') {
    const k = `${x.event}|cat=${dim.error_category || '?'}|reason=${dim.error_reason || '?'}`;
    errorBreakdown[k] = (errorBreakdown[k] || 0) + 1;
  }
}

const uploadStart = counts.upload_start || 0;
const uploadFail = counts.upload_failure || 0;
const uploadFailRate = uploadStart > 0 ? Number(((uploadFail / uploadStart) * 100).toFixed(2)) : null;

let uploadVerdict = 'INSUFFICIENT_SAMPLE';
if (uploadStart >= MIN_UPLOAD_SAMPLE && uploadFailRate !== null) {
  uploadVerdict = uploadFailRate <= 10 ? 'PASS' : uploadFailRate <= 18 ? 'WATCH' : 'FAIL';
}

const genNetErr = Object.entries(errorBreakdown)
  .filter(([k]) => k.startsWith('generation_request_error|cat=network'))
  .reduce((s, [, v]) => s + v, 0);
const dailyLimitHits = Object.entries(errorBreakdown)
  .filter(([k]) => k.includes('reason=daily_limit'))
  .reduce((s, [, v]) => s + v, 0);

const acquisitionFunnel = Object.fromEntries(
  Object.entries(byAcq).map(([k, v]) => [k, { ...v, uniqueActivatedUsers: activeGenUsersByAcq[k]?.size || 0 }]),
);
const totalAttributedSignups = counts.signup_complete || 0;
const signupSampleVerdict = totalAttributedSignups >= MIN_SIGNUP_SAMPLE ? 'SUFFICIENT_SAMPLE' : 'INSUFFICIENT_SAMPLE';

const report = {
  checkedAt: new Date(now).toISOString(),
  windowHours,
  sampleFloor: { minUploadStart: MIN_UPLOAD_SAMPLE, minSignupSample: MIN_SIGNUP_SAMPLE },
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
    runsWindow: guestRunsWindow,
    succeededWindow: guestSucceededWindow,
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
    signupsAttributed: totalAttributedSignups,
    signupSampleVerdict,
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

// Write readable Markdown Executive Scorecard alongside stdout JSON
const reportDir = join(root, 'docs/metrics-reports');
mkdirSync(reportDir, { recursive: true });
const today = dayKey(now);
const mdPath = join(reportDir, `${today}.md`);
const acqRows = Object.entries(acquisitionFunnel);
const md = [
  `# DLSS5NVIDIA Executive Growth Scorecard (${today}, ${windowHours}h window)`,
  '',
  `- Checked At: \`${report.checkedAt}\``,
  `- Live Owner Dashboard: \`https://www.dlss5nvidia.com/admin\``,
  '',
  '## Core KPI Summary',
  '| Metric | Value | Gate / Status |',
  '| --- | --- | --- |',
  `| Total Real Registered Users | **${totalRealUsers}** | 24h: **+${signups24h}** · 7d: **+${signups7d}** · ${windowHours}h: **+${signupsWindow}** |`,
  `| Active Paid Subscribers | **${activePaidSubscribers}** | Paid orders (${windowHours}h): **${paidOrdersWindow}** (\$${report.revenueSummary.grossUsdWindow}) · All-time: ${paidOrdersTotal} (\$${report.revenueSummary.grossUsdTotal}) |`,
  `| Upload Reliability Gate | **${uploadFailRate ?? 'n/a'}%** fail (${uploadFail}/${uploadStart}) | **${uploadVerdict}** (floor n≥${MIN_UPLOAD_SAMPLE}, pass ≤10%) |`,
  `| Generation Throughput | **${report.generationSummary.generationSuccess}** succeeded | Failed: ${report.generationSummary.generationFailure} · Network err: ${genNetErr} |`,
  `| Guest Try (${windowHours}h) | **${guestRunsWindow}** runs | Succeeded: **${guestSucceededWindow}** |`,
  `| Monetization Funnel (${windowHours}h) | Pricing views: **${report.monetizationSummary.pricingView}** | Plan selects: **${report.monetizationSummary.planSelect}** · Checkouts: **${report.monetizationSummary.checkoutRedirect}** |`,
  `| Attributed Signups (${windowHours}h) | **${totalAttributedSignups}** | **${signupSampleVerdict}** (floor n≥${MIN_SIGNUP_SAMPLE}) |`,
  '',
  '## 7-Day Daily Real Signups',
  '| Date | New Signups |',
  '| --- | --- |',
  ...report.usersSummary.dailySignups7d.map((d) => `| ${d.day} | ${d.signups} |`),
  '',
  '## Per-Page Attribution Funnel (`acq_source|acq_page`)',
  acqRows.length
    ? ['| Source \\| Page | Signups | Activated Users | Gen Success | Pricing Views | Checkouts |', '| --- | ---: | ---: | ---: | ---: | ---: |', ...acqRows.map(([k, v]) => `| \`${k}\` | ${v.signups} | ${v.uniqueActivatedUsers} | ${v.genSuccess} | ${v.pricingViews} | ${v.checkoutRedirects} |`)].join('\n')
    : '_No attributed events recorded in this window yet — populates automatically as visitors click through from `dlss5.app`._',
  '',
].join('\n');
writeFileSync(mdPath, md);

console.log(JSON.stringify({ ...report, markdownReportPath: mdPath }, null, 2));
await app.delete();
process.exit(uploadVerdict === 'FAIL' ? 1 : 0);
