import { SITE_URL } from '../config/site';
import { LATEST_VIDEO_PAPER_DAY, VIDEO_PAPERS_UPDATED_AT, videoPaperSourceUrl } from './videoPapers';

/**
 * The daily video-paper index (`/ai-papers-with-video`, `/zh/ai-papers-with-video`).
 *
 * A digest, not a review: the paper list, the abstracts and the videos are Hugging Face's and the
 * authors'. The page's job is to be a readable, daily-fresh index of the research that ships a
 * demo clip — the one kind of paper a reader can judge without a GPU — and to name its source on
 * every card. The counts are read from `videoPapers.json`, never typed by hand.
 */
export const VIDEO_PAPERS_PAGE = {
  path: '/ai-papers-with-video',
  zhPath: '/zh/ai-papers-with-video',
  checkedDate: VIDEO_PAPERS_UPDATED_AT,
  en: {
    language: 'en-US' as const,
    title: 'AI Papers With Demo Videos — Hugging Face Daily Papers, Updated Daily',
    description: `Every paper on Hugging Face's daily list that ships a demo video, rebuilt each day: ${LATEST_VIDEO_PAPER_DAY.videoPaperCount} of ${LATEST_VIDEO_PAPER_DAY.totalPapers} papers submitted on ${LATEST_VIDEO_PAPER_DAY.date} include a playable clip, with authors, abstracts, arXiv and code links.`,
    keywords: ['hugging face daily papers', 'ai papers with video', 'arxiv demo video', 'video generation papers', 'world model papers', 'daily ai research'],
    eyebrow: 'Daily research index',
    heading: 'Every Paper That Ships a Video',
    lead: (video: number, total: number, date: string) =>
      `Hugging Face lists ${total} papers submitted on ${date}; ${video} of them publish a demo video. Each card plays that video from Hugging Face's own CDN and links to the paper page, the arXiv abstract and the code, where the authors registered it.`,
    figureNote: (count: number) => `${count} playable clips · posters and videos are Hugging Face's`,
    methodHeading: 'What this page is, and what it is not',
    method: [
      'Source: the daily list at huggingface.co/papers/date, read once a day. The titles, the abstracts and the videos are the authors\' own work; this page only counts and links them.',
      'A paper counts as “with video” when its media list holds an mp4, mov or webm file. A GIF demo or a still poster is not counted, so the number above is a floor rather than a ceiling.',
      'The order is the order Hugging Face shows that day. It is not a ranking, a quality score or a recommendation from us.',
      'Videos stream from cdn-uploads.huggingface.co and are never copied onto this site. If a clip does not play, or the authors replaced it, the paper page carries the current file.',
    ],
    latestHeading: (date: string) => `${date} — the list`,
    cardLinks: { paper: 'Paper page', arxiv: 'arXiv', code: 'Code', project: 'Project', more: 'more clips on the paper page' },
    meta: { upvotes: 'upvotes', comments: 'comments', authors: 'authors', updated: 'Updated' },
    archiveHeading: 'Earlier days',
    archiveNote: 'A day Hugging Face has no list for redirects to the nearest one; those dates are marked here rather than showing the previous list under a new date. Each day keeps only the papers that ship a video.',
    archiveRedirect: (from: string, to: string) => `${from} — no list published, Hugging Face redirects this date to ${to}.`,
    archiveCount: (video: number, total: number) => `${video} of ${total} papers with a video`,
    sourceHeading: 'Sources',
    sourceNote: (date: string) =>
      `Every entry links to its own paper page. The list itself is read from ${videoPaperSourceUrl(date)}; abstracts are quoted as the authors wrote them, cut at a word boundary. Posters, videos and titles belong to the paper authors and Hugging Face.`,
    relatedHeading: 'Related pages',
    related: [
      { path: '/ai-try-on-reference-library', label: 'The try-on references: pose, outfit, person' },
      { path: '/gallery', label: 'Every example picture on the site' },
      { path: '/video-upscaler', label: 'Video upscaling workflow' },
      { path: '/game-character-style', label: 'Game character style conversion' },
    ],
    ctaHeading: 'Newest research, same daily habit',
    ctaBody: (days: number, papers: number) =>
      `The file behind this page holds ${days} published days and ${papers} papers that ship a video. It is rebuilt from the daily list each morning, so the cards above always belong to the date in the heading.`,
    cta: 'Open the example gallery',
    ctaHref: '/gallery',
    trademark: 'Hugging Face and arXiv are named for identification only. This page is independent and is not affiliated with, or endorsed by, Hugging Face or arXiv.',
  },
  zh: {
    language: 'zh-CN' as const,
    title: '带演示视频的 AI 论文——Hugging Face 每日论文，天天更新',
    description: `Hugging Face 每日论文里所有带演示视频的条目，每天重建：${LATEST_VIDEO_PAPER_DAY.date} 提交的 ${LATEST_VIDEO_PAPER_DAY.totalPapers} 篇中有 ${LATEST_VIDEO_PAPER_DAY.videoPaperCount} 篇可直接播放，附作者、摘要、arXiv 与代码链接。`,
    keywords: ['hugging face 每日论文', '带视频的 ai 论文', 'arxiv 演示视频', '视频生成 论文', '世界模型 论文', '每日 ai 研究'],
    eyebrow: '每日研究索引',
    heading: '每一篇带演示视频的论文',
    lead: (video: number, total: number, date: string) =>
      `Hugging Face 上 ${date} 提交的论文共 ${total} 篇，其中 ${video} 篇发布了演示视频。下面每张卡片直接播放 Hugging Face 自己 CDN 上的视频，同时链到论文页、arXiv 摘要，以及作者登记的代码仓库。`,
    figureNote: (count: number) => `${count} 段可播放视频 · 封面与视频都来自 Hugging Face`,
    methodHeading: '这一页是什么，不是什么',
    method: [
      '来源：huggingface.co/papers/date 的每日列表，每天读一次。标题、摘要和视频都是作者本人的内容，这一页只做计数和链接。',
      '「带视频」的判定标准：该论文的媒体列表里有 mp4、mov 或 webm 文件。GIF 演示和静态封面不计入，所以上面的数字是下限，不是上限。',
      '顺序就是 Hugging Face 当天的顺序，不是我们的排名、评分或推荐；摘要照作者原文引用（大多是英文），本站不翻译也不改写。',
      '视频从 cdn-uploads.huggingface.co 直接播放，从不复制到本站。如果某段视频打不开，或作者已替换，以论文页上的当前文件为准。',
    ],
    latestHeading: (date: string) => `${date} 的清单`,
    cardLinks: { paper: '论文页', arxiv: 'arXiv', code: '代码', project: '项目页', more: '论文页上还有更多片段' },
    meta: { upvotes: '赞', comments: '评论', authors: '作者', updated: '更新于' },
    archiveHeading: '更早的日期',
    archiveNote: 'Hugging Face 在没有列表的日期会重定向到最近的一天；这些日期在这里如实标注，而不是把上一天的清单换个日期再发一遍。每天只保留带视频的那几篇。',
    archiveRedirect: (from: string, to: string) => `${from} —— 没有发布列表，Hugging Face 把这一天重定向到 ${to}。`,
    archiveCount: (video: number, total: number) => `${total} 篇里有 ${video} 篇带视频`,
    sourceHeading: '来源',
    sourceNote: (date: string) =>
      `每条都链到它自己的论文页。清单本身读自 ${videoPaperSourceUrl(date)}；摘要照作者原文引用，只在词边界处截断。封面、视频与标题归论文作者与 Hugging Face 所有。`,
    relatedHeading: '相关页面',
    related: [
      { path: '/zh/ai-try-on-reference-library', label: '试衣的三张参考：姿势、服装、人像' },
      { path: '/zh/gallery', label: '站上发布的全部示例图' },
      { path: '/zh/video-upscaler', label: '视频放大工作流' },
    ],
    ctaHeading: '每天读一次新研究',
    ctaBody: (days: number, papers: number) =>
      `这一页背后的文件里存了 ${days} 个发布日、${papers} 篇带视频的论文。每天早上从当日列表重建一次，所以上面的卡片永远属于标题里那一天。`,
    cta: '打开示例图库',
    ctaHref: '/zh/gallery',
    trademark: 'Hugging Face 与 arXiv 仅作指称使用。本页独立制作，与 Hugging Face、arXiv 没有隶属或背书关系。',
  },
};

export type VideoPapersLocale = keyof Pick<typeof VIDEO_PAPERS_PAGE, 'en' | 'zh'>;

export const videoPapersPath = (locale: VideoPapersLocale) =>
  locale === 'zh' ? VIDEO_PAPERS_PAGE.zhPath : VIDEO_PAPERS_PAGE.path;

/** WebPage + BreadcrumbList + a CollectionPage whose ItemList is the day's papers. */
export function videoPapersSchema(locale: VideoPapersLocale, baseUrl = SITE_URL) {
  const copy = VIDEO_PAPERS_PAGE[locale];
  const url = `${baseUrl}${videoPapersPath(locale)}`;
  const day = LATEST_VIDEO_PAPER_DAY;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${url}#webpage`,
        url,
        name: copy.title,
        description: copy.description,
        inLanguage: copy.language,
        dateModified: VIDEO_PAPERS_PAGE.checkedDate,
        isPartOf: { '@type': 'WebSite', name: 'DLSS5NVIDIA', url: baseUrl },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: locale === 'zh' ? '首页' : 'Home', item: `${baseUrl}${locale === 'zh' ? '/zh' : '/'}` },
          { '@type': 'ListItem', position: 2, name: copy.heading, item: url },
        ],
      },
      {
        '@type': 'CollectionPage',
        '@id': `${url}#collection`,
        name: copy.latestHeading(day.date),
        dateModified: VIDEO_PAPERS_PAGE.checkedDate,
        isPartOf: { '@id': `${url}#webpage` },
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: day.papers.length,
          itemListElement: day.papers.map((paper, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            item: {
              '@type': 'CreativeWork',
              name: paper.title,
              url: paper.paperUrl,
              abstract: paper.summary,
              datePublished: paper.publishedAt || undefined,
              author: paper.authors.map(name => ({ '@type': 'Person', name })),
              ...(paper.github ? { codeRepository: paper.github } : {}),
              ...(paper.videos[0] ? { associatedMedia: { '@type': 'VideoObject', contentUrl: paper.videos[0], ...(paper.poster ? { thumbnailUrl: paper.poster } : {}) } } : {}),
            },
          })),
        },
      },
    ],
  };
}
