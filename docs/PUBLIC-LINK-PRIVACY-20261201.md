# Public link privacy cleanup — 2026-12-01

R1 / SHOU-POSITIONING-1: preserve existing product behavior and positioning while removing an owner-authorized cross-product recommendation.

## Changes
- Remove the selected companion-project entry from the shared client content, English static homepage, Chinese prerender template and public LLM text file.
- Preserve other recommendations, page metadata, canonical/hreflang, routes and all tool/billing functionality.
- Update an inherited route test to validate the existing namespace redirect rather than require superseded per-article redirect entries. Production redirect configuration is unchanged.

## Verification
- npm run lint: passed.
- npm test: 273/273 passed.
- npm run build: passed, including ARTICLE-MARKDOWN PASS.
- Static build scan: no remaining selected-project name/domain references.
- Unmodified unsourced-claims gate: PASS, zero source files matched.
- Unmodified flagship gate against local build files via a fetch adapter: fails=0, PASS. This is local validation, not production evidence.
- Production flagship/protection checks and remote push are blocked by network errors (TLS disconnect / proxy HTTP 503); deployment is not yet verified.
- The companion repository already removed personal GitHub attribution in an earlier upstream commit; no new companion-site change was necessary. Earlier production spot checks found no such reference on the sampled pages.

Public historical commits, third-party caches and indexed copies are outside this link removal; this change does not establish anonymity.
