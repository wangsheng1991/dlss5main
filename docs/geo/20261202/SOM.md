Serves R1–R5 / SHOU-POSITIONING-1. 核心为游戏人物风格转换与 Studio 交付；增强只是入口。

# SOM — overlap before content changes

28天：图表，包含从 2026年11月4日到 2026年12月1日的总点击次数、总曝光次数、平均点击率和平均排名计数；来源 gsc-baseline.json raw_ui。多URL展示并不自动证明负向内耗；没有排名因果实验。

|页面组|GSC交叉证据（点击/展示/CTR/排名）|定位结论|最小动作|
|---|---|---|---|
|/visual-enhancer vs /image-quality-enhancer vs /|/visual-enhancer 79/605/13.1%/2.9；/image-quality-enhancer 2/127/1.6%/8.9；/ 1/89/1.1%/8.7；/guides 0/3/0%/28.3；/blog/dlss-5-online-image-upscaler-guide 0/1/0%/62.0|保留visual主承接，不合并；首页讲风格转换|保留现有URL/title/canonical，不宣称需合并|
|图片增强入口组|/visual-enhancer 19/58/32.8%/2.9；/ 7/47/14.9%/4.6；/image-quality-enhancer 0/30/0%/6.3；/models 0/1/0%/8.0|重绘/画质修补边界明确，不复制标题|保留现有URL/title/canonical，不宣称需合并|
|图片入口 vs /video-upscaler|/visual-enhancer 75/282/26.6%/3.3；/video-upscaler 12/94/12.8%/6.5；/ 0/7/0%/9.3|视频意图确实落图片页；增加明确视频边界与视频入口|只在visual-enhancer视频FAQ加链接（英中各一处）|

## Metadata intent map / 元数据意图
|页面|目前词面与用途|结论|
|---|---|---|
|/visual-enhancer|DLSS 5 Visual Enhancer Online，免费示例；lead讲纹理噪声|图片入门，不应让video词误解为视频样例|
|/image-quality-enhancer|visual enhancer + image quality，泛画质|部分重叠，缺逐词当前交叉证据，不改title|
|/image-upscaler|图像尺寸放大|保留为尺寸意图|
|/unblur-image|模糊图修补|保留为排障意图|
|/old-photo-restoration|老照片修复|不同输入问题，不因同属image而合并|
|/video-upscaler|视频工作流|视频入口，不和图片例子混称|

实现范围：只加一项“此示例仅处理图片，视频请走视频工作流”的直达链接；BLUF另按工单改第一段。没有更改以上页面title/description/keywords/canonical。无证据的合并与重定向不实施。

## Source-extracted metadata (exact)

|path|title|description|keywords|
|---|---|---|---|
|/image-upscaler|AI Image Upscaler Online — Preview Your Output Size|Enlarge small photos with AI using 2x or 4x targets, up to 1536 pixels per edge. Preview the output size, compare the result and download it online.|ai image upscaler, image upscaler online, upscale image 2x, upscale image 4x, increase image resolution|
|/image-quality-enhancer|Image Quality Enhancer Online — Free Example, No Login Required|Try a free, no-login image quality enhancer example online, then improve your own compressed or soft photo in the browser after signing in. Independent DLSS 5-style rendering, no install.|image quality enhancer, image quality enhancer online, free image quality enhancer, make image clearer, improve photo quality, ai photo enhancer, enhance image online, improve image quality|
|/unblur-image|Unblur Image Online — Restore Soft Photos with AI|Unblur a soft or compressed image online with AI enhancement. Restore edge definition and texture while keeping the original subject and framing.|unblur image online, unblur photo ai, fix blurry picture, sharpen blurry image, restore photo detail|
|/old-photo-restoration|Free Old Photo Restoration Online — Repair Faded Family Photos|Preview a free old photo restoration online with AI enhancement. Preserve faces and the original composition while recovering contrast and texture; processing your own image uses the signed-in enhancement workflow.|free old photo restoration, old photo restoration, restore old photos online free, AI photo restoration, restore faded photo, family photo enhancer, repair scanned photo|
|/video-upscaler|AI Video Upscaler Online — 4K Frame Enhancement Workflow|Explore a cost-aware AI video super-resolution workflow for low-resolution drafts, frame checks and 1080p or 4K finishing. Try the image frame workflow today and review the video demos.|ai video upscaler, video super resolution, 4k video enhancer, video frame enhancement, seedance 2.5 video upscaling, low resolution to 4k video, game video enhancer|
|/visual-enhancer|DLSS 5 Visual Enhancer Online — Free Example, No Login Required|DLSS 5 visual enhancer: longest edge 1536 pixels, target factors 2/4. Try a free browser example; sign in for your image. Independent, not NVIDIA DLSS.||

## 2026-12-04 update — dedicated hub is authorized

New intent owner: `/style-conversion-help` / `/zh/style-conversion-help`, “先试缓存人物转换，再判断自传、额度、尺寸与Studio路径”。It routes to the existing task owners rather than becoming a second enhancer, downloader or general guide. `/guides` keeps its original three FAQ answers and only adds one inbound link. Existing tool titles, canonicals and URLs remain unchanged. The former 12-question injection and IGN additions to /guides are removed; the dedicated Body now owns these answers and evidence. This is an information-architecture decision, not proof that a new URL will rank.
