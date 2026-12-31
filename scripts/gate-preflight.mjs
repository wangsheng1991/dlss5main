#!/usr/bin/env node
/**
 * Gate 0: Environment & Git Preflight Check for dlss5main.
 */

import { execSync } from 'node:child_process';
import { lstatSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const errors = [];
const warnings = [];

const run = (cmd) => {
  try {
    return execSync(cmd, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  } catch {
    return '';
  }
};

const staged = run('git diff --cached --name-only').split('\n').filter(Boolean);
for (const file of staged) {
  if (/^(\.env(\..+)?|.*service-account.*\.json|.*\.pem|.*\.key)$/i.test(file) && !file.endsWith('.example')) {
    errors.push(`Forbidden secret file staged: ${file}`);
  }
  if (file === 'node_modules' || file.startsWith('node_modules/')) {
    errors.push(`node_modules is staged for commit: ${file}`);
  }
}

try {
  const st = lstatSync(resolve(root, 'node_modules'));
  if (st.isSymbolicLink()) {
    const statusLine = run('git status --porcelain node_modules');
    if (statusLine) {
      const msg = 'Symlinked node_modules is untracked by git (remove before git add/commit).';
      if (process.argv.includes('--strict-commit')) errors.push(msg);
      else warnings.push(msg);
    }
  }
} catch {
  // ok
}

const gitProxies = run('git config --show-origin --get-regexp "proxy"');
if (/\bht\.proxy\b/i.test(gitProxies)) {
  errors.push('Found typo "ht.proxy" in git config — unset it (`git config --global --unset-all ht.proxy`).');
}
const activeSysProxy = process.platform === 'darwin' ? run('scutil --proxy') : '';
const httpEnabled = /HTTPEnable\s*:\s*1/.test(activeSysProxy);
const sysPort = activeSysProxy.match(/HTTPPort\s*:\s*(\d+)/)?.[1] || null;
const sysHost = activeSysProxy.match(/HTTPProxy\s*:\s*(\S+)/)?.[1] || null;

for (const m of gitProxies.matchAll(/127\.0\.0\.1:(\d+)/g)) {
  if (httpEnabled && sysPort && m[1] !== sysPort) {
    errors.push(`Git proxy port ${m[1]} does not match active macOS system proxy ${sysHost}:${sysPort}.`);
  }
}
if (httpEnabled && sysHost && sysPort && !/127\.0\.0\.1:/.test(gitProxies) && !process.env.HTTPS_PROXY) {
  warnings.push(`macOS system proxy is active at http://${sysHost}:${sysPort}; pass -c http.proxy=http://${sysHost}:${sysPort} -c https.proxy=http://${sysHost}:${sysPort} when pushing.`);
}

const branch = run('git branch --show-current') || 'DETACHED';
console.log(`PREFLIGHT: branch=${branch} staged=${staged.length} errors=${errors.length} warnings=${warnings.length}`);
for (const w of warnings) console.log(`  ! WARN: ${w}`);
for (const e of errors) console.log(`  ✗ FAIL: ${e}`);
process.exit(errors.length ? 1 : 0);
