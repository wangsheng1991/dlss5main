# Strengthen High-Traffic Pages: `/dlss-checker*`, `/games/*`, `/visual-enhancer` (2026-12-12)

**Core Positioning Rules Served (`docs/CORE-POSITIONING.md` / `SHOU-POSITIONING-1`):**
- **R1 (Narrative spine):** Every upgraded GPU compatibility page and launched game page separates official NVIDIA in-game scope from our independent DLSS 5 game-character style conversion workflow and Studio delivery path, linking directly to the core browser workflow.
- **R2 (Entry points labelled):** Keeps `/visual-enhancer` framed clearly as an independent online visual enhancement entry alongside core style conversion and `/download`.
- **R3 (Tiered landings & metadata):** Sharpens titles and meta descriptions on `/dlss-checker`, `/dlss-checker/rtx-40`, `/dlss-checker/rtx-4090`, `/dlss-checker/rtx-50`, `/dlss-checker/rtx-30`, `/dlss-checker/rtx-20`, `/dlss-checker/amd`, `/games/hogwarts-legacy`, `/games/where-winds-meet`, and `/visual-enhancer` against actual GSC high-impression queries without overpromising.
- **R4 (Assets & provenance):** Uses only already-verified NVIDIA dated release articles (`november5`, `november12`, `november23`, `launch`, `hardware`, `faq`, `october`, `cloud`) and our single recorded RTX 4090 Studio measurement.
- **R5 (Gate compliance):** Passes `tsc --noEmit`, 273 unit tests (including `tests/dlss-checker.test.ts` and `tests/tools.test.ts`), `vite build` + `prerender-seo.ts`, `check-unsourced-claims.mjs`, and flagship/schema checks across all updated routes.

## GSC Evidence Driving This Pack (`artifacts/gsc-diagnosis-20261212/evidence.json`)

1. **`/dlss-checker` (`5,637` imp/wk, `0.5%` CTR) + `/dlss-checker/rtx-40` (`3,297` imp/wk, `1.3%` CTR) + RTX 4090 queries (`215` imp/wk, `12 → 0` clicks):**
   - Added query-matched titles & descriptions, a scannable **Quick Compatibility Verdict** card above the 1,000 px table, `BreadcrumbList` JSON-LD (previously missing across all 7 checker routes), refreshed official game list from NBA 2K27 alone to all 4 NVIDIA-confirmed launched titles (*NBA 2K27*, *Hogwarts Legacy*, *War Thunder*, *Where Winds Meet*), and targeted FAQs for RTX 40 / 4090 / RTX 50 / non-RTX style conversion.
2. **`/games/hogwarts-legacy` & `/games/where-winds-meet` (sub-pages of #1 traffic hub `/games`, `745` clicks/wk, `+286`):**
   - Fixed stale pre-launch contradictions ("Wait for November 5 / late November") using NVIDIA's confirmed Nov 5 & Nov 23 release posts already verified in `GAME_SOURCES`, adding at-a-glance facts blocks, enablement steps, and accurate FAQs while leaving `GAME_EVIDENCE` untouched so `/download` remains completely unaffected.
3. **`/visual-enhancer` (`#4` traffic page, `208` clicks/wk):**
   - Replaced technical-jargon English meta description with a clearer, truthful user-benefit description linking the free online preview and desktop batch preview.
