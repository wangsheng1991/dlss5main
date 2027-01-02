#!/usr/bin/env node
/**
 * Gate 1: Static UX, Auth, Performance & Security Guards for dlss5main.
 * Welds every past production incident into a deterministic exit-1 check.
 *
 * Usage:
 *   node scripts/check-ux-guards.mjs --self-test
 */

import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));

function walkTsx(dir, acc = []) {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === 'dist') continue;
    const full = join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) walkTsx(full, acc);
    else if (/\.(ts|tsx)$/.test(name)) acc.push(full);
  }
  return acc;
}

const DEAD_LINK_RE = /href\s*=\s*["'](?:#|javascript:[^"']*)["']/i;
const EMPTY_CLICK_RE = /onClick\s*=\s*\{\s*\(\s*\)\s*=>\s*\{\s*\}\s*\}/;
const SECRET_OR_ENV_RE = /\b(ALPHANET_API_KEY|FIREBASE_SERVICE_ACCOUNT_JSON|STRIPE_SECRET_KEY)\b|BEGIN PRIVATE KEY|sk_live_/;
const HOSTED_DLL_RE = /href\s*=\s*["'][^"']*nvngx_dlssnr\.dll/i;

function scanSource(content, filePath) {
  const issues = [];
  if (DEAD_LINK_RE.test(content)) issues.push(`${filePath}: dead placeholder link (href="#" or javascript:)`);
  if (EMPTY_CLICK_RE.test(content)) issues.push(`${filePath}: empty onClick handler`);
  if (SECRET_OR_ENV_RE.test(content)) issues.push(`${filePath}: internal server secret/env name exposed in client src`);
  if (HOSTED_DLL_RE.test(content)) issues.push(`${filePath}: proprietary NVIDIA DLL download link detected`);
  return issues;
}

function runSelfTest() {
  assert.ok(scanSource('<a href="#">Forgot password?</a>', 'Login.tsx').length === 1, 'must catch dead href="#"');
  assert.ok(scanSource('<button onClick={() => {}} />', 'Download.tsx').length === 1, 'must catch empty onClick');
  assert.ok(scanSource('const x = "ALPHANET_API_KEY";', 'App.tsx').length === 1, 'must catch secret env name');
  assert.ok(scanSource('<a href="https://x.com/nvngx_dlssnr.dll">x</a>', 'Download.tsx').length === 1, 'must catch DLL link');
  assert.equal(scanSource('<Link to="/pricing">Plans</Link>', 'Pricing.tsx').length, 0, 'clean markup must pass');
}

if (process.argv.includes('--self-test')) {
  runSelfTest();
  console.log('✓ [self-test] UX guard negative & positive assertions passed');
}

const failures = [];
for (const file of walkTsx(join(root, 'src'))) {
  const content = readFileSync(file, 'utf8');
  failures.push(...scanSource(content, relative(root, file)));
}

// Auth invariants: never swallow Firebase error codes or regress Forgot Password into dead link
for (const rel of ['src/pages/Login.tsx', 'src/pages/Register.tsx', 'src/components/StudioRequest.tsx']) {
  const src = readFileSync(join(root, rel), 'utf8');
  if (!src.includes('formatAuthError')) failures.push(`${rel}: must use formatAuthError() instead of swallowing auth errors`);
}
const loginSrc = readFileSync(join(root, 'src/pages/Login.tsx'), 'utf8');
if (!loginSrc.includes('sendPasswordResetEmail')) {
  failures.push('src/pages/Login.tsx: missing real sendPasswordResetEmail handler');
}

// Download LCP/CLS & feedback invariants
const dlSrc = readFileSync(join(root, 'src/pages/Download.tsx'), 'utf8');
if (!dlSrc.includes('fetchPriority="high"')) failures.push('src/pages/Download.tsx: hero image missing fetchPriority="high"');
const lazyCount = (dlSrc.match(/loading="lazy"/g) || []).length;
if (lazyCount < 4) failures.push(`src/pages/Download.tsx: expected >= 4 lazy-loaded below-the-fold screenshots, found ${lazyCount}`);

const panelSrc = readFileSync(join(root, 'src/components/DownloadActionPanel.tsx'), 'utf8');
if (!panelSrc.includes('role="status"')) failures.push('src/components/DownloadActionPanel.tsx: missing immediate role="status" download feedback notice');

// Upload/job resilience invariants
const genSrc = readFileSync(join(root, 'src/features/generation/useGeneration.ts'), 'utf8');
if (!genSrc.includes('prepareUploadImage')) failures.push('src/features/generation/useGeneration.ts: missing client-side prepareUploadImage auto-resize');
if (!genSrc.includes('Idempotency-Key')) failures.push('src/features/generation/useGeneration.ts: missing Idempotency-Key on job submission');

// Telemetry & Closed-Loop Attribution invariants
const mainSrc = readFileSync(join(root, 'src/main.tsx'), 'utf8');
const idxHtml = readFileSync(join(root, 'index.html'), 'utf8');
if (!mainSrc.includes('initClarity')) failures.push('src/main.tsx: missing initClarity()');
if (!idxHtml.includes('G-2H65VD73K0')) failures.push('index.html: missing GA4 G-2H65VD73K0');

const convEventsSrc = readFileSync(join(root, 'lib/conversion-events.ts'), 'utf8');
for (const tok of ['signup_complete', 'acq_source', 'acq_page', 'acq_placement', 'normalizeAcquisition']) {
  if (!convEventsSrc.includes(tok)) failures.push(`lib/conversion-events.ts: missing attribution token "${tok}"`);
}
const analyticsSrc = readFileSync(join(root, 'src/lib/analytics.ts'), 'utf8');
for (const tok of ['FIRST_TOUCH_KEY', 'normalizeAcquisition', 'acq_page']) {
  if (!analyticsSrc.includes(tok)) failures.push(`src/lib/analytics.ts: missing attribution persistence token "${tok}"`);
}
const authCtxSrc = readFileSync(join(root, 'src/contexts/AuthContext.tsx'), 'utf8');
if (!authCtxSrc.includes('signup_complete') || !authCtxSrc.includes('isNewAccount')) {
  failures.push('src/contexts/AuthContext.tsx: must emit signup_complete when bootstrap reports isNewAccount');
}
const bootstrapApiSrc = readFileSync(join(root, 'api/me/_handlers/bootstrap.ts'), 'utf8');
if (!bootstrapApiSrc.includes('isNewAccount')) {
  failures.push('api/me/_handlers/bootstrap.ts: must return isNewAccount boolean for signup attribution');
}

if (failures.length) {
  for (const f of failures) console.log(`✗ ${f}`);
  console.log(`\nUX-GUARDS: FAIL (${failures.length} issue(s))`);
  process.exit(1);
}
console.log('UX-GUARDS: PASS (dead-links=0, auth-errors=ok, download-lcp-cls=ok, upload-resilience=ok, telemetry=ok)');
