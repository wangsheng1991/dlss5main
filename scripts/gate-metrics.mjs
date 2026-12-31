#!/usr/bin/env node
/**
 * Gate 3: Sample-Gated First-Party Metrics Readout (Read-Only Firestore).
 *
 * Reads ONLY aggregated enum dimensions from `conversion_events` (zero PII, zero prompts,
 * zero emails, zero filenames). Enforces minimum sample floors so small single-day samples
 * report INSUFFICIENT_SAMPLE instead of premature PASS.
 *
 * Usage:
 *   HTTPS_PROXY=http://127.0.0.1:1082 NODE_USE_ENV_PROXY=1 node scripts/gate-metrics.mjs [--hours 72]
 */

import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const req = createRequire(resolve(root, 'package.json'));

// Load .env.local from current repo or canonical sibling dlss5main checkout (worktree-safe)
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

const ownerUid = (await getAuth(app).getUserByEmail('wustwangsheng@gmail.com')).uid;
const ss = await db.collection('conversion_events').select('uid', 'createdAt', 'event', 'dimensions').limit(15000).get();
const ms = (x) => (typeof x === 'number' ? x : x?.toMillis ? x.toMillis() : Date.parse(x || ''));
const isReal = (u) => u && u !== ownerUid && !/^(conversion-qa|test|qa|smoke|waffo|highlights-smoke|acceptance)/i.test(u);

const cutoff = Date.now() - windowHours * 3600e3;
const counts = {};
const errorBreakdown = {};

for (const doc of ss.docs) {
  const x = doc.data();
  if (!isReal(x.uid) || ms(x.createdAt) < cutoff) continue;
  counts[x.event] = (counts[x.event] || 0) + 1;
  if (x.event === 'upload_failure' || x.event === 'generation_request_error' || x.event === 'generation_failure') {
    const dim = x.dimensions || {};
    const k = `${x.event}|cat=${dim.error_category || '?'}|reason=${dim.error_reason || '?'}`;
    errorBreakdown[k] = (errorBreakdown[k] || 0) + 1;
  }
}

const uploadStart = counts.upload_start || 0;
const uploadFail = counts.upload_failure || 0;
const uploadFailRate = uploadStart > 0 ? (uploadFail / uploadStart) * 100 : null;

let uploadVerdict = 'INSUFFICIENT_SAMPLE';
if (uploadStart >= MIN_UPLOAD_SAMPLE && uploadFailRate !== null) {
  uploadVerdict = uploadFailRate <= 10 ? 'PASS' : uploadFailRate <= 18 ? 'WATCH' : 'FAIL';
}

const genStart = counts.generation_start || 0;
const genNetErr = Object.entries(errorBreakdown)
  .filter(([k]) => k.startsWith('generation_request_error|cat=network'))
  .reduce((s, [, v]) => s + v, 0);
const dailyLimitHits = Object.entries(errorBreakdown)
  .filter(([k]) => k.includes('reason=daily_limit'))
  .reduce((s, [, v]) => s + v, 0);

const report = {
  checkedAt: new Date().toISOString(),
  windowHours,
  sampleFloor: { minUploadStart: MIN_UPLOAD_SAMPLE },
  uploadGate: {
    verdict: uploadVerdict,
    uploadStart,
    uploadSuccess: counts.upload_success || 0,
    uploadFailure: uploadFail,
    failureRatePct: uploadFailRate !== null ? Number(uploadFailRate.toFixed(2)) : null,
  },
  generationSummary: {
    generationStart: genStart,
    generationSuccess: counts.generation_success || 0,
    generationFailure: counts.generation_failure || 0,
    generationRequestError: counts.generation_request_error || 0,
    dailyLimitHits,
    networkSubmitErrors: genNetErr,
  },
  monetizationSummary: {
    quotaNoticeView: counts.quota_notice_view || 0,
    quotaPlanClick: counts.quota_plan_click || 0,
    pricingView: counts.pricing_view || 0,
    planSelect: counts.plan_select || 0,
    checkoutRedirect: counts.checkout_redirect || 0,
  },
  errorBreakdown,
};

console.log(JSON.stringify(report, null, 2));
await app.delete();
process.exit(uploadVerdict === 'FAIL' ? 1 : 0);
