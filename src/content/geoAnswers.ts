/**
 * Site-specific, source-checkable answers for the dedicated style-conversion help hub (reviewed 2026-12-04).
 * Source locations and retrieval limits: docs/geo/20261202/FOQ-hub.md and IGN.md.
 * Credits are not images; historical Studio observations are not current speed promises.
 *
 * The two answers that quote a limit read it from the code that enforces that limit — the free
 * plan from `config/plans.ts`, the output ceiling from `config/enhance.ts` — so a change to either
 * cannot leave this page claiming a number the product no longer honours.
 */
import { PLANS } from '../config/plans';
import { ENHANCE_MAX_EDGE } from '../config/enhance';

export const GEO_GUIDE_FAQ = {
  en: [
    ['Can I try character style conversion before creating an account?', 'Yes: run the supplied cached character example without an account. Evidence: the public example on the game-character style page; your own uploads still require sign-in and credits.'],
    ['Can I use the converter from a phone without an APK?', 'Yes: open the browser character workflow; this site provides no APK. Evidence: the mobile-browser route on the download page, not an Android game integration.'],
    ['Does the visual-enhancer example process a video?', 'No: that example processes a still image. Evidence: the image sample on the visual-enhancer page; use the separate video workflow for video availability.'],
    ['Are the downloadable preview and local RTX Studio beta the same product path?', 'No: the published preview uses cloud processing, while local Windows RTX Studio has a separate request path. Evidence: the download page distinguishes the two.'],
    ['When will I receive a local Studio beta invitation?', 'No delivery date is promised. Evidence: the Studio beta request page says invitations are processed in batches; a request is not guaranteed access.'],
    ['How many free credits can I use on my own images?', 'The Free plan lists ' + PLANS.free.monthlyCredits + ' monthly credits and a daily generation limit of ' + PLANS.free.dailyGenerationLimit + '. Evidence: the pricing page; credits are not a guaranteed image count.'],
    ['Does choosing a larger target always multiply the image dimensions?', 'No: this enhancement entry caps the longest output edge at ' + ENHANCE_MAX_EDGE + ' pixels and rounds dimensions to multiples of 16. Evidence: its output-size contract; the target factor is not a guarantee.'],
    ['What video processing time has the local Studio reference actually recorded?', 'One recorded RTX 4090 batch took 87.4 seconds for a 3-second 720p clip, producing 2560×1440 H.264. Evidence: the download-page showcase; this is one configuration, not real-time performance.'],
    ['Why did the recorded Studio job use H.264 instead of the preset encoder?', 'The recorded job fell back to software H.264 on driver 591.86. Evidence: the download showcase; that observation does not establish a universal NVENC driver requirement.'],
    ['Can style conversion guarantee my character will keep the same face?', 'No identity guarantee is made. Evidence: the character-page review checklist asks you to compare face, pose, costume and silhouette against the original before accepting the result.'],
    ['Is a style conversion the same as enlarging an existing picture?', 'No: character conversion changes lighting and materials; enhancement is a separate entry for an existing image. Evidence: the character examples and visual-enhancer boundaries.'],
    ['Does the review-materials ZIP install DLSS into my game?', 'No: it contains review materials, not a game runtime or DLL installer. Evidence: the download-page recipe-kit contents; do not treat a checklist as game compatibility.'],
  ],
  zh: [
    ['注册前能先试游戏人物风格转换吗？', '可以，内置缓存人物示例免登录。依据：人物页免费示例；自己的图片仍需登录及可用额度。'],
    ['手机不装 APK 也能用转换器吗？', '可以，直接走浏览器人物转换；本站不提供APK。依据：下载页手机路径，不是安卓游戏集成。'],
    ['视觉增强示例能处理视频吗？', '不能，该示例处理静态图片。依据：视觉增强页的图片示例；视频请查看独立视频工作流。'],
    ['可下载预览与本地 RTX Studio 内测是一条路径吗？', '不是，已发布预览走云处理，本地Windows RTX版另行申请。依据：下载页的两条独立入口。'],
    ['申请后什么时候能拿到本地 Studio 内测？', '不承诺到达日期。依据：内测页按批次处理申请，申请不等于保证获得资格。'],
    ['自己的图片有多少免费额度？', '免费档每月' + PLANS.free.monthlyCredits + '积分、每日生成上限' + PLANS.free.dailyGenerationLimit + '次。依据：定价页；积分不等于保证生成的图片张数。'],
    ['选择更大目标就一定得到对应尺寸吗？', '不一定，本增强入口最长边限' + ENHANCE_MAX_EDGE + '像素，尺寸按16像素取整。依据：输出尺寸约束；目标倍率不是保证。'],
    ['本地 Studio 真正记录过的视频耗时是多少？', '一次RTX 4090记录：3秒720p片段用时87.4秒，输出2560×1440 H.264。依据：下载页案例；非实时承诺。'],
    ['为什么记录中的 Studio 作业退到 H.264？', '该次驱动591.86的作业退到软件H.264。依据：下载页案例；不能推广为所有NVENC的驱动门槛。'],
    ['人物风格转换能保证脸不变吗？', '不保证身份完全一致。依据：人物页复核清单要求对照脸、姿态、服装与轮廓后再接受结果。'],
    ['风格转换就是把原图放大吗？', '不是，人物转换改变光照材质；图片增强只是独立入口。依据：人物案例与视觉增强页的边界说明。'],
    ['下载审阅材料 ZIP 就能给游戏装 DLSS 吗？', '不能，ZIP是审阅材料，不是游戏运行库或DLL安装器。依据：下载页配方包内容，不能当作游戏兼容证明。'],
  ],
} as const;
