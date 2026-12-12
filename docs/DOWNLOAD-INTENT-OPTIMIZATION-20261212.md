# `/download` & `/zh/download` Download-Intent Optimization (2026-12-12)

**Core Positioning Rules Served (`docs/CORE-POSITIONING.md` / `SHOU-POSITIONING-1`):**
- **R1 (Narrative spine):** Keeps DLSS 5 style conversion (game characters/frames, core line A) and DLSS 5 Studio desktop workflow delivery (core line B) distinct and primary, while answering exact desktop `dlss 5 download` intent cleanly.
- **R2 (Entry points labelled):** Explicitly labels `DLSS5 Enhance` v0.1.1 / v0.1.0 as a cloud batch image-enhancement utility alongside the core online game-character style-conversion workflow, and states that it is not NVIDIA DLSS 5.
- **R3 (Tiered landings & metadata):** Updates `/download` and `/zh/download` `<title>` and `<meta name="description">` truthfully (exact published versions, install steps, SHA-256, online style conversion, and NVIDIA official path) without overpromising.
- **R4 (Assets & provenance):** Embeds the existing verified 19-second Chrome browser workflow recording (`/videos/game-character-style-example-19s-1280x900-475f.mp4`) with explicit provenance caption (not a Windows installer run or speed benchmark).
- **R5 (Gate compliance):** Passes `tsc --noEmit`, full unit test suite, `vite build` + `prerender-seo.ts`, `check-unsourced-claims.mjs`, and local `check-flagship-pages.mjs` on `/download` and `/zh/download`.

## Evidence Baseline (`artifacts/gsc-diagnosis-20261212/evidence.json`)

- Comparison window: `2026-12-03–2026-12-09` vs `2026-11-26–2026-12-02` (`sc-domain:dlss5nvidia.com`).
- `/download`: clicks `841 → 694` (−147), impressions `13,385 → 16,842` (+3,457, driven by broad terms `dlss 5` and `dlss5`), CTR `6.3% → 4.1%`, avg position `7.5 → 7.0`.
- `dlss 5 download`: clicks `206 → 62` (−144), desktop `147 → 41` (−106), US `35 → 1` (position `5.0 → 8.4`), India `18 → 3` (position `7.0 → 8.9`).
- Logged-in Chrome US SERP snapshot (`hl=en&gl=us`, 2026-12-12 10:09 CST): top organic results dominated by concrete GitHub installer/release pages (`Merserk/dlss5-visual-enhancer`, `NODIX-TECH/DLSS-5-MANAGER/releases`), Reddit `r/DLSS`, NVIDIA Developer, Uptodown, and SourceForge.

## Changes Implemented (EN & ZH, React + Prerender Identical)

1. **`src/components/DownloadClientEntry.tsx`**
   - Added a 4-way comparison table distinguishing `DLSS5 Enhance` (published Windows x64 v0.1.1 `.exe` & macOS Intel v0.1.0 `.dmg`), online game-character style conversion (core workflow), `DLSS5 Studio` (local Windows RTX beta by email request), and NVIDIA's official in-game DLSS 5 channel.
   - Added `#install-steps`: step-by-step installation, SHA-256 verification, unsigned SmartScreen / Gatekeeper handling, and email+password sign-in instructions for both Windows x64 v0.1.1 and macOS Intel v0.1.0.
   - Added verified **Account, Credits & File Limits** summary derived directly from `src/config/plans.ts` (`Free` 10/mo & 3/day, `Pro` 500/mo `$19`, `Team` 2000/mo `$79`) and `dlss5-enhancer-cli/README.md` (`1` credit/image, rerun skip, JPEG/PNG/WebP, `10 MiB` / `16 MP`, `1536 px` output long-edge cap).
   - Embedded verified 19-second Chrome recording `/videos/game-character-style-example-19s-1280x900-475f.mp4` with poster and explicit provenance caption.
   - Added accurate `SoftwareApplication` JSON-LD for `DLSS5 Enhance` (`v0.1.1`, `121681117 bytes`, `downloadUrl`).
2. **`src/components/DownloadActionPanel.tsx`**
   - Added direct anchor link to `#install-steps` inside the desktop download card.
3. **`src/pages/Download.tsx` & `scripts/prerender-seo.ts`**
   - Moved `<DownloadClientEntry>` ahead of `<DownloadApkAnswer>` on both `/download` and `/zh/download` so desktop visitors and crawlers reach the real installer and install guide before Android APK disclaimers.
4. **`src/content/studioPage.ts`**
   - Sharpened `/download` and `/zh/download` `meta.title` and `meta.desc` truthfully to match desktop download/install intent without altering `H1`, `canonical`, `hreflang`, or `req.*` strings tested by `dlss-checker.test.ts`.


## Spam Update Site-Quality Remediation (Added 2026-12-12)

Following the 2026-12-08–2026-12-09 Google Spam Update and 2026-12-09 Google organic drop (`-53.0%` in GA4 while `cn.bing.com` rose `+16.6%`), removed three concrete sitewide spam/trust risks without breaking any URL (all routes continue returning HTTP 200):

1. **De-indexed automated daily scraped Hugging Face paper digests (`/ai-papers-with-video`, `/zh/ai-papers-with-video`)**:
   - Added `robots="noindex,nofollow"` in `src/pages/VideoPapers.tsx` and `noindex: true` in `scripts/prerender-seo.ts` (`renderVideoPapers`).
   - Removed both URLs from `public/sitemap.xml` and `public/llms.txt`.
   - Removed the sitewide Footer link in `src/components/Footer.tsx` and internal cross-links in `src/content/galleryPage.ts` and `src/content/tryOnReferences.ts`.
   - Operational follow-up: pause any external daily automation that runs `scripts/fetch-hf-video-papers.mjs` + `indexnow.mjs --url` so it stops pushing scraped paper digests daily.
2. **De-indexed internal Reddit posting-kit HTML files (`/marketing/reddit/dlss5-reddit-comparisons.html`, `/marketing/reddit/dlss5-studio-kit.html`)**:
   - Changed `<meta name="robots">` from `index,follow` to `noindex,nofollow` in both files and removed both from `public/sitemap.xml` and `public/llms.txt`.
3. **Removed clickable outbound links to unverified third-party swapper/mirror downloads on `/download` & `/zh/download`**:
   - Replaced clickable links to `sourceforge.net/projects/dlss-5-swapper.mirror/`, `dlss-5-swapper.en.uptodown.com/windows`, `nexusmods.com/site/mods/2228`, and `github.com/Merserk/dlss5-visual-enhancer` in `src/components/DownloadIntent.tsx` with plain-text factual safety notices, retaining official NVIDIA links and our own open-source `DLSS5 Enhance` preview.
