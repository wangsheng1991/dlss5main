Serves R1–R5 / SHOU-POSITIONING-1: style conversion and Studio delivery remain the core; enhancement is an entry point.

# MEN + ENT — entities without hollow stuffing

Checked 2026-12-04; “未核实” remains unknown, never a license or speed assurance. Entity locations are source-level inventory; they are not all claimed as deployed backend capabilities.

|实体|类别|关联|站内位置|跨平台差异|安全断言|
|---|---|---|---|---|---|
|DLSS 5|技术|高|seoExpansion / dlssChecker|NVIDIA游戏内技术与本站图片工作流必须分开|只断言一手文档内容，不把本站当NVIDIA|
|神经渲染 / neural rendering|技术|高|studioPage / seoExpansion|跨平台有研究重建、游戏时序与独立重绘三种上下文|写出具体工作流|
|超分辨率 / Super Resolution|技术|高|enhance.ts / toolLandings|生成重绘不等于逐像素重建|说明1536尺寸契约而不称真实恢复|
|帧生成 / Frame Generation|技术|中|videoLanding / seoExpansion|不能把单张图片转换算作游戏FPS提升|无本站游戏帧率测量|
|光追 / ray tracing|技术|中|seoExpansion|不是图片工具开关的同义词|不声称本站图像运行光追|
|神经网络重绘 / redraw|技术|高|samples / gameStyleCases|保姿态是约束而非保证|有原创参考与人工复核|
|RTX 40 / RTX 50|硬件|高|dlssChecker / status|官方发布范围、计划与社区重建分开|以有日期型号来源判断，不全卡保证|
|VRAM|硬件|中|dlssChecker|显存规格不证明模型可用性|只使用型号规格来源|
|驱动 / driver|硬件|高|studioPage showcase.video|591.86单机回退不证明610是所有NVENC门槛|保留历史观测，不扩张通用要求|
|Topaz|竞品|中|comparisons / benchmark|产品线、版本与线上/本地方式不同|无同源实测，不说更快/更好|
|Magnific|竞品|中|comparisons|生成性细节与真实性不同|无本站同源比较数据|
|Upscayl|同类|中|comparisons|应用许可与模型权重许可不是一件事|未逐版本核实，不作整族商用承诺|
|Real-ESRGAN|模型|中|tool data / comparisons|开源实现不等于本站供应商同权重|不写本站未测性能|
|SUPIR|模型|中|comparison references|研究说明不能自动变成商用服务证明|具体权重与条款未核实，不作商用断言|
|SeedVR2|模型|中|video docs / comparison references|产品适配不证明所有版本同许可|未核实具体权重，不作商用断言|
|FLUX / flux-klein|模型|高|config/enhance.ts / provider adapter|BFL具体变体许可不同，本站供应商slug不证明型号|不把slug擅自升级成FLUX.2 4B/9B|
|Qwen-Image|模型|中|models / articles|原模型卡与2.1许可不同；NIM服务条款也不同|不说整个家族Apache或均可商用|
|Windows|平台|高|studioPage / StudioBeta|云预览和本地RTX工具分开|Beta申请不是立刻取得安装包|
|macOS|平台|高|DownloadClientEntry|发布预览不等于本地NVIDIA GPU运行|写云处理；不补Apple Silicon支持承诺|
|Steam|平台|低|games / checker|游戏商店不是本站集成证明|不声称Steam插件或认证|
|浏览器 / browser|平台|高|Home / samples|缓存示例、自己的上传和桌面路径分开|已有具体入口与账户限制|
|游戏帧 / game frame|内容|高|game-character-style|图片视觉参考不是游戏内帧性能|默认叙事对象|
|角色 / character identity|内容|高|gameStyleCases / samples|一致性约束不保证面容准确|原图复核，不编准确率|
|室内 / interior|内容|中|interior-design|能力延伸而不是主叙事锚点|不新增偏离核心的SEO页|
|人像 / portrait|内容|中|portrait-retouch|输入授权与生成漂移须保留|不使用客户私人图作宣传|
|证件照 / passport|内容|低|tools/passport-photo|输出尺寸不等于官方受理保证|本站未获受理证明，不保证通过|
|视频超分 / video upscale|内容|中|video-upscaler / video workflows|图片例子不等于可跑视频模型|SOM边界与独立视频入口|

## Four-source check of the same entity: DLSS 5

|来源|实际读到的内容|对本站的约束|
|---|---|---|
|[NVIDIA](https://www.nvidia.com/en-us/geforce/news/dlss-5-3d-guided-neural-rendering/)（页面日期2026-09-01；本轮复核2026-12-04）|游戏内以颜色和运动信息推断光照材质，有开发者控制|本站的静态提示词重绘不得自称该集成|
|[Wikipedia](https://en.wikipedia.org/wiki/Deep_Learning_Super_Sampling)（本轮读取2026-12-04）|区分DLSS代际与硬件，引用游戏渲染来源|二手概述，只作跨平台一致性检查，不作为新硬件承诺依据|
|[Reddit r/hardware](https://www.reddit.com/r/hardware/comments/1rvrgsk/nvidia_dlss_5_faq/)（本轮读取2026-12-04；页面仅给相对日期，不补精确发布日期）|转载艺术控制说明，评论质疑身份/艺术风格保留|社区意见不是准确率或官方支持证明|
|[HF taowen模型卡](https://huggingface.co/taowen/dlss5-onnx)（本轮读取2026-12-04）|作者明示静态图片研究重建、非完整时序集成，数值接近不证明质量变好|不得包装成本站商用可交付的原生游戏DLSS|

[FLUX厂商说明](https://bfl.ai/blog/flux2-klein-towards-interactive-visual-intelligence)和[Qwen开发者仓库](https://github.com/QwenLM/Qwen-Image)见search-6/7；具体许可随版本变化。本轮没有核实供应商flux-klein的权重版本，因此不新增商用许可断言。

## Implemented / 已落地
更新：/style-conversion-help 两种语言的Body解释人物风格转换、尺寸契约与Studio路径，WebPage.about只列同页实际解释的2个实体；未造新schema类型，未把竞品名字硬塞页面。/guides恢复原内容，仅加入口。/visual-enhancer的图片/视频边界与链接回应已实测的查询分流。

## Deferred / 未落地
通用NVENC“610+门槛”不能由一次回退证明。此次新增答案明确历史单机边界，旧Studio规格表未扩写成全卡结论；如要全面校正旧表需原生工具的版本化依赖与驱动日志，REPORT列出这项风险。


## Access caveat / 访问限制
source-http.json：6个URL curl为200；Reddit为403，本轮通过联网工具读取了其公开内容。Reddit只用于工单要求的跨平台说法对照，不作任何新增技术或性能结论的一手来源。NVIDIA FAQ返回200但直接抓取为JS壳；RTX40计划仅沿用已存档的有日期说明，不宣称本轮完整复读了FAQ正文。
