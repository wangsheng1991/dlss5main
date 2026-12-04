Serves R1–R5 / SHOU-POSITIONING-1: style conversion and Studio delivery remain the core; enhancement is an entry point.

# BLUF — before / after (EN + 简体中文)

Only the opening paragraph changes. No title, H1, canonical, hreflang, price, checkout or account logic changes.

## home en

File: `src/i18n/locales/en-US.json`

Before: "Use an independent AI image generator to convert a game frame or character image into a DLSS 5-inspired visual reference. Try a free cached example without an account, or sign in to upload your own image and compare the result — no RTX GPU or download required."

After: "DLSS5NVIDIA converts game frames and character images into independent DLSS 5-style lighting and material references. Try a free cached example; personal uploads use account credits. See pricing for current limits."

## home zh

File: `src/i18n/locales/zh-CN.json`

Before: "使用独立的 AI 图像生成器，把游戏帧或人物图片转换成受 DLSS 5 思路启发的视觉参考。无需账户即可免费试跑缓存示例；登录后可上传自己的图片并对比结果，也不需要 RTX 显卡或下载。"

After: "DLSS5NVIDIA 游戏人物风格转换：改变光照材质。缓存示例免费，自传图见定价。"

## home en static

File: `index.html`

Before: DLSS5NVIDIA is an independent browser-based DLSS 5-style effect converter for game frames and character images. Generate a new style, lighting or material direction, compare the reference, and optionally upscale it — no GPU, no installation.

After: DLSS5NVIDIA converts game frames and character images into independent DLSS 5-style lighting and material references. Try a free cached example; personal uploads use account credits. See pricing for current limits.

## home zh static

File: `scripts/prerender-seo.ts`

Before: DLSS5NVIDIA 是一个独立的浏览器端 DLSS 5 风格效果转换器，面向游戏帧和人物图片：生成新的风格、光照与材质方向，先对照原始图检查，需要时再单独放大——不需要显卡，也不需要安装。

After: DLSS5NVIDIA 游戏人物风格转换：改变光照材质。缓存示例免费，自传图见定价。

## download en

File: `src/content/studioPage.ts`

Before: Download the Windows or macOS preview, try game-character style conversion in your browser, or apply for the Windows RTX Studio beta.

After: DLSS5 Studio offers independent image and video workflows: download the cloud-processing preview or request the separate local Windows RTX beta. Character style conversion runs online. Account credits fund cloud tasks; see pricing.

## visual en

File: `src/content/visualEnhancer.ts`

Before: Run a visual-enhancement example before you upload anything. The independent browser workflow re-renders edges, texture and noise while asking the scene, framing and identity to stay recognizable.

After: DLSS5NVIDIA’s style-conversion workflow creates game-character lighting and material references. This image-only enhancement entry offers a free cached sample; personal uploads require sign-in and credits. It does not run NVIDIA’s game runtime.

## beta en

File: `src/pages/StudioBeta.tsx`

Before: DLSS5 Studio is an independent Windows desktop tool for batch image and video processing on an NVIDIA RTX machine. It is being developed as a limited beta: sign in, submit a request, and we reply in submission order as invitation batches are processed.

After: DLSS5 Studio is an independent Windows RTX tool for local image and video workflows, including neural-rendering style changes. Request limited beta access after signing in; no beta price or delivery date is published.

## beta en static

File: `scripts/prerender-seo.ts`

Before: DLSS5 Studio is an independent Windows desktop tool for batch image and video processing on an NVIDIA RTX machine. It is being developed as a limited beta: sign in, submit a request, and we reply in submission order as invitation batches are processed.

After: DLSS5 Studio is an independent Windows RTX tool for local image and video workflows, including neural-rendering style changes. Request limited beta access after signing in; no beta price or delivery date is published.

## download zh

File: `src/content/studioPage.ts`

Before: 下载 Windows / macOS 预览版，在浏览器里试用游戏人物风格转换，或申请 Windows RTX Studio 内测。

After: DLSS5 Studio 图像视频工作流：云预览可下载，本地RTX内测需申请；云任务见定价。

## visual zh

File: `src/content/visualEnhancer.ts`

Before: 先运行一个视觉增强示例，再决定是否上传。这个独立浏览器工作流会重新渲染边缘、纹理与噪声，同时要求场景、构图和身份保持可识别。

After: DLSS5NVIDIA 主做人物风格转换。本入口仅增强图片，缓存示例免费，自传图见定价。

## beta zh

File: `src/pages/StudioBeta.tsx`

Before: DLSS5 Studio 是面向 NVIDIA RTX 机器的独立 Windows 桌面工具，用于批量处理图片和视频。当前按有限名额内测：登录、提交申请，我们会按提交顺序处理并分批发送邀请。

After: DLSS5 Studio 本地RTX图像视频风格处理内测：登录申请，未公布价格，不承诺日期。

## beta zh static

File: `scripts/prerender-seo.ts`

Before: DLSS5 Studio 是面向 NVIDIA RTX 机器的独立 Windows 桌面工具，用于批量处理图片和视频。当前按有限名额内测：登录、提交申请，我们会按提交顺序处理并分批发送邀请。

After: DLSS5 Studio 本地RTX图像视频风格处理内测：登录申请，未公布价格，不承诺日期。

## Evidence / 依据
- Cached example versus private upload: `api/image-edit/samples.ts` guest whitelist + `src/config/samples.ts` characterStyle; `useSampleRun` consumes that public path. No new generation-speed claim.
- Published cloud preview vs local RTX beta: `src/content/studioPage.ts` hero.action.desktop.note / hero.action.studio.note and `src/components/DownloadClientEntry.tsx`. No public local-RTX installer promised.
- Free and paid limits: `src/config/plans.ts` free.monthlyCredits=10, dailyGenerationLimit=3; Pricing.tsx displays catalog. We use “see pricing” rather than quoting an inaccurate number of images. No beta price is invented.
- All EN leads have ≤40 whitespace-separated words, all ZH leads ≤50 full characters (including Latin names), checked by verify-built.py. The fourth page is /studio-beta + /zh/studio-beta: core delivery line B; evidence and selection explained in CIT.md.
