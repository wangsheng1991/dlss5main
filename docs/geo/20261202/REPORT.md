Serves R1–R5 / SHOU-POSITIONING-1. 主线仍为游戏人物风格转换与 Studio 交付。

# GEO final revision — dedicated FOQ page (2026-12-04)

本报告覆盖首轮67b5aca中的“复用guides”结论。按王胜更新的第5节，问答迁到新站内页：
- `/style-conversion-help`
- `/zh/style-conversion-help`

分支仍是 `geo-20261202`，没有push或部署。首轮真实GSC基线与四类页面BLUF继续保留；原始数据未改。GSC窗口与数值见gsc-baseline.json / gsc-baseline.md。

## Scope and intent
新slug为3个英文词，来自CIT的online/image-converter/Studio问题簇，承担“试用前的路径选择与排障”；工具执行、软件下载、技术目录仍分别由原页面负责。不是同义工具页，不承诺新排名。正文只在Body组件，page只有SEO+Body，Node预渲染只import Body和content。

## Changed files / why
|文件|本轮变化|
|---|---|
|src/content/styleConversionHelp.ts|新增中英文案、实体、证据链接、图片尺寸与3类schema；FAQ引用同一个数据源|
|src/components/StyleConversionHelpBody.tsx|唯一正文：12问答、每4条后的任务链接、页尾相关列表、4张图与准确出处说明；用a不用Link|
|src/pages/StyleConversionHelp.tsx|只组合SEO与Body，中英元数据、自指canonical与hreflang|
|src/App.tsx|懒加载+orHome('tools')，注册两条语言路由|
|scripts/prerender-seo.ts|新增renderStyleConversionHelp与writeRoute；移除上轮guides实体/日期特例，保留其他BLUF改动|
|src/content/seoExpansion.ts|移除上轮guides新增12条与IGN扩写，恢复原3条问答，只增加一个新页入口|
|src/pages/SeoExpansion.tsx|恢复原schema，不再让旧指南承担新hub|
|src/content/geoAnswers.ts|12条中英答案不变，修正模块说明为独立hub|
|src/components/Navbar.tsx|为新中英路由补语言切换与直访时语言同步；浏览器发现原菜单只换UI语言但不换新页URL，已修正|
|src/components/Footer.tsx|资源列按i18n语言选择新页入口|
|public/sitemap.xml|新增中英2条，lastmod 2026-12-04；未向任何站长后台提交|
|public/llms.txt|新增一条含中英URL的说明|
|vercel.json|补两条静态HTML重写，确保上线后直访能拿到预渲染正文|
|docs/geo/20261202/*|更新CIT/SOM/FOQ/MEN-ENT/IGN与最终验收；首轮原始基线和记录保留|

## Images / 实际检查
游戏人物参考为269×179 / 768×512，明确标注原创规划参考而非逐次实测。另有2张实测案例图片：portrait-source.jpg与retouch-after.jpg，均600×900；beforeAfter.ts的retouch-natural记录natural级别、59秒、2026-09-25。已打开原图与输出人眼核对；本轮没有重新运行模型、不新造图片，不将历史人像记录说成游戏DLSS性能。人像属于能力延伸，人物主线仍由第一组角色参考和试用入口承接。

## Acceptance / 最终验收
最终原始输出见revision-20261204/下的lint.log、build.log、tests.log、unsourced-gate.log，以及dist-verification.json和浏览器实看记录。
- 每条中文答案≤80完整字符，首句直答。
- 新页每种语言恰好12条可见问答，逐字匹配FAQPage；含WebPage/BreadcrumbList。
- 原guides各保留3条问答，且能在静态HTML找到新页链接。
- 新页4张图均有真实文件、width/height/alt；不是装饰图。
- canonical/hreflang、语言切换、任务链接、sitemap、llms与Vercel重写逐项检查。

## Limits / 没有做什么
没有push、部署、GSC设置/索引请求、sitemap或IndexNow提交。没有改套餐、支付、账号或模型API。没有声称AI已经引用本站、没有承诺排名/流量提升、没有竞品性能对照。NVIDIA FAQ的JS读取限制、Reddit curl403、旧Studio通用驱动门槛风险仍按MEN-ENT.md记录。首轮的线上旗舰PASS只是生产基线，不冒充未上线新页验收；此次新页以本地真实dist和浏览器验收为准。

### Final recorded results
- lint / build exit 0；273/273 tests passed。
- 无来源声明：0个文件命中（扫541个文件），PASS。
- GEO-DIST PASS：8个既有BLUF语言URL保留；新中英页各12个逐字FAQ/schema对、4张真实文件图；旧guides恢复3问答并含回链。
- Chrome实看英中页各12题、无横向溢出；4张图片全部加载，naturalWidth/naturalHeight与声明一致。导航中转英、英转中与对应H1一致。
- 原始证据：revision-20261204/browser-check.json、help-en/zh.ax.txt、help-en/zh.jpg、help-recorded-pair.jpg、image-dimensions.txt。
- 根目录browser-check.json与guides*.jpg/ax.txt是首轮历史记录（当时guides为15题），已被本节新证据取代，不能当作当前页的状态。
