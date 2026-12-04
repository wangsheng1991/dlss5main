Serves R1–R5 / SHOU-POSITIONING-1. 核心为游戏人物风格转换与 Studio 交付；增强只是入口。

# CIT — question and evidence audit / 引用候选

采集：2026-12-04；GSC窗口与原文见 gsc-baseline.json。以下“AI现状”仅是联网检索，不是实测 ChatGPT/Perplexity 回答或被引用率。检索留档 search-1…7.json；搜索结果摘要不是技术结论的唯一来源。没有查到不等于全网没有。

|问题原文 / EN+ZH|意图|本站位置|检索现状与来源|可验证资料|判定|
|---|---|---|---|---|---|
|Can I download DLSS 5 here? / 这里能下载什么？<br>GSC `dlss 5 download`：395/6,668/5.9%/7.3|怎么做|/download|question-search-1.json逐问检索（保留原始结果）；部分直搜返回无关页面，不能认作已有明确AI答案。另见search-1,4；检索有本站/开源说明与通用技术结果；未核实通用AI回答是否覆盖本站配置。|发布的云处理预览与独立本地 RTX 内测入口；STUDIO_COPY hero.action.*|打|
|Is this NVIDIA’s game runtime? / 这是游戏运行时吗？<br>GSC `dlss 5 visual enhancer`：80/611/13.1%/3.2|是什么|/visual-enhancer|question-search-1.json逐问检索（保留原始结果）；部分直搜返回无关页面，不能认作已有明确AI答案。另见search-1,5；检索有本站/开源说明与通用技术结果；未核实通用AI回答是否覆盖本站配置。|src/content/visualEnhancer.ts limits；独立图片路径|打|
|Can I try a conversion without an account? / 免登录能试转换吗？<br>GSC `dlss 5 online`：53/145/36.6%/2.3|怎么做|/game-character-style|question-search-1.json逐问检索（保留原始结果）；部分直搜返回无关页面，不能认作已有明确AI答案。另见search-1,3；检索有本站/开源说明与通用技术结果；未核实通用AI回答是否覆盖本站配置。|api/image-edit/samples.ts 公共缓存白名单；不是任意免费上传|打|
|How do I convert a character frame? / 怎样转换游戏人物图？<br>GSC `dlss 5 image converter`：28/102/27.5%/2.6|怎么做|/game-character-style|question-search-1.json逐问检索（保留原始结果）；部分直搜返回无关页面，不能认作已有明确AI答案。另见search-2,3；检索有本站/开源说明与通用技术结果；未核实通用AI回答是否覆盖本站配置。|src/config/samples.ts characterStyle 与 src/content/gameStyleCases.ts 原创参考|打|
|Does this image sample process video? / 图片示例能处理视频吗？<br>GSC `dlss 5 video enhancer`：84/344/24.4%/3.7|是什么|/visual-enhancer|question-search-2.json逐问检索（保留原始结果）；部分直搜返回无关页面，不能认作已有明确AI答案。另见search-1,2；检索有本站/开源说明与通用技术结果；未核实通用AI回答是否覆盖本站配置。|src/pages/VisualEnhancer.tsx 只运行图片示例；视频入口单列|打|
|Can a phone use the browser workflow? / 手机能走浏览器路径吗？<br>GSC `dlss 5 mobile`：106/479/22.1%/3.2|怎么做|/download|question-search-2.json逐问检索（保留原始结果）；部分直搜返回无关页面，不能认作已有明确AI答案。另见search-1；检索有本站/开源说明与通用技术结果；未核实通用AI回答是否覆盖本站配置。|DownloadUsageGuide 与独立人物示例；不声称游戏加速|打|
|Must I install an APK to try this? / 要装 APK 才能试吗？<br>GSC `dlss 5 mobile download`：65/237/27.4%/2.5|怎么做|/dlss-5-apk|question-search-2.json逐问检索（保留原始结果）；部分直搜返回无关页面，不能认作已有明确AI答案。另见search-1；检索有本站/开源说明与通用技术结果；未核实通用AI回答是否覆盖本站配置。|本站没有 APK；浏览器示例入口存在|打|
|Does the browser enable DLSS inside Android games? / 能给安卓游戏开启DLSS吗？<br>GSC `dlss 5 android`：60/570/10.5%/6.0|是什么|/dlss-5-apk|question-search-2.json逐问检索（保留原始结果）；部分直搜返回无关页面，不能认作已有明确AI答案。另见search-1；检索有本站/开源说明与通用技术结果；未核实通用AI回答是否覆盖本站配置。|本站无该能力，样例不等于游戏集成|不打：已有事实页，不扩承诺|
|Where is the APK file? / APK 文件在哪里？<br>GSC `dlss 5 download apk`：39/147/26.5%/3.7|怎么做|/dlss-5-apk|question-search-3.json逐问检索（保留原始结果）；部分直搜返回无关页面，不能认作已有明确AI答案。另见search-1；检索有本站/开源说明与通用技术结果；未核实通用AI回答是否覆盖本站配置。|本站不提供 APK；不对全网包作安全鉴定|不打：已有页面|
|Do enhancement and style conversion do the same job? / 增强和风格转换相同吗？<br>GSC `dlss 5 enhancer`：25/122/20.5%/2.9|对比|/guides|question-search-3.json逐问检索（保留原始结果）；部分直搜返回无关页面，不能认作已有明确AI答案。另见search-1,2；检索有本站/开源说明与通用技术结果；未核实通用AI回答是否覆盖本站配置。|enhancePrompt 保构图与风格转换提示词的不同|打|
|Can this recover the exact missing face or text? / 能恢复精确原貌吗？<br>GSC `dlss 5 image enhancer`：25/80/31.3%/2.9|是什么|/visual-enhancer|question-search-3.json逐问检索（保留原始结果）；部分直搜返回无关页面，不能认作已有明确AI答案。另见search-3,4；检索有本站/开源说明与通用技术结果；未核实通用AI回答是否覆盖本站配置。|src/config/enhance.ts 明确重绘，无法保证身份与文字精确|打|
|How do I review a generated character? / 人物生成结果怎么验？<br>GSC `dlss 5 image generator`：25/66/37.9%/2.7|怎么做|/game-character-style|question-search-3.json逐问检索（保留原始结果）；部分直搜返回无关页面，不能认作已有明确AI答案。另见search-2,4；检索有本站/开源说明与通用技术结果；未核实通用AI回答是否覆盖本站配置。|GAME_STYLE_CASES + review 清单；无身份准确率测量|打|
|Is local Studio the same as the cloud preview? / 本地内测与云预览相同吗？<br>GSC `dlss 5 studio`：1/96/1%/6.8|对比|/download + /studio-beta|question-search-4.json逐问检索（保留原始结果）；部分直搜返回无关页面，不能认作已有明确AI答案。另见search-1,4；检索有本站/开源说明与通用技术结果；未核实通用AI回答是否覆盖本站配置。|STUDIO_COPY hero.action.*；StudioRequest 登录限制|打|
|Which games currently support DLSS 5? / 哪些游戏已支持？<br>GSC `dlss 5 games`：63/1,330/4.7%/4.7|是什么|/games|question-search-4.json逐问检索（保留原始结果）；部分直搜返回无关页面，不能认作已有明确AI答案。另见search-5；有NVIDIA原始技术或带日期发布说明；不认定为AI答案空白。|gamesStatusEvidence + gameReleaseEvidence；已有来源表|不打：维护现有页，不复制名单|
|Are announced games already released? / 宣布等于上线吗？<br>GSC `dlss 5 supported games`：48/674/7.1%/4.8|是什么|/games|question-search-4.json逐问检索（保留原始结果）；部分直搜返回无关页面，不能认作已有明确AI答案。另见search-5；有NVIDIA原始技术或带日期发布说明；不认定为AI答案空白。|游戏状态表将 announced/released 分开|不打：已有页|
|Which GPUs officially support it? / 哪些显卡获支持？<br>GSC `dlss 5 supported cards`：18/2,710/0.7%/5.6|是什么|/dlss-checker|question-search-4.json逐问检索（保留原始结果）；部分直搜返回无关页面，不能认作已有明确AI答案。另见search-2,5；有NVIDIA原始技术或带日期发布说明；不认定为AI答案空白。|NVIDIA 来源已有检测器；不是本站独占测量|不打：不把研究重建当官方兼容|
|Does an RTX 40 plan mean support today? / 40系计划等于当前支持吗？<br>GSC `dlss 5 rtx 40 series`：4/126/3.2%/7.4|是什么|/dlss-checker/rtx-40|question-search-5.json逐问检索（保留原始结果）；部分直搜返回无关页面，不能认作已有明确AI答案。另见search-2,5；有NVIDIA原始技术或带日期发布说明；不认定为AI答案空白。|9月 FAQ 是有日期的计划；不据搜索摘要更新当前状态|不打：需逐版本核实|
|Is neural rendering just frame generation? / 神经渲染等于插帧吗？<br>GSC `dlss 4 vs dlss 5`：4/439/0.9%/6.5|对比|/vs/dlss-5-vs-dlss-4-5|question-search-5.json逐问检索（保留原始结果）；部分直搜返回无关页面，不能认作已有明确AI答案。另见search-2,5；有NVIDIA原始技术或带日期发布说明；不认定为AI答案空白。|NVIDIA 一手已有清晰解释，无本站对比实测|不打：已有页|
|Will choosing a target factor always multiply the output? / 目标倍率必达吗？<br>GSC `dlss 5 upscaler`：2/48/4.2%/5.1|排障|/guides|question-search-5.json逐问检索（保留原始结果）；部分直搜返回无关页面，不能认作已有明确AI答案。另见search-4；检索有本站/开源说明与通用技术结果；未核实通用AI回答是否覆盖本站配置。|enhanceOutput 尺寸上限与16像素取整可复算|打|
|What is the actual maximum image output size here? / 本站图片输出上限多少？<br>产品/排障候选，非GSC原词|是什么|/guides|question-search-5.json逐问检索（保留原始结果）；部分直搜返回无关页面，不能认作已有明确AI答案。另见search-4；检索有本站/开源说明与通用技术结果；未核实通用AI回答是否覆盖本站配置。|src/config/enhance.ts ENHANCE_MAX_EDGE=1536|打|
|How many free credits do personal uploads get? / 自传图免费额度多少？<br>产品/排障候选，非GSC原词|价格|/guides|question-search-6.json逐问检索（保留原始结果）；部分直搜返回无关页面，不能认作已有明确AI答案。另见search-3；检索有本站/开源说明与通用技术结果；未核实通用AI回答是否覆盖本站配置。|src/config/plans.ts free monthlyCredits=10 dailyGenerationLimit=3；不等于10张|打|
|Is one credit always one image? / 一积分总是一张图吗？<br>产品/排障候选，非GSC原词|价格|/pricing|question-search-6.json逐问检索（保留原始结果）；部分直搜返回无关页面，不能认作已有明确AI答案。另见search-3；检索有本站/开源说明与通用技术结果；未核实通用AI回答是否覆盖本站配置。|各模型消费不同，不能将月额度翻译成张数|打|
|What video processing time has Studio actually recorded? / Studio视频测过多久？<br>产品/排障候选，非GSC原词|怎么做|/download#showcase|question-search-6.json逐问检索（保留原始结果）；部分直搜返回无关页面，不能认作已有明确AI答案。另见search-3；检索有本站/开源说明与通用技术结果；未核实通用AI回答是否覆盖本站配置。|STUDIO_COPY showcase.video.body 87.4s 单机单配置；非新测|打|
|Does the observed software encode fallback prove a universal driver requirement? / 编码回退能证明通用驱动门槛吗？<br>产品/排障候选，非GSC原词|排障|/guides|question-search-6.json逐问检索（保留原始结果）；部分直搜返回无关页面，不能认作已有明确AI答案。另见search-3；检索有本站/开源说明与通用技术结果；未核实通用AI回答是否覆盖本站配置。|591.86那次H.264回退仅作历史记录，不推广610为所有NVENC门槛|打|
|When will my local beta invitation arrive? / 何时拿到本地内测邀请？<br>产品/排障候选，非GSC原词|怎么做|/studio-beta|question-search-7.json逐问检索（保留原始结果）；部分直搜返回无关页面，不能认作已有明确AI答案。另见search-1,4；检索有本站/开源说明与通用技术结果；未核实通用AI回答是否覆盖本站配置。|StudioRequest 申请；无可验证到达时限|打：写不承诺|
|Can I claim native DLSS from an ONNX still-image model? / ONNX静态重建等于游戏DLSS吗？<br>产品/排障候选，非GSC原词|是什么|/guides|question-search-7.json逐问检索（保留原始结果）；部分直搜返回无关页面，不能认作已有明确AI答案。另见search-5 + taowen卡；检索有本站/开源说明与通用技术结果；未核实通用AI回答是否覆盖本站配置。|HF 作者明确 research、非完整时序集成|不打：外部研究，不包装成本站实测|
|Is FLUX klein always licensed for commercial use? / klein全系均可商用吗？<br>产品/排障候选，非GSC原词|是什么|/models|question-search-7.json逐问检索（保留原始结果）；部分直搜返回无关页面，不能认作已有明确AI答案。另见search-6,7；检索有本站/开源说明与通用技术结果；未核实通用AI回答是否覆盖本站配置。|BFL区分具体变体；供应商slug不证明权重/许可|不打：本站无具体权重证明|
|Is every Qwen-Image version Apache licensed? / Qwen全系都Apache吗？<br>产品/排障候选，非GSC原词|是什么|/models|question-search-7.json逐问检索（保留原始结果）；部分直搜返回无关页面，不能认作已有明确AI答案。另见search-6,7；检索有本站/开源说明与通用技术结果；未核实通用AI回答是否覆盖本站配置。|版本与服务许可不等同，原模型卡与2.1 LICENSE不同|不打：不能全家族断言|
|Is this faster than Topaz or Magnific? / 比Topaz或Magnific快吗？<br>产品/排障候选，非GSC原词|对比|/benchmark|question-search-8.json逐问检索（保留原始结果）；部分直搜返回无关页面，不能认作已有明确AI答案。另见search-6,7；没有本站与竞品同源对照证据；未能核实性能优劣。|没有同源同参数商用对照实测|不打：本站未测试，不承诺|
|Does the review ZIP install a DLL into a game? / 审阅ZIP能安装游戏DLL吗？<br>产品/排障候选，非GSC原词|是什么|/download|question-search-8.json逐问检索（保留原始结果）；部分直搜返回无关页面，不能认作已有明确AI答案。另见search-4；检索有本站/开源说明与通用技术结果；未核实通用AI回答是否覆盖本站配置。|脚本生成审阅材料与清单，非二进制运行时|打|

## 选择 / Selection
选10个本站特有、检索未充分呈现配置与路径的候选：免登录缓存/自传区别、手机人物转换、图片与视频边界、云预览/本地内测、内测无日期、积分不等于张数、尺寸限额、单机视频记录、编码回退边界、人物身份复核。不是声称它们全是“AI答不上来”；这是待监测的检索信息缺口。本站配置、公开示例与已记录单机结果足够支持谨慎实施，无需凭空测帧率。

按2026-12-04补充工单，FOQ新开 /style-conversion-help + /zh/style-conversion-help；定位为已有查询的跨工作流选择与排障，/guides仍是技术目录，不复制工具本身。最高价值附加产品页选择 /studio-beta：GSC studio词1点击/96展示/1%/6.8；并非按流量第一选页，而是避免/download把云预览与本地申请混为一谈。
