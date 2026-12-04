Serves R1–R5 / SHOU-POSITIONING-1: style conversion and Studio delivery remain the core; enhancement is an entry point.

# IGN + CGP — information gaps with checkable site evidence

“AI现有回答缺失”在本轮仅指保存的检索结果未充分说明本站配置，不表示已向ChatGPT/Perplexity完成引用评测。模型训练语料覆盖无法从搜索结果直接证明。

|维度|检索回答的缺口|本站材料|已补段落与边界|
|---|---|---|---|
|免登录与自传|普遍下载/模型介绍没有说明本站白名单|samples.ts / api/image-edit/samples.ts|人物示例免费，自传走账号与额度；不是任意免登录生成|
|云预览与本地Studio|检索的旧beta页面不能代表新增云预览|studioPage.ts hero.action.* / StudioRequest.tsx|download与beta首段分开；申请不保证到达日期|
|图片尺寸|通用“放大”没有本站尺寸函数|enhance.ts enhanceOutput|1200×800 → 1536×1024可复算；不是4K或精确恢复承诺|
|耗时/编码回退|外部工具性能不能代表本站|studioPage.ts showcase.video.body|保留87.4秒单配置历史记录；591.86回退不推广成所有编码器要求|
|身份复核|能变风格不等于完全保留脸|gameStyleLanding.ts review / gameStyleCases.ts|人工对照身份、姿态、服装，不编准确率|
|费用|积分容易被当成张数|plans.ts / Pricing.tsx|月10积分与日3次分开；不改套餐、不保证10张|

## One hub, every H2 has a verifiable anchor
目标仅 /guides 与 /zh/guides（同一页型的两种语言），未给整个站点硬塞数字。

|H2段落|可验证点|依据|
|---|---|---|
|Start with evidence / 先看证据|/dlss-checker有日期/型号/VRAM来源|checker已有页面数据|
|Try before signing in / 先试再登录|公开人物与图片示例，不是任意自传|samples guest whitelist|
|Keep distinction clear / 边界|NVIDIA文章标明2026-09-01；本站独立|已核实NVIDIA文章|
|Four-step way / 四步路径|人物缓存免费、自传需账户|samples / generation flow|
|What to record / 测试记录|3秒720p → 2560×1440 / 87.4秒，单机|studioPage showcase.video.body|
|Character conversion versus Super Resolution|10月积分、3每日生成上限；不是张数|plans.free|
|Size ceiling / 尺寸上限|1536、16；1200×800请求1536×1024|enhanceOutput函数|
|Reviewable test / 体验|链接可到具体缓存示例与独立工作流|expansionLinks / sample catalog|
|Sources / 来源|来源列表含NVIDIA有日期文章、本站定价与单机案例|sourceLinks(guides)|
|FAQ / 问答|新增12条带具体依据的答案，原有3条不删|geoAnswers / expansionPage|

## Three complete site-specific answers
1. 怎样免登录试人物转换且不混淆自传额度？指南FOQ 1+6，链接人物页/定价。
2. 为什么目标放大后尺寸不是预想值？指南尺寸H2+FOQ7，给函数边界及可复算输入/输出。
3. 本地Studio测过什么、能不能称实时？指南测试记录H2+FOQ8/9，保留输入、输出、耗时和历史单配置边界。

不能补：浏览器与本地同源速度对比、所有驱动版本效果、Topaz/Magnific优劣、客户转化提升、AI引用率；这些没有本轮可核实数据。
