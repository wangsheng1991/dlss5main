Serves R1–R5 / SHOU-POSITIONING-1. 主线保持游戏人物风格转换与 Studio 交付，图片增强为入口。

# GEO implementation report — 2026-12-04

## Result / 交付状态

已完成工单中的数据基线、CIT → SOM → BLUF/MEN+ENT/IGN → FOQ，以及本地构建与浏览器验收。工作分支 `geo-20261202`，从本次 fetch 后的 `origin/main`（`785df7b515ed0c962ed0dcb52ebe9fa2ecfe8b6a`）创建；没有携带本地 main 的未推送文档提交。**没有 push、没有部署；线上仍是原版。**

GSC 只通过已登录 Chrome（Sheng Wang / wustwangsheng@gmail.com）读取 `sc-domain:dlss5nvidia.com`：

|窗口原文|汇总原文：点击 / 展示 / CTR / 排名|查询 / 页面行数|
|---|---|---|
|图表，包含从 2026年11月4日到 2026年12月1日的总点击次数、总曝光次数、平均点击率和平均排名计数|6,370 / 12.5万 / 5.1% / 6.4|1000 / 149|
|图表，包含从 2026年9月2日到 2026年12月1日的总点击次数、总曝光次数、平均点击率和平均排名计数|1.21万 / 19.1万 / 6.3% / 6.6|1000 / 173|

窗口、抓取时间、原始AX、各维度表均在 `gsc-baseline.json`；“上次更新日期：4小时前”。约数沿用卡片原文，不替换成估计精确数。3个月国家/设备数据亦已保存。GSC查询表是匿名/长尾受限且截断式非全量可见数据（俗称“抽样”），并非随机统计抽样；本次两窗各只给1000行，不是全量需求。

## What changed / 文件与原因

|文件|改动与目的|
|---|---|
|`src/i18n/locales/en-US.json`、`zh-CN.json`|首页首段直答：独立人物风格、光照材质、免费缓存与自传额度。保留标题/H1/主体结构。|
|`index.html`|同步英文无JS首段；静态head不变。|
|`src/content/studioPage.ts`|下载页中英首段明确云处理预览、本地RTX申请与在线人物转换，费用指向真实定价。|
|`src/pages/StudioBeta.tsx`|第四个产品页中英首段简述本地RTX工作流、登录申请、价格/日期未公布；不增加交付承诺。|
|`src/content/visualEnhancer.ts`|中英首段先回核心风格转换；图片增强只作为入口；视频FAQ明确该样例不能处理视频。|
|`src/pages/VisualEnhancer.tsx`|视频FAQ增加一条真实视频工作流链接。GSC确有video词落图片页的证据；不是根据相似标题猜测内耗。|
|`src/content/geoAnswers.ts`（新增）|指南中心新增12条中英长尾问答，统一数据源；逐条依据见FOQ-hub.md与evidence-locations.json。|
|`src/content/seoExpansion.ts`|保留原3条问答并追加12条；现有段落补证据、加两个实质H2；列出定价/人物样例/Studio记录来源；中文来源入口用对应已有语言路由。|
|`src/pages/SeoExpansion.tsx`|指南WebPage.about只列同页实质解释的实体；更新指南自己的修改日期，不更新未触碰页。|
|`scripts/prerender-seo.ts`|同步中文首页、内测、视觉入口的首段与视频链接；指南实体/日期与客户端一致；指南正文/FAQ从相同数据源生成。|
|`docs/geo/20261202/`|原始基线、30题CIT（19题源于当前GSC）、SOM实证交叉表、BLUF前后原文、MEN-ENT四来源审计、FOQ-hub、IGN，以及验收证据。|

四类页面共8个语言URL的首段：英文30–33词，中文42–46个完整字符。精确前后文本见 `BLUF.md` / `bluf-changes.json`。没有改 `/pricing` 数字、支付、账号、API任务或模型调用；没有新增URL、提交sitemap/IndexNow或请求编入索引。

## Why this scope / 判据与未落地事项

- 推断：现有承接已经发生变化，不应继续使用10月“enhancer全在首页”的旧假设。28天精确 `dlss 5 visual enhancer`，图片专页79点击/605展示，画质页2/127，首页1/89（页面展示不可回加为属性展示）。保留已起效主承接，不改其标题或合并页面。
- 推断：`dlss 5 video enhancer` 中75点击/282展示落图片页，视频页12/94。先澄清图片示例与独立视频入口；不承诺该图片例子能跑视频，也不据此断言分流导致排名下降。
- 未做：新同义页、全站标题重写、页面合并或重定向。没有足够逐词证据支持这些操作。
- 未做：Topaz/Magnific速度或画质胜出、通用游戏帧率、身份准确率、免费额度等于图片张数。没有可核实的本站同源测量。
- 未做：浏览器与本地同源速度对比、所有显卡/驱动兼容性、模型全家族商用许可断言。供应商slug不证明具体权重，历史单机编码回退不能证明所有NVENC都要求610+。
- 存量风险：Studio旧规格文案仍包含610+编码门槛。此次新增答案明确它不是通用结论；未凭一次旧记录改动本地软件的整个依赖说明。全面校正需该软件版本的原始依赖/驱动日志。
- 引用测量限制：CIT/IGN的“AI现状”实际是联网检索，不是向ChatGPT/Perplexity完成的引用测试。逐问搜索与带产品上下文搜索均留档；部分原问检索返回无关结果。**没有声称AI已经引用本站、没有声称流量或收入提升。**
- 访问限制：NVIDIA FAQ HTTP 200但直接读取为JS壳；仅沿用已有带日期的计划说明，不宣布硬件新支持。Reddit curl403，联网工具可读，作为四来源说法对照，不作新增技术结论依据。其余6条核查URL为200，见source-http.json。
- 没有重拍生产保护名单基线：本分支未发布，线上基线不应被本地草稿替换。复核推送后再针对获准内容拍摄。

## Validation / 验收原文

- `npm run lint`：exit 0（`lint.log`）。
- `npm run build`：exit 0；`ARTICLE-MARKDOWN: PASS — 38 pages, 19 assetBase articles, no raw table separators or image Markdown`（`build.log`）。既有bundle大小提示不作为失败。
- `npm test`：`273/273 passed`（`tests.log`）。
- 无来源闸门：`0 个文件命中（共扫 537 个文件）`；`判定: PASS — 没有无来源的数字/引语/技术名`（`unsourced-gate.log`）。
- 分支dist：`GEO-DIST: PASS — 8 BLUF routes; EN/ZH hub 15 visible FAQ/schema pairs each (12 new); production canonicals + 3 hreflang; actual size function verified.`（`verify-built.py` / `dist-verification.json`）。本地直接校验真实生产canonical，没有把canonical临时改为localhost来凑通过。
- Chrome本地实看：中英指南各15个问答均可展开，抽查尺寸答案显示；桌面没有横向溢出；视频FAQ的链接实际到达 `/video-upscaler` 并显示视频页H1。原始AX、截图、`browser-check.json` 留档。未运行模型，不将阅读文案验收说成生成实测。
- 原始旗舰闸门：生产基线 `FLAGSHIP-PAGES: fails=0 verdict=PASS`（`flagship-production-baseline.log`）。**这是当前线上基线，不是尚未发布分支的验收。**直接对Python静态服务器运行原始脚本会因目录301失败，记录在 `flagship-local-inapplicable.log`，未改闸门。分支由上述dist检查覆盖。
- `git diff --check`：通过。

## Review / 复核入口

先看 `BLUF.md` 的8个语言首段，再看 `FOQ-hub.md` 的12条答案与 `dist-verification.json`。本报告列出的源文件改动均在本地分支；推送和上线留给王胜复核后决定。本轮未向任何外部平台发布内容。
