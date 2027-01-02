/**
 * `npm test` — the offline suite. `npm run test:online` adds the pass that re-fetches the pages
 * behind the specification table.
 *
 * Importing a suite registers its cases as a side effect; `runAll` then executes them in the order
 * they were registered and exits non-zero on the first failure the summary counts.
 */

import { runAll } from './harness';
import './spec.test';
import './tools.test';
import './api-catalog.test';
import './use-cases.test';
import './passport-photo.test';
import './after-sign-in.test';
import './api-routes.test';
import './history.test';
import './result-refresh.test';
import './podcast.test';
import './seo-routes.test';
import './dlss-checker.test';
import './feature-picker.test';
import './character-style-catalog.test';
import './video-highlights.test';
import './pancake-remediation.test';
import './waffo-billing.test';
import './waffo-reconciliation.test';
import './waffo-reconciliation-collector.test';
import './waffo-monitor.test';
import './payment-policy.test';
import './frame-pack.test';
import './clip-segments.test';
import './conversion-events.test';
import './guest-try-share.test';
import './auth-errors.test';
import './owner-metrics.test';

process.exitCode = (await runAll()) === 0 ? 0 : 1;
