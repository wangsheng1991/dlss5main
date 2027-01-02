#!/usr/bin/env node
/**
 * Gate 1B: Poteto-Style Money-Page & Backend Scorecard Gate for dlss5nvidia.com (dlss5main).
 *
 * Enforces deterministic exit-1 checks across all high-intent conversion surfaces:
 *   1. Zero dead <button> elements across src/ (balanced JSX parser).
 *   2. Pricing.tsx: bilingual EN/ZH, routes anonymous buyers to /register?next=%2Fpricing,
 *      includes trust highlights and plan_select + checkout_redirect telemetry.
 *   3. GuestTry.tsx: auto-resizes oversized photos via prepareUploadImage() AND displays
 *      post-result registration CTA (guest_try_register_click) at peak delight.
 *   4. Register.tsx: <SEO noindex>, formatAuthError, register_view/register_submit telemetry,
 *      and instant 10-credit value strip.
 *   5. Download.tsx: download_view telemetry + LCP/CLS guards.
 *   6. AdminMetrics.tsx + api/admin/overview.ts: owner-only auth guard, noindex, zero-PII
 *      collectOwnerMetrics aggregation.
 *
 * Usage:
 *   node scripts/check-page-standards.mjs --self-test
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
    if (statSync(full).isDirectory()) walkTsx(full, acc);
    else if (name.endsWith('.tsx')) acc.push(full);
  }
  return acc;
}

function extractOpeningTags(source, tagName) {
  const results = [];
  const needle = `<${tagName}`;
  let i = 0;
  while (i < source.length) {
    const start = source.indexOf(needle, i);
    if (start === -1) break;
    const nextChar = source[start + needle.length];
    if (nextChar && !/[\s/>]/.test(nextChar)) {
      i = start + needle.length;
      continue;
    }
    let pos = start + needle.length;
    let braceDepth = 0;
    let quote = null;
    while (pos < source.length) {
      const ch = source[pos];
      if (quote) {
        if (ch === '\\') pos += 1;
        else if (ch === quote) quote = null;
      } else if (ch === '"' || ch === "'" || ch === '`') {
        quote = ch;
      } else if (ch === '{') {
        braceDepth += 1;
      } else if (ch === '}') {
        braceDepth = Math.max(0, braceDepth - 1);
      } else if (ch === '>' && braceDepth === 0) {
        const line = source.slice(0, start).split('\n').length;
        results.push({ tag: source.slice(start, pos + 1), line });
        pos += 1;
        break;
      }
      pos += 1;
    }
    i = pos;
  }
  return results;
}

function findDeadButtons(source, filePath) {
  const issues = [];
  for (const { tag, line } of extractOpeningTags(source, 'button')) {
    const hasHandler = /\bonClick\s*=/.test(tag);
    const isSubmit = /\btype\s*=\s*["']submit["']/.test(tag) || /\btype\s*=\s*\{\s*["']submit["']\s*\}/.test(tag);
    const spreadsProps = /\{\.\.\./.test(tag);
    if (!hasHandler && !isSubmit && !spreadsProps) {
      issues.push(`${filePath}:${line}: dead <button> without onClick or type="submit"`);
    }
  }
  return issues;
}

function runSelfTest() {
  assert.equal(findDeadButtons('<button className="btn">Click</button>', 'Fake.tsx').length, 1, 'must catch dead button');
  assert.equal(findDeadButtons('<button type="submit">Send</button>', 'Fake.tsx').length, 0, 'must allow submit');
  assert.equal(findDeadButtons('<button type="button" onClick={() => go()}>Ok</button>', 'Fake.tsx').length, 0, 'must allow onClick');
}

if (process.argv.includes('--self-test')) {
  runSelfTest();
  console.log('✓ [self-test] dlss5main page-standards negative & positive assertions passed');
}

const failures = [];

for (const file of walkTsx(join(root, 'src'))) {
  const src = readFileSync(file, 'utf8');
  failures.push(...findDeadButtons(src, relative(root, file)));
}

const checkTokens = (relPath, tokens) => {
  const src = readFileSync(join(root, relPath), 'utf8');
  for (const tok of tokens) {
    if (!src.includes(tok)) failures.push(`${relPath}: missing required conversion/trust marker "${tok}"`);
  }
};

checkTokens('src/pages/Pricing.tsx', [
  'useTranslation',
  '/register?next=%2Fpricing',
  'pricing_view',
  'plan_select',
  'checkout_redirect',
  'ShieldCheck',
]);

checkTokens('src/pages/GuestTry.tsx', [
  'prepareUploadImage',
  'sanitizeUploadFileName',
  'MAX_TRANSIENT_POLL_ERRORS',
  'Check result status',
  'guest_try_register_click',
  'guest_try_pricing_click',
  '/register?next=%2Fdashboard',
]);

checkTokens('src/config/enhance.ts', ['ENHANCE_MIN_EDGE', 'clampProviderEdge']);
checkTokens('src/pages/Dashboard.tsx', ['classifyGenerationError', 'dlss:op-tracked:']);
checkTokens('api/image-edit/upload.ts', ['sanitizeUploadFileName']);
checkTokens('api/_try/handler.ts', ['sanitizeUploadFileName', 'retryable: true']);

checkTokens('src/pages/Register.tsx', [
  '<SEO',
  'noindex',
  'formatAuthError',
  'register_view',
  'register_submit',
  '10 free cloud credits',
]);

checkTokens('src/pages/Download.tsx', ['download_view', 'fetchPriority="high"']);

checkTokens('src/pages/AdminMetrics.tsx', ['noindex', '/api/admin/overview', 'acquisitionFunnel', 'uploadGate']);

checkTokens('api/admin/overview.ts', ['requireUser', 'collectOwnerMetrics', 'no-store', 'Admin access required']);
checkTokens('vercel.json', ['"/admin"', '"X-Robots-Tag"']);

if (failures.length) {
  for (const f of failures) console.log(`✗ ${f}`);
  console.log(`\nPAGE-STANDARDS: FAIL (${failures.length} issue(s))`);
  process.exit(1);
}

console.log('PAGE-STANDARDS: PASS (money-pages=5/5, dead-buttons=0, admin-scorecard=ok)');
