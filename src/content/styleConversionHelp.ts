import { SITE_URL } from '../config/site';
import { GEO_GUIDE_FAQ } from './geoAnswers';

export type StyleHelpLocale = 'en' | 'zh';
export const styleHelpPath = (locale: StyleHelpLocale) => `${locale === 'zh' ? '/zh' : ''}/style-conversion-help`;
export const STYLE_HELP_ALTERNATES = [
  { hrefLang: 'en', href: `${SITE_URL}/style-conversion-help` },
  { hrefLang: 'zh-CN', href: `${SITE_URL}/zh/style-conversion-help` },
  { hrefLang: 'x-default', href: `${SITE_URL}/style-conversion-help` },
];
export const STYLE_HELP_COPY = {
  en: {
    title: 'Try DLSS 5-style Conversion Online Before Choosing Studio',
    description: 'Choose the right independent DLSS 5-style workflow: free character sample, your own upload, credits, image limits and local Studio requests, with visual evidence and direct answers.',
    keywords: ['how to try game character style conversion', 'online sample versus local Studio', 'style conversion credits and limits'],
    eyebrow: 'Workflow decisions · independent project',
    heading: 'Try DLSS 5-style conversion online before choosing Studio',
    lead: 'DLSS5NVIDIA turns game-character images into lighting and material references. Start with a free cached example, then decide whether your task needs account credits, a cloud-processing preview or the separate local Windows RTX beta.',
    boundary: 'This is an independent style-conversion workflow, not NVIDIA’s game runtime. Enhancement is a separate entry; a single image result does not prove video performance or identity accuracy.',
    start: 'Try the character sample',
    studio: 'Compare the Studio paths',
    visualHeading: 'A visual brief, then a result you can inspect',
    visualNote: 'The game-character pair below is an original planning reference, not a measured run or an NVIDIA capture. Use it to name the lighting and material changes you want; judge an actual run against its own input.',
    gameLabels: ['Original character reference · input', 'Original lighting and material reference · target'],
    gameAlts: ['Original cyberpunk courier input reference, with pose and backpack to review', 'Original cyberpunk courier target reference, showing the intended lighting and material direction'],
    groups: [
      { title: 'Start with the right input and workflow', note: 'The supplied cached character example is public; processing a personal upload follows a different account path.', links: [['/game-character-style', 'Open the character sample'], ['/download', 'See mobile, cloud and local paths'], ['/video-upscaler', 'Check video availability']] },
      { title: 'Check credits, dimensions and the measured Studio record', note: 'The image-enhancement entry has a 1536-pixel edge limit. The separate Studio showcase records one 87.4-second batch; these are different pipelines.', links: [['/pricing', 'Read current credit limits'], ['/visual-enhancer', 'Check the image-only workflow'], ['/download#showcase', 'Inspect the recorded Studio configuration']] },
      { title: 'Review the output before accepting it', note: 'Identity and text need review against the source. The recipe ZIP contains review materials, not a game DLL installer.', links: [['/game-character-style', 'Use the character review checklist'], ['/download', 'Read the download and recipe-kit details']] },
    ],
    measuredHeading: 'A recorded edit shows why source comparison matters',
    measuredNote: 'Portrait editing is an extension of the redraw workflow, not the game-character default. This existing same-size pair is recorded in our before-and-after casebook: natural preset, 59 seconds, September 25, 2026. It is one historical run, not a speed or identity guarantee.',
    measuredLabels: ['Recorded portrait input · 600 × 900', 'Recorded portrait output · 600 × 900'],
    measuredAlts: ['Existing portrait-edit input from the site casebook, before the natural-preset run', 'Existing natural-preset portrait-edit output from the same recorded case'],
    measuredLink: 'Read the case record and limits',
    evidence: 'Read the supporting page',
    relatedHeading: 'Continue on the page that owns your task',
    related: [['/guides', 'Technical guide directory'], ['/game-character-style', 'Character conversion and review'], ['/download', 'Downloads and Studio workflow'], ['/studio-beta', 'Local Windows RTX beta request'], ['/pricing', 'Current plans and credits'], ['/visual-enhancer', 'Image-only enhancement entry']],
  },
  zh: {
    title: '先在线试 DLSS 5 风格转换，再选择 Studio 工作流',
    description: '先试独立游戏人物风格转换，再判断自己的上传、积分、图片尺寸与本地 Studio 申请路径；用真实案例、明确边界和直答问句选择下一步。',
    keywords: ['游戏人物风格转换怎么用', '在线示例与本地 Studio', '风格转换积分与边界'],
    eyebrow: '工作流选择 · 独立项目',
    heading: '先在线试游戏人物风格转换，再选择 Studio 工作流',
    lead: 'DLSS5NVIDIA 将游戏人物图变成光照与材质参考。先看免费缓存示例，再判断自己的任务需要账号积分、云处理预览，还是单独申请本地 Windows RTX 内测。',
    boundary: '这是独立风格转换工作流，不是 NVIDIA 游戏运行时。图片增强只是独立入口；一张输出图不能证明视频性能或身份准确率。',
    start: '先试人物缓存示例',
    studio: '比较 Studio 路径',
    visualHeading: '先说清视觉目标，再对照真实输入验收',
    visualNote: '下方游戏人物图对是本站原创规划参考，不是逐次实测，也不是 NVIDIA 截图。用它明确想改变的光照与材质；实际运行仍须对照那次任务自己的输入。',
    gameLabels: ['原创人物参考 · 输入', '原创光照与材质参考 · 目标'],
    gameAlts: ['本站原创赛博朋克快递员输入参考，复核姿态与背包轮廓', '本站原创赛博朋克快递员目标参考，说明预期光照与材质方向'],
    groups: [
      { title: '先选对输入与工作流', note: '内置人物缓存示例公开可试；处理自己的上传图片另走账号路径。', links: [['/game-character-style', '打开人物示例'], ['/zh/download', '查看手机、云端与本地路径'], ['/video-upscaler', '核对视频能力与可用情况']] },
      { title: '核对积分、尺寸与 Studio 历史记录', note: '图片增强入口最长边限1536像素；另一条本地Studio案例记录过87.4秒批处理。两者不是同一管线。', links: [['/pricing', '阅读当前额度'], ['/zh/visual-enhancer', '核对仅图片的工作流'], ['/zh/download#showcase', '查看 Studio 单机记录']] },
      { title: '接受输出之前，先对照原图', note: '身份与文字需要回看输入。配方ZIP提供审阅材料，不是游戏DLL安装器。', links: [['/game-character-style', '使用人物复核清单'], ['/zh/download', '查看下载与配方包说明']] },
    ],
    measuredHeading: '一组有记录的编辑案例，说明为何要保留输入',
    measuredNote: '人像编辑属于重绘能力延伸，不替代游戏人物主线。这组同尺寸输入输出已有案例记录：natural级别，59秒，2026年9月25日。它是一次历史运行，不保证速度或身份完全一致。',
    measuredLabels: ['已记录的人像输入 · 600 × 900', '已记录的人像输出 · 600 × 900'],
    measuredAlts: ['本站案例台账中的人像编辑输入，natural级别运行之前', '同一已记录案例的natural级别人像编辑输出'],
    measuredLink: '阅读案例记录与限制',
    evidence: '阅读对应依据页',
    relatedHeading: '到真正负责该任务的页面继续',
    related: [['/zh/guides', '技术指南目录'], ['/game-character-style', '人物转换与复核'], ['/zh/download', '下载与 Studio 工作流'], ['/zh/studio-beta', '本地 Windows RTX 内测申请'], ['/pricing', '当前方案与积分'], ['/zh/visual-enhancer', '仅图片增强入口']],
  },
} as const;

// These existing public assets are not relabelled as newly measured results.
// Portrait record: src/content/beforeAfter.ts, id retouch-natural, 2026-09-25.
export const STYLE_HELP_IMAGES = {
  game: [
    { src: '/examples/generated/game-cyber-1-before.jpg', width: 269, height: 179 },
    { src: '/examples/generated/game-cyber-1-after.jpg', width: 768, height: 512 },
  ],
  measured: [
    { src: '/examples/portrait-source.jpg', width: 600, height: 900 },
    { src: '/examples/retouch-after.jpg', width: 600, height: 900 },
  ],
} as const;
export const STYLE_HELP_EVIDENCE_PATHS = [
  '/game-character-style', '/download', '/visual-enhancer', '/download', '/studio-beta', '/pricing',
  '/visual-enhancer', '/download#showcase', '/download#showcase', '/game-character-style', '/game-character-style', '/download',
] as const;
export function styleHelpEvidencePath(index: number, locale: StyleHelpLocale) {
  const path = STYLE_HELP_EVIDENCE_PATHS[index];
  return locale === 'zh' && ['/download', '/download#showcase', '/visual-enhancer', '/studio-beta'].includes(path) ? `/zh${path}` : path;
}
export function styleConversionHelpSchema(locale: StyleHelpLocale) {
  const copy = STYLE_HELP_COPY[locale];
  const url = `${SITE_URL}${styleHelpPath(locale)}`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebPage', '@id': `${url}#webpage`, url, name: copy.heading, description: copy.description, inLanguage: locale === 'zh' ? 'zh-CN' : 'en-US', dateModified: '2026-12-04', about: ['DLSS 5-style character conversion', 'DLSS5 Studio workflow choices'] },
      { '@type': 'BreadcrumbList', '@id': `${url}#breadcrumb`, itemListElement: [{ '@type': 'ListItem', position: 1, name: 'DLSS5NVIDIA', item: `${SITE_URL}${locale === 'zh' ? '/zh' : '/'}` }, { '@type': 'ListItem', position: 2, name: copy.heading, item: url }] },
      { '@type': 'FAQPage', '@id': `${url}#faq`, mainEntity: GEO_GUIDE_FAQ[locale].map(([name, text]) => ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text } })) },
    ],
  };
}
