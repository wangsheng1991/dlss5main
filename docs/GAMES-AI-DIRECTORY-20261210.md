# Games directory refresh — 2026-12-10

Serves R1/R4 and SHOU-POSITIONING-1: keep game-frame style conversion and Studio distinct from external world models; support the user-authorized games discovery directory with checked evidence.

- Preserve `/games` and `/zh/games` titles, H1s, canonical/hreflang and existing DLSS tracking content. Add a section jump link and eight source-linked entries, grouped as interactive worlds, creation tools and research.
- Entries: Project Genie / Genie 4, Oasis, Waypoint 2, Odyssey-3, Terraformer, Atlas, Spark and Dream-Cubed. Public sources checked 2026-12-10. Do not label all entries as games, unrestricted access or free.
- Atlas's live entry redirects to sign-in. Waypoint 2 is an invitation beta. Genie access follows Google's eligible subscriber / waitlist wording. Demo pages are linked, not embedded, paid for or represented as personally play-tested.
- Correct Where Winds Meet from announced to launched using NVIDIA's November 23 release article, rechecked December 10. Do not refresh other rows' historical review dates or invent hardware scope / driver versions / frame rates.
- Shared React component renders both client route and prerendered HTML. Add a distinct ItemList for external AI entries and two factual FAQs in both locales. Update only the two games sitemap lastmod values and their Article dateModified; URL count stays unchanged.
- No GSC indexing requests, sitemap submissions, payments, provider signups or backend changes are part of this update.

## Validation

- All 13 distinct new source/entry URLs returned HTTP 200 (including redirects); raw records: `artifacts/games-ai-20261210/links.json` outside the repository.
- lint, tests and build: see final verification in the same artifact directory. Initial run: 273/273 tests passed.
- Access checks establish link reachability and public descriptions, not an available GPU slot, successful paid session, permanent free tier or working full game.
- Final local run: lint PASS; tests 273/273; build PASS; source-claim gate zero matches; both games gates and existing flagship gates `fails=0 verdict=PASS` against build files.
- Browser visual review: desktop two-column directory and Chinese 390px single-column directory inspected; eight cards present, no viewport overflow, no console errors. Temporary viewport restored.
- Historical shared protection baseline already reports two differences on production `/` and `/download`, before this task deploys. Preserve it unchanged. Against an isolated predeployment capture using the unmodified monitor: `PROTECTION: changed=0 down=0 verdict=FROZEN-OK`. Verify against that same snapshot after deployment rather than reclassifying historical changes as this task.

- Postdeploy protection check caught an indirect `/download` change: its dated release-note component consumes shared GAME_EVIDENCE. Keep that historical snapshot unchanged; apply the December Where Winds Meet update through GAME_TRACKER_EVIDENCE only on the games routes and their schema. This restores protected download content rather than silently rebaselining it.
