Serves R1–R5 / SHOU-POSITIONING-1: style conversion and Studio delivery remain the core; enhancement is an entry point.

# FOQ hub — /style-conversion-help + /zh/style-conversion-help

2026-12-04 王胜更新第5节，覆盖首轮复用 /guides 的做法。本版新开站内页，`/guides` 原有3条问答保留，仅增加一条对应语言的入口。12条新增问答全部迁至新页，不塞已有工具页。

- Intent: help visitors choose between a cached character example, personal uploads and Studio paths; not a replacement tool, installer directory or a general technical guide. CIT derives this from `dlss 5 online`, `dlss 5 image converter` and `dlss 5 studio`; source numbers remain in gsc-baseline.json.
- Slug: `style-conversion-help` (3 English words). 中英路由各有自指canonical与3条hreflang，不复制已有工具的目标意图。
- Single markup source: `StyleConversionHelpBody.tsx`, using plain `<a href>`. Page adds SEO only; prerender imports Body + content, never the Helmet page module.
- Same FAQ data: `src/content/geoAnswers.ts` → Body and `styleConversionHelpSchema()`; 12 visible answers exactly equal FAQPage answers, Chinese ≤80 full characters.
- After each 4 questions: navigation to actual responsible pages (character example / download / video / pricing / image entry), plus individual evidence links and a related-page list.
- Four existing images, measured dimensions via `sips`: original character references 269×179 / 768×512 (explicitly not measured), and the recorded portrait source/output 600×900 each. Portrait record: `src/content/beforeAfter.ts`, `retouch-natural`, natural, 59 seconds, 2026-09-25. No new generation or performance claim; the two original reference images do not count as measured results.
- Full registration: lazy App routes with tools guard, shared Body/content renderer, explicit Vercel static rewrites, sitemap EN/ZH with 2026-12-04 lastmod, one llms entry, bilingual footer resource entry and guides inbound link.

## 1. Can I try character style conversion before creating an account?

Yes: run the supplied cached character example without an account. Evidence: the public example on the game-character style page; your own uploads still require sign-in and credits.

**注册前能先试游戏人物风格转换吗？**

可以，内置缓存人物示例免登录。依据：人物页免费示例；自己的图片仍需登录及可用额度。

Evidence / 依据：`api/image-edit/samples.ts guest whitelist; src/config/samples.ts characterStyle`；本轮代码复核2026-12-04。

## 2. Can I use the converter from a phone without an APK?

Yes: open the browser character workflow; this site provides no APK. Evidence: the mobile-browser route on the download page, not an Android game integration.

**手机不装 APK 也能用转换器吗？**

可以，直接走浏览器人物转换；本站不提供APK。依据：下载页手机路径，不是安卓游戏集成。

Evidence / 依据：`src/components/DownloadUsageGuide.tsx browser path`；本轮代码复核2026-12-04。

## 3. Does the visual-enhancer example process a video?

No: that example processes a still image. Evidence: the image sample on the visual-enhancer page; use the separate video workflow for video availability.

**视觉增强示例能处理视频吗？**

不能，该示例处理静态图片。依据：视觉增强页的图片示例；视频请查看独立视频工作流。

Evidence / 依据：`src/pages/VisualEnhancer.tsx sample.run(sample1)`；本轮代码复核2026-12-04。

## 4. Are the downloadable preview and local RTX Studio beta the same product path?

No: the published preview uses cloud processing, while local Windows RTX Studio has a separate request path. Evidence: the download page distinguishes the two.

**可下载预览与本地 RTX Studio 内测是一条路径吗？**

不是，已发布预览走云处理，本地Windows RTX版另行申请。依据：下载页的两条独立入口。

Evidence / 依据：`src/content/studioPage.ts hero.action.desktop.note / hero.action.studio.note`；本轮代码复核2026-12-04。

## 5. When will I receive a local Studio beta invitation?

No delivery date is promised. Evidence: the Studio beta request page says invitations are processed in batches; a request is not guaranteed access.

**申请后什么时候能拿到本地 Studio 内测？**

不承诺到达日期。依据：内测页按批次处理申请，申请不等于保证获得资格。

Evidence / 依据：`src/pages/StudioBeta.tsx COPY.requestBody; src/components/StudioRequest.tsx`；本轮代码复核2026-12-04。

## 6. How many free credits can I use on my own images?

The Free plan lists 10 monthly credits and a daily generation limit of 3. Evidence: the pricing page; credits are not a guaranteed image count.

**自己的图片有多少免费额度？**

免费档每月10积分、每日生成上限3次。依据：定价页；积分不等于保证生成的图片张数。

Evidence / 依据：`src/config/plans.ts PLANS.free; src/pages/Pricing.tsx`；本轮代码复核2026-12-04。

## 7. Does choosing a larger target always multiply the image dimensions?

No: this enhancement entry caps the longest output edge at 1536 pixels and rounds dimensions to multiples of 16. Evidence: its output-size contract; the target factor is not a guarantee.

**选择更大目标就一定得到对应尺寸吗？**

不一定，本增强入口最长边限1536像素，尺寸按16像素取整。依据：输出尺寸约束；目标倍率不是保证。

Evidence / 依据：`src/config/enhance.ts ENHANCE_MAX_EDGE / roundTo16 / enhanceOutput`；本轮代码复核2026-12-04。

## 8. What video processing time has the local Studio reference actually recorded?

One recorded RTX 4090 batch took 87.4 seconds for a 3-second 720p clip, producing 2560×1440 H.264. Evidence: the download-page showcase; this is one configuration, not real-time performance.

**本地 Studio 真正记录过的视频耗时是多少？**

一次RTX 4090记录：3秒720p片段用时87.4秒，输出2560×1440 H.264。依据：下载页案例；非实时承诺。

Evidence / 依据：`src/content/studioPage.ts showcase.video.body / shots.video.alt`；本轮代码复核2026-12-04。 单机数据沿用仓库历史记录，未在本轮重新跑模型。

## 9. Why did the recorded Studio job use H.264 instead of the preset encoder?

The recorded job fell back to software H.264 on driver 591.86. Evidence: the download showcase; that observation does not establish a universal NVENC driver requirement.

**为什么记录中的 Studio 作业退到 H.264？**

该次驱动591.86的作业退到软件H.264。依据：下载页案例；不能推广为所有NVENC的驱动门槛。

Evidence / 依据：`src/content/studioPage.ts feat.3.d / showcase.video.body; historical observation only`；本轮代码复核2026-12-04。 单机数据沿用仓库历史记录，未在本轮重新跑模型。

## 10. Can style conversion guarantee my character will keep the same face?

No identity guarantee is made. Evidence: the character-page review checklist asks you to compare face, pose, costume and silhouette against the original before accepting the result.

**人物风格转换能保证脸不变吗？**

不保证身份完全一致。依据：人物页复核清单要求对照脸、姿态、服装与轮廓后再接受结果。

Evidence / 依据：`src/content/gameStyleLanding.ts GAME_STYLE_LONG_FORM.review; gameStyleCases.ts`；本轮代码复核2026-12-04。

## 11. Is a style conversion the same as enlarging an existing picture?

No: character conversion changes lighting and materials; enhancement is a separate entry for an existing image. Evidence: the character examples and visual-enhancer boundaries.

**风格转换就是把原图放大吗？**

不是，人物转换改变光照材质；图片增强只是独立入口。依据：人物案例与视觉增强页的边界说明。

Evidence / 依据：`src/config/enhance.ts enhancePrompt vs src/config/samples.ts characterStyle`；本轮代码复核2026-12-04。

## 12. Does the review-materials ZIP install DLSS into my game?

No: it contains review materials, not a game runtime or DLL installer. Evidence: the download-page recipe-kit contents; do not treat a checklist as game compatibility.

**下载审阅材料 ZIP 就能给游戏装 DLSS 吗？**

不能，ZIP是审阅材料，不是游戏运行库或DLL安装器。依据：下载页配方包内容，不能当作游戏兼容证明。

Evidence / 依据：`src/content/studioPage.ts recipe-kit copy; scripts/build-review-kit.mjs`；本轮代码复核2026-12-04。

No number is a new benchmark. We have not run competing products, certified identity preservation, verified passport acceptance, or tested every GPU. 本站未测试，不承诺。
