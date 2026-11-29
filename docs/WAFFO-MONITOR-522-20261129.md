# Waffo monitoring connection timeout — 2026-11-29

Serves R1/R3/R5 and SHOU-POSITIONING-1: reliable delivery of paid Studio access without changing style-conversion positioning, payment processing, allowances or public pages.

## Established evidence

- The alert at 13:30:47 Beijing time reported `endpoint_http_error`, HTTP 522 and edge code 522. It did not report an unsuccessful customer payment.
- Cloudflare DNS confirms the public apex and www records are proxied CNAMEs to Vercel; the zone has no Worker routes. The watchdog was targeting the proxied www hostname.
- Cloudflare's historical HTTP analytics for this exact path confirms a 13:30 row with edgeResponseStatus=522 and originResponseStatus=0 (no origin HTTP status), whereas 13:20 was 200/200. This corroborates the connection-layer failure; it does not distinguish packet loss, edge-node trouble or connection-establishment failure.
- Cloudflare documents 522 as a timeout contacting the origin, not an application payment result: https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-522/ .
- Vercel inspection identifies `dlss5-main.vercel.app` as a stable production alias for the same deployment as www. Authenticated **read-only** revenue requests to both targets returned HTTP 200, complete production coverage, one successful USD 19 charge. The direct alias returned `server: Vercel`, no cf-ray and no redirect; www returned `server: cloudflare` and a cf-ray.
- At 18:30:10 the existing scheduled monitor had already completed `pass`, complete=true, orders=1, issues=0. Recent Vercel logs also showed six HTTP 200 checks from 17:40 through 18:30.
- Exact incident-time Vercel log retrieval returned HTTP 400. The old alert did not include a Ray ID or request elapsed time. The precise network/edge/connection failure that triggered that individual 522 remains unproven; do not call it a confirmed cold start, WAF block, slow Waffo API or dropped payment.

## Narrow repair

Only the Cloudflare mail/monitor Worker is deployed. Its fixed billing target now uses the verified stable Vercel production alias, eliminating the public site's extra Cloudflare-to-origin connection dependency for the watchdog. Public DNS, Waffo endpoints and webhook configuration, Vercel code, membership and credits are untouched. Existing Studio/runtime mail behavior is covered by regression tests.

HTTP failures now carry elapsedMs and safely bounded cfRay/vercelId identifiers when available. No secrets, raw response body, cookies, redirects or customer data are emailed. Failure alerts remain enabled every ten minutes; there is no blind retry, false success or automatic balance correction.

## Validation and operations

- Offline tests: 273/273. Type check and build: pass. Flagship pages: fails=0; unsourced claims: 0 hits; protection: changed=0, down=0, FROZEN-OK.
- Worker production version: `87335e70-1a84-480d-a976-83806f0327fa`.
- Authenticated production probe: HTTP 200, `{ "ok": true, "status": 200 }`, 4518 ms observed from the Mac. Unauthenticated probe: HTTP 403. A probe is not a scheduled-run receipt.
- The actual 18:50 cron (monitor state timestamp 18:50:08 Beijing time) completed pass, complete=true, orderCount=1, issueCount=0. Vercel independently recorded its GET on `dlss5-main.vercel.app` with HTTP 200, on the unchanged original production deployment. No intervening manual monitor/probe call was made after the earlier probe.
- Before/after read-only hashes of Waffo payment/period/refund receipts, local billing orders, affected account allowances and credit ledgers are identical. No financial correction was performed. Worker deployment readback preserves both existing secret bindings and the unchanged ten-minute schedule.
- Restricted local receipts, rollback metadata and checks: `/Users/wangsheng/code/shou/artifacts/waffo-monitor-fix-20261129/`. Private snapshots are not committed.

The main checkout/webhook/ledger code is byte-for-byte outside this patch. Source is isolated from pre-existing local main commits so they are not accidentally published or deployed. Rollback the Worker to prior version `a651345b-bdf9-4cbf-94d0-23fdea10aa9a` if the direct alias stops working; do not edit DNS or grant credits as a monitoring workaround. Reverting restores the former proxy dependency and diagnostics, so retain this incident's evidence.
