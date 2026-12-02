# Live video virtual try-on preview — 2026-12-02

Serves R1/R3/R4 and SHOU-POSITIONING-1: preview a video extension of Studio's character/portrait transformation workflow, without changing the current image-business entry point.

## Scope

New EN/ZH pages: `/live-virtual-try-on` and `/zh/live-virtual-try-on`. Additive entry modules appear on `/video-studio`, `/zh/video-studio` and `/virtual-try-on`, in both React and pre-rendered HTML. Existing page heads, text and tools remain intact. No homepage, download, model API, billing or allowance changes.

The page says coming soon, describes a planned person-video plus garment-reference workflow and offers email interest registration at the existing configured support address. It neither opens a camera nor accepts video uploads. No launch date, price, supported-device claim, latency, quality comparison or live product availability is promised.

## Materials and provenance

- Interaction direction: https://anywear.decart.ai/ (Anywear by Decart; verified accessible).
- Embedded video: https://www.youtube.com/watch?v=_Bxl8ZuC-KQ . The creator's demo page at https://www.anywear.pro/demo links to it. YouTube oEmbed returned HTTP 200 and the title `I Built a Live AI Virtual Try-On Tool | Anywear Pro`, creator `yu jason`, plus a supported embedding snippet and thumbnail. This is **Anywear Pro**, an independent service distinct from Decart's Anywear. The page names both accurately.
- Only the original YouTube embed and its supplied remote thumbnail are used. No competitor footage was downloaded, edited, rehosted, stripped of attribution or presented as our output. Local browser playback hit YouTube's sign-in/bot check; the page includes an explicit fallback to the creator's own demo page. Do not report this as locally verified video playback.
- `/examples/tryon-after.jpg`: existing in-house static photo try-on example. It is captioned as a still, not a real-time result or evidence of our planned video capability.
- The creator, original source and independent-project statement are visible. Future real Studio video outputs should replace the reference only after an actual run and review.

## Validation

Type check PASS, tests 273/273, build PASS. Generated HTML has self-canonical, three language alternates, one H1, WebPage/BreadcrumbList/FAQPage, both mail links and the original reference link; all three entry pages contain the new link before JS runs. Vercel rewrites explicitly serve both new static HTML files.

Chrome desktop and 390×844 layout inspected; EN/ZH switch and mailto destination checked. The narrow viewport was reset afterwards. Screenshots and static-check receipt: `artifacts/live-try-on-preview-20261202/` (outside the repository).

Pre-push flagship gate: fails=0; unsourced claims: 0 hits for both existing repositories and the isolated worktree. The protection check initially flagged only the already-authorized Dec 1 homepage recommendation unlink (`4c89880`, with deployment receipt in the existing change log). Archived Nov 24 baseline is preserved; Dec 2 baseline captures the already-live approved state. Repeat protection: changed=0/down=0, FROZEN-OK. This task does not modify the homepage.

One operational mistake: `scripts/indexnow.mjs --help` does not implement a help flag and sent the full 194-URL built sitemap before the two new pages were live. This is not counted as online acceptance. Only submit these new URLs again after production HTTP 200 is confirmed. No Google indexing request or sitemap resubmission is part of this preview task.
