import AiGamesDirectory from '../src/components/AiGamesDirectory';
import { AI_GAMES_REVIEWED, aiGamesSchema } from '../src/content/aiGamesDirectory';
import StyleConversionHelpBody from '../src/components/StyleConversionHelpBody';
import { STYLE_HELP_COPY, STYLE_HELP_ALTERNATES, styleHelpPath, styleConversionHelpSchema, type StyleHelpLocale } from '../src/content/styleConversionHelp';
import { VIDEO_FRAME_PNG_SLUG } from '../src/content/articles/videoFramePng';
import { DocsContent, DOCS_TITLE, DOCS_DESCRIPTION } from '../src/components/DocsContent';
import PhoneStyleExample from '../src/components/PhoneStyleExample';
import DownloadApkAnswer from '../src/components/DownloadApkAnswer';
import DownloadClientEntry from '../src/components/DownloadClientEntry';
import EnhancerShortAnswers from '../src/components/EnhancerShortAnswers';
import VisualEnhancerLibrary from '../src/components/VisualEnhancerLibrary';
import Dlss5DllContent from '../src/components/Dlss5DllContent';
import { DLL_COPY, DLL_ALTERNATES, dllPath, dllSchema } from '../src/content/dlss5Dll';
import { dlss45Copy, DLSS45_ALTERNATES, dlss45Schema } from '../src/content/dlss45';
import Dlss45Content from '../src/components/Dlss45Content';
import { gpuUnlockCopy, GPU_UNLOCK_ALTERNATES, gpuUnlockSchema } from '../src/content/gpuUnlock';
import GpuUnlockContent from '../src/components/GpuUnlockContent';
import { GAME_COVERAGE_PAGES, gameCoverageSchema } from '../src/content/gameCoverage';
import { GAME_DETAIL_EVIDENCE } from '../src/content/gamesStatusEvidence';
import GameCoverageContent from '../src/components/GameCoverageContent';
import { CHECKER_PAGES, checkerSchema } from '../src/content/dlssChecker';
import { DlssCheckerContent } from '../src/components/DlssCheckerContent';
import GamesStatusEvidence from '../src/components/GamesStatusEvidence';
import DownloadUsageGuide from '../src/components/DownloadUsageGuide';
import DownloadActionPanel from '../src/components/DownloadActionPanel';
import { MemoryRouter } from 'react-router-dom';
import DownloadIntent from '../src/components/DownloadIntent';
import { assertArticleMarkdownRendered } from './check-article-markdown';
import CoreArticleVideo from '../src/components/CoreArticleVideo';
import { CORE_VIDEOS, coreVideoCopy } from '../src/content/articles/coreVideo20261023';
import CoreArticleContent from '../src/components/CoreArticleContent';
import { withArticleEvidence } from '../src/content/articles/coreSchema';
import { coreArticleLinksFor } from '../src/content/coreArticleLinks';
import { reviewedPageSchema, ARTICLE_CHECK_PATHS, SCHEMA_REVIEW_DATE } from '../src/content/schemaReview';
import { ChineseEnhancer, ToolEvidence } from '../src/components/LocalizedEvidence';
import { CheckedComparison, isCheckedComparison, EnhancerChecks, DashboardEvidenceLinks } from '../src/components/SearchEvidence';
import { ComparisonIntro, ComparisonAnswers, EnhancerEvidence, DownloadEvidence } from '../src/components/RoiEvidence';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import FeaturePicker from '../src/components/FeaturePicker';
import { FEATURE_PICKER_MARKER, FEATURE_PICKER_SLUG } from '../src/content/featurePicker';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { ARTICLE_COVERS } from '../src/content/articles/covers';
import { ARTICLES, type Article } from '../src/content/articles/types';
import { TOOL_LANDINGS, toolAlternates, toolLongForm, toolSchema, toolSteps, type ToolLanding } from '../src/content/toolLandings';
import { toolBadge } from '../src/config/tools';
import { USE_CASES, useCaseSchema, type UseCase } from '../src/content/useCases';
import { publishableSpecs } from '../src/lib/spec/specs';
import type { PhotoSpec } from '../src/lib/spec/types';
import { PASSPORT_PHOTO_LONG_FORM, PASSPORT_PHOTO_SPEC_SLUGS, passportPhotoSeoCopy } from '../src/content/passportPhoto';
import { GAME_STYLE_LANDING, GAME_STYLE_LONG_FORM, gameStyleLandingSchema } from '../src/content/gameStyleLanding';
import { VIDEO_LANDING, VIDEO_LONG_FORM, videoLandingSchema } from '../src/content/videoLanding';
import { VideoPreviewContent, VideoStudioNotice } from '../src/components/VideoPreviewContent';
import LiveTryOnPreview, { LiveTryOnTeaser, liveTryOnCopy, liveTryOnPath, liveTryOnAlternates, liveTryOnSchema } from '../src/components/LiveTryOnPreview';
import SynthesisSafetyNotice from '../src/components/SynthesisSafetyNotice';
import { VideoUpscaleLabContent, VideoUpscaleLabLink } from '../src/components/VideoUpscaleLab';
import { VIDEO_UPSCALE_MEDIA, videoUpscaleLabAlternates, videoUpscaleLabCopy, videoUpscaleLabPath, videoUpscaleLabSchema } from '../src/content/videoUpscaleLab';
import { VIDEO_TOOLS, videoToolAlternates, videoToolPath, videoToolSchema, videoToolTitle } from '../src/content/videoTools';
import { VideoToolContent } from '../src/components/VideoToolContent';
import { VIDEO_PREVIEW_COPY, VIDEO_PREVIEW_PATHS, videoPreviewAlternates, videoPreviewIndexable, videoPreviewLanguage, videoPreviewPath, videoPreviewTitle } from '../src/content/videoStudio';
import { HIGHLIGHTS_MEDIA } from '../src/content/videoHighlights';
import { UNDERSTANDING_MEDIA, videoUnderstandingSchema } from '../src/content/videoUnderstanding';
import { BEFORE_AFTER_CASES, BEFORE_AFTER_COPY, BEFORE_AFTER_FAQ, beforeAfterSchema, recordSummary, workflowLabel } from '../src/content/beforeAfter';
import { STUDIO_COPY } from '../src/content/studioPage';
import { VISUAL_ENHANCER_COPY, visualEnhancerSchema, type VisualEnhancerLocale } from '../src/content/visualEnhancer';
import { TOGETHER_ZH, togetherZhSchema } from '../src/content/togetherZh';
import { TOPAZ_FREE, topazFreeMailto, topazFreeSchema } from '../src/content/topazFree';
import { GTA6_DUO, gta6DuoPath, gta6DuoSchema } from '../src/content/gta6Duo';
import { TRY_ON_REFERENCES, tryOnReferencesPath, tryOnReferencesSchema } from '../src/content/tryOnReferences';
import TryOnReferencesBody from '../src/components/TryOnReferencesBody';
import GalleryBody from '../src/components/GalleryBody';
import { GALLERY_PAGE, galleryPath, gallerySchema } from '../src/content/galleryPage';
import { GUEST_TRY_PAGE, GUEST_TRY_PRESETS, guestTrySchema } from '../src/content/guestTry';
import VideoPapersBody from '../src/components/VideoPapersBody';
import { VIDEO_PAPERS_PAGE, videoPapersPath, videoPapersSchema } from '../src/content/videoPapersPage';
import { AI_OVERVIEW_DEFINITION } from '../src/content/seoDefinitions';
import { PODCAST_EPISODES, PODCAST_INDEX_DESCRIPTION, type PodcastEpisode } from '../src/content/podcast';
import { EXPANSION_PAGES, type ExpansionPage } from '../src/content/seoExpansion';
import { RELATED_ADDITIONS } from '../src/content/relatedAdditions';
import { DEFAULT_SITE_URL, DEFAULT_SUPPORT_EMAIL, resolveSiteUrl, resolveSupportEmail } from '../src/config/site-url';
import { SITE_PROFILE, SITE_SECTIONS, brandCopy, isPublishedPath, profileHas } from '../src/config/profile';
import { LEGAL, PROMPT_SCREENING_DISCLOSURE, REAL_PERSON_UPLOAD_POLICY } from '../src/config/legal';
import {
  API_CATALOG_JSON, API_FLOW, API_MAX_UPLOAD_MIB, API_RESULT_TTL_SECONDS,
  ASPECT_SIZES, CATALOG, CATALOG_UPDATED, CATALOG_VERSION, apiCatalogDocument, apiModelJson,
} from '../src/config/apiCatalog';

/** Each deployment states its own origin through `VITE_SITE_URL`; see `src/config/site-url.ts`. */
const BASE_URL = resolveSiteUrl(process.env.VITE_SITE_URL);
const SUPPORT_EMAIL = resolveSupportEmail(process.env.VITE_SUPPORT_EMAIL);
const DIST = resolve(process.cwd(), 'dist');
/**
 * The static shell Vite emitted still names the default storefront, so it is rewritten here before
 * it is copied into every prerendered route — and written back below for the routes that are not
 * prerendered at all.
 */
const TEMPLATE = readFileSync(resolve(DIST, 'index.html'), 'utf8')
  .replaceAll(DEFAULT_SITE_URL, BASE_URL)
  .replaceAll(DEFAULT_SUPPORT_EMAIL, SUPPORT_EMAIL);

/**
 * The shell's JSON-LD graph describes the homepage. `withHead` already replaces the route-agnostic
 * head tags with the route's own, and the graph has to go with them: left in place, every
 * prerendered page also claimed the homepage's WebApplication, its two videos and its FAQ. Only the
 * Organization is true of every URL, so it is the one node carried into each route's head — read
 * from the shell rather than repeated here, so the two can never disagree.
 */
const SITE_ORGANIZATION = (() => {
  const graph = TEMPLATE.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
  if (!graph) return '';
  try {
    const nodes = (JSON.parse(graph) as { '@graph'?: Array<{ '@type'?: string }> })['@graph'];
    const organization = nodes?.find((node) => node['@type'] === 'Organization');
    if (!organization) return '';
    return `<script type="application/ld+json" data-rh="true">${JSON.stringify({ '@context': 'https://schema.org', '@graph': [organization] }).replaceAll('<', '\\u003c')}</script>`;
  } catch {
    return '';
  }
})();

/**
 * Everything a generated file has to agree on: the origin it points at (done above), the brand it
 * names, and the sections this deployment actually serves. A section that is not published would
 * otherwise leave dead links in the shell and in every page copied from it.
 *
 * The `<!-- begin:x -->` / `<!-- end:x -->` markers exist only for this step; they are stripped for
 * every profile, the default one included, so a deployment that serves everything comes out exactly
 * as it would without them.
 *
 * Whitespace around a marker is handled line by line: a marker alone on its line takes that line's
 * indentation and newline with it, while one used mid-sentence takes nothing, so the space that
 * separates the block from the text around it has to sit outside the markers — before `begin` and
 * after `end`, never just inside `end`, which is the one place the removal also eats.
 */
function forThisDeployment(html: string): string {
  const hidden = [...SITE_SECTIONS.filter((section) => !profileHas(section)), ...(SITE_PROFILE.dropBlocks ?? [])];
  const withoutHidden = hidden.reduce(
    (acc, name) => acc.replace(new RegExp(`(?:^[ \\t]*)?<!-- begin:${name} -->[\\s\\S]*?<!-- end:${name} -->[ \\t]*\\n?`, 'gm'), ''),
    html,
  );
  const unmarked = withoutHidden
    .replace(/[ \t]*<!-- site-profile:[\s\S]*?-->\n?/g, '')
    .replace(/(?:^[ \t]*)?<!-- (?:begin|end):[a-z-]+ -->(?:[ \t]*\n)?/gm, '');
  return brandCopy(unmarked);
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/**
 * The static twin of `ToolBadge`: the same one-word flag, rendered where the crawler reads it.
 * The hydrated page replaces this markup, so the two must agree — the badge text comes from the
 * same `TOOL_BADGES` entry in `src/config/tools.ts`.
 */
function toolBadgeHtml(tool: string): string {
  const badge = toolBadge(tool);
  if (!badge) return '';
  return `<span class="inline-flex items-center align-middle rounded bg-primary px-1.5 py-[2px] text-[10px] font-bold uppercase leading-none tracking-widest text-black ml-2">${badge === 'hot' ? 'HOT' : 'NEW'}</span>`;
}

function inlineMarkdown(value: string): string {
  let html = escapeHtml(value);
  html = html.replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, '<a href="$2" rel="noreferrer">$1</a>');
  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  return html;
}

function renderTable(rows: string[][]): string {
  if (rows.length < 2) return rows.map(row => `<p>${row.map(inlineMarkdown).join(' · ')}</p>`).join('');
  const cells = (row: string[], tag: 'th' | 'td') => row.map(cell => `<${tag}>${inlineMarkdown(cell)}</${tag}>`).join('');
  const bodyRows = rows.slice(2).map(row => `<tr>${cells(row, 'td')}</tr>`).join('');
  return `<div class="overflow-x-auto"><table><thead><tr>${cells(rows[0], 'th')}</tr></thead><tbody>${bodyRows}</tbody></table></div>`;
}

/** Render the article source into crawlable HTML without pulling React into the build script. */
function renderMarkdown(source: string): string {
  const output: string[] = [];
  let listItems: string[] = [];
  let listType: 'ul' | 'ol' | null = null;
  let tableRows: string[][] = [];

  const flushList = () => {
    if (!listType || listItems.length === 0) return;
    output.push(`<${listType}>${listItems.map(item => `<li>${inlineMarkdown(item)}</li>`).join('')}</${listType}>`);
    listItems = [];
    listType = null;
  };
  const flushTable = () => {
    if (tableRows.length === 0) return;
    output.push(renderTable(tableRows));
    tableRows = [];
  };

  for (const rawLine of source.split('\n')) {
    const line = rawLine.trim();
    if (line.startsWith('|') && line.endsWith('|')) {
      flushList();
      tableRows.push(line.split('|').slice(1, -1).map(cell => cell.trim()));
      continue;
    }
    flushTable();
    if (!line) {
      flushList();
      continue;
    }
    if (line === '---' || line === '***' || /^[-| :]+$/.test(line)) continue;
    const heading = line.match(/^(#{2,3})\s+(.+)$/);
    if (heading) {
      flushList();
      const level = heading[1].length;
      output.push(`<h${level}>${inlineMarkdown(heading[2])}</h${level}>`);
      continue;
    }
    const unordered = line.match(/^[-*]\s+(.+)$/);
    const ordered = line.match(/^\d+[.)]\s+(.+)$/);
    if (unordered || ordered) {
      const nextType = ordered ? 'ol' : 'ul';
      if (listType && listType !== nextType) flushList();
      listType = nextType;
      listItems.push((unordered || ordered)![1]);
      continue;
    }
    flushList();
    const figure = line.match(/^!\[([^\]]*)\]\((\/?[^)]+)\)$/);
    if (figure) {
      const alt = figure[1];
      const src = figure[2].startsWith('http') ? figure[2] : `${BASE_URL}${figure[2]}`;
      output.push(`<figure class="my-8"><img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}" loading="lazy" decoding="async" class="w-full rounded-xl border border-outline-variant/20" />${alt ? `<figcaption class="mt-2 text-sm text-zinc-400">${escapeHtml(alt)}</figcaption>` : ''}</figure>`);
      continue;
    }
    if (/^\*[^*].*\*$/.test(line)) {
      output.push(`<p><em>${inlineMarkdown(line.slice(1, -1))}</em></p>`);
    } else {
      output.push(`<p>${inlineMarkdown(line)}</p>`);
    }
  }
  flushList();
  flushTable();
  return output.join('\n');
}

function absoluteUrl(path: string): string {
  return path.startsWith('http') ? path : `${BASE_URL}${path}`;
}

function articlePath(slug: string, locale?: 'en' | 'zh'): string {
  // English articles have one address only: the unprefixed /blog/<slug>. `/en/blog/<slug>` is a
  // legacy duplicate that the edge 301s, so no generator may emit it — a hand-maintained whitelist
  // used to decide this per slug, and every slug outside it was prerendered at /en/blog while the
  // language switcher linked there for other articles, which is how Google found 404s on these.
  if (locale === 'en') return `/blog/${slug}`;
  return `${locale ? `/${locale}` : ''}/blog/${slug}`;
}

function autoBreadcrumbSchema(canonicalPath: string, title: string, language: 'en-US' | 'zh-CN' | 'es-ES') {
  if (canonicalPath === '/' || canonicalPath === '/zh') return null;
  const zh = canonicalPath.startsWith('/zh/') || language === 'zh-CN';
  const items: Array<{ '@type': 'ListItem'; position: number; name: string; item: string }> = [
    { '@type': 'ListItem', position: 1, name: 'DLSS5NVIDIA', item: `${BASE_URL}${zh ? '/zh' : '/'}` },
  ];
  const hubs: Array<[string, string, string]> = [
    ['/zh/blog/', '/zh/blog', '博客'],
    ['/blog/', '/blog', 'Blog'],
    ['/podcast/', '/podcast', 'Podcast'],
    ['/zh/video-studio/', '/zh/video-studio', '视频工作台'],
    ['/video-studio/', '/video-studio', 'Video Studio'],
    ['/zh/guides/', '/zh/guides', '指南'],
    ['/guides/', '/guides', 'Guides'],
    ['/zh/games/', '/zh/games', '游戏支持'],
    ['/games/', '/games', 'Games'],
  ];
  for (const [prefix, hubPath, hubLabel] of hubs) {
    if (canonicalPath.startsWith(prefix)) {
      items.push({ '@type': 'ListItem', position: 2, name: hubLabel, item: `${BASE_URL}${hubPath}` });
      break;
    }
  }
  const cleanTitle = title.replace(/\s*[|—–-]\s*DLSS5?NVIDIA.*$/i, '').trim() || title;
  items.push({ '@type': 'ListItem', position: items.length + 1, name: cleanTitle, item: absoluteUrl(canonicalPath) });
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    '@id': `${absoluteUrl(canonicalPath)}#breadcrumb`,
    itemListElement: items,
  };
}

function hasBreadcrumbSchema(schema: unknown): boolean {
  if (!schema || typeof schema !== 'object') return false;
  if (Array.isArray(schema)) return schema.some(hasBreadcrumbSchema);
  const record = schema as Record<string, unknown>;
  const t = record['@type'];
  if (t === 'BreadcrumbList' || (Array.isArray(t) && t.includes('BreadcrumbList'))) return true;
  if (Array.isArray(record['@graph'])) return record['@graph'].some(hasBreadcrumbSchema);
  return false;
}

function pageHead(options: {
  title: string;
  description: string;
  canonicalPath: string;
  language: 'en-US' | 'zh-CN' | 'es-ES';
  image?: string;
  keywords?: string[];
  type?: 'website' | 'article';
  noindex?: boolean;
  structuredData?: object;
  alternates?: Array<{ hrefLang: string; href: string }>;
}): string {
  const image = absoluteUrl(options.image || '/blog/dlss5-neural-rendering.png');
  const canonical = absoluteUrl(options.canonicalPath);
  const baseBlogPath = options.canonicalPath.replace(/^\/(en|zh)(?=\/)/, '');
  const englishBlogPath = options.canonicalPath.startsWith('/en/')
    ? options.canonicalPath
    : options.canonicalPath.startsWith('/zh/')
      ? options.canonicalPath.replace(/^\/zh/, '/en')
      : `/en${options.canonicalPath}`;
  // The English blog has a single address, so the hreflang="en" href never carries the /en prefix.
  const normalizedEnglishBlogPath = englishBlogPath.replace(/^\/en(?=\/blog(?:\/|$))/, '');
  const chineseBlogPath = options.canonicalPath.startsWith('/zh/')
    ? options.canonicalPath
    : options.canonicalPath.startsWith('/en/')
      ? options.canonicalPath.replace(/^\/en/, '/zh')
      : `/zh${options.canonicalPath}`;
  const blogAlternates = options.canonicalPath.includes('/blog')
    ? [
        `<link rel="alternate" hreflang="en" href="${BASE_URL}${normalizedEnglishBlogPath}" data-rh="true" />`,
        `<link rel="alternate" hreflang="zh-CN" href="${BASE_URL}${chineseBlogPath}" data-rh="true" />`,
        `<link rel="alternate" hreflang="x-default" href="${BASE_URL}${baseBlogPath}" data-rh="true" />`,
      ].join('\n    ')
    : '';
  const localeAlternates = options.alternates?.map(alternate => `<link rel="alternate" hreflang="${escapeHtml(alternate.hrefLang)}" href="${escapeHtml(alternate.href)}" data-rh="true" />`).join('\n    ') || '';
  const reviewedSchema = reviewedPageSchema(options.structuredData, canonical, options.title, options.description);
  const breadcrumb = !options.noindex && !hasBreadcrumbSchema(reviewedSchema)
    ? autoBreadcrumbSchema(options.canonicalPath, options.title, options.language)
    : null;
  const jsonLd = [
    reviewedSchema
      ? `<script type="application/ld+json" data-rh="true">${JSON.stringify(reviewedSchema).replaceAll('<', '\\u003c')}</script>`
      : '',
    breadcrumb
      ? `<script type="application/ld+json" data-rh="true">${JSON.stringify(breadcrumb).replaceAll('<', '\\u003c')}</script>`
      : '',
  ].filter(Boolean).join('\n    ');
  const headTags = [
    SITE_ORGANIZATION,
    `<meta name="robots" content="${options.noindex ? 'noindex,nofollow' : 'index,follow,max-image-preview:large'}" data-rh="true" />`,
    `<link rel="canonical" href="${canonical}" data-rh="true" />`,
    `<meta property="og:type" content="${options.type || 'website'}" data-rh="true" />`,
    `<meta property="og:title" content="${escapeHtml(options.title)}" data-rh="true" />`,
    `<meta property="og:description" content="${escapeHtml(options.description)}" data-rh="true" />`,
    `<meta property="og:url" content="${canonical}" data-rh="true" />`,
    `<meta property="og:image" content="${image}" data-rh="true" />`,
    `<meta property="og:site_name" content="DLSS5NVIDIA" data-rh="true" />`,
    `<meta property="og:locale" content="${options.language.replace('-', '_')}" data-rh="true" />`,
    `<meta name="twitter:card" content="summary_large_image" data-rh="true" />`,
    `<meta name="twitter:title" content="${escapeHtml(options.title)}" data-rh="true" />`,
    `<meta name="twitter:description" content="${escapeHtml(options.description)}" data-rh="true" />`,
    `<meta name="twitter:image" content="${image}" data-rh="true" />`,
    blogAlternates,
    localeAlternates,
    jsonLd,
  ].filter(Boolean).join('\n    ');
  return headTags;
}

function withHead(template: string, options: Parameters<typeof pageHead>[0]): string {
  let html = template.replace('<html lang="en">', `<html lang="${options.language}">`);
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(options.title)}</title>`);
  html = html.replace(/<meta name="description" content="[^"]*"\s*\/>/, `<meta name="description" content="${escapeHtml(options.description)}" data-rh="true" />`);
  html = html.replace(/<meta name="keywords" content="[^"]*"\s*\/>/, `<meta name="keywords" content="${escapeHtml((options.keywords || []).join(', '))}" data-rh="true" />`);
  // The shell carries homepage metadata for a no-JavaScript visit. Remove those route-agnostic
  // tags before adding the route-specific head, otherwise every prerendered page would expose two
  // canonicals (and crawlers could keep the homepage URL). The homepage graph goes with them; the
  // Organization node `pageHead` writes in its place is the only part that is true of every route.
  html = html
    .replace(/^\s*<meta name="robots"[^>]*>\s*$/gm, '')
    .replace(/^\s*<link rel="canonical"[^>]*>\s*$/gm, '')
    // The shell's alternates are the home page's, and only the home page's: left in place every
    // route would also claim `/` and `/zh` as its own translations.
    .replace(/^\s*<link rel="alternate"[^>]*>\s*$/gm, '')
    .replace(/<meta property="og:[^"]+"[^>]*\/?>\s*/g, '')
    .replace(/<meta name="twitter:[^"]+"[^>]*\/?>\s*/g, '')
    .replace(/[ \t]*<script type="application\/ld\+json">[\s\S]*?<\/script>[ \t]*\n?/, '');
  if (!html.includes('</head>')) throw new Error('Missing head boundary');
  return html.replace('</head>', `    ${pageHead(options)}\n</head>`);
}

function withRoot(template: string, rootHtml: string): string {
  const rootStart = template.indexOf('<div id="root">');
  const noscriptStart = template.indexOf('\n    <noscript>', rootStart);
  if (rootStart < 0 || noscriptStart < 0) throw new Error('Unable to locate the static root in dist/index.html');
  return `${template.slice(0, rootStart)}<div id="root">${rootHtml}</div>${template.slice(noscriptStart)}`;
}

/**
 * Drops sitemap entries and prose lines that point at sections this deployment does not serve, so a
 * crawler reading these files is never sent to a page that only redirects home.
 */
function withoutHiddenUrls(text: string): string {
  const published = (url: string) => {
    try {
      return isPublishedPath(new URL(url).pathname);
    } catch {
      return true;
    }
  };
  if (text.includes('<url>')) {
    return text.replace(/[ \t]*<url>[\s\S]*?<\/url>\n?/g, (block) => {
      const loc = block.match(/<loc>([^<]+)<\/loc>/)?.[1];
      return !loc || published(loc) ? block : '';
    });
  }
  return text
    .split('\n')
    .filter((line) => (line.match(/https?:\/\/[^\s"'<>)]+/g) || []).every(published))
    .join('\n');
}

function markPrerendered(html: string, route: string): string {
  return html.replace('<div id="root">', `<div id="root" data-prerendered="${escapeHtml(route)}">`);
}

function writeRoute(route: string, html: string): void {
  html = markPrerendered(html, route);
  // Fetch only this page's lazy chunk alongside the entry, rather than after it executes.
  const initialChunks: Record<string, string> = {
    '/download': 'Download',
    '/visual-enhancer': 'VisualEnhancer',
    '/blog/core-game-frame-style-reference': 'Blog',
    '/blog/core-two-reference-room-workflow': 'Blog',
    '/blog/core-redraw-review-checklist': 'Blog',
  };
  const chunkName = initialChunks[route];
  if (chunkName) {
    const chunks = readdirSync(resolve(DIST, 'assets')).filter(file => file.startsWith(`${chunkName}-`) && file.endsWith('.js'));
    if (chunks.length !== 1) throw new Error(`Expected one built ${chunkName} chunk for ${route}`);
    const pending = [...chunks];
    const visited = new Set<string>();
    const hints: string[] = [];
    while (pending.length) {
      const file = pending.pop()!;
      if (visited.has(file)) continue;
      visited.add(file);
      const code = readFileSync(resolve(DIST, 'assets', file), 'utf8');
      // Vite's built static imports only; never walk dynamic imports into other routes.
      for (const match of code.matchAll(/\b(?:from\s*|import\s*)["']\.\/([^"']+\.js)["']/g)) pending.push(match[1]);
      if (!html.includes(`"/assets/${file}"`)) hints.push(`<link rel="modulepreload" crossorigin href="/assets/${file}" />`);
    }
    html = html.replace('</head>', `${hints.join('\n')}\n</head>`);
  }
  const output = resolve(DIST, route.replace(/^\//, ''), 'index.html');
  mkdirSync(dirname(output), { recursive: true });
  const coreLinks = coreArticleLinksFor(route);
  if (coreLinks.length) html = html.replace('</main>', `</main>${coreLinks.map(coreLink => `<p data-core-article-link class="mx-auto max-w-[1000px] px-6 pb-8"><a class="text-primary underline" href="${escapeHtml(coreLink.path)}">${escapeHtml(coreLink.label)}</a></p>`).join('')}`);
  const links = RELATED_ADDITIONS[route];
  const related = links && isPublishedPath(route)
    ? `<aside class="mx-auto max-w-[1000px] px-6 pb-20" aria-label="${route.startsWith('/zh/') ? '相关页面' : 'Related pages'}"><div class="border-t border-outline-variant/20 pt-7"><h2 class="text-xl font-bold text-white">${route.startsWith('/zh/') ? '相关' : 'Related'}</h2><p class="mt-2 text-sm text-zinc-400">${route.startsWith('/zh/') ? '继续核对案例、支持状态与使用条件。' : 'Continue with examples, support status and practical requirements.'}</p><ul class="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">${links.map(link => `<li><a class="text-primary" href="${escapeHtml(link.path)}">${escapeHtml(route.startsWith('/zh/') ? link.zh : link.en)} →</a></li>`).join('')}</ul></div></aside>`
    : '';
  writeFileSync(output, forThisDeployment(related ? html.replace('</main>', `</main>${related}`) : html));
}

function coverFor(article: Article) {
  return ARTICLE_COVERS[article.slug] || { src: '/examples/sample1.jpg', alt: article.title_en };
}

function renderArticle(article: Article, locale?: 'en' | 'zh'): { html: string; title: string } {
  const isChinese = locale === 'zh';
  const title = isChinese ? article.title_cn : article.title_en;
  const description = isChinese ? article.description_cn || article.title_cn : article.description_en || article.title_en;
  const content = isChinese ? article.content_cn : article.content_en;
  const cover = coverFor(article);
  const canonicalPath = articlePath(article.slug, locale);
  const relatedArticles = ARTICLES.filter(candidate => candidate.slug !== article.slug).slice(0, 3);
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': article.assetBase ? 'Article' : 'TechArticle',
    headline: title,
    description,
    inLanguage: isChinese ? 'zh-CN' : 'en-US',
    image: absoluteUrl(cover.ogSrc || cover.src),
    dateModified: article.checkedDate || article.datePublished,
    datePublished: article.datePublished,
    author: { '@type': 'Organization', name: 'DLSS5 Independent Research Desk' },
    publisher: { '@type': 'Organization', name: 'DLSS5 Independent Research Desk', url: BASE_URL },
    mainEntityOfPage: absoluteUrl(canonicalPath),
    citation: article.sources?.map(source => source.url),
  };
  const root = `<main class="pt-32 pb-24 px-6 max-w-[900px] mx-auto">
    <nav class="mb-8"><a href="${locale ? `/${locale}/blog` : '/blog'}" class="text-zinc-400">← ${isChinese ? '返回博客' : 'Back to Blog'}</a></nav>
    <article>
      <header class="mb-8">
        <p class="text-xs uppercase tracking-widest text-primary">${escapeHtml(article.priority)} · ${escapeHtml(article.readTime)} · ${escapeHtml(article.lastUpdated)}</p>
        <h1 class="text-3xl md:text-4xl font-headline font-bold text-white mb-6 leading-tight">${escapeHtml(title)}</h1>
        <p class="text-lg text-zinc-400 leading-relaxed">${escapeHtml(description)}</p>
        <p class="text-sm text-zinc-500 mt-4">${article.tags.map(tag => `<span>${escapeHtml(tag)}</span>`).join(' · ')}</p>
      </header>
      <figure class="rounded-2xl overflow-hidden border border-outline-variant/20 bg-surface-low mb-10">
        <img src="${escapeHtml(cover.src)}" alt="${escapeHtml(cover.alt)}" width="${cover.width || 1600}" height="${cover.height || 700}" fetchpriority="high" class="w-full object-cover" />
        <figcaption class="px-5 py-3 text-xs text-zinc-400">${escapeHtml((isChinese ? article.coverCaption_cn : article.coverCaption_en) || (isChinese ? '技术简报 · 来源驱动内容' : 'Technical briefing · source-led coverage'))}</figcaption>
      </figure>
      <div class="prose prose-invert prose-zinc max-w-none">${CORE_VIDEOS[article.slug] ? renderToStaticMarkup(createElement(CoreArticleVideo, { slug: article.slug, chinese: isChinese })) : ''}${article.slug === FEATURE_PICKER_SLUG && !locale ? renderToStaticMarkup(createElement(ComparisonIntro)) : ''}${article.slug === FEATURE_PICKER_SLUG ? content.split(FEATURE_PICKER_MARKER).map(part => renderMarkdown(part)).join(renderToStaticMarkup(createElement(FeaturePicker, { locale: isChinese ? 'zh' : 'en', interactive: false, canonicalPath }))) : article.assetBase ? renderToStaticMarkup(createElement(CoreArticleContent, { content, assetBase: article.assetBase })) : renderMarkdown(content)}${article.slug === FEATURE_PICKER_SLUG && !locale ? renderToStaticMarkup(createElement(ComparisonAnswers)) : ''}</div>
      ${article.sources?.length ? `<aside class="mt-10 rounded-xl border border-outline-variant/20 bg-surface-low p-5"><h2>${isChinese ? '资料与来源' : 'Sources and methodology'}</h2><ul>${article.sources.map(source => `<li><a href="${escapeHtml(source.url)}" rel="noreferrer">${escapeHtml(source.label)}</a></li>`).join('')}</ul></aside>` : ''}
      <aside class="mt-12" aria-labelledby="related-articles-heading"><h2 id="related-articles-heading">${isChinese ? '继续阅读' : 'Related reading'}</h2><div class="grid grid-cols-1 sm:grid-cols-3 gap-4">${relatedArticles.map(related => { const relatedCover = coverFor(related); return `<a href="${articlePath(related.slug, locale)}"><img src="${escapeHtml(relatedCover.src)}" alt="${escapeHtml(relatedCover.alt)}" width="1600" height="700" loading="lazy" /><span>${escapeHtml(isChinese ? related.title_cn : related.title_en)}</span></a>`; }).join('')}</div></aside>
      ${article.slug === VIDEO_FRAME_PNG_SLUG ? '' : `<p class="mt-12 text-center"><a href="/dashboard" class="text-primary">${isChinese ? '立即试用免费工具' : 'Try the free AI image tool'}</a> · <a href="/dlss-checker" class="text-primary">${isChinese ? '查看来源驱动的显卡证据' : 'Check the source-linked GPU evidence'}</a></p>`}
    </article>${(article.checkedDate || ARTICLE_CHECK_PATHS.includes(canonicalPath)) ? `<p data-schema-check-date class="mt-8 text-sm text-zinc-500">Last checked: <time datetime="${SCHEMA_REVIEW_DATE}">${SCHEMA_REVIEW_DATE}</time></p>` : ''}
  </main>`;
  const html = withRoot(withHead(TEMPLATE, {
    title: `${title} — DLSS 5 Blog`,
    description,
    canonicalPath,
    language: isChinese ? 'zh-CN' : 'en-US',
    image: cover.ogSrc || cover.src,
    keywords: isChinese ? article.target_keywords_cn : article.target_keywords_en,
    type: 'article',
    structuredData: withArticleEvidence(structuredData, article, isChinese),
  }), root);
  // Isolate the SERP experiment from H1, visible copy, social metadata and JSON-LD.
  if (article.slug === FEATURE_PICKER_SLUG && locale !== 'en') {
    const snippetTitle = isChinese ? 'DLSS 5、DLSS 4 与 FSR 4 对比：功能区别与显卡要求' : 'DLSS 5 vs DLSS 4 vs FSR 4: Differences & GPU Support';
    const snippetDescription = isChinese ? 'DLSS 5、DLSS 4 与 FSR 4/4.1 怎么选？逐项对照神经光照与材质、超分、帧生成和显卡要求，查看功能表与来源；不把不同功能当作同一项性能比较。' : 'Compare DLSS 5 neural lighting and materials with DLSS 4 upscaling and frame generation, plus FSR 4/4.1. Check the feature table and source-linked GPU requirements.';
    return { html: html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(snippetTitle)}</title>`)
      .replace(/<meta name="description" content="[^"]*"([^>]*)>/, `<meta name="description" content="${escapeHtml(snippetDescription)}"$1>`), title };
  }
  return { html, title };
}

function renderBlogIndex(locale?: 'en' | 'zh'): string {
  const isChinese = locale === 'zh';
  const blogPath = `${locale ? `/${locale}` : ''}/blog`;
  const title = isChinese ? 'DLSS 5 博客' : 'DLSS 5 Blog';
  const description = isChinese
    ? '一手资料驱动的 DLSS 5 新闻、神经渲染解析、GPT-6 工作流和实用 AI 图像研究。'
    : 'Source-led DLSS 5 news, neural rendering explainers, GPT-6 workflows, and practical AI image research.';
  const cards = [...ARTICLES]
    .sort((a, b) => Number(Boolean(b.datePublished)) - Number(Boolean(a.datePublished)))
    .map(article => {
      const cover = coverFor(article);
      const articleTitle = isChinese ? article.title_cn : article.title_en;
      const articleDescription = isChinese ? article.description_cn || article.type : article.description_en || article.type;
      return `<article class="bg-surface-low rounded-xl border border-outline-variant/20 overflow-hidden"><a href="${articlePath(article.slug, locale)}"><img src="${escapeHtml(cover.src)}" alt="${escapeHtml(cover.alt)}" width="1600" height="700" loading="lazy" class="w-full aspect-[16/7] object-cover" /><div class="p-6"><p class="text-xs uppercase tracking-widest text-primary">${escapeHtml(article.priority)} · ${escapeHtml(article.readTime)}</p><h2 class="text-xl font-headline font-bold text-white mt-3">${escapeHtml(articleTitle)}</h2><p class="text-sm text-zinc-400 leading-relaxed mt-3">${escapeHtml(articleDescription)}</p></div></a></article>`;
    }).join('');
  const root = `<main class="pt-32 pb-24 px-6 max-w-[1200px] mx-auto"><header class="mb-12"><h1 class="text-4xl font-headline font-bold text-white mb-4">${title}</h1><p class="text-zinc-400">${description}</p></header><div class="grid grid-cols-1 md:grid-cols-2 gap-6">${cards}</div></main>`;
  return withRoot(withHead(TEMPLATE, {
    title: `${title} — Neural Rendering News, GPT-6 Workflows & AI Upscaling`,
    description,
    canonicalPath: blogPath,
    language: isChinese ? 'zh-CN' : 'en-US',
    image: '/blog/dlss5-neural-rendering.png',
    keywords: ['dlss 5 latest news', 'dlss 5 image converter', 'dlss 5 visual enhancer', 'dlss 5 upscaling', 'dlss 5 online', 'dlss 5 gpt-6'],
  }), root);
}

const PODCAST_SERIES_SCHEMA = {
  '@type': 'PodcastSeries',
  name: 'DLSS 5 AI Workflow Podcast',
  url: `${BASE_URL}/podcast`,
  description: PODCAST_INDEX_DESCRIPTION,
  author: { '@type': 'Organization', name: 'DLSS5 Independent Research Desk', url: BASE_URL },
};

function podcastEpisodeSchema(episode: PodcastEpisode) {
  return {
    '@context': 'https://schema.org',
    '@type': 'PodcastEpisode',
    name: episode.title,
    description: episode.description,
    datePublished: episode.published,
    timeRequired: episode.duration,
    url: `${BASE_URL}/podcast/${episode.slug}`,
    image: absoluteUrl(episode.cover),
    partOfSeries: PODCAST_SERIES_SCHEMA,
    ...(episode.audioSrc ? { associatedMedia: { '@type': 'AudioObject', contentUrl: absoluteUrl(episode.audioSrc), encodingFormat: 'audio/mpeg' } } : {}),
  };
}

function renderPodcastIndex(): string {
  const cards = PODCAST_EPISODES.map((episode) => `<article class="bg-surface-low rounded-xl border border-outline-variant/20 overflow-hidden"><a href="/podcast/${episode.slug}"><img src="${escapeHtml(episode.cover)}" alt="${escapeHtml(episode.coverAlt)}" width="1600" height="700" loading="lazy" class="w-full aspect-[16/7] object-cover" /><div class="p-6"><p class="text-xs uppercase tracking-widest text-primary">Episode · ${escapeHtml(episode.published)} · ${escapeHtml(episode.duration.replace('PT', '').toLowerCase())}</p><h2 class="text-xl font-headline font-bold text-white mt-3">${escapeHtml(episode.title)}</h2><p class="text-sm text-zinc-400 leading-relaxed mt-3">${escapeHtml(episode.description)}</p><span class="inline-block mt-5 text-primary text-sm font-semibold">Read the transcript →</span></div></a></article>`).join('');
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'DLSS 5 AI Workflow Podcast',
    description: PODCAST_INDEX_DESCRIPTION,
    url: `${BASE_URL}/podcast`,
    mainEntity: { '@type': 'ItemList', itemListElement: PODCAST_EPISODES.map((episode, index) => ({ '@type': 'ListItem', position: index + 1, url: `${BASE_URL}/podcast/${episode.slug}`, name: episode.title })) },
  };
  const root = `<main class="pt-32 pb-24 px-6 max-w-[1200px] mx-auto"><header class="max-w-3xl mb-14"><p class="text-primary text-xs uppercase tracking-[0.2em] mb-4">DLSS 5 AI workflow podcast</p><h1 class="text-4xl md:text-6xl font-headline font-bold tracking-tight text-white leading-tight">GPT-6, Claude and visual conversion — explained with real checks</h1><p class="mt-6 text-lg leading-relaxed text-zinc-300">${escapeHtml(PODCAST_INDEX_DESCRIPTION)} Every episode has a crawlable transcript, chapters, sources and a practical conversion path. The audio edition is being produced from these reviewed scripts.</p><p class="mt-7"><a href="/dashboard?tool=game-character-style&amp;sample=characterStyle" class="inline-flex rounded-lg bg-primary px-5 py-3 font-bold text-black">Try a free conversion →</a> <a href="/blog" class="inline-flex rounded-lg border border-outline-variant/30 px-5 py-3 font-semibold text-zinc-200">Read the research desk</a></p></header><section aria-labelledby="episodes-heading"><p class="text-xs uppercase tracking-widest text-zinc-500">Season 1 · editorial scripts</p><h2 id="episodes-heading" class="mt-2 text-3xl font-headline font-bold text-white">Episodes</h2><div class="grid grid-cols-1 md:grid-cols-2 gap-6 mt-7">${cards}</div></section><section class="mt-16 rounded-xl border border-primary/20 bg-primary/5 p-7 max-w-3xl"><h2 class="text-2xl font-headline font-bold text-white">How to use these episodes</h2><p class="mt-3 text-zinc-300 leading-relaxed">Use the transcript as the source of truth: model names and capabilities are dated, vendor claims stay separate from our visual checks, and every conversion can be inspected before download. We never present this independent workflow as the official NVIDIA DLSS runtime.</p></section></main>`;
  return withRoot(withHead(TEMPLATE, {
    title: 'DLSS 5 AI Workflow Podcast — GPT-6, Claude and Visual Conversion',
    description: PODCAST_INDEX_DESCRIPTION,
    canonicalPath: '/podcast',
    language: 'en-US',
    image: '/blog/gpt6-dlss5-workflow.png',
    keywords: ['dlss 5 podcast', 'gpt-6 dlss 5', 'claude dlss 5', 'ai image workflow podcast', 'dlss 5 image converter'],
    structuredData,
  }), root);
}

function renderPodcastEpisode(episode: PodcastEpisode): string {
  const transcript = episode.transcript.map((paragraph) => `<p class="text-zinc-300 leading-relaxed my-5">${escapeHtml(paragraph)}</p>`).join('');
  const chapters = episode.chapters.map((chapter) => `<li class="rounded-lg border border-outline-variant/20 bg-surface-low px-4 py-3 text-sm"><span class="font-mono text-primary mr-3">${escapeHtml(chapter.start)}</span><span class="text-zinc-300">${escapeHtml(chapter.title)}</span></li>`).join('');
  const sources = episode.sources.map((source) => `<li><a class="text-primary" href="${escapeHtml(source.url)}"${source.url.startsWith('http') ? ' rel="noreferrer"' : ''}>${escapeHtml(source.label)}</a></li>`).join('');
  const audio = episode.audioSrc
    ? `<audio controls preload="none" src="${escapeHtml(episode.audioSrc)}">Your browser does not support audio playback.</audio>`
    : '<p class="mt-2 text-sm leading-relaxed text-zinc-400">The reviewed audio edition is being produced from this script. Read the full transcript now; the episode URL will stay the same when the MP3 is attached.</p>';
  const root = `<main class="pt-32 pb-24 px-6 max-w-[980px] mx-auto"><nav class="mb-8 text-sm"><a href="/podcast" class="text-zinc-400">← Back to the podcast</a></nav><article><header class="mb-10"><p class="text-primary text-xs uppercase tracking-[0.2em] mb-4">Episode · ${escapeHtml(episode.published)}</p><h1 class="text-3xl md:text-5xl font-headline font-bold text-white leading-tight">${escapeHtml(episode.title)}</h1><p class="mt-5 text-lg text-zinc-300 leading-relaxed">${escapeHtml(episode.description)}</p><p class="mt-5 text-sm text-zinc-500">${escapeHtml(episode.duration.replace('PT', '').toLowerCase())} · Script verified ${escapeHtml(episode.published)}</p></header><figure class="rounded-2xl overflow-hidden border border-outline-variant/20 bg-surface-low mb-10"><img src="${escapeHtml(episode.cover)}" alt="${escapeHtml(episode.coverAlt)}" width="1600" height="700" fetchpriority="high" class="w-full object-cover" /><figcaption class="px-5 py-3 text-xs text-zinc-400">Independent visual reference · not an official NVIDIA capture</figcaption></figure><section class="rounded-xl border border-outline-variant/20 bg-surface-low p-5 mb-10" aria-labelledby="listen-heading"><h2 id="listen-heading" class="text-lg font-semibold text-white">Listen or read</h2>${audio}</section><section class="mb-10" aria-labelledby="chapters-heading"><h2 id="chapters-heading" class="text-2xl font-headline font-bold text-white mb-4">Chapters</h2><ol class="grid grid-cols-1 sm:grid-cols-2 gap-3">${chapters}</ol></section><section aria-labelledby="transcript-heading" class="prose prose-invert max-w-none"><h2 id="transcript-heading" class="text-2xl font-headline font-bold text-white mb-5">Transcript</h2>${transcript}</section><section class="mt-12 rounded-xl border border-outline-variant/20 bg-surface-low p-6" aria-labelledby="sources-heading"><h2 id="sources-heading" class="text-xl font-headline font-bold text-white">Sources and related workflows</h2><ul class="mt-4 space-y-3">${sources}</ul></section><section class="mt-10 rounded-xl border border-primary/25 bg-primary/5 p-6 text-center"><h2 class="text-xl font-headline font-bold text-white">Continue with a reviewable conversion</h2><p class="mt-3 text-sm text-zinc-300">Try the free cached example first, compare the original and converted reference, then decide whether to upload your own image.</p><a href="${escapeHtml(episode.ctaPath)}" class="mt-5 inline-flex rounded-lg bg-primary px-5 py-3 font-bold text-black">${escapeHtml(episode.ctaLabel)} →</a></section></article></main>`;
  return withRoot(withHead(TEMPLATE, {
    title: `${episode.title} — DLSS 5 AI Workflow Podcast`,
    description: episode.description,
    canonicalPath: `/podcast/${episode.slug}`,
    language: 'en-US',
    image: episode.cover,
    keywords: episode.keywords,
    type: 'article',
    structuredData: podcastEpisodeSchema(episode),
  }), root);
}

type PublicGuideOptions = {
  path: string;
  title: string;
  description: string;
  heading: string;
  lead: string;
  keywords: string[];
  links?: Array<{ label: string; path: string }>;
  extraHtml?: string;
  heroExtraHtml?: string;
  noindex?: boolean;
  language?: 'en-US' | 'zh-CN';
  eyebrow?: string;
  coversHeading?: string;
  relatedHeading?: string;
  alternates?: Array<{ hrefLang: string; href: string }>;
};

/** Keep the non-blog public routes crawlable before React loads the lazy page bundle. */
function renderPublicGuide(options: PublicGuideOptions): string {
  const language = options.language || 'en-US';
  const links = options.links?.length
    ? `<nav class="mt-10 border-t border-outline-variant/20 pt-7" aria-label="${escapeHtml(options.relatedHeading || 'Related pages')}"><h2 class="text-xl font-bold text-white">${escapeHtml(options.relatedHeading || 'Continue exploring')}</h2><ul class="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">${options.links.map(link => `<li><a class="text-primary" href="${escapeHtml(link.path)}">${escapeHtml(link.label)} →</a></li>`).join('')}</ul></nav>`
    : '';
  const root = `<main class="pt-32 pb-24 px-6 max-w-[1000px] mx-auto"><nav class="mb-8 text-sm text-zinc-500"><a href="/">DLSS5NVIDIA</a> <span aria-hidden="true">/</span> <span>${escapeHtml(options.heading)}</span></nav><header class="max-w-3xl"><p class="text-primary uppercase tracking-widest text-xs">${escapeHtml(options.eyebrow || 'DLSS5NVIDIA · independent guide')}</p><h1 class="text-4xl md:text-5xl font-bold text-white mt-4">${escapeHtml(options.heading)}</h1><p class="text-lg leading-relaxed text-zinc-300 mt-5">${escapeHtml(options.lead)}</p>${options.heroExtraHtml || ''}</header><section class="mt-12 rounded-xl border border-outline-variant/20 bg-surface-low p-6"><h2 class="text-2xl font-bold text-white">${escapeHtml(options.coversHeading || 'What this page covers')}</h2><p class="mt-4 leading-relaxed text-zinc-300">${escapeHtml(options.description)}</p></section>${options.extraHtml || ''}${links}</main>`;
  // Additive schema only: these guide routes shipped without a page-level node, so crawlers saw the
  // shell's Organization graph alone. WebPage + BreadcrumbList describe the page that already
  // exists; nothing in the visible page changes.
  const pageUrl = `${BASE_URL}${options.path}`;
  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${pageUrl}#webpage`,
        url: pageUrl,
        name: options.heading,
        description: options.description,
        inLanguage: language,
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${pageUrl}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'DLSS5NVIDIA', item: `${BASE_URL}/` },
          { '@type': 'ListItem', position: 2, name: options.heading, item: pageUrl },
        ],
      },
    ],
  };
  return withRoot(withHead(TEMPLATE, {
    title: options.title,
    description: options.description,
    canonicalPath: options.path,
    language,
    keywords: options.keywords,
    noindex: options.noindex,
    alternates: options.alternates,
    structuredData,
  }), root);
}

/** Render the evidence-led expansion pages from the same content used by the hydrated route. */
function renderExpansionPage(page: ExpansionPage): string {
  const isZh = page.locale === 'zh';
  const facts = page.facts.map(([label, value]) => `<article class="rounded-xl border border-outline-variant/20 bg-surface-low p-5"><h2 class="text-sm font-semibold text-primary">${escapeHtml(label)}</h2><p class="mt-3 text-sm leading-relaxed text-zinc-300">${escapeHtml(value)}</p></article>`).join('');
  const sections = page.sections?.map((section, index) => `<section class="mt-12 max-w-4xl" aria-labelledby="${escapeHtml(`section-${page.kind}-${index}`)}"><h2 id="${escapeHtml(`section-${page.kind}-${index}`)}" class="text-2xl font-bold text-white">${escapeHtml(section.heading)}</h2><p class="mt-4 text-zinc-300 leading-relaxed">${escapeHtml(section.body)}</p></section>`).join('') || '';
  const table = page.kind !== 'games' && page.table
    ? `<section class="mt-12" aria-labelledby="comparison-table-heading"><h2 id="comparison-table-heading" class="text-2xl font-bold text-white">${isZh ? '对照表' : 'At-a-glance comparison'}</h2><div class="overflow-x-auto rounded-xl border border-outline-variant/20 mt-5"><table class="w-full min-w-[720px] text-left"><thead><tr class="bg-surface-high">${page.table.headers.map(header => `<th class="p-4 text-primary">${escapeHtml(header)}</th>`).join('')}</tr></thead><tbody>${page.table.rows.map((row, index) => `<tr class="border-t border-outline-variant/10">${row.map((cell, cellIndex) => cellIndex === 0 ? `<th scope="row" class="p-4 text-white font-semibold">${escapeHtml(cell)}</th>` : `<td class="p-4 text-zinc-300">${escapeHtml(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>`
    : '';
  const links = page.links.map(link => link.href.startsWith('http') ? `<a href="${escapeHtml(link.href)}" class="rounded-lg border border-outline-variant/30 px-4 py-3 text-sm text-zinc-200">${escapeHtml(link.label)} →</a>` : `<a href="${escapeHtml(link.href)}" class="rounded-lg border border-outline-variant/30 px-4 py-3 text-sm text-zinc-200">${escapeHtml(link.label)} →</a>`).join(' ');
  const sources = page.sourceLinks.map(link => `<li><a class="text-primary" href="${escapeHtml(link.href)}" rel="noreferrer">${escapeHtml(link.label)} ↗</a></li>`).join('');
  const faq = page.faq.map(([question, answer]) => `<article class="rounded-xl border border-outline-variant/20 bg-surface-low p-5"><h3 class="text-white font-semibold">${escapeHtml(question)}</h3><p class="mt-3 text-sm leading-relaxed text-zinc-300">${escapeHtml(answer)}</p></article>`).join('');
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      ...(page.kind === 'games' ? aiGamesSchema(page.locale) : []),
      // Additive only: these expansion routes shipped with Article + FAQPage but no page-level node and
      // no breadcrumb, so crawlers never saw the trail that the visible <nav> already shows. Nothing in
      // the visible page changes (see additive-20261012/WEEK-PLAN.md §3.4).
      { '@type': 'WebPage', '@id': `${BASE_URL}${page.path}#webpage`, url: `${BASE_URL}${page.path}`, name: page.heading, description: page.description, inLanguage: isZh ? 'zh-CN' : 'en-US' },
      { '@type': 'BreadcrumbList', '@id': `${BASE_URL}${page.path}#breadcrumb`, itemListElement: [{ '@type': 'ListItem', position: 1, name: 'DLSS5NVIDIA', item: `${BASE_URL}/` }, { '@type': 'ListItem', position: 2, name: page.heading, item: `${BASE_URL}${page.path}` }] },
      { '@type': 'Article', '@id': `${BASE_URL}${page.path}#article`, headline: page.heading, description: page.description, dateModified: page.kind === 'games' ? AI_GAMES_REVIEWED : page.kind === 'status' ? '2026-10-26' : isCheckedComparison(page.path) ? '2026-10-23' : '2026-10-11', inLanguage: isZh ? 'zh-CN' : 'en-US', mainEntityOfPage: `${BASE_URL}${page.path}`, author: { '@type': 'Organization', name: 'DLSS5NVIDIA' } },
      ...(!isCheckedComparison(page.path) ? [{ '@type': 'FAQPage', '@id': `${BASE_URL}${page.path}#faq`, mainEntity: page.faq.map(([question, answer]) => ({ '@type': 'Question', name: question, acceptedAnswer: { '@type': 'Answer', text: answer } })) }] : []),
      ...(page.itemList ? [{ '@type': 'ItemList', '@id': `${BASE_URL}${page.path}#itemlist`, itemListElement: page.itemList.map((item, index) => ({ '@type': 'ListItem', position: index + 1, name: item.name, url: item.url })) }] : []),
    ],
  };
  const root = `<main class="pt-32 pb-24 px-6 max-w-[1100px] mx-auto"><nav class="mb-8 text-sm text-zinc-500"><a href="${isZh ? '/zh/blog' : '/blog'}">${isZh ? '博客' : 'DLSS5NVIDIA'}</a> <span aria-hidden="true">/</span> <span>${escapeHtml(page.heading)}</span></nav><header class="max-w-4xl"><p class="text-primary uppercase tracking-[0.2em] text-xs">${isZh ? '来源驱动的独立指南' : 'Source-led independent guide'}</p><h1 class="text-4xl md:text-5xl font-bold text-white mt-4">${escapeHtml(page.heading)}</h1><p class="text-lg leading-relaxed text-zinc-300 mt-5">${escapeHtml(page.lead)}</p><p class="text-sm leading-relaxed text-zinc-400 mt-4">${escapeHtml(page.intro ?? page.description)}</p></header>${page.kind === 'dlss-5-apk' ? renderToStaticMarkup(createElement(PhoneStyleExample, { chinese: isZh, surface: 'apk_phone_example' })) : ''}${renderToStaticMarkup(createElement(CheckedComparison, { path: page.path, existingFaq: page.faq }))}${page.kind === 'games' ? `<nav class="mt-6 flex flex-wrap gap-5 text-primary" aria-label="${isZh ? '游戏页分区' : 'Games page sections'}"><a class="underline" href="#games-status-evidence-heading">${isZh ? 'DLSS 5 支持追踪' : 'DLSS 5 support tracker'}</a><a class="underline" href="#ai-games">${isZh ? 'AI 可交互游戏与工具 · 新增' : 'AI playable worlds & tools · new'}</a></nav>` : ''}${renderToStaticMarkup(createElement(GamesStatusEvidence, { kind: page.kind, locale: page.locale }))}${page.kind === 'games' ? renderToStaticMarkup(createElement(AiGamesDirectory, { locale: page.locale })) : ''}<section class="mt-12 grid grid-cols-1 md:grid-cols-3 gap-4" aria-label="${isZh ? '关键事实' : 'Key facts'}">${facts}</section>${sections}${table}<section class="mt-12 rounded-xl border border-primary/25 bg-primary/5 p-6 sm:p-8"><h2 class="text-2xl font-bold text-white">${isZh ? '把阅读变成一次可复核的体验' : 'Turn the guide into a reviewable test'}</h2><p class="mt-3 text-zinc-300 leading-relaxed">${isZh ? '先看缓存示例，再决定是否上传自己的图片；官方技术结论与本站独立转换结果始终分开标注。' : 'Inspect a cached example before uploading your own image; official technology claims and this site’s independent conversion results stay clearly separated.'}</p><div class="mt-5 flex flex-wrap gap-3">${links}</div></section><section class="mt-12" aria-labelledby="sources-heading"><h2 id="sources-heading" class="text-2xl font-bold text-white">${isZh ? '来源与边界' : 'Sources and boundaries'}</h2><ul class="mt-4 space-y-3">${sources}</ul><p class="mt-5 text-xs text-zinc-500">${isZh ? '本文为独立资料整理，不代表 NVIDIA 官方页面或合作关系。' : 'This is an independent reference. It is not an NVIDIA official page or partnership.'}</p></section><section class="mt-12" id="faq"><h2 class="text-2xl font-bold text-white">${isZh ? '常见问题' : 'Frequently asked questions'}</h2><div class="mt-5 grid gap-4">${faq}</div></section></main>`;
  return withRoot(withHead(TEMPLATE, { title: page.title, description: page.description, canonicalPath: page.path, language: isZh ? 'zh-CN' : 'en-US', keywords: [...page.keywords], structuredData: schema }), root);
}

/**
 * The comparison page has a real task path and evidence gallery, so keep the static shell aligned
 * with the hydrated React page. A generic one-paragraph guide would hide the runnable examples from
 * crawlers and from visitors whose JavaScript bundle is delayed.
 */
function renderComparisonsPage(): string {
  const rows = [
    ['DLSS 5 (official technology)', 'Game neural rendering', 'RTX 50 series games', 'Game frames, lighting and materials'],
    ['GPT Image 2', 'Image generation and editing', 'Complex prompts and edits', 'API and ChatGPT workflows'],
    ['ChatGPT Images 2.5', 'Conversational image creation', 'Iterative revisions', 'Natural-language editing'],
    ['Midjourney', 'Creative image generation', 'Concept art and style', 'Visual exploration'],
    ['FLUX', 'Hosted image generation', 'Developer pipelines', 'Custom workflows'],
    ['Browser AI upscaler', 'Image enhancement', 'Existing photos and renders', 'Fast enlargement without a GPU'],
  ];
  const checks = [
    ['Structure', 'Does the output keep the pose, silhouette, perspective and repeated geometry?'],
    ['Identity', 'Do faces, hands, logos and product labels stay recognisable against the source?'],
    ['Texture', 'Are edges and materials clearer, or has the model invented plausible detail?'],
    ['Workflow', 'Can a visitor run a comparable input, inspect the result and keep the original?'],
  ];
  const faqs = [
    ['Is DLSS 5 the same thing as an AI image generator?', 'No. Official DLSS is an in-game neural-rendering technology. Image generators create or edit images from prompts, while the independent browser workflow on this site converts a supplied frame or reference into a reviewable visual direction.'],
    ['How can I compare tools fairly?', 'Keep the source image, aspect ratio, target direction and review checks fixed. Compare structure, identity, texture and workflow separately instead of judging two unrelated prompts from different models.'],
    ['Are the examples on this page a benchmark?', 'No. The gallery combines publicly published NVIDIA reference pairs with independent browser examples. A local Studio run is reported as one measured snapshot, not a universal speed or quality claim.'],
    ['Can I try a result before creating an account?', 'Yes. The character conversion and visual-enhancer examples use cached sample runs. You can inspect the before-and-after result first, then sign in when you want to upload your own image.'],
  ];
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        '@id': `${BASE_URL}/comparisons#article`,
        headline: 'AI Image Tools Compared: GPT Image 2, ChatGPT Images, Midjourney & DLSS 5',
        description: 'An independent, source-led comparison of image generation, editing, neural rendering and browser enhancement workflows.',
        dateModified: '2026-10-08',
        mainEntityOfPage: `${BASE_URL}/comparisons`,
        author: { '@type': 'Organization', name: 'DLSS5NVIDIA' },
      },
      {
        '@type': 'FAQPage',
        '@id': `${BASE_URL}/comparisons#faq`,
        mainEntity: faqs.map(([question, answer]) => ({ '@type': 'Question', name: question, acceptedAnswer: { '@type': 'Answer', text: answer } })),
      },
    ],
  };
  const table = `<div class="overflow-x-auto rounded-xl border border-outline-variant/20"><table class="w-full text-left min-w-[760px]"><thead><tr class="bg-surface-high"><th class="p-4 text-primary">Tool</th><th class="p-4 text-primary">Primary role</th><th class="p-4 text-primary">Best for</th><th class="p-4 text-primary">Typical workflow</th></tr></thead><tbody>${rows.map(row => `<tr class="border-t border-outline-variant/10">${row.map((cell, index) => `<${index === 0 ? 'th' : 'td'} class="p-4 ${index === 0 ? 'text-white font-semibold' : 'text-zinc-300'}">${escapeHtml(cell)}</${index === 0 ? 'th' : 'td'}>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const checkCards = checks.map(([name, text], index) => `<div class="flex gap-4 rounded-xl border border-outline-variant/20 bg-surface-low p-5"><span class="text-primary font-headline font-bold text-xl">0${index + 1}</span><div><h3 class="text-white font-semibold">${escapeHtml(name)}</h3><p class="text-sm text-zinc-400 leading-relaxed mt-1">${escapeHtml(text)}</p></div></div>`).join('');
  const faqHtml = faqs.map(([question, answer]) => `<article class="rounded-xl border border-outline-variant/20 bg-surface-low p-5"><h3 class="text-white font-semibold">${escapeHtml(question)}</h3><p class="text-sm leading-relaxed text-zinc-400 mt-3 max-w-3xl">${escapeHtml(answer)}</p></article>`).join('');
  const root = `<main class="pt-32 pb-24 px-6 max-w-[1200px] mx-auto"><nav class="mb-8 text-sm text-zinc-500"><a href="/">DLSS5NVIDIA</a> <span aria-hidden="true">/</span> <span>AI Image Tools Compared</span></nav><header class="mb-12 max-w-4xl"><span class="text-primary text-xs uppercase tracking-[0.2em]">Independent guide · updated October 2026</span><h1 class="text-4xl md:text-5xl font-headline font-bold text-white mt-4 mb-5">AI image tools compared</h1><p class="text-zinc-400 text-lg leading-relaxed">DLSS 5 is an in-game neural rendering technology. GPT Image, ChatGPT Images, Midjourney and FLUX create or edit images. This guide compares their jobs instead of treating them as interchangeable products, then gives you a real sample and a checklist to run yourself.</p></header><section class="rounded-2xl border border-primary/30 bg-primary/5 p-6 sm:p-8 mb-14"><p class="text-xs uppercase tracking-[0.2em] text-primary font-label">Try before you choose</p><h2 class="text-2xl md:text-3xl font-headline font-bold text-white mt-3">Run a conversion, inspect the pixels, then read the table</h2><p class="text-zinc-300 leading-relaxed mt-4 max-w-3xl">The examples are cached so you can see the workflow before signing in. Use the character sample for style conversion, the enhancer sample for existing images, or open the source-led gallery when you want to audit published references.</p><p class="mt-6"><a class="inline-block bg-primary text-black px-5 py-3 rounded-lg font-bold" href="/dashboard?tool=game-character-style&amp;sample=characterStyle">Try character conversion →</a> <a class="inline-block ml-2 border border-primary/50 text-primary px-5 py-3 rounded-lg font-semibold" href="/dashboard?tool=enhance&amp;sample=sample1">Try visual enhancer →</a> <a class="inline-block ml-2 text-primary" href="/marketing/reddit/dlss5-reddit-comparisons.html">Open 20-pair gallery →</a></p></section><section aria-labelledby="tools-heading"><p class="text-xs uppercase tracking-[0.2em] text-primary font-label">Choose by task</p><h2 id="tools-heading" class="text-2xl md:text-3xl font-headline font-bold text-white mt-2 mb-5">What each workflow is actually for</h2>${table}</section><section class="mt-10 rounded-xl border border-outline-variant/20 bg-surface-low p-6 sm:p-8" aria-labelledby="hardware-evidence-heading"><p class="text-xs uppercase tracking-[0.2em] text-primary font-label">Hardware context</p><h2 id="hardware-evidence-heading" class="mt-2 text-2xl font-headline font-bold text-white">Ground the comparison in GPU evidence</h2><p class="mt-3 max-w-3xl text-sm leading-relaxed text-zinc-400">The table explains each workflow. For model-level DLSS 5 status, VRAM and source links, continue to the independent GPU evidence checker.</p><a class="mt-5 inline-block text-primary font-semibold" href="/dlss-checker">Check GPU evidence by model →</a></section><section class="mt-16" aria-labelledby="evidence-heading"><p class="text-xs uppercase tracking-[0.2em] text-primary font-label">Evidence, not a leaderboard</p><h2 id="evidence-heading" class="text-2xl md:text-3xl font-headline font-bold text-white mt-2">Three ways to inspect the claim</h2><p class="text-zinc-400 leading-relaxed mt-4 max-w-3xl">A useful comparison lets a reader see the source, run a related task and understand the boundary of the result. These are independent references, not a claim that one model wins every prompt.</p><div class="mt-7 grid grid-cols-1 md:grid-cols-3 gap-6"><article class="rounded-xl border border-outline-variant/20 bg-surface-low overflow-hidden"><img src="/marketing/reddit/dlss5-official-contact-sheet.jpg" alt="Twenty publicly published DLSS 5 reference pairs arranged as a contact sheet" width="1600" height="1000" loading="lazy" class="w-full aspect-[16/10] object-cover" /><div class="p-5"><h3 class="text-lg font-headline font-bold text-white">20 source-linked reference pairs</h3><p class="text-sm leading-relaxed text-zinc-400 mt-3">Keep the NVIDIA source link beside every pair and inspect faces, hair, thin geometry, materials and shadows at 100%.</p><a href="/marketing/reddit/dlss5-reddit-comparisons.html">Open the source-led gallery →</a></div></article><article class="rounded-xl border border-outline-variant/20 bg-surface-low overflow-hidden"><div class="grid grid-cols-2"><img src="/examples/case-product-low.jpg" alt="Compressed product image before enhancement" width="1200" height="800" loading="lazy" class="w-full aspect-[3/2] object-cover" /><img src="/examples/case-product.jpg" alt="Product image after independent browser enhancement" width="1200" height="800" loading="lazy" class="w-full aspect-[3/2] object-cover" /></div><div class="p-5"><h3 class="text-lg font-headline font-bold text-white">A browser result you can inspect</h3><p class="text-sm leading-relaxed text-zinc-400 mt-3">Use the same before-and-after checks for product labels, faces and straight edges before deciding whether an enhancement is useful.</p><a href="/image-quality-enhancer">Open the free enhancer →</a></div></article><article class="rounded-xl border border-outline-variant/20 bg-surface-low overflow-hidden"><div class="grid grid-cols-2"><img src="/examples/generated/game-cyber-1-before.jpg" alt="Game character base frame before style conversion" width="768" height="512" loading="lazy" class="w-full aspect-[3/2] object-cover" /><img src="/examples/generated/game-cyber-1-after.jpg" alt="Game character after independent style conversion" width="768" height="512" loading="lazy" class="w-full aspect-[3/2] object-cover" /></div><div class="p-5"><h3 class="text-lg font-headline font-bold text-white">Style conversion keeps the source visible</h3><p class="text-sm leading-relaxed text-zinc-400 mt-3">The independent workflow changes style, lighting and material direction while keeping the original frame available for review.</p><a href="/game-character-style">See the character cases →</a></div></article></div></section><section class="mt-16 grid grid-cols-1 lg:grid-cols-2 gap-8" aria-labelledby="method-heading"><div><p class="text-xs uppercase tracking-[0.2em] text-primary font-label">Repeatable review</p><h2 id="method-heading" class="text-2xl md:text-3xl font-headline font-bold text-white mt-2">Use the same four checks every time</h2><div class="mt-6 grid gap-4">${checkCards}</div></div><div class="rounded-xl border border-outline-variant/20 bg-surface-low p-6 sm:p-8"><h2 class="text-2xl font-headline font-bold text-white">One measured snapshot</h2><p class="text-sm leading-relaxed text-zinc-400 mt-4">The local DLSS5 Studio workflow processed one 3-second, 720p public-domain clip as 36 frames in 87.4 seconds on an RTX 4090 reference machine — about 2.43 seconds per frame. That is a batch-workflow observation, not a real-time promise or a cross-provider benchmark.</p><a class="inline-block mt-6 text-primary" href="/download#showcase">Read the full Studio evidence →</a></div></section><section class="mt-16" id="faq"><h2 class="text-2xl md:text-3xl font-headline font-bold text-white mb-6">Comparison questions</h2><div class="grid gap-4">${faqHtml}</div></section><p class="text-zinc-500 text-xs mt-12">DLSS and NVIDIA are trademarks of NVIDIA Corporation. This site is independent and non-official. Public NVIDIA reference images remain the property of their respective owners; the browser examples are independent references.</p></main>`;
  return withRoot(withHead(TEMPLATE, {
    title: 'AI Image Tools Compared: GPT Image 2, ChatGPT Images, Midjourney & DLSS 5',
    description: 'Compare AI image generation, editing and upscaling tools by quality, structure preservation, speed, cost, API access and best use case. Run a free visual sample before choosing a workflow.',
    canonicalPath: '/comparisons',
    language: 'en-US',
    image: '/marketing/reddit/dlss5-official-contact-sheet.jpg',
    keywords: ['GPT Image 2 vs Midjourney', 'ChatGPT Images vs FLUX', 'DLSS 5 vs AI upscaler', 'best AI image generator comparison', 'AI image tool benchmark', 'image conversion workflow'],
    structuredData: schema,
  }), root);
}

type LegalDocument = 'terms' | 'privacy' | 'refund';

/** Keep the policy routes useful before React hydrates (payment reviewers and crawlers often do not run JS). */
function renderLegalPage(kind: LegalDocument): string {
  const documents: Record<LegalDocument, {
    title: string;
    description: string;
    keywords: string[];
    heading: string;
    intro: string;
    sections: Array<{ title: string; paragraphs?: string[]; bullets?: string[] }>;
  }> = {
    terms: {
      title: 'Terms of Service | DLSS 5 Image Upscaler',
      description: 'The terms that govern DLSS5NVIDIA accounts, subscriptions, credits, acceptable use and liability for the online AI image upscaling service.',
      keywords: ['terms of service', 'subscription terms', 'ai image upscaler terms'],
      heading: 'Terms of Service',
      intro: `These Terms are an agreement between you and ${LEGAL.operator}, which operates ${LEGAL.website} and the AI image tools offered on it. By creating an account or paying for a plan you accept them.`,
      sections: [
        { title: '1. The service', paragraphs: [`${LEGAL.operator} provides browser-based AI image tools: image upscaling and enhancement, image generation and editing, video super-resolution, and a web API for developers. Processing runs on our servers and on third-party model providers — you do not need a GPU or installed software.`, 'We may add, change or retire individual tools and models. We will not remove a paid feature in the middle of a period you have already paid for.'] },
        { title: '2. Your account', bullets: ['You must be at least 18 years old, or the age of majority where you live, to subscribe.', 'Keep your password and sign-in method secure; activity through your account is treated as done by you.', 'Give us an email address you read so we can send billing and service notices.', 'Do not share an account to avoid plan limits.'] },
        { title: '3. Plans, credits and billing', paragraphs: ['Paid plans renew monthly until cancelled. Current plans, prices, credit allowances and limits are shown on the Pricing page and at checkout.', 'Credits are consumed per generation and the cost is shown before a job runs. Monthly credits do not roll over; failed generations on our side are returned automatically.', `Payments are collected by payment processors in US dollars. We do not receive or store your full card number. Cancellation and refunds are described in the Refund & Cancellation Policy.`] },
        {
          title: '4. Acceptable use',
          paragraphs: [
            'These rules apply to AI prompts, uploaded files, generated or edited outputs, and shared content, including through the API.',
            REAL_PERSON_UPLOAD_POLICY,
            'We screen text instructions for content safety before submitting them for AI generation and may stop a request based on the result.',
            'Outputs are AI-generated or AI-edited. Identify them as such when sharing them where viewers could reasonably mistake them for authentic material.',
            `To report prohibited content or an intellectual property violation, email ${LEGAL.contactEmail} with the job ID or URL, the reason for the report, and a way to contact you. For suspected CSAM, provide the identifier and context without attaching the material.`,
            'We review reports and may check the relevant request, output, and account activity. Model providers may block requests under their own safety rules. We may block requests, restrict access, remove hosted content, suspend or terminate accounts, or escalate reports where required by law.',
          ],
          bullets: [
            'Prohibited: pornography, sexually explicit or other NSFW sexual content, including non-consensual intimate images.',
            'Prohibited: graphic violence, gore, or content that promotes or incites real-world violence.',
            'Prohibited: hate speech or attacks based on protected characteristics.',
            'Prohibited: child sexual abuse material (CSAM), sexualised depictions of minors, and other content that exploits or endangers children, including synthetic depictions.',
            'Prohibited: deepfakes of real people, impersonation, and deceptive synthetic media.',
            'Prohibited: copyright, trademark, or other intellectual property infringement, including unauthorised uploads.',
            'Do not use the service for unlawful activity, harassment, or deception. Do not bypass credit, rate or authentication limits, resell API access without an agreement, or overload the service.',
          ],
        },
        { title: '5. Your content', paragraphs: ['You keep rights to images you upload and results you generate. You grant only the limited licence needed to store, transmit and process files and return results.', `We do not claim ownership of your images or use them to train models. Ask ${LEGAL.contactEmail} if you want a file or account history deleted.`] },
        { title: '6. Our content and trademarks', paragraphs: ['The site, text, design and software are ours or our licensors\' and may not be copied or resold. This is an independent tool, not affiliated with, sponsored by or endorsed by NVIDIA Corporation. DLSS and NVIDIA are trademarks of NVIDIA Corporation.'] },
        { title: '7. Availability, changes and beta features', paragraphs: ['We work to keep the service available but provide no uptime guarantee unless a separate agreement says otherwise. Preview features may change, and third-party providers can be unavailable; failed generations are refunded in credits automatically.'] },
        { title: '8. Suspension and termination', paragraphs: ['You can cancel at any time. We may suspend or terminate material breaches, fraud or action required by law. If we terminate without cause, we refund the unused part of the paid period.'] },
        { title: '9. Disclaimers and limitation of liability', paragraphs: ['The service is provided “as is”. AI output may be inaccurate or unsuitable, so check results and keep your own copies. To the extent the law allows, total liability is limited to the amount paid in the three months before the event.'] },
        { title: '10. Governing law and disputes', paragraphs: [`These Terms are governed by the laws of ${LEGAL.governingLaw}. Before starting a formal dispute, write to ${LEGAL.contactEmail}.`] },
        { title: '11. Changes to these Terms', paragraphs: [`We may update these Terms as the service changes. The date at the bottom shows the current version; material changes are emailed to subscribers before they take effect.`] },
        { title: '12. Contact', paragraphs: [`${LEGAL.operator}, operating ${LEGAL.website}. Questions, notices and complaints: ${LEGAL.contactEmail}.`] },
      ],
    },
    privacy: {
      title: 'Privacy Policy | DLSS 5 Image Upscaler',
      description: 'What DLSS5NVIDIA collects, why it is collected, which processors handle it, how long it is kept, and how to have account data deleted.',
      keywords: ['privacy policy', 'data protection', 'ai image upscaler privacy'],
      heading: 'Privacy Policy',
      intro: `This policy explains what ${LEGAL.operator} collects when you use ${LEGAL.website}, why, and what you can ask us to do about it.`,
      sections: [
        { title: '1. What we collect', bullets: ['Account data: email, display name, sign-in provider and internal account identifier.', 'Billing data: plan, credit balance, subscription identifiers and processor status. Card numbers stay on the processor page.', 'Content you submit: uploaded images, prompts, generation settings and results.', 'Technical data: IP address, browser and language, pages opened and limited usage events.', `Support messages sent to ${LEGAL.contactEmail}.`] },
        { title: '2. Why we use it', bullets: ['To authenticate you, process images, keep history and balances correct.', 'To bill, grant and deduct credits, and prevent fraud.', 'To keep the service stable and secure through rate limiting, abuse detection and error diagnosis.', 'To improve features with aggregated analytics and send necessary service notices.'], paragraphs: ['We do not sell personal data or use images and prompts to train models.'] },
        { title: '3. Who processes it for us', bullets: ['Google Firebase for authentication and the account database.', 'PayPal, Stripe and Dodo Payments for payments and subscriptions.', 'Vercel for hosting and content delivery.', 'Model and storage providers for image jobs and temporary files.', PROMPT_SCREENING_DISCLOSURE, 'Google Analytics for aggregated visitor statistics.'], paragraphs: ['These providers may process data outside your country under their own policies and our instructions.'] },
        { title: '4. Cookies and local storage', paragraphs: ['Necessary storage keeps you signed in and remembers your language. Analytics storage counts visits and feature use. You can block or clear storage in your browser.'] },
        { title: '5. How long we keep it', bullets: ['Account and billing records while the account exists and as long as tax, accounting or fraud rules require.', 'Uploaded files and results until deletion or account closure.', 'Server and error logs for a short operational window, then rolling deletion.', 'Analytics data according to the analytics tool retention setting.'] },
        { title: '6. Your rights', paragraphs: [`Write to ${LEGAL.contactEmail} from your account address to access, correct, export or delete data, or object to a use. We answer within 30 days. EU and UK residents can also complain to their data protection authority.`] },
        { title: '7. Security', paragraphs: ['Traffic is encrypted in transit, provider API keys stay on the server, and production access is restricted. If a breach affects your data, we will notify you and the competent authority without undue delay.'] },
        { title: '8. Children', paragraphs: ['The service is not intended for anyone under 18 or the local age of majority. We do not knowingly collect children’s data; tell us if you believe a child has an account.'] },
        { title: '9. Changes and contact', paragraphs: [`We update this policy when processing changes. Controller and contact: ${LEGAL.operator}, ${LEGAL.contactEmail}.`] },
      ],
    },
    refund: {
      title: 'Refund & Cancellation Policy | DLSS 5 Image Upscaler',
      description: 'How to cancel a DLSS5NVIDIA subscription, when a refund is available, how long it takes, and how plan changes are billed.',
      keywords: ['refund policy', 'cancel subscription', 'cancellation policy'],
      heading: 'Refund & Cancellation Policy',
      intro: `Subscriptions at ${LEGAL.operator} renew monthly and you can stop them whenever you like. This page explains how cancellation works, when we refund, and how long it takes.`,
      sections: [
        { title: '1. How to cancel', bullets: ['Card subscription (Stripe): open your dashboard and choose Manage billing.', 'PayPal subscription: cancel the recurring agreement in PayPal under Settings → Payments → Automatic payments.', `Email ${LEGAL.contactEmail} from your account address and we will cancel it for you.`] },
        { title: '2. What happens after you cancel', bullets: ['No further charges are made and cancellation is immediate.', 'You keep access and credits for the period already paid for.', 'At the end, the account drops to the Free plan; unused paid credits are not exchanged for money.'] },
        { title: '3. When we refund', bullets: [`Within ${LEGAL.refundWindowDays} days of a charge, if no credits were spent, we refund in full.`, `Within ${LEGAL.refundWindowDays} days with partial use, we normally refund the unused part and fully refund service failures.`, 'Duplicate or accidental charges are refunded in full.', 'A failed generation is returned as credits automatically, rather than a cash refund.'] },
        { title: '4. When we cannot refund', bullets: [`Periods older than ${LEGAL.refundWindowDays} days or whose credits were spent.`, 'Accounts closed for fraud, abuse or reselling API access.', 'Charges already disputed as a chargeback; contact us first so we can resolve it directly.'] },
        { title: '5. EU and UK consumers', paragraphs: ['EU and UK consumers may have a statutory 14-day withdrawal right for digital services. Using credits asks us to begin performance and ends the right for those credits; unspent credits can be refunded inside the window.'] },
        { title: '6. How refunds are paid and how long they take', bullets: [`Send the request from your account email to ${LEGAL.contactEmail}, including a PayPal transaction or subscription ID where relevant.`, 'We reply within 2 business days and issue an approved refund within 5 business days.', 'The original processor returns the money; banks and PayPal commonly show it within 5–10 business days.', 'Refunds use the original currency and amount charged.'] },
        { title: '7. Plan changes', paragraphs: ['Card plan changes are prorated from Manage billing. PayPal plan changes require cancelling and subscribing again; the already-paid period remains available.'] },
      ],
    },
  };
  const document = documents[kind];
  const sections = document.sections.map(section => `<section><h2>${escapeHtml(section.title)}</h2>${section.paragraphs?.map(paragraph => `<p>${escapeHtml(paragraph)}</p>`).join('') || ''}${section.bullets ? `<ul>${section.bullets.map(item => `<li>${escapeHtml(item)}</li>`).join('')}</ul>` : ''}</section>`).join('');
  const root = `<main class="pt-32 pb-24 px-6 max-w-3xl mx-auto"><header class="mb-12"><span class="text-primary text-xs uppercase tracking-widest">Legal</span><h1 class="text-4xl md:text-5xl font-bold text-white mt-4 mb-4">${escapeHtml(document.heading)}</h1><p class="text-zinc-400 leading-relaxed">${escapeHtml(document.intro)}</p></header><div class="space-y-9">${sections}</div><footer class="mt-14 pt-6 border-t border-outline-variant/10 text-zinc-600 text-xs">Last updated ${escapeHtml(LEGAL.updatedAt)}. Questions about this document: <a class="text-primary underline" href="mailto:${escapeHtml(LEGAL.contactEmail)}">${escapeHtml(LEGAL.contactEmail)}</a>.</footer></main>`;
  return withRoot(withHead(TEMPLATE, {
    title: document.title,
    description: document.description,
    canonicalPath: `/${kind}`,
    language: 'en-US',
    keywords: document.keywords,
  }), root);
}

function renderDashboard(): string {
  const root = `<main class="pt-32 pb-24 px-6 max-w-[900px] mx-auto"><h1 class="text-3xl font-headline font-bold text-white">AI Image Studio</h1><p class="text-zinc-400 mt-3">Sign in to use the private image editing workspace.</p><p class="mt-6"><a class="text-primary" href="/login">Sign in</a></p>${renderToStaticMarkup(createElement(DashboardEvidenceLinks))}</main>`;
  return withRoot(withHead(TEMPLATE, {
    title: 'AI Image Studio — DLSS5NVIDIA',
    description: 'Private AI image editing workspace for signed-in DLSS5NVIDIA users.',
    canonicalPath: '/dashboard',
    language: 'en-US',
    noindex: true,
  }), root);
}

/**
 * A crawler-safe public storefront for payment-provider review. Keep this page entirely static:
 * it must explain the product, price, delivery and policies even when a reviewer does not run JS.
 */
function renderStore(): string {
  const root = `<main style="max-width:980px;margin:0 auto;padding:64px 24px 96px;font-family:ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif;color:#f5f5f5">
    <header style="display:flex;justify-content:space-between;gap:24px;align-items:center;border-bottom:1px solid #303030;padding-bottom:24px">
      <a href="/" style="color:#b1fa50;font-size:24px;font-weight:800;text-decoration:none">DLSS5NVIDIA</a>
      <nav style="display:flex;gap:16px;flex-wrap:wrap;font-size:14px"><a href="/pricing" style="color:#b1fa50">Pricing</a>${profileHas('blog') ? '<a href="/blog" style="color:#aaa">Blog</a>' : ''}<a href="mailto:${SUPPORT_EMAIL}" style="color:#aaa">Contact</a></nav>
    </header>
    <section style="padding:64px 0 36px">
      <p style="color:#b1fa50;text-transform:uppercase;letter-spacing:.18em;font-size:12px">Online AI image enhancement service</p>
      <h1 style="font-size:clamp(36px,6vw,64px);line-height:1.05;margin:16px 0">Upscale and enhance images online</h1>
      <p style="font-size:20px;line-height:1.6;color:#b7b7b7;max-width:760px">DLSS5NVIDIA is an independent browser-based AI image upscaling service. Upload a JPG, PNG or WEBP image, use neural super-resolution to recover detail, and download the enhanced result in seconds.</p>
      <p style="margin-top:28px"><a href="/register" style="display:inline-block;background:#b1fa50;color:#111;padding:14px 22px;border-radius:8px;font-weight:700;text-decoration:none">Create a free account</a></p>
    </section>
    <section style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;margin:20px 0 56px">
      <article style="border:1px solid #303030;border-radius:12px;padding:22px"><h2 style="font-size:18px">What customers receive</h2><p style="color:#aaa;line-height:1.6">Immediate access to the web app, monthly processing credits, image upscaling and enhancement tools, and downloadable results.</p></article>
      <article style="border:1px solid #303030;border-radius:12px;padding:22px"><h2 style="font-size:18px">How delivery works</h2><p style="color:#aaa;line-height:1.6">After checkout, credits are added to the customer account. The customer signs in, uploads an image, and receives the generated result in the browser.</p></article>
      <article style="border:1px solid #303030;border-radius:12px;padding:22px"><h2 style="font-size:18px">Digital service</h2><p style="color:#aaa;line-height:1.6">There are no physical goods, shipping or manual fulfillment. Subscriptions renew monthly and can be cancelled at any time.</p></article>
    </section>
    <h2 style="font-size:30px;margin:0 0 18px">Plans</h2>
    <section style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px">
      <article style="border:1px solid #303030;border-radius:12px;padding:24px"><h3 style="font-size:22px;margin:0">Free</h3><p style="font-size:30px;font-weight:800;margin:16px 0">$0</p><ul style="color:#aaa;line-height:1.8;padding-left:20px"><li>10 credits per month</li><li>3 generations per day</li><li>Browser access</li></ul><a href="/register" style="color:#b1fa50">Start free</a></article>
      <article style="border:1px solid #b1fa50;border-radius:12px;padding:24px"><h3 style="font-size:22px;margin:0">Pro</h3><p style="font-size:30px;font-weight:800;margin:16px 0">$19 <small style="font-size:14px;color:#aaa">/ month</small></p><ul style="color:#aaa;line-height:1.8;padding-left:20px"><li>500 credits per month</li><li>50 generations per day</li><li>Image upscaling and enhancement</li></ul><a href="/register" style="color:#b1fa50">Subscribe after sign-in</a></article>
      <article style="border:1px solid #303030;border-radius:12px;padding:24px"><h3 style="font-size:22px;margin:0">Team</h3><p style="font-size:30px;font-weight:800;margin:16px 0">$79 <small style="font-size:14px;color:#aaa">/ month</small></p><ul style="color:#aaa;line-height:1.8;padding-left:20px"><li>2,000 credits per month</li><li>200 generations per day</li><li>Higher-volume workflows</li></ul><a href="/register" style="color:#b1fa50">Subscribe after sign-in</a></article>
    </section>
    <section style="margin-top:56px;padding-top:28px;border-top:1px solid #303030;color:#aaa;line-height:1.7">
      <h2 style="color:#f5f5f5;font-size:24px">Policies and support</h2>
      <p>Questions about access, billing or refunds: <a href="mailto:${SUPPORT_EMAIL}" style="color:#b1fa50">${SUPPORT_EMAIL}</a></p>
      <p><a href="/terms" style="color:#b1fa50">Terms of Service</a> · <a href="/privacy" style="color:#b1fa50">Privacy Policy</a> · <a href="/refund" style="color:#b1fa50">Refund &amp; Cancellation Policy</a></p>
      <p style="font-size:13px">${SITE_PROFILE.legalName} is an independent tool and is not affiliated with or endorsed by NVIDIA Corporation. DLSS is a trademark of NVIDIA Corporation.</p>
    </section>
  </main>`;
  return withRoot(withHead(TEMPLATE, {
    title: 'DLSS5NVIDIA AI Image Upscaler — Plans and Online Service',
    description: 'Public storefront for DLSS5NVIDIA, an independent online AI image upscaling and enhancement service. View plans, delivery details and policies.',
    canonicalPath: '/store',
    language: 'en-US',
    image: '/examples/sample1.jpg',
    keywords: ['ai image upscaler', 'online image enhancer', '4k image upscaling', 'ai image enhancement pricing'],
  }), root);
}

function renderToolLanding(tool: ToolLanding): string {
  const isSpanish = tool.locale === 'es';
  const steps = toolSteps(tool);
  const longForm = toolLongForm(tool);
  const evidenceLabel = isSpanish
    ? 'Consultar evidencia de GPU y VRAM →'
      : tool.path.includes('video')
      ? 'Check GPU evidence before a video workflow →'
      : tool.dashboardTool === 'enhance'
        ? 'Check model-level evidence for visual enhancement →'
        : tool.dashboardTool === 'upscale'
          ? 'Check VRAM and DLSS 5 evidence by GPU →'
          : 'Check the source-linked GPU evidence →';
  const related = tool.related.map(item => `<a href="${item.path}">${escapeHtml(item.label)}</a>`).join(' · ');
  const faqs = tool.faqs.map(faq => `<article><h3>${escapeHtml(faq.question)}</h3><details><summary>Read the answer</summary><p>${escapeHtml(faq.answer)}</p></details></article>`).join('');
  const schema = toolSchema(tool);
  const freeSampleLink = tool.freeSample ? `<a href="/dashboard?tool=${tool.dashboardTool}&amp;sample=${encodeURIComponent(tool.freeSample)}" class="inline-block border border-primary/50 text-primary px-5 py-3 rounded-lg font-semibold ml-2">${isSpanish ? 'Probar ejemplo gratis' : 'Try free example'} →</a>` : '';
  const root = `<main class="pt-28 pb-24 px-6 max-w-[1200px] mx-auto">
    <nav class="mb-8 text-sm text-zinc-500"><a href="/">DLSS5NVIDIA</a> <span aria-hidden="true">/</span> <span>${escapeHtml(tool.heading)}</span></nav>
    <section class="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
      <div><p class="text-primary uppercase tracking-widest text-xs">${escapeHtml(tool.eyebrow)}${toolBadgeHtml(tool.dashboardTool)}</p><h1 class="text-4xl md:text-5xl font-bold text-white mt-4">${escapeHtml(tool.heading)}</h1><p class="text-lg text-zinc-300 leading-relaxed mt-5">${escapeHtml(tool.intro)}</p><p class="text-sm text-zinc-400 leading-relaxed mt-4">${escapeHtml(AI_OVERVIEW_DEFINITION)}</p><p class="mt-6"><a href="/dashboard?tool=${tool.dashboardTool}" class="inline-block bg-primary text-black px-6 py-3 rounded-lg font-bold">${escapeHtml(tool.cta)} →</a>${freeSampleLink}</p><p class="text-xs text-zinc-500 mt-4">${escapeHtml(tool.ctaNote)}</p>${tool.freeSample ? `<p class="text-xs text-primary mt-3">${isSpanish ? 'El ejemplo de referencia se puede ejecutar sin cuenta; tus propias cargas requieren iniciar sesión.' : 'The reference example runs without an account; your own upload requires sign-in.'}</p>` : ''}</div>
      ${tool.demo
        ? `<figure class="rounded-xl overflow-hidden border border-outline-variant/20 bg-surface-low p-2"><div class="relative"><img src="${tool.demo.after}" alt="${escapeHtml(`${tool.heading} — ${tool.demo.afterLabel}`)}" width="1024" height="1024" fetchpriority="high" class="w-full rounded-lg" /><span class="absolute left-3 top-3 rounded-full border border-primary/50 bg-black/75 px-2.5 py-1 text-[10px] font-label uppercase tracking-widest text-primary">${isSpanish ? 'Caso gratuito' : 'Free reference case'}</span>${tool.demo.kind === 'poster' ? '' : `<img src="${tool.demo.before}" alt="${escapeHtml(`${tool.heading} — ${tool.demo.beforeLabel}`)}" width="1024" height="1024" class="w-full rounded-lg" loading="lazy" />`}</div><figcaption class="p-3 text-xs text-zinc-400">${escapeHtml(tool.demo.caption)}</figcaption></figure>`
        : `<figure class="rounded-xl overflow-hidden border border-outline-variant/20 bg-surface-low p-2"><img src="/examples/sample1-photo.webp" alt="${escapeHtml(isSpanish ? 'Comparación de mejora de imagen' : 'Image quality enhancement before and after example')}" width="1200" height="800" fetchpriority="high" class="w-full rounded-lg" /><figcaption class="p-3 text-xs text-zinc-400">${escapeHtml(isSpanish ? 'Ejemplo ilustrativo; el resultado depende de tu imagen original.' : 'Illustrative example; the result depends on your original image.')}</figcaption></figure>`}
    </section>${tool.gallery ? `\n    <section class="mt-14" aria-labelledby="gallery-heading"><h2 id="gallery-heading">${escapeHtml(tool.gallery.heading)}</h2><p>${escapeHtml(tool.gallery.intro)}</p><div class="mt-7 grid grid-cols-1 sm:grid-cols-3 gap-4">${tool.gallery.cards.map(card => `<figure class="rounded-xl overflow-hidden border border-outline-variant/20 bg-surface-low"><img src="${card.src}" alt="${escapeHtml(`${tool.heading} — ${card.label}`)}" width="${card.width}" height="${card.height}" loading="lazy" /><figcaption class="p-4"><p class="text-xs uppercase tracking-widest text-primary">${escapeHtml(card.pose)}</p><p class="mt-2 text-sm font-semibold text-white">${escapeHtml(card.label)}</p><p class="mt-2 text-xs leading-relaxed text-zinc-400">${escapeHtml(card.note)}</p></figcaption></figure>`).join('')}</div></section>` : ''}${['/image-quality-enhancer', '/image-upscaler', '/unblur-image'].includes(tool.path) ? '\n    ' + renderToStaticMarkup(createElement(ToolEvidence, { tool })) : ''}
    <section class="mt-16 max-w-4xl space-y-7" aria-labelledby="definition-heading"><div><h2 id="definition-heading">What is ${escapeHtml(tool.heading)}?</h2><p>${escapeHtml(longForm.definition)}</p></div><div><h2>How the workflow works</h2><p>${escapeHtml(longForm.workflow)}</p></div><div><h2>Input, output and source quality</h2><p>${escapeHtml(longForm.inputs)}</p></div></section>
    <section class="mt-16 grid grid-cols-1 md:grid-cols-2 gap-6"><article class="bg-surface-low rounded-xl border border-outline-variant/20 p-6"><h2 class="text-2xl font-bold text-white">${isSpanish ? 'Cuándo usar esta herramienta' : 'When to use this tool'}</h2><ul>${tool.useCases.map(item => `<li>${escapeHtml(item)}</li>`).join('')}</ul></article><article class="bg-surface-low rounded-xl border border-outline-variant/20 p-6"><h2 class="text-2xl font-bold text-white">${isSpanish ? 'Cómo funciona' : 'How it works'}</h2><ol>${steps.map(step => `<li><strong>${escapeHtml(step.name)}</strong> — ${escapeHtml(step.text)}</li>`).join('')}</ol></article></section>
    <section class="mt-16 grid grid-cols-1 md:grid-cols-2 gap-6"><article class="bg-surface-low rounded-xl border border-outline-variant/20 p-6"><h2>When this workflow fits</h2><p>${escapeHtml(longForm.fit)}</p></article><article class="bg-surface-low rounded-xl border border-outline-variant/20 p-6"><h2>Limits and responsible use</h2><p>${escapeHtml(longForm.limits)}</p></article></section>
    <section class="mt-16 grid grid-cols-1 md:grid-cols-2 gap-6"><article class="bg-primary/5 rounded-xl border border-primary/25 p-6"><h2>Credits and delivery</h2><p>${escapeHtml(longForm.cost)}</p></article><article class="bg-surface-low rounded-xl border border-outline-variant/20 p-6"><h2>A practical quality review</h2><p>${escapeHtml(longForm.review)}</p></article></section>
    <section class="mt-16 max-w-4xl" id="faq"><h2 class="text-3xl font-bold text-white">${isSpanish ? 'Preguntas frecuentes' : 'Frequently asked questions'}</h2><div class="mt-5">${faqs}</div></section>
    <section class="mt-16 border-t border-outline-variant/20 pt-8"><h2 class="text-xl font-bold text-white">${isSpanish ? 'Herramientas relacionadas' : 'Related tools'}</h2><p class="mt-4 text-primary">${related}</p>${profileHas('blog') ? `<p class="mt-6"><a href="/blog/dlss-5-online-image-upscaler-guide">${isSpanish ? 'Leer la guía de mejora de imágenes (inglés) →' : 'Read the online image enhancement guide →'}</a></p>` : ''}<p class="mt-6"><a href="/dlss-checker">${evidenceLabel}</a></p></section>
  </main>`;
  return withRoot(withHead(TEMPLATE, {
    title: tool.title,
    description: tool.description,
    canonicalPath: tool.path,
    language: tool.language,
    image: tool.demo?.social ?? tool.demo?.after ?? '/examples/sample1-photo.webp',
    keywords: tool.keywords,
    structuredData: schema,
    alternates: toolAlternates(tool),
  }), tool.path === '/virtual-try-on' ? root.replace('</main>', renderToStaticMarkup(createElement(SynthesisSafetyNotice)) + renderToStaticMarkup(createElement(LiveTryOnTeaser)) + '</main>') : root);
}

function renderUseCaseLanding(item: UseCase): string {
  const related = item.related.map(relatedItem => `<a href="${relatedItem.path}">${escapeHtml(relatedItem.label)}</a>`).join(' · ');
  const faqs = item.faqs.map(faq => `<details><summary>${escapeHtml(faq.question)}</summary><p>${escapeHtml(faq.answer)}</p></details>`).join('');
  const root = `<main class="pt-28 pb-24 px-6 max-w-[1200px] mx-auto">
    <nav class="mb-8 text-sm text-zinc-500"><a href="/">DLSS5NVIDIA</a> <span aria-hidden="true">/</span> <span>${escapeHtml(item.heading)}</span></nav>
    <section class="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
      <div><p class="text-primary uppercase tracking-widest text-xs">${escapeHtml(item.eyebrow)}</p><h1 class="text-4xl md:text-5xl font-bold text-white mt-4">${escapeHtml(item.heading)}</h1><p class="text-lg text-zinc-300 leading-relaxed mt-5">${escapeHtml(item.intro)}</p><aside class="mt-6 rounded-xl border border-primary/25 bg-primary/5 p-5"><p class="text-xs uppercase tracking-widest text-primary mb-2">Quick answer</p><p class="text-sm leading-relaxed text-zinc-200">${escapeHtml(item.tldr)}</p></aside><p class="mt-6"><a href="/dashboard?tool=${item.dashboardTool}" class="inline-block bg-primary text-black px-6 py-3 rounded-lg font-bold">Try this workflow →</a></p><p class="text-xs text-zinc-500 mt-4">JPG, PNG and WebP · sign in before processing · 1 credit per task</p></div>
      <figure class="rounded-xl overflow-hidden border border-outline-variant/20 bg-surface-low p-2"><img src="${escapeHtml(item.after)}" alt="${escapeHtml(item.imageAlt)}" width="1200" height="800" fetchpriority="high" class="w-full rounded-lg" /><img src="${escapeHtml(item.before)}" alt="${escapeHtml(item.beforeLabel)}" width="1200" height="800" class="w-full rounded-lg" loading="lazy" /><figcaption class="p-3 text-xs text-zinc-400">${escapeHtml(item.caption)}</figcaption></figure>
    </section>
    <section class="mt-16 grid grid-cols-1 md:grid-cols-2 gap-6"><article class="bg-surface-low rounded-xl border border-outline-variant/20 p-6"><h2 class="text-2xl font-bold text-white">When this workflow helps</h2><ul>${item.useCases.map(useCase => `<li>${escapeHtml(useCase)}</li>`).join('')}</ul><p class="mt-5 text-sm leading-relaxed text-zinc-400">The result is an AI reconstruction. Keep the original file and inspect information-sensitive details before using the image commercially.</p></article><article class="bg-surface-low rounded-xl border border-outline-variant/20 p-6"><h2 class="text-2xl font-bold text-white">How to use it</h2><ol>${item.steps.map(step => `<li><strong>${escapeHtml(step.name)}</strong> — ${escapeHtml(step.text)}</li>`).join('')}</ol></article></section>
    <section class="mt-16 max-w-4xl" id="faq"><h2 class="text-3xl font-bold text-white">Frequently asked questions</h2><div class="mt-5">${faqs}</div></section>
    <section class="mt-16 border-t border-outline-variant/20 pt-8"><h2 class="text-xl font-bold text-white">Use the underlying tool</h2><p class="mt-4 text-primary">${related}</p><p class="mt-6"><a href="/blog/dlss-5-online-image-upscaler-guide">Read the image enhancement guide →</a></p></section>
  </main>`;
  return withRoot(withHead(TEMPLATE, {
    title: item.title,
    description: item.description,
    canonicalPath: item.path,
    language: 'en-US',
    image: item.after,
    keywords: item.keywords,
    structuredData: useCaseSchema(item),
  }), root);
}

function renderGameStyleLanding(): string {
  const cards = GAME_STYLE_LANDING.cases.map((item, index) => `<article class="rounded-xl border border-outline-variant/20 bg-surface-low overflow-hidden"><figure><img src="${escapeHtml(item.after)}" alt="${escapeHtml(`${item.title} style reference`)}" width="768" height="512" ${index < 2 ? 'fetchpriority="high"' : 'loading="lazy"'} class="w-full aspect-[3/2] object-cover" /><img src="${escapeHtml(item.before)}" alt="${escapeHtml(`${item.title} base frame`)}" width="768" height="512" loading="lazy" class="w-full aspect-[3/2] object-cover" /><figcaption class="p-3 text-xs text-zinc-400">Base frame → style reference</figcaption></figure><div class="p-4"><p class="text-[10px] text-primary uppercase tracking-widest">${escapeHtml(item.style)}</p><h2 class="mt-2 text-base font-bold text-white">${escapeHtml(item.title)}</h2><p class="mt-2 text-xs leading-relaxed text-zinc-400">${escapeHtml(item.description)}</p><details class="mt-3 text-xs text-zinc-400"><summary class="cursor-pointer text-primary">View conversion prompt</summary><p class="mt-2 leading-relaxed">${escapeHtml(item.prompt)}</p></details></div></article>`).join('');
  const longForm = `<section class="mt-16 max-w-4xl space-y-7"><div><h2 class="text-2xl font-bold text-white">What game character style conversion means</h2><p class="mt-3 text-sm leading-relaxed text-zinc-300">${escapeHtml(GAME_STYLE_LONG_FORM.definition)}</p></div><div><h2 class="text-2xl font-bold text-white">Lock the identity before changing the style</h2><p class="mt-3 text-sm leading-relaxed text-zinc-300">${escapeHtml(GAME_STYLE_LONG_FORM.invariants)}</p></div><div><h2 class="text-2xl font-bold text-white">Change visual variables deliberately</h2><p class="mt-3 text-sm leading-relaxed text-zinc-300">${escapeHtml(GAME_STYLE_LONG_FORM.variables)}</p></div><div><h2 class="text-2xl font-bold text-white">How to review a conversion</h2><p class="mt-3 text-sm leading-relaxed text-zinc-300">${escapeHtml(GAME_STYLE_LONG_FORM.review)}</p></div></section>`;
  const root = `<main class="pt-28 pb-24 px-6 max-w-[1280px] mx-auto"><nav class="mb-8 text-sm text-zinc-500"><a href="/">DLSS5NVIDIA</a> <span aria-hidden="true">/</span> <span>${escapeHtml(GAME_STYLE_LANDING.heading)}</span></nav><header class="max-w-4xl"><p class="text-primary uppercase tracking-widest text-xs">Game character style conversion</p><h1 class="text-4xl md:text-6xl font-bold text-white mt-4">${escapeHtml(GAME_STYLE_LANDING.heading)}</h1><p class="text-lg leading-relaxed text-zinc-300 mt-6">${escapeHtml(GAME_STYLE_LANDING.intro)}</p><aside class="mt-6 rounded-xl border border-primary/25 bg-primary/5 p-5 text-sm leading-relaxed text-zinc-200"><strong class="text-primary">Asset note: </strong>These 20 pairs are original visual references for evaluating a conversion brief. They are not NVIDIA DLSS 5 captures and do not claim a DLSS 5 runtime integration.</aside><p class="mt-7"><a class="inline-block bg-primary text-black px-6 py-3 rounded-lg font-bold" href="/dashboard?tool=game-character-style&amp;sample=characterStyle">Try your own character frame →</a> <a class="inline-block ml-3 text-primary" href="/video-upscaler">See the video enhancement workflow →</a></p><p class="mt-4 text-xs leading-relaxed text-zinc-500">One cyberpunk direction runs as a free cached example — no account needed.</p></header>${longForm}<section class="mt-16" aria-labelledby="case-gallery-heading"><h2 id="case-gallery-heading" class="text-3xl font-bold text-white">Drag to compare: base frame → style reference</h2><p class="mt-3 text-sm text-zinc-500">Check faces, hands, gear edges and cloth folds first.</p><div class="mt-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">${cards}</div></section><section class="mt-20 grid grid-cols-1 md:grid-cols-3 gap-6"><article class="rounded-xl border border-outline-variant/20 bg-surface-low p-6"><h2 class="text-lg font-bold text-white">01 · Lock the character</h2><p class="mt-3 text-sm leading-relaxed text-zinc-400">State that silhouette, costume, pose, camera and identity must stay stable.</p></article><article class="rounded-xl border border-outline-variant/20 bg-surface-low p-6"><h2 class="text-lg font-bold text-white">02 · Change the style</h2><p class="mt-3 text-sm leading-relaxed text-zinc-400">Use lighting, materials, color grade, environment and render direction as the variables.</p></article><article class="rounded-xl border border-outline-variant/20 bg-surface-low p-6"><h2 class="text-lg font-bold text-white">03 · Review the result</h2><p class="mt-3 text-sm leading-relaxed text-zinc-400">Compare the face, hands, gear edges and temporal consistency at 100%.</p></article></section></main>`;
  return withRoot(withHead(TEMPLATE, {
    title: GAME_STYLE_LANDING.title,
    description: GAME_STYLE_LANDING.description,
    canonicalPath: GAME_STYLE_LANDING.path,
    language: 'en-US',
    image: '/examples/generated/game-cyber-1-after.jpg',
    keywords: [...GAME_STYLE_LANDING.keywords],
    structuredData: gameStyleLandingSchema(BASE_URL),
  }), root);
}

function renderVideoLanding(): string {
  const demos = VIDEO_LANDING.demos.map((demo) => `<figure class="rounded-2xl border border-primary/25 bg-surface-low overflow-hidden"><video class="w-full aspect-video object-cover bg-black" controls muted playsinline preload="metadata" poster="${escapeHtml(demo.poster)}" aria-label="${escapeHtml(demo.alt)}"><source src="${escapeHtml(demo.src)}" type="video/mp4" />Your browser does not support this video.</video><figcaption class="p-5"><h2 class="text-lg font-bold text-white">${escapeHtml(demo.name)}</h2><p class="mt-2 text-sm leading-relaxed text-zinc-400">${escapeHtml(demo.description)}</p></figcaption></figure>`).join('');
  const steps = [['01', 'Generate a preview', 'Use 480p or 720p to iterate on prompt, camera movement, references and timing before paying for a final finish.'], ['02', 'Inspect key frames', 'Check faces, hands, typography, thin geometry, fast motion and temporal consistency at 100%.'], ['03', 'Finish the approved shot', 'Run the selected video super-resolution pass for 1080p or 4K delivery, then keep the original beside the AI-enhanced result.']].map(([number, title, text]) => `<li class="rounded-xl border border-outline-variant/20 bg-surface-low p-6"><span class="text-primary font-mono text-sm">${number}</span><h2 class="mt-4 text-xl font-bold text-white">${title}</h2><p class="mt-3 text-sm leading-relaxed text-zinc-400">${text}</p></li>`).join('');
  const faqs = VIDEO_LANDING.faqs.map((faq) => `<article><h3>${escapeHtml(faq.question)}</h3><details><summary>Read the answer</summary><p>${escapeHtml(faq.answer)}</p></details></article>`).join('');
  const longForm = `<section class="mt-16 max-w-4xl space-y-7"><div><h2 class="text-2xl font-bold text-white">What AI video upscaling changes</h2><p>${escapeHtml(VIDEO_LONG_FORM.definition)}</p></div><div><h2 class="text-2xl font-bold text-white">Why preview resolution comes first</h2><p>${escapeHtml(VIDEO_LONG_FORM.preview)}</p></div><div><h2 class="text-2xl font-bold text-white">Review time, not only one frame</h2><p>${escapeHtml(VIDEO_LONG_FORM.checks)}</p></div><div><h2 class="text-2xl font-bold text-white">Document the final delivery</h2><p>${escapeHtml(VIDEO_LONG_FORM.delivery)}</p></div><div><h2 class="text-2xl font-bold text-white">Test the hardest scene</h2><p>${escapeHtml(VIDEO_LONG_FORM.sceneNotes)}</p></div><div><h2 class="text-2xl font-bold text-white">Compare the whole cost</h2><p>${escapeHtml(VIDEO_LONG_FORM.costNotes)}</p></div><div><h2 class="text-2xl font-bold text-white">Keep the handoff reproducible</h2><p>${escapeHtml(VIDEO_LONG_FORM.handoff)}</p></div><div><h2 class="text-2xl font-bold text-white">Use a final review checklist</h2><p>${escapeHtml(VIDEO_LONG_FORM.checklist)}</p></div></section>`;
  const root = `<main class="pt-28 pb-24 px-6 max-w-[1200px] mx-auto"><nav class="mb-8 text-sm text-zinc-500"><a href="/">DLSS5NVIDIA</a> <span aria-hidden="true">/</span> <span>${escapeHtml(VIDEO_LANDING.heading)}</span></nav><header class="max-w-4xl"><p class="text-primary uppercase tracking-widest text-xs">Video super-resolution workflow</p><h1 class="text-4xl md:text-6xl font-bold text-white mt-4">${escapeHtml(VIDEO_LANDING.heading)}</h1><p class="text-lg leading-relaxed text-zinc-300 mt-6">${escapeHtml(VIDEO_LANDING.intro)}</p><p class="mt-7"><a class="inline-block bg-primary text-black px-6 py-3 rounded-lg font-bold" href="/dashboard?tool=enhance">Try a representative frame →</a> <a class="inline-block ml-3 text-primary" href="/blog/seedance-2-5-video-super-resolution-cost-guide-2026">Read the Seedance 2.5 cost guide →</a></p><p class="mt-4 text-xs leading-relaxed text-zinc-500">The current public workspace processes still image frames. These clips are original silent reference demos for the planned video provider workflow.</p>${renderToStaticMarkup(createElement(MemoryRouter, null, createElement(VideoStudioNotice, { locale: 'en' })))}${renderToStaticMarkup(createElement(MemoryRouter, null, createElement(VideoUpscaleLabLink, { locale: 'en' })))}</header>${longForm}<section class="mt-16" aria-labelledby="video-demos-heading"><p class="text-xs uppercase tracking-widest text-primary">Original reference demos</p><h2 id="video-demos-heading" class="mt-2 text-3xl font-bold text-white">See the transition before you commit to a workflow</h2><div class="mt-7 grid grid-cols-1 lg:grid-cols-2 gap-6">${demos}</div></section><section class="mt-20" aria-labelledby="workflow-heading"><h2 id="workflow-heading" class="text-3xl font-bold text-white">A practical 3-step video enhancement workflow</h2><ol class="mt-7 grid grid-cols-1 md:grid-cols-3 gap-6">${steps}</ol></section><section class="mt-16 max-w-4xl" id="faq"><h2 class="text-3xl font-bold text-white">Frequently asked questions</h2><div class="mt-5">${faqs}</div></section><section class="mt-16 border-t border-outline-variant/20 pt-8"><h2 class="text-xl font-bold text-white">Continue with related workflows</h2><p class="mt-4"><a href="/game-character-style">20 game character cases</a> · <a href="/image-quality-enhancer">Image quality enhancer</a> · <a href="/comparisons">AI tools compared</a></p></section></main>`;
  return withRoot(withHead(TEMPLATE, {
    title: VIDEO_LANDING.title,
    description: VIDEO_LANDING.description,
    canonicalPath: VIDEO_LANDING.path,
    language: 'en-US',
    image: VIDEO_LANDING.demos[0].poster,
    keywords: [...VIDEO_LANDING.keywords],
    structuredData: videoLandingSchema(BASE_URL),
  }), root);
}

function renderBeforeAfter(locale: 'en' | 'zh' = 'en'): string {
  const isZh = locale === 'zh';
  const copy = isZh ? BEFORE_AFTER_COPY.zh : BEFORE_AFTER_COPY.en;
  const canonicalPath = isZh ? '/zh/before-after' : '/before-after';
  const toolPath = (item: typeof BEFORE_AFTER_CASES[number]) => item.category === 'game-frames' ? '/game-character-style' : item.category === 'object-cutout' ? (item.id.startsWith('creative') ? '/image-quality-enhancer' : '/erase-object') : item.outputType === 'upscale' ? '/image-upscaler' : item.outputType === 'same-size' ? '/portrait-retouch' : '/image-quality-enhancer';
  const toolLabel = (item: typeof BEFORE_AFTER_CASES[number]) => item.category === 'game-frames' ? (isZh ? '打开人物风格工具' : 'Open character-style tool') : item.category === 'object-cutout' && !item.id.startsWith('creative') ? (isZh ? '打开擦除工具' : 'Open object eraser') : item.outputType === 'upscale' ? (isZh ? '打开图片放大器' : 'Open image upscaler') : item.outputType === 'same-size' ? (isZh ? '打开人像修复工具' : 'Open portrait retouch tool') : (isZh ? '打开视觉增强器' : 'Open visual enhancer');
  const workflow = (item: typeof BEFORE_AFTER_CASES[number]) => workflowLabel(item, isZh);
  const pair = (item: typeof BEFORE_AFTER_CASES[number]) => `<article id="${escapeHtml(item.id)}" data-case="${escapeHtml(item.id)}" data-category="${escapeHtml(item.category)}" class="rounded-2xl border border-outline-variant/20 bg-surface-low overflow-hidden"><div class="grid grid-cols-1 sm:grid-cols-2 gap-px bg-outline-variant/20"><figure class="bg-black"><img src="${escapeHtml(item.before)}" alt="${escapeHtml(`${isZh ? item.titleZh : item.title} — ${item.beforeLabel}`)}" width="1200" height="800" loading="lazy" class="w-full aspect-[${item.aspectRatio}] object-contain" /><figcaption class="p-3 text-xs text-zinc-400">${escapeHtml(item.beforeLabel)} · ${escapeHtml(item.beforeSize)}</figcaption></figure><figure class="bg-black"><img src="${escapeHtml(item.after)}" alt="${escapeHtml(`${isZh ? item.titleZh : item.title} — ${item.afterLabel}`)}" width="1200" height="800" loading="lazy" class="w-full aspect-[${item.aspectRatio}] object-contain" /><figcaption class="p-3 text-xs text-zinc-400">${escapeHtml(item.afterLabel)} · ${escapeHtml(item.afterSize)}</figcaption></figure></div><div class="p-5"><p class="text-[10px] text-primary uppercase tracking-widest">${escapeHtml(isZh ? item.categoryZh : item.category)} · ${escapeHtml(workflow(item))}</p><h3 class="mt-2 text-xl font-bold text-white">${escapeHtml(isZh ? item.titleZh : item.title)}</h3><p class="mt-3 text-sm leading-relaxed text-zinc-300">${escapeHtml(isZh ? item.descriptionZh : item.description)}</p>${item.extraInput ? `<p class="mt-3 text-xs text-zinc-400">${isZh ? '第二张参考：' : 'Second reference: '}<code>${escapeHtml(item.extraInput)}</code></p>` : ''}<p class="mt-3 text-xs leading-relaxed text-zinc-500"><strong class="text-zinc-300">${isZh ? '记录：' : 'Record: '}</strong>${escapeHtml(isZh ? item.recordZh : item.record)}</p><p class="mt-3 text-xs leading-relaxed text-zinc-500"><strong class="text-zinc-300">${isZh ? '边界：' : 'Limit: '}</strong>${escapeHtml(isZh ? item.limitZh : item.limit)}</p><details class="mt-4 text-xs text-zinc-400"><summary class="cursor-pointer text-primary">${isZh ? '查看提示词' : 'View prompt'}</summary><p class="mt-2 leading-relaxed">${escapeHtml(item.prompt)}</p></details><a class="mt-4 inline-flex text-xs font-semibold text-primary" href="${toolPath(item)}">${toolLabel(item)} →</a></div></article>`;
  const cards = BEFORE_AFTER_CASES.map(pair).join('');
  const caseTable = `<section class="mt-20" aria-labelledby="case-table-heading"><h2 id="case-table-heading" class="text-3xl font-bold text-white">${isZh ? '案例总表' : 'Case index'}</h2><p class="mt-3 text-zinc-400">${isZh ? '按类别、尺寸和记录状态浏览全部案例。' : 'Browse every case by category, dimensions and record status.'}</p><div class="mt-6 overflow-x-auto rounded-2xl border border-outline-variant/20"><table data-case-table class="w-full min-w-[860px] text-left text-sm"><thead class="bg-surface-low"><tr><th class="p-3">${isZh ? '类别' : 'Category'}</th><th class="p-3">${isZh ? '案例' : 'Case'}</th><th class="p-3">${isZh ? '输入' : 'Input'}</th><th class="p-3">${isZh ? '输出' : 'Output'}</th><th class="p-3">${isZh ? '工作类型' : 'Workflow'}</th><th class="p-3">${isZh ? '记录' : 'Record'}</th></tr></thead><tbody>${BEFORE_AFTER_CASES.map((item) => `<tr class="border-t border-outline-variant/15"><td class="p-3 text-primary">${escapeHtml(isZh ? item.categoryZh : item.category)}</td><td class="p-3 text-white"><a href="#${escapeHtml(item.id)}">${escapeHtml(isZh ? item.titleZh : item.title)}</a></td><td class="p-3 text-zinc-300">${escapeHtml(item.beforeSize)}</td><td class="p-3 text-zinc-300">${escapeHtml(item.afterSize)}</td><td class="p-3 text-zinc-300">${escapeHtml(workflow(item))}</td><td class="p-3 text-zinc-400">${escapeHtml(recordSummary(isZh ? item.recordZh : item.record, isZh))}</td></tr>`).join('')}</tbody></table></div></section>`;
  const faq = BEFORE_AFTER_FAQ.map((item) => `<article><h3 class="text-base font-semibold text-white">${escapeHtml(item.question)}</h3><p class="mt-2 text-sm leading-relaxed text-zinc-400">${escapeHtml(item.answer)}</p></article>`).join('');
  const videos = [
    { src: '/examples/dlss5-upscale-before-after-demo.mp4', poster: '/examples/generated/architecture-1-after.jpg', name: isZh ? '低分辨率输入到放大参考输出' : 'Low-resolution input to an upscale reference', conclusion: isZh ? '文字结论：这段原创参考展示输入到输出的过渡，不是模型速度或质量基准。' : 'Text conclusion: this original reference shows a source-to-output transition; it is not a model speed or quality benchmark.' },
    { src: '/examples/dlss5-game-style-transition.mp4', poster: '/examples/generated/game-cyber-1-after.jpg', name: isZh ? '游戏人物风格转换参考' : 'Game character style conversion reference', conclusion: isZh ? '文字结论：角色身份、姿态与轮廓是检查锚点；这是独立风格参考，不是 NVIDIA 运行时画面。' : 'Text conclusion: identity, pose and silhouette are the review anchors; this is an independent style reference, not NVIDIA runtime footage.' },
  ].map((video) => `<figure class="rounded-2xl border border-primary/25 bg-surface-low overflow-hidden"><video class="w-full aspect-video object-cover bg-black" controls muted loop playsinline preload="metadata" poster="${video.poster}" aria-label="${escapeHtml(video.name)}"><source src="${video.src}" type="video/mp4" /></video><figcaption class="p-5"><h3 class="text-lg font-bold text-white">${escapeHtml(video.name)}</h3><p class="mt-2 text-sm leading-relaxed text-zinc-400">${escapeHtml(video.conclusion)}</p></figcaption></figure>`).join('');
  const root = `<main class="pt-28 pb-24 px-6 max-w-[1280px] mx-auto"><nav class="mb-8 text-sm text-zinc-500"><a href="/">DLSS5NVIDIA</a> <span aria-hidden="true">/</span> <span>${isZh ? '前后对比' : 'Before and after'}</span></nav><header class="max-w-4xl"><p class="text-primary uppercase tracking-[0.2em] text-xs">${isZh ? '独立视觉参考 · 复审 2026-10-13' : 'Independent visual references · reviewed 2026-10-13'}</p><h1 class="text-4xl md:text-6xl font-bold text-white mt-4">${escapeHtml(copy.heading)}</h1><p class="text-lg leading-relaxed text-zinc-300 mt-6">${escapeHtml(copy.answer)}</p><p class="mt-7"><a class="inline-block bg-primary text-black px-6 py-3 rounded-lg font-bold" href="/image-quality-enhancer">${isZh ? '免费试用视觉增强器' : 'Try the free visual enhancer'}</a> <a class="inline-block ml-3 text-primary" href="/download">${isZh ? '了解 Studio 下载申请' : 'See Studio download details'}</a></p></header><section class="mt-16" aria-labelledby="gallery-heading"><h2 id="gallery-heading" class="text-3xl font-bold text-white">${isZh ? '前后对比案例' : 'Before-and-after reference cases'}</h2><p class="mt-3 text-zinc-400 leading-relaxed">${isZh ? '每组都保留输入、输出、尺寸、记录和边界；它们是独立参考，不是 NVIDIA 截图。' : 'Every card keeps the input, output, dimensions, record and limit visible; these are independent references, not NVIDIA screenshots.'}</p><div class="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-5">${cards}</div></section>${caseTable}<section class="mt-20 rounded-2xl border border-primary/20 bg-primary/[0.04] p-6"><h2 class="text-2xl font-bold text-white">${isZh ? '方法与复现' : 'Method and reproduction'}</h2><p class="mt-4 text-sm leading-relaxed text-zinc-300">${isZh ? '输入来自我们自己的图像管线上传。复现时记录原始输入、输出尺寸、模型或预设、硬件、驱动、日期和耗时；不要把这些案例当作 NVIDIA 运行时截图、游戏帧或跨卡对比。' : 'Inputs come from uploads to our own image pipeline. For a reproduction, record the original input, output size, model or preset, hardware, driver, date and elapsed time; these are not NVIDIA runtime screenshots, game frames or cross-GPU comparisons.'}</p><p class="mt-4"><a class="text-primary" href="${isZh ? '/zh/benchmark' : '/benchmark'}">${isZh ? '打开基准证据中心 →' : 'Open the benchmark evidence center →'}</a> · <a class="text-primary" href="/game-character-style">${isZh ? '查看 20 组人物风格案例 →' : 'See 20 character-style cases →'}</a></p></section><section class="mt-20" aria-labelledby="video-heading"><h2 id="video-heading" class="text-3xl font-bold text-white">${isZh ? '六秒视频参考' : 'Six-second video references'}</h2><p class="mt-3 text-zinc-400">${isZh ? '视频循环播放并提供文字结论，无法播放视频的读者也能理解页面。' : 'The clips loop and carry a text conclusion so the page remains understandable without playback.'}</p><div class="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">${videos}</div><div class="mt-6 max-w-3xl rounded-xl border border-outline-variant/20 bg-surface-low p-5"><p class="text-sm leading-relaxed text-zinc-300">${isZh ? '我们公开的唯一视频类实测记录：3 秒 720p 片段（36 帧）在 RTX 4090 参考机、驱动 591.86 上批处理用时 87.4 秒（2.43 秒/帧）。这是本机批处理耗时，不是实时性能，也不是上面两段演示视频的渲染耗时——它们只是过渡参考。' : 'Our only published video-pipeline measurement: a three-second 720p clip (36 frames) took 87.4 seconds of batch time on an RTX 4090 reference machine with driver 591.86 — 2.43 seconds per frame. That is local batch time, not real-time performance, and not the render time of the two clips above, which are transition references only.'}</p><p class="mt-3 text-xs"><a class="text-primary" href="${isZh ? '/zh/benchmark' : '/benchmark'}">${isZh ? '实测方法与边界见基准证据中心 →' : 'Measurement method and limits: open the benchmark evidence center →'}</a></p></div></section><section class="mt-20 rounded-2xl border border-amber-500/25 bg-amber-500/[0.06] p-6"><h2 class="text-2xl font-bold text-white">${isZh ? '诚实边界' : 'Honest limits'}</h2><p class="mt-4 text-sm leading-relaxed text-zinc-300">${isZh ? '极低分辨率、重压缩、小字、多人脸和运动模糊都可能让结果失真。放大是估计，不是事实恢复；发布前请按 100% 检查并保留原文件。' : 'Very small sources, heavy compression, tiny text, multiple faces and motion blur can make results unreliable. Enlargement is an estimate, not factual recovery; inspect at 100% and keep the original before publishing.'}</p></section><section class="mt-20" id="faq"><h2 class="text-3xl font-bold text-white">${isZh ? '常见问题' : 'Frequently asked questions'}</h2><div class="mt-6 grid gap-5">${faq}</div></section><section class="mt-20 border-t border-outline-variant/20 pt-8"><h2 class="text-xl font-bold text-white">${isZh ? '继续使用工具' : 'Continue with a real workflow'}</h2><p class="mt-4"><a href="/image-upscaler">${isZh ? '图片放大器' : 'Image upscaler'}</a> · <a href="/image-quality-enhancer">${isZh ? '视觉增强器' : 'Visual enhancer'}</a> · <a href="/game-character-style">${isZh ? '人物风格案例' : 'Game character cases'}</a> · <a href="/download">${isZh ? 'Studio 下载说明' : 'Studio download details'}</a></p></section></main>`;
  return withRoot(withHead(TEMPLATE, {
    title: copy.title,
    description: copy.description,
    canonicalPath,
    language: isZh ? 'zh-CN' : 'en-US',
    image: '/examples/case-architecture.jpg',
    keywords: isZh ? ['DLSS 5 前后对比', 'DLSS 5 图像转换', 'AI 图片放大前后', '游戏人物风格转换'] : ['dlss 5 before and after', 'dlss 5 image converter examples', 'ai upscaling before and after', 'game character style conversion', 'does upscaling change faces'],
    alternates: [
      { hrefLang: 'en', href: `${BASE_URL}/before-after` },
      { hrefLang: 'zh-CN', href: `${BASE_URL}/zh/before-after` },
      { hrefLang: 'x-default', href: `${BASE_URL}/before-after` },
    ],
    structuredData: beforeAfterSchema(BASE_URL),
  }), root);
}

function renderPassportPhoto(spec?: PhotoSpec): string {
  const specs = publishableSpecs();
  const selected = spec || specs[0];
  const selectedSlug = PASSPORT_PHOTO_SPEC_SLUGS[selected.id];
  const canonicalPath = spec ? `/tools/passport-photo/${selectedSlug}` : '/tools/passport-photo';
  const seoCopy = passportPhotoSeoCopy(spec ? selected : undefined);
  const title = seoCopy.title;
  const description = seoCopy.description;
  const links = specs.map(item => `<li><a href="/tools/passport-photo/${PASSPORT_PHOTO_SPEC_SLUGS[item.id]}">${escapeHtml(item.label)}</a> — ${item.sizeMm.width} × ${item.sizeMm.height} mm, minimum ${item.minDpi} DPI</li>`).join('');
  const facts = spec ? `<dl><dt>Printed size</dt><dd>${selected.sizeMm.width} × ${selected.sizeMm.height} mm</dd><dt>Minimum resolution</dt><dd>${selected.minDpi} DPI</dd><dt>Background</dt><dd>${escapeHtml(selected.background)}</dd><dt>Head guide</dt><dd>${selected.headHeightMm ? `${selected.headHeightMm.min}–${selected.headHeightMm.max} mm` : 'Not stated'} with ${selected.headroomMm ? `${selected.headroomMm.min}–${selected.headroomMm.max} mm` : 'no stated'} headroom</dd></dl>` : `<p>Available verified formats:</p><ul>${links}</ul>`;
  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        name: 'Free Passport Photo Maker',
        url: absoluteUrl(canonicalPath),
        applicationCategory: 'MultimediaApplication',
        operatingSystem: 'Web',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        description,
      },
      {
        '@type': 'HowTo',
        name: `How to make ${selected.label}`,
        step: [
          { '@type': 'HowToStep', name: 'Upload a photo', text: 'Choose a clear photo. It stays in your browser.' },
          { '@type': 'HowToStep', name: 'Align the guide', text: 'Adjust the crop so the head fits the published size and headroom guide.' },
          { '@type': 'HowToStep', name: 'Download a print sheet', text: 'Export the exact photo pixels or a sheet with repeated copies and cut marks.' },
        ],
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'DLSS5NVIDIA', item: absoluteUrl('/') },
          { '@type': 'ListItem', position: 2, name: 'Free Passport Photo Maker', item: absoluteUrl(canonicalPath) },
        ],
      },
    ],
  };
  const toolHref = `${canonicalPath}#tool`;
  const longForm = `<section class="mt-12 max-w-4xl space-y-7"><div><h2 class="text-2xl font-bold text-white">What a passport photo maker does</h2><p>${escapeHtml(PASSPORT_PHOTO_LONG_FORM.definition)}</p></div><div><h2 class="text-2xl font-bold text-white">A repeatable local workflow</h2><p>${escapeHtml(PASSPORT_PHOTO_LONG_FORM.workflow)}</p></div><div><h2 class="text-2xl font-bold text-white">Source quality still matters</h2><p>${escapeHtml(PASSPORT_PHOTO_LONG_FORM.quality)}</p></div><div><h2 class="text-2xl font-bold text-white">Check the receiving authority</h2><p>${escapeHtml(PASSPORT_PHOTO_LONG_FORM.verification)}</p></div><div><h2 class="text-2xl font-bold text-white">Why local processing matters</h2><p>${escapeHtml(PASSPORT_PHOTO_LONG_FORM.privacy)}</p></div><div><h2 class="text-2xl font-bold text-white">Troubleshoot before printing</h2><p>${escapeHtml(PASSPORT_PHOTO_LONG_FORM.troubleshooting)}</p></div><div><h2 class="text-2xl font-bold text-white">Know the limits</h2><p>${escapeHtml(PASSPORT_PHOTO_LONG_FORM.limitations)}</p></div><div><h2 class="text-2xl font-bold text-white">Print at the documented size</h2><p>${escapeHtml(PASSPORT_PHOTO_LONG_FORM.printNotes)}</p></div><div><h2 class="text-2xl font-bold text-white">Handle the downloaded file carefully</h2><p>${escapeHtml(PASSPORT_PHOTO_LONG_FORM.privacyNotes)}</p></div><div><h2 class="text-2xl font-bold text-white">Run the final checklist</h2><p>${escapeHtml(PASSPORT_PHOTO_LONG_FORM.checklist)}</p></div></section>`;
  const root = `<main class="pt-28 pb-24 px-6 max-w-[1100px] mx-auto"><nav class="mb-8 text-sm text-zinc-500"><a href="/">DLSS5NVIDIA</a> <span aria-hidden="true">/</span> <span>Free Passport Photo Maker</span></nav><header class="max-w-3xl"><p class="text-primary uppercase tracking-widest text-xs">Free small tool · local processing</p><h1 class="text-4xl md:text-5xl font-bold text-white mt-4">${escapeHtml(title.replace(' — Printable Passport Photo Maker', ''))}</h1><p class="text-lg leading-relaxed text-zinc-300 mt-5">${escapeHtml(description)}</p><p class="mt-6"><a class="inline-block bg-primary text-black px-6 py-3 rounded-lg font-bold" href="${toolHref}">Open the free local photo tool →</a></p></header>${longForm}<section class="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6"><article class="rounded-xl border border-outline-variant/20 bg-surface-low p-6"><h2 class="text-2xl font-bold text-white">Published specification</h2><div class="mt-5 text-sm text-zinc-300">${facts}</div></article><article class="rounded-xl border border-outline-variant/20 bg-surface-low p-6"><h2 class="text-2xl font-bold text-white">How it works</h2><ol class="mt-5 space-y-3 text-sm text-zinc-300"><li><strong>1. Upload locally.</strong> Choose a JPG, PNG or WebP; the browser reads it without sending it to our server.</li><li><strong>2. Align the guide.</strong> Position the crown and chin inside the published head-height and headroom lines.</li><li><strong>3. Export.</strong> Download an exact-size PNG or a repeated print sheet with cut marks.</li></ol></article></section><section class="mt-12 rounded-xl border border-primary/25 bg-primary/5 p-6"><h2 class="text-2xl font-bold text-white">Before submitting</h2><p class="mt-4 text-sm leading-relaxed text-zinc-300">A correctly sized file is not a guarantee of acceptance. Check the receiving authority's current photo rules, expression requirements and background guidance.</p><div class="mt-5 flex flex-wrap gap-4 text-sm">${specs.map(item => `<a class="text-primary" href="/tools/passport-photo/${PASSPORT_PHOTO_SPEC_SLUGS[item.id]}">${escapeHtml(item.label)} →</a>`).join('')}</div></section></main>`;
  return withRoot(withHead(TEMPLATE, {
    title,
    description,
    canonicalPath,
    language: 'en-US',
    keywords: ['free passport photo online', 'free passport photo maker', '3x4 photo online free', '35x45 passport photo free', 'printable ID photo'],
    structuredData,
  }), root);
}

/**
 * `/docs` is the integration page, and its static HTML comes from the same catalog the React page and
 * the JSON files are generated from (`src/config/apiCatalog.ts`). A crawler therefore reads the real
 * model ids, parameters and refusals — where the page used to be a placeholder whose copy named a
 * host and a model the service has never served.
 *
 * The prose stays short on purpose: the tables are the data, and the JSON files carry the same facts
 * in a form a generator prefers anyway.
 */
function renderApiCatalog(): string {
  const root = renderToStaticMarkup(createElement(MemoryRouter, null, createElement(DocsContent)));
  return withRoot(withHead(TEMPLATE, { title: DOCS_TITLE, description: DOCS_DESCRIPTION, canonicalPath: '/docs', language: 'en-US', structuredData: { '@context': 'https://schema.org', '@type': 'TechArticle', headline: 'Website model and workflow reference', description: DOCS_DESCRIPTION, dateModified: '2026-11-21' } }), root);
}

/**
 * Only the sections this deployment serves are written out: prerendering a page that only redirects
 * home would hand a crawler an indexable dead end.
 */
if (profileHas('blog')) {
  for (const locale of [undefined, 'en', 'zh'] as const) {
    // The English index is the unprefixed x-default route. `/en/blog` is a legacy duplicate
    // redirected at the edge and must not get a second static document.
    if (locale !== 'en') writeRoute(`${locale ? `/${locale}` : ''}/blog`, renderBlogIndex(locale));
    for (const article of ARTICLES) {
      const route = articlePath(article.slug, locale);
      // These English articles are served once at /blog/<slug>; /en/blog/<slug> is a 301.
      if (locale === 'en' && route === articlePath(article.slug)) continue;
      writeRoute(route, renderArticle(article, locale).html);
    }
  }
}
if (profileHas('podcast')) {
  writeRoute('/podcast', renderPodcastIndex());
  for (const episode of PODCAST_EPISODES) writeRoute(`/podcast/${episode.slug}`, renderPodcastEpisode(episode));
}
if (profileHas('models')) writeRoute('/models', renderPublicGuide({
  path: '/models',
  title: 'AI Upscaling Models | DLSS 5 Neural Super Resolution',
  description: 'Compare AI image upscaling and neural super resolution models for portraits, cinematic art, documents, and high speed enhancement.',
  heading: 'AI Upscaling Models',
  lead: 'Compare neural super-resolution workflows for portraits, cinematic art, documents and fast image enhancement.',
  keywords: ['ai upscaling models', 'neural super resolution', 'dlss model comparison', 'image enhancement model', '4k upscaling model'],
  links: [{ label: 'AI Image Upscaler', path: '/image-upscaler' }, { label: 'Image Quality Enhancer', path: '/image-quality-enhancer' }, { label: 'API documentation', path: '/docs' }, { label: 'GPU evidence checker', path: '/dlss-checker' }],
}));
if (profileHas('about')) writeRoute('/about', renderPublicGuide({
  path: '/about',
  title: 'NVIDIA DLSS 5 — Neural Rendering Technology & Tensor Core Guide',
  description: 'Complete guide to NVIDIA DLSS 5 neural rendering. Learn how DLSS 5 uses Tensor Cores for AI upscaling, supported RTX GPUs, and how it differs from DLSS 4 and FSR 4.',
  heading: 'NVIDIA DLSS 5 — Neural Rendering Explained',
  lead: 'A source-aware technical guide to neural rendering, Tensor Core acceleration, version differences and the limits of an independent DLSS-style image tool.',
  keywords: ['NVIDIA DLSS 5', 'DLSS 5 neural rendering', 'Tensor Core upscaling', 'DLSS 5 vs DLSS 4', 'DLSS 5 vs FSR 4'],
  links: [{ label: 'DLSS 5 latest news', path: '/blog/dlss-5-latest-news-september-2026' }, { label: 'DLSS 5 technical guide', path: '/blog/what-is-dlss-5-neural-rendering-guide' }, { label: 'AI image tools compared', path: '/comparisons' }],
}));
const studioStatic = STUDIO_COPY['en-US'];
const studioStaticCases = [
  { id: 'night', image: 'studio-overview.jpg', extra: 'studio-night-lens.jpg', extraAlt: studioStatic['shots.nightLens.alt'] },
  { id: 'photo', image: 'studio-photo-restore.jpg' },
  { id: 'video', image: 'studio-video-compare.jpg', extra: 'studio-queue.jpg', extraAlt: studioStatic['showcase.video.queueAlt'] },
] as const;
const studioStaticShowcase = `<section id="showcase" class="mt-12"><h2 class="text-2xl font-bold text-white">${escapeHtml(studioStatic['showcase.title'])}</h2><p class="mt-4 text-zinc-300 leading-relaxed">${studioStatic['showcase.intro']}</p>${studioStaticCases.map((item) => `<article class="mt-8 rounded-xl border border-outline-variant/20 bg-surface-low overflow-hidden"><img src="/studio/${item.image}" width="1440" height="778" loading="lazy" alt="${escapeHtml(studioStatic[`showcase.${item.id}.alt`])}" class="w-full" />${'extra' in item ? `<img src="/studio/${item.extra}" width="1440" height="778" loading="lazy" alt="${escapeHtml(item.extraAlt)}" class="w-full" />` : ''}<div class="p-5"><h3 class="text-xl font-bold text-white">${escapeHtml(studioStatic[`showcase.${item.id}.title`])}</h3><p class="mt-2 text-zinc-300 leading-relaxed">${studioStatic[`showcase.${item.id}.body`]}</p></div></article>`).join('')}<figure class="mt-8"><img src="/studio/studio-diff.jpg" width="1440" height="778" loading="lazy" alt="${escapeHtml(studioStatic['shots.diff.alt'])}" class="w-full rounded-xl" /><figcaption class="mt-2 text-sm text-zinc-400">${escapeHtml(studioStatic['shots.diff.cap'])}</figcaption></figure></section>`;
const studioStaticAtAGlance = '<section class="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-3" aria-label="At a glance"><article class="rounded-xl border border-outline-variant/20 bg-surface-low px-4 py-4"><p class="text-[11px] uppercase tracking-widest text-zinc-500">What it does</p><p class="mt-2 text-sm leading-relaxed text-zinc-200">A local Windows interface for batch image and video processing through the Visual Enhancer release.</p></article><article class="rounded-xl border border-outline-variant/20 bg-surface-low px-4 py-4"><p class="text-[11px] uppercase tracking-widest text-zinc-500">What you get</p><p class="mt-2 text-sm leading-relaxed text-zinc-200">Wipe comparison, measured queue results and downloadable files that stay on your machine.</p></article><article class="rounded-xl border border-outline-variant/20 bg-surface-low px-4 py-4"><p class="text-[11px] uppercase tracking-widest text-zinc-500">Limit</p><p class="mt-2 text-sm leading-relaxed text-zinc-200">RTX hardware and the NVIDIA release package are required; Live is an enhanced preview, not real-time video.</p></article></section>';
const studioStaticAndroid = '<section class="mt-12 max-w-4xl"><h2 class="text-2xl font-bold text-white">Looking for a DLSS 5 Android download?</h2><p class="mt-4 text-zinc-300 leading-relaxed">There is no standalone Android APK for DLSS 5. Use the browser-based online converter on a phone or desktop; DLSS5 Studio is a separate Windows RTX tool available by request.</p></section>';
const studioStaticVideo = '<section class="mt-12" aria-labelledby="studio-reference-video-heading"><h2 id="studio-reference-video-heading" class="text-2xl font-bold text-white">Before-and-after reference videos</h2><p class="mt-4 text-zinc-300 leading-relaxed">These six-second silent clips show independent visual references from the same site pipeline. They are not NVIDIA captures or a real-time performance claim.</p><div class="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5"><figure><video class="w-full rounded-xl bg-black" controls muted loop playsinline preload="metadata" poster="/examples/generated/architecture-1-after.jpg"><source src="/examples/dlss5-upscale-before-after-demo.mp4" type="video/mp4" /></video><figcaption class="mt-2 text-sm text-zinc-400">Text conclusion: the clip shows a source-to-output transition; it is not a model speed or quality benchmark.</figcaption></figure><figure><video class="w-full rounded-xl bg-black" controls muted loop playsinline preload="metadata" poster="/examples/generated/game-cyber-1-after.jpg"><source src="/examples/dlss5-game-style-transition.mp4" type="video/mp4" /></video><figcaption class="mt-2 text-sm text-zinc-400">Text conclusion: identity, pose and silhouette remain the review anchors in this independent style reference.</figcaption></figure></div><p class="mt-5"><a href="/before-after">Open the complete before-and-after evidence page →</a></p></section>';
if (profileHas('download')) { writeRoute('/studio-beta', renderStudioBetaStatic('en')); writeRoute('/zh/studio-beta', renderStudioBetaStatic('zh')); }
if (profileHas('download')) writeRoute('/download', renderPublicGuide({
  path: '/download',
  heroExtraHtml: renderToStaticMarkup(createElement(MemoryRouter, null, createElement(DownloadActionPanel, { chinese: false }))),
  title: studioStatic['meta.title'],
  description: studioStatic['meta.desc'],
  heading: studioStatic['hero.h1'],
  lead: studioStatic['hero.sub'],
  keywords: ['DLSS 5 download', 'DLSS 5 download mobile', 'DLSS 5 download android', 'DLSS 5 online', 'free DLSS 5 converter', 'DLSS 5 Studio download', 'NVIDIA DLSS installer', 'RTX DLSS compatibility', 'local neural rendering tool'],
  alternates: [
    { hrefLang: 'en', href: `${BASE_URL}/download` },
    { hrefLang: 'zh-CN', href: `${BASE_URL}/zh/download` },
    { hrefLang: 'x-default', href: `${BASE_URL}/download` },
  ],
  links: [{ label: 'Free DLSS 5 visual enhancer', path: '/image-quality-enhancer' }, { label: 'Free AI Image Upscaler', path: '/image-upscaler' }, { label: 'Before-and-after evidence', path: '/before-after' }, { label: 'Latest DLSS 5 news', path: '/blog/dlss-5-latest-news-september-2026' }, { label: 'Models and workflows', path: '/models' }, { label: 'GPU compatibility evidence', path: '/dlss-checker' }, { label: 'Studio readiness by GPU', path: '/dlss-checker/rtx-40' }, { label: 'Request the limited Studio beta', path: '/studio-beta' }],
  extraHtml: `${renderToStaticMarkup(createElement(DownloadClientEntry))}${renderToStaticMarkup(createElement(DownloadApkAnswer))}${renderToStaticMarkup(createElement(DownloadIntent))}${renderToStaticMarkup(createElement(DownloadUsageGuide))}${renderToStaticMarkup(createElement(DownloadEvidence))}${studioStaticAtAGlance}${studioStaticAndroid}${studioStaticShowcase}${studioStaticVideo}`,
}));
const studioStaticZh = STUDIO_COPY['zh-CN'];
const studioStaticZhCases = [
  { id: 'night', image: 'studio-overview.jpg', extra: 'studio-night-lens.jpg', extraAlt: studioStaticZh['shots.nightLens.alt'] },
  { id: 'photo', image: 'studio-photo-restore.jpg' },
  { id: 'video', image: 'studio-video-compare.jpg', extra: 'studio-queue.jpg', extraAlt: studioStaticZh['showcase.video.queueAlt'] },
] as const;
const studioStaticZhShowcase = `<section id="showcase" class="mt-12"><h2 class="text-2xl font-bold text-white">${escapeHtml(studioStaticZh['showcase.title'])}</h2><p class="mt-4 text-zinc-300 leading-relaxed">${studioStaticZh['showcase.intro']}</p>${studioStaticZhCases.map((item) => `<article class="mt-8 rounded-xl border border-outline-variant/20 bg-surface-low overflow-hidden"><img src="/studio/${item.image}" width="1440" height="778" loading="lazy" alt="${escapeHtml(studioStaticZh[`showcase.${item.id}.alt`])}" class="w-full" />${'extra' in item ? `<img src="/studio/${item.extra}" width="1440" height="778" loading="lazy" alt="${escapeHtml(item.extraAlt)}" class="w-full" />` : ''}<div class="p-5"><h3 class="text-xl font-bold text-white">${escapeHtml(studioStaticZh[`showcase.${item.id}.title`])}</h3><p class="mt-2 text-zinc-300 leading-relaxed">${studioStaticZh[`showcase.${item.id}.body`]}</p></div></article>`).join('')}<figure class="mt-8"><img src="/studio/studio-diff.jpg" width="1440" height="778" loading="lazy" alt="${escapeHtml(studioStaticZh['shots.diff.alt'])}" class="w-full rounded-xl" /><figcaption class="mt-2 text-sm text-zinc-400">${escapeHtml(studioStaticZh['shots.diff.cap'])}</figcaption></figure></section>`;
const studioStaticZhAtAGlance = '<section class="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-3" aria-label="一眼看懂"><article class="rounded-xl border border-outline-variant/20 bg-surface-low px-4 py-4"><p class="text-[11px] uppercase tracking-widest text-zinc-500">它能做什么</p><p class="mt-2 text-sm leading-relaxed text-zinc-200">在 Windows 本地调用 Visual Enhancer 发布包，批量处理图片和视频。</p></article><article class="rounded-xl border border-outline-variant/20 bg-surface-low px-4 py-4"><p class="text-[11px] uppercase tracking-widest text-zinc-500">你会得到什么</p><p class="mt-2 text-sm leading-relaxed text-zinc-200">擦除对比、可核对的队列结果和留在本机的可下载文件。</p></article><article class="rounded-xl border border-outline-variant/20 bg-surface-low px-4 py-4"><p class="text-[11px] uppercase tracking-widest text-zinc-500">限制</p><p class="mt-2 text-sm leading-relaxed text-zinc-200">需要 RTX 显卡和 NVIDIA 发布包；Live 是增强预览，不是实时视频。</p></article></section>';
const studioStaticZhAndroid = '<section class="mt-12 max-w-4xl"><h2 class="text-2xl font-bold text-white">在找 DLSS 5 Android 下载？</h2><p class="mt-4 text-zinc-300 leading-relaxed">目前没有独立 Android APK。手机或桌面端可以直接使用浏览器在线转换器；DLSS5 Studio 是另一个按申请提供的 Windows RTX 工具。</p></section>';
const studioStaticZhVideo = '<section class="mt-12" aria-labelledby="studio-reference-video-heading-zh"><h2 id="studio-reference-video-heading-zh" class="text-2xl font-bold text-white">前后对比视频参考</h2><p class="mt-4 text-zinc-300 leading-relaxed">这些六秒静音循环片段来自同一站点管线的独立视觉参考，并非 NVIDIA 截图，也不是实时性能承诺。</p><div class="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5"><figure><video class="w-full rounded-xl bg-black" controls muted loop playsinline preload="metadata" poster="/examples/generated/architecture-1-after.jpg"><source src="/examples/dlss5-upscale-before-after-demo.mp4" type="video/mp4" /></video><figcaption class="mt-2 text-sm text-zinc-400">文字结论：片段展示从输入到输出的转换，不是速度或画质基准测试。</figcaption></figure><figure><video class="w-full rounded-xl bg-black" controls muted loop playsinline preload="metadata" poster="/examples/generated/game-cyber-1-after.jpg"><source src="/examples/dlss5-game-style-transition.mp4" type="video/mp4" /></video><figcaption class="mt-2 text-sm text-zinc-400">文字结论：独立风格参考保留身份、姿势和轮廓作为复核锚点。</figcaption></figure></div><p class="mt-5"><a href="/zh/before-after">查看完整前后对比证据页 →</a></p></section>';
if (profileHas('download')) writeRoute('/zh/download', renderPublicGuide({
  path: '/zh/download',
  heroExtraHtml: renderToStaticMarkup(createElement(MemoryRouter, null, createElement(DownloadActionPanel, { chinese: true }))),
  title: studioStaticZh['meta.title'],
  description: studioStaticZh['meta.desc'],
  heading: studioStaticZh['hero.h1'],
  lead: studioStaticZh['hero.sub'],
  keywords: ['DLSS 5 下载', 'DLSS 5 手机下载', 'DLSS 5 Android 下载', 'DLSS 5 在线转换器', 'DLSS5 Studio 下载', '免费图片转换器'],
  language: 'zh-CN',
  alternates: [
    { hrefLang: 'en', href: `${BASE_URL}/download` },
    { hrefLang: 'zh-CN', href: `${BASE_URL}/zh/download` },
    { hrefLang: 'x-default', href: `${BASE_URL}/download` },
  ],
  eyebrow: 'DLSS5NVIDIA · 独立指南',
  coversHeading: '本页包含什么',
  relatedHeading: '继续探索',
  links: [{ label: '免费 DLSS 5 视觉增强器', path: '/image-quality-enhancer' }, { label: '免费 AI 图片放大器', path: '/image-upscaler' }, { label: '前后对比证据页', path: '/zh/before-after' }, { label: '最新 DLSS 5 新闻', path: '/zh/blog/dlss-5-latest-news-september-2026' }, { label: '模型与工作流', path: '/models' }, { label: 'GPU 兼容性证据', path: '/dlss-checker' }, { label: '按 GPU 查看 Studio 准备度', path: '/dlss-checker/rtx-40' }, { label: '申请 Studio 有限名额内测', path: '/zh/studio-beta' }],
  extraHtml: `${renderToStaticMarkup(createElement(DownloadClientEntry, { chinese: true }))}${renderToStaticMarkup(createElement(DownloadApkAnswer, { chinese: true }))}${renderToStaticMarkup(createElement(DownloadIntent, { chinese: true }))}${renderToStaticMarkup(createElement(DownloadUsageGuide, { chinese: true }))}${studioStaticZhAtAGlance}${studioStaticZhAndroid}${studioStaticZhShowcase}${studioStaticZhVideo}`,
}));
if (profileHas('docs')) writeRoute('/docs', renderApiCatalog());
if (profileHas('enterprise')) writeRoute('/enterprise', renderPublicGuide({
  path: '/enterprise',
  title: 'Enterprise AI Image Upscaling | Private Neural Rendering API',
  description: 'Deploy private AI image upscaling for production workflows with dedicated capacity, on premise options, and custom neural rendering support.',
  heading: 'Enterprise AI Image Upscaling',
  lead: 'Plan a private, higher-volume image enhancement workflow with dedicated capacity, API integration and operational support.',
  keywords: ['enterprise ai upscaling', 'private image upscaling api', 'on premise neural rendering', 'custom image enhancement model'],
  links: [{ label: 'Developer API docs', path: '/docs' }, { label: 'AI upscaling models', path: '/models' }, { label: 'Contact and plans', path: '/pricing' }],
}));
if (profileHas('comparisons')) {
  writeRoute('/comparisons', renderComparisonsPage());
  writeRoute('/before-after', renderBeforeAfter('en'));
  writeRoute('/zh/before-after', renderBeforeAfter('zh'));
}
if (profileHas('seoExpansion')) for (const page of EXPANSION_PAGES) writeRoute(page.path, renderExpansionPage(page));
const checkerSitemap = readFileSync(resolve('public/sitemap.xml'), 'utf8');
for (const locale of ['en', 'zh'] as const) {
  const dllRoute=dllPath(locale), dll=DLL_COPY[locale];
  if (checkerSitemap.split(`<loc>${DEFAULT_SITE_URL}${dllRoute}</loc>`).length !== 2) throw new Error(`DLL sitemap entry missing or duplicated: ${dllRoute}`);
  writeRoute(dllRoute, withRoot(withHead(TEMPLATE, {
    title:dll.title, description:dll.assertions[0], canonicalPath:dllRoute,
    language:locale==='zh'?'zh-CN':'en-US', alternates:DLL_ALTERNATES, structuredData:dllSchema(locale),
  }), renderToStaticMarkup(createElement(Dlss5DllContent,{locale}))));
  const dlss = dlss45Copy(locale).page;
  const unlock = gpuUnlockCopy(locale).page;
  for (const page of [dlss, unlock]) {
    if (checkerSitemap.split(`<loc>${DEFAULT_SITE_URL}${page.path}</loc>`).length !== 2) throw new Error(`Locale sitemap entry missing or duplicated: ${page.path}`);
  }
  writeRoute(dlss.path, withRoot(withHead(TEMPLATE, {
    title: dlss.title, description: dlss.intro, canonicalPath: dlss.path,
    language: locale === 'zh' ? 'zh-CN' : 'en-US', keywords: ['dlss 4.5'], alternates: DLSS45_ALTERNATES, structuredData: dlss45Schema(locale),
  }), renderToStaticMarkup(createElement(Dlss45Content, {locale}))));
  writeRoute(unlock.path, withRoot(withHead(TEMPLATE, {
    title: unlock.title, description: unlock.description, canonicalPath: unlock.path,
    language: locale === 'zh' ? 'zh-CN' : 'en-US', keywords: ['gpu unlock rtx 30', 'unlock bf16 rtx 3090'], alternates: GPU_UNLOCK_ALTERNATES, structuredData: gpuUnlockSchema(locale),
  }), renderToStaticMarkup(createElement(GpuUnlockContent, {locale}))));
}

for (const page of GAME_COVERAGE_PAGES) {
  if (checkerSitemap.split(`<loc>${DEFAULT_SITE_URL}${page.path}</loc>`).length !== 2) throw new Error(`Game coverage sitemap entry missing or duplicated: ${page.path}`);
  writeRoute(page.path, withRoot(withHead(TEMPLATE, {
    title: page.title, description: page.description ?? GAME_DETAIL_EVIDENCE[page.slug].detail.en, canonicalPath: page.path,
    language: 'en-US', keywords: [page.keyword], structuredData: gameCoverageSchema(page),
  }), renderToStaticMarkup(createElement(GameCoverageContent, {page}))));
}

for (const page of CHECKER_PAGES) {
  if (checkerSitemap.split(`<loc>${DEFAULT_SITE_URL}${page.path}</loc>`).length !== 2) throw new Error(`Checker sitemap entry missing or duplicated: ${page.path}`);
  writeRoute(page.path, withRoot(withHead(TEMPLATE, {
    title: page.title, description: page.description, canonicalPath: page.path,
    language: 'en-US', keywords: [page.keyword], structuredData: checkerSchema(page),
  }), renderToStaticMarkup(createElement(DlssCheckerContent, {page}))));
}

writeRoute('/pricing', renderPublicGuide({
  path: '/pricing',
  title: 'AI Image Upscaling Plans | DLSS 5 Credits',
  description: 'Choose a predictable AI image upscaling plan with monthly credits, daily limits, and API access options.',
  heading: 'AI Image Upscaling Plans',
  lead: 'Compare free, Pro and Team image enhancement access before you sign in or subscribe.',
  keywords: ['ai image upscaling pricing', 'image enhancement api pricing', 'dlss 5 credits', 'ai upscaler plans'],
  links: [{ label: 'Start with the free image upscaler', path: '/image-upscaler' }, { label: 'Refund and cancellation policy', path: '/refund' }, { label: 'Developer API docs', path: '/docs' }],
}));
writeRoute('/login', renderPublicGuide({
  path: '/login',
  title: 'Sign In | DLSS5NVIDIA AI Image Tools',
  description: 'Sign in to the private DLSS5NVIDIA AI image workspace.',
  heading: 'Sign in to your AI image workspace',
  lead: 'Authentication is required before processing your own image or managing credits.',
  keywords: ['DLSS5NVIDIA login', 'AI image upscaler login'],
  noindex: true,
}));
writeRoute('/register', renderPublicGuide({
  path: '/register',
  title: 'Create an Account | DLSS5NVIDIA AI Image Tools',
  description: 'Create a DLSS5NVIDIA account to use AI image upscaling and enhancement workflows.',
  heading: 'Create your AI image account',
  lead: 'Start with the free image enhancement workflow, then manage credits and results from your workspace.',
  keywords: ['DLSS5NVIDIA register', 'free AI image upscaler account'],
  noindex: true,
}));
writeRoute('/dashboard', renderDashboard());
writeRoute('/store', renderStore());
for (const legalPage of ['terms', 'privacy', 'refund'] as const) writeRoute(`/${legalPage}`, renderLegalPage(legalPage));
function renderStyleConversionHelp(locale: StyleHelpLocale): string {
  const copy = STYLE_HELP_COPY[locale];
  return withRoot(withHead(TEMPLATE, { title: copy.title, description: copy.description, canonicalPath: styleHelpPath(locale), keywords: [...copy.keywords], language: locale === 'zh' ? 'zh-CN' : 'en-US', alternates: STYLE_HELP_ALTERNATES, structuredData: styleConversionHelpSchema(locale) }), renderToStaticMarkup(createElement(StyleConversionHelpBody, { locale })));
}
if (profileHas('tools')) {
  for (const locale of ['en', 'zh'] as const) writeRoute(styleHelpPath(locale), renderStyleConversionHelp(locale));
  writeRoute(GAME_STYLE_LANDING.path, renderGameStyleLanding());
  for (const zh of [false, true]) {
    const copy = liveTryOnCopy(zh);
    writeRoute(liveTryOnPath(zh), withRoot(withHead(TEMPLATE, {
      title: copy.title, description: copy.description, canonicalPath: liveTryOnPath(zh),
      language: zh ? 'zh-CN' : 'en-US', alternates: liveTryOnAlternates,
      structuredData: liveTryOnSchema(zh),
    }), renderToStaticMarkup(createElement(LiveTryOnPreview, { zh }))));
  }
  writeRoute(VIDEO_LANDING.path, renderVideoLanding());
  for (const locale of ['en', 'zh'] as const) {
    const { title, lead } = videoUpscaleLabCopy(locale);
    const path = videoUpscaleLabPath(locale);
    const root = renderToStaticMarkup(createElement(MemoryRouter, null, createElement(VideoUpscaleLabContent, { locale })));
    writeRoute(path, withRoot(withHead(TEMPLATE, {
      title, description: lead, canonicalPath: path, language: videoPreviewLanguage(locale),
      noindex: true, image: VIDEO_UPSCALE_MEDIA + '/hero.jpg',
      alternates: videoUpscaleLabAlternates(BASE_URL), structuredData: videoUpscaleLabSchema(locale, BASE_URL),
    }), root));
  }
  for (const tool of VIDEO_TOOLS) {
    for (const locale of ['en', 'zh'] as const) {
      const path = videoToolPath(tool, locale);
      const root = renderToStaticMarkup(createElement(MemoryRouter, null, createElement(VideoToolContent, { tool, locale })));
      writeRoute(path, withRoot(withHead(TEMPLATE, {
        title: videoToolTitle(tool, locale), description: tool[locale][1], canonicalPath: path,
        language: videoPreviewLanguage(locale), image: HIGHLIGHTS_MEDIA.poster,
        alternates: videoToolAlternates(tool, BASE_URL), structuredData: videoToolSchema(tool, locale, BASE_URL),
      }), root));
    }
  }
  for (const page of VIDEO_PREVIEW_PATHS) {
    for (const locale of ['en', 'zh'] as const) {
      if (page === '/video-upscaler' && locale === 'en') continue;
      const path = videoPreviewPath(page, locale);
      const title = videoPreviewTitle(page, locale);
      const description = VIDEO_PREVIEW_COPY[locale][page].lead;
      const understanding = page === '/video-understanding';
      const root = renderToStaticMarkup(createElement(MemoryRouter, null, createElement(VideoPreviewContent, { page, locale })));
      writeRoute(path, withRoot(withHead(TEMPLATE, {
        title,
        description,
        canonicalPath: path,
        language: videoPreviewLanguage(locale),
        noindex: !videoPreviewIndexable(page),
        alternates: page === '/video-upscaler' ? undefined : videoPreviewAlternates(page, BASE_URL),
        image: understanding ? UNDERSTANDING_MEDIA.poster : page === '/video-highlights' ? HIGHLIGHTS_MEDIA.poster : undefined,
        structuredData: understanding ? videoUnderstandingSchema(locale, title, description, BASE_URL) : undefined,
      }), root));
    }
  }
}
if (profileHas('tools')) for (const tool of TOOL_LANDINGS) writeRoute(tool.path, renderToolLanding(tool));
if (profileHas('tools')) {
  writeRoute('/visual-enhancer', renderVisualEnhancerStatic('en'));
  writeRoute('/zh/visual-enhancer', renderVisualEnhancerStatic('zh'));
  writeRoute(TOGETHER_ZH.path, renderTogetherZh());
  writeRoute(TOPAZ_FREE.path, renderTopazFree('en'));
  writeRoute(TOPAZ_FREE.zhPath, renderTopazFree('zh'));
  writeRoute(GTA6_DUO.path, renderGta6Duo('en'));
  writeRoute(GTA6_DUO.zhPath, renderGta6Duo('zh'));
  writeRoute(TRY_ON_REFERENCES.path, renderTryOnReferences('en'));
  writeRoute(TRY_ON_REFERENCES.zhPath, renderTryOnReferences('zh'));
  writeRoute(GALLERY_PAGE.path, renderGallery('en'));
  writeRoute(GALLERY_PAGE.zhPath, renderGallery('zh'));
  writeRoute(GUEST_TRY_PAGE.path, renderGuestTry());
  writeRoute(VIDEO_PAPERS_PAGE.path, renderVideoPapers('en'));
  writeRoute(VIDEO_PAPERS_PAGE.zhPath, renderVideoPapers('zh'));
}
if (profileHas('useCases')) for (const item of USE_CASES) writeRoute(item.path, renderUseCaseLanding(item));
if (profileHas('microTools')) {
  writeRoute('/tools/passport-photo', renderPassportPhoto());
  for (const spec of publishableSpecs()) writeRoute(`/tools/passport-photo/${PASSPORT_PHOTO_SPEC_SLUGS[spec.id]}`, renderPassportPhoto(spec));
}
/** The Chinese edition of the home page. `/` itself is the shell written back at the end of this file. */
writeRoute('/zh', renderHomeZh());

/**
 * The Chinese edition of the home page, served at `/zh`.
 *
 * `/` is the shell Vite emits and carries the English no-JavaScript fallback. A second indexable URL
 * needs a document of its own rather than a copy that canonicalises somewhere else, so this writes
 * the Chinese head, the Chinese fallback copy a crawler reads without running JavaScript, and the
 * hreflang pair that ties the two editions together. The `/zh` React route renders the same URL for
 * a browser that runs the app.
 */
function renderHomeZh(): string {
  const title = 'DLSS 5 风格转换器在线 — 免费图像质量与视觉增强工具';
  const description = '免费的 DLSS 5 风格图像转换器，另有独立的图像质量增强器：上传游戏帧或人物图，先用免登录缓存示例看效果，再比较前后差异并生成新的风格、光照与材质方向，无需 RTX 显卡、无需下载。';
  const questions: Array<[string, string]> = [
    ['DLSS 5 风格转换器能做什么？', '上传游戏帧或人物图，选择风格、光照或材质方向，对照输入检查生成结果，需要时再单独放大。'],
    ['这是 NVIDIA 官方的 DLSS 5 工具吗？', '不是。这是一个受神经渲染思路启发的独立、非官方浏览器工具；它不读取游戏引擎的帧，也不声称做了官方 DLSS 运行时处理。'],
    ['有 DLSS 5 安卓下载吗？', '没有独立的 DLSS 5 安卓 APK。手机上直接用浏览器里的在线转换器；DLSS5 Studio 是需要申请的独立 Windows RTX 工具。'],
  ];
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebPage', '@id': `${BASE_URL}/zh#webpage`, url: `${BASE_URL}/zh`, name: 'DLSS 5 风格转换器在线版', description, inLanguage: 'zh-CN' },
      { '@type': 'FAQPage', mainEntity: questions.map(([name, text]) => ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text } })) },
    ],
  };
  const root = `<div id="static-fallback">
      <h1>DLSS 5 风格转换器在线版</h1>
      <p>DLSS5NVIDIA 游戏人物风格转换：改变光照材质。缓存示例免费，上传自己的图见定价。</p>
      <p><a href="/dashboard?tool=game-character-style&amp;sample=characterStyle">免账号试一个缓存示例</a> · <a href="/dashboard?tool=game-character-style">登录后上传自己的图片</a> · <a href="/zh/download">申请 DLSS5 Studio</a></p>
      <p>只想让已有图片更清晰，而不是改变它的风格？先<a href="/zh/visual-enhancer">运行免登录视觉增强示例</a>，再打开<a href="/image-quality-enhancer">图像质量增强工作流</a>处理自己的图片。</p>
      <p>在几种图像工作流之间犹豫？<a href="/comparisons">对比 AI 图像工具</a>：可运行的示例、带来源的说明，以及一套可重复的检查清单。</p>
      <p>想先看结果？<a href="/zh/before-after">浏览独立的 DLSS 5 前后对比证据页</a>：每张图都标注尺寸、参数与边界，并附 6 秒参考视频。</p>
      <p>要的是测出来的证据，而不是一张截图？<a href="/zh/benchmark">打开 DLSS 5 基准证据中心</a>：我们测了什么、每条结果必须记录哪些字段，以及我们刻意留空的地方。</p>
      <p>转换流程把原始姿态、轮廓和身份当作可复核的约束；放大与修复是独立模式，只处理边缘与纹理，不声称是 NVIDIA 官方 DLSS 运行时处理。</p>
      <ul>
        <li>放大、降噪与锐化，最高输出 4K</li>
        <li>另有 AI 图像生成、图像编辑与视频超分辨率</li>
        <li>在浏览器里运行；开发者可用 Web API</li>
      </ul>
      <h2>方案</h2>
      <p>Free / Pro / Team 三档方案的当前价格、每月额度与每日上限见<a href="/pricing">价格页</a>；订阅按月续费、可随时取消，未用完的额度不结转。</p>
      <h2>联系</h2>
      <p>关于方案、发票或 API：<a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a></p>
      <!-- begin:blog -->
      <h2>最新 DLSS 5 研究</h2>
      <div class="static-research">
        <a href="/zh/blog/seedance-2-5-video-super-resolution-cost-guide-2026"><img src="/blog/seedance25-video-superres.png" alt="Seedance 2.5 视频超分辨率流程" width="1600" height="700"><span>Seedance 2.5 + 视频超分辨率成本指南</span></a>
        <a href="/zh/blog/dlss-5-gpt-6-astra-ai-rendering-workflow-2026"><img src="/blog/gpt6-dlss5-workflow.png" alt="GPT-6 与 DLSS 5 渲染流程" width="1600" height="700"><span>GPT-6 + DLSS 5 渲染流程</span></a>
        <a href="/zh/blog/dlss-5-online-image-upscaler-guide"><img src="/examples/sample2.jpg" alt="在线 AI 图像放大指南" width="1600" height="700"><span>在线图像放大器实用指南</span></a>
      </div>
      <!-- end:blog -->
      <h2>转换产出什么</h2>
      <p>DLSS 5 转换把游戏帧或人物图变成可复核的视觉参考：在保持姿态、轮廓和身份稳定的前提下，生成新的风格、光照与材质方向。这些示例是我们自己的参考图，不是 NVIDIA 官方截图，也不是 DLSS 运行时的输出。</p>
      <h3>DLSS 5 效果转换器：游戏角色风格生成</h3>
      <p>从游戏方向入手：对照原始帧与转换后的参考图，下载前先检查人脸、手部、装备边缘和布料。<a href="https://www.nvidia.com/en-us/geforce/news/dlss-5-3d-guided-neural-rendering/" rel="noreferrer">NVIDIA 的 3D-Guided Neural Rendering 文章</a>介绍了启发这套独立浏览器流程的引擎侧思路。</p>
      <div class="static-research">
        <a href="/dashboard?tool=game-character-style"><img src="/examples/generated/game-cyber-1-after.jpg" alt="赛博朋克游戏角色风格转换参考" width="768" height="512"><span>赛博朋克快递员 · 转换后的风格参考</span></a>
        <a href="/dashboard?tool=game-character-style"><img src="/examples/generated/game-fantasy-1-after.jpg" alt="月夜骑士游戏角色风格转换参考" width="768" height="512"><span>月夜骑士 · 转换后的风格参考</span></a>
        <a href="/dashboard?tool=game-character-style"><img src="/examples/generated/game-anime-4-after.jpg" alt="水下探险者游戏角色风格转换参考" width="768" height="512"><span>水下探险者 · 转换后的风格参考</span></a>
      </div>
      <h3>放大与修复参考</h3>
      <p>转换之后，独立的放大与修复流程可以恢复边缘与纹理。请在 100% 比例对照输入与输出，并在每次导出结果旁保留原图。</p>
      <div class="static-research">
        <a href="/dashboard"><img src="/examples/sample1-photo-low.webp" alt="厨房图片：AI 放大前" width="256" height="256"><span>放大前：低分辨率厨房图片</span></a>
        <a href="/dashboard"><img src="/examples/sample1-photo.webp" alt="厨房图片：AI 放大后" width="1024" height="1024"><span>放大后：柜体边缘与台面纹理更清晰</span></a>
        <!-- begin:blog -->
        <a href="/zh/blog/dlss-5-online-image-upscaler-guide"><img src="/examples/case-portrait.jpg" alt="人像细节放大增强" width="1200" height="1500" loading="lazy"><span>人像与面部细节恢复</span></a>
        <a href="/zh/blog/dlss-5-online-image-upscaler-guide"><img src="/examples/case-architecture.jpg" alt="建筑直线边缘放大增强" width="1200" height="800" loading="lazy"><span>建筑与直线边缘细节</span></a>
        <!-- end:blog -->
      </div>
      <p><a href="/game-character-style">浏览游戏角色前后对比案例</a> · <a href="/dashboard?tool=game-character-style">开始风格转换流程</a> · <a href="/video-upscaler">了解 AI 视频放大流程</a></p>
      <h2>相关视觉工作流</h2>
      <p>相邻的视觉生产需求见 <a href="https://www.dlss5.app/zh-CN" rel="noopener noreferrer nofollow">DLSS5.app 显卡检查器</a>、<a href="https://www.houseplusplus.com" rel="noopener noreferrer nofollow">RenVi AI 室内设计</a>和 <a href="https://aipixelhouse.com" rel="noopener noreferrer nofollow">PixelHouse AI 空间设计</a>。这些是各自独立的工具，工作流也不同。</p>
      <!-- begin:podcast -->
      <p><a href="/podcast">DLSS 5 AI 工作流播客：GPT-6、Claude 与视觉转换脚本</a></p>
      <!-- end:podcast -->
      <!-- begin:tools -->
      <h2>免费的 AI 图像工具</h2>
      <p>覆盖放大、修复、人像、虚拟试穿、室内效果图和图像编辑。每个页面都写明输入限制与输出尺寸，并给出一个带结果的完整示例。</p>
      <ul>
        <li><a href="/image-upscaler">AI 图片放大器</a> — 在不改变构图的前提下，把小图放大约 2× 或 4×</li>
        <li><a href="/image-quality-enhancer">图像质量增强</a> — 让偏软或压缩严重的照片更锐利</li>
        <li><a href="/unblur-image">模糊图片修复</a> — 处理拍糊的照片</li>
        <li><a href="/old-photo-restoration">免费老照片修复</a> — 预览褪色或压缩家庭照片的增强结果，并保留原始扫描件对照</li>
        <li><a href="/ai-headshot">AI 头像增强</a> — 只做职业人像清理，不要求换一张脸</li>
        <li><a href="/image-to-svg">图片转 SVG</a> — 把标志或插画描成可缩放的矢量文件</li>
        <li><a href="/remove-background">去背景</a> — 把主体抠到透明底上，导出 PNG</li>
        <li><a href="/erase-object">擦除物体</a> — 移除物体并补回它挡住的部分</li>
        <li><a href="/virtual-try-on">虚拟试穿</a> — 把服装商品图穿到人身上，保持脸、姿势和背景</li>
        <li><a href="/interior-design">室内设计效果图</a> — 把空房间或有待完工的房间变成有家具的效果图，不动墙和窗</li>
        <li><a href="/portrait-retouch">人像精修</a> — 三档强度均匀肤色、提亮眼神，保留身份与脸型</li>
        <li><a href="/virtual-makeup">虚拟妆容</a> — 六种妆面、三档强度</li>
        <li><a href="/video-studio">Local video tools / 本地视频工具</a> — inspect your own video, extract frames and export contact sheets in the browser</li>
        <li><a href="/es/mejorar-calidad-imagen">Mejorar la calidad de imagen</a> — 面向西班牙语读者的质量增强页</li>
      </ul>
      <!-- end:tools -->
      <!-- begin:useCases -->
      <h2>图像增强流程指南</h2>
      <p>商品图、建筑效果图和人像的前后对比指南。每篇都连到对应工具，并说明发布前该检查什么。</p>
      <ul>
        <li><a href="/use-cases/product-photo-enhancer">商品图增强</a> — 改善压缩过的商品图，同时检查标签与商品边缘</li>
        <li><a href="/use-cases/architecture-render-upscaler">建筑效果图放大</a> — 放大效果图，同时检查透视、窗户与直线</li>
        <li><a href="/use-cases/portrait-photo-enhancer">人像照片增强</a> — 改善偏软的人像，同时复核身份相关细节</li>
      </ul>
      <!-- end:useCases -->
      <!-- begin:microTools -->
      <h2>小图像工具</h2>
      <p>确定性的浏览器小工具，用于精确的证件照规格。图片留在你自己的设备上。</p>
      <ul>
        <li><a href="/tools/passport-photo">免费证件照制作</a> — 在本机生成 3×4 或 35×45 mm 照片与可打印排版</li>
        <li><a href="/tools/passport-photo/3-na-4">免费 3×4 证件照</a> — 已核对的尺寸与头部高度说明</li>
        <li><a href="/tools/passport-photo/35x45-ru">免费 35×45 护照照片</a> — 已核对的尺寸与可打印输出</li>
      </ul>
      <!-- end:microTools -->
      <h2>中文页面</h2>
      <ul>
        <li><a href="/zh/benchmark">DLSS 5 基准证据中心</a> — 我们实测的字段与留白</li>
        <li><a href="/zh/before-after">DLSS 5 前后对比中心</a> — 逐组标注尺寸、参数与边界</li>
        <li><a href="/zh/guides">DLSS 5 使用指南</a> · <a href="/zh/what-is-dlss-5">DLSS 5 是什么</a></li>
        <li><a href="/zh/vs/dlss-5-vs-dlss-4-5">DLSS 5 与 DLSS 4.5 对比</a> · <a href="/zh/vs/dlss-5-vs-fsr-4">DLSS 5 与 FSR 4 对比</a></li>
        <li><a href="/zh/system-requirements">系统要求</a> · <a href="/zh/status">发布与支持状态</a> · <a href="/zh/games">游戏支持情况</a></li>
        <li><a href="/zh/dlss-5-apk">安卓与 APK 说明</a> · <a href="/zh/studio-beta">Studio 桌面版内测申请</a> · <a href="/zh/download">下载与申请说明</a></li>
        <li><a href="/zh/blog">中文博客</a> — 带来源的技术与实测文章</li>
      </ul>
      <p><a href="/store">商店</a> · <a href="/pricing">价格</a><!-- begin:docs --> · <a href="/docs">API 文档</a><!-- end:docs --> · <a href="/zh/blog">博客</a><!-- begin:about --> · <a href="/about">关于我们</a><!-- end:about --></p>
    </div>`;
  return withRoot(withHead(TEMPLATE, {
    title,
    description,
    canonicalPath: '/zh',
    language: 'zh-CN',
    keywords: ['dlss 5 转换', 'dlss 5 图像转换器', 'dlss 5 效果转换器', 'dlss 5 风格转换', 'dlss 5 视觉增强器', '图像质量增强器', '视觉增强器在线', 'dlss 5 在线', 'dlss 5 中文', '游戏角色风格转换', '3d 引导神经渲染', '游戏截图神经渲染', 'dlss 5 图像放大器', 'ai 图像放大器', '免费图片放大', '4k 图片放大', 'ai 超分辨率', '神经渲染', 'dlss 4.5', 'fsr 4'],
    alternates: [
      { hrefLang: 'en', href: `${BASE_URL}/` },
      { hrefLang: 'zh-CN', href: `${BASE_URL}/zh` },
      { hrefLang: 'x-default', href: `${BASE_URL}/` },
    ],
    structuredData: schema,
  }), root)
    // The shell's no-JavaScript note is English; this document is Chinese throughout.
    .replace(/<noscript>[\s\S]*?<\/noscript>/, `<noscript>
      <p style="max-width:46rem;margin:0 auto;padding:0 1.5rem 3rem;color:#ababab;font-family:ui-sans-serif,system-ui,&quot;PingFang SC&quot;,&quot;Microsoft YaHei&quot;,sans-serif">
        这个浏览器关闭了 JavaScript，交互式上传和仪表盘用不了。上面的内容已经说明了服务范围与方案；有需要请写信到
        <a href="mailto:${SUPPORT_EMAIL}" style="color:#b1fa50">${SUPPORT_EMAIL}</a>。
      </p>
    </noscript>`);
}

function renderStudioBetaStatic(locale: 'en' | 'zh'): string {
  const zh = locale === 'zh';
  const path = zh ? '/zh/studio-beta' : '/studio-beta';
  const title = zh ? 'DLSS5 Studio 内测申请：有限名额 Windows RTX 桌面工具' : 'DLSS5 Studio beta request — limited Windows RTX desktop access';
  const description = zh ? '申请 DLSS5 Studio Windows RTX 桌面版有限名额内测。登录后提交申请，邀请按批次发放并按提交顺序处理。' : 'Request a place in the limited DLSS5 Studio beta for Windows RTX machines. Sign in first; invitations are handled in batches and in submission order.';
  const heading = zh ? '申请 DLSS5 Studio 桌面版内测' : 'Request access to the DLSS5 Studio beta';
  const lead = zh ? 'DLSS5 Studio 本地RTX图像视频风格处理内测：登录申请，未公布价格，不承诺日期。' : 'DLSS5 Studio is an independent Windows RTX tool for local image and video workflows, including neural-rendering style changes. Request limited beta access after signing in; no beta price or delivery date is published.';
  const facts = zh
    ? ['这是独立 Windows RTX 工具，不是 NVIDIA 产品、驱动或 Android APK。', '登录后提交申请；邀请按批次发放并按提交顺序处理。', '条件：Windows 10 1909+ / Windows 11、RTX 20 系或更新、驱动 610+ 才有硬件 NVENC、8 GB 起（建议 16 GB）、约 3 GB 磁盘。来源：/download#requirements，复核 2026-10-13。', '我们的 RTX 4090 单机实测：720p → 2560×1440 H.264 用时 87.4 秒（2.43 秒/帧）；不是实时性能承诺。来源：/download#showcase，复核 2026-10-13。']
    : ['An independent Windows RTX desktop tool, not an NVIDIA product, driver or Android APK.', 'Sign in to submit a request; invitations are handled in batches and in submission order.', 'Baseline: Windows 10 1909+ / Windows 11, RTX 20 series or newer, driver 610+ for hardware NVENC, 8 GB minimum (16 GB recommended), about 3 GB free disk. Source: /download#requirements, reviewed 2026-10-13.', 'Our RTX 4090 single-machine measurement: 720p → 2560×1440 H.264 in 87.4 seconds (2.43 seconds/frame); not a real-time performance promise. Source: /download#showcase, reviewed 2026-10-13.'];
  const questions = zh ? [['这是 NVIDIA DLSS 下载吗？', '不是。这是围绕本地 RTX 工作流的独立桌面工具。'], ['邀请怎么发？', '申请按提交顺序处理，邀请分批发送；暂时没有回信不等于被拒。'], ['有 Android APK 吗？', '没有。本页针对 Windows RTX 桌面内测。'], ['什么时候能拿到？', '不承诺日期，申请进入可处理批次后我们会回复。'], ['现在有公开下载吗？', '没有，内测准备期间通过申请处理。']] : [['Is this the NVIDIA DLSS download?', 'No. This is an independent desktop tool around a local RTX workflow.'], ['How are invitations sent?', 'Requests are handled in submission order and invitations are sent in batches; a missing reply does not by itself mean rejection.'], ['Is there an Android APK?', 'No. This page is for a Windows RTX desktop beta.'], ['When will I receive access?', 'No date is promised; we reply when a request reaches a processable batch.'], ['Is a public download available?', 'No public file is posted while the beta is in preparation.']];
  const faq = questions.map(([q, a]) => `<article class="rounded-xl border border-outline-variant/20 bg-surface-low p-5"><h3 class="text-white font-semibold">${escapeHtml(q)}</h3><p class="mt-3 text-sm leading-relaxed text-zinc-300">${escapeHtml(a)}</p></article>`).join('');
  const schema = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebPage', '@id': `${BASE_URL}${path}#webpage`, url: `${BASE_URL}${path}`, name: heading, description, inLanguage: zh ? 'zh-CN' : 'en-US' },
    { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'DLSS5NVIDIA', item: `${BASE_URL}/` }, { '@type': 'ListItem', position: 2, name: heading, item: `${BASE_URL}${path}` }] },
    { '@type': 'FAQPage', mainEntity: questions.map(([name, text]) => ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text } })) },
  ] };
  const detail = zh ? '内测期间申请流程保持简单：表单只询问你想处理什么，以及准备使用哪台机器。这样我们可以回复有用的兼容性说明，而不是发一份没有上下文的文件。如果显卡或用途变化，可以在后续邮件里补充。页面不会公开安装包，也不会把提交申请变成获得内测资格的承诺；它只记录需求，并让我们按顺序回复。' : 'During the beta, we keep the request path deliberately small: the form asks what you want to process and what machine you will use. That lets us reply with a useful compatibility note instead of sending a generic file. If your hardware or use case changes, add the new detail in a follow-up. The page does not expose a public package, and it does not turn a request into a promise of access. It records interest while the desktop workflow is being prepared and gives the team a clear order in which to respond.';
  const root = `<main class="pt-32 pb-24 px-6 max-w-[1000px] mx-auto"><nav class="mb-8 text-sm text-zinc-500"><a href="${zh ? '/zh/download' : '/download'}">${zh ? '返回下载指南' : 'Back to download guide'}</a> <span aria-hidden="true">/</span> <span>${escapeHtml(heading)}</span></nav><header class="max-w-3xl"><p class="text-primary uppercase tracking-widest text-xs">${zh ? 'DLSS5 Studio · 有限名额内测' : 'DLSS5 Studio · limited beta'}</p><h1 class="text-4xl md:text-5xl font-bold text-white mt-4">${escapeHtml(heading)}</h1><p class="text-lg leading-relaxed text-zinc-300 mt-5">${escapeHtml(lead)}</p></header><section class="mt-12 grid gap-4">${facts.map(f => `<p class="rounded-xl border border-outline-variant/20 bg-surface-low p-5 text-zinc-300 leading-relaxed">${escapeHtml(f)}</p>`).join('')}</section><section class="mt-12 rounded-xl border border-outline-variant/20 bg-surface-low p-6"><h2 class="text-2xl font-bold text-white">${zh ? '提交后会发生什么' : 'What happens after you submit'}</h2><p class="mt-4 text-zinc-300 leading-relaxed">${escapeHtml(detail)}</p></section><section id="request" class="mt-12 rounded-xl border border-primary/25 bg-primary/5 p-6"><h2 class="text-2xl font-bold text-white">${zh ? '提交内测申请' : 'Submit your beta request'}</h2><p class="mt-4 text-zinc-300 leading-relaxed">${zh ? '邮箱和申请表继续沿用现有登录门槛，登录后才会显示。内测准备期间不公布日期、价格、名额数量，也不提供公开下载文件。' : 'The email and request form remain behind the existing sign-in gate. We do not publish a date, price, slot count, or public download while the beta is being prepared.'}</p><p class="mt-5"><a class="text-primary" href="${zh ? '/zh/download#request' : '/download#request'}">${zh ? '登录后在下载指南提交申请 →' : 'Sign in and submit from the download guide →'}</a></p></section><section class="mt-12" id="faq"><h2 class="text-2xl font-bold text-white">${zh ? '常见问题' : 'Frequently asked questions'}</h2><div class="mt-5 grid gap-4">${faq}</div></section></main>`;
  return withRoot(withHead(TEMPLATE, { title, description, canonicalPath: path, language: zh ? 'zh-CN' : 'en-US', keywords: zh ? ['DLSS5 Studio 内测', 'RTX 桌面工具申请'] : ['DLSS5 Studio beta', 'Windows RTX desktop beta'], alternates: [{ hrefLang: 'en', href: `${BASE_URL}/studio-beta` }, { hrefLang: 'zh-CN', href: `${BASE_URL}/zh/studio-beta` }, { hrefLang: 'x-default', href: `${BASE_URL}/studio-beta` }], structuredData: schema }), root);
}

function renderVisualEnhancerStatic(locale: VisualEnhancerLocale): string {
  const copy = VISUAL_ENHANCER_COPY[locale];
  const zh = locale === 'zh';
  const faq = copy.faq.map(([question, answer]) => `<article class="rounded-xl border border-outline-variant/20 bg-surface-low p-5"><h3 class="text-white font-semibold">${escapeHtml(question)}</h3><p class="mt-3 text-sm leading-relaxed text-zinc-300">${escapeHtml(answer)}${question === copy.faq[4][0] ? ` <a href="/video-upscaler" class="text-primary underline">${zh ? '查看视频工作流' : 'See the video workflow'} →</a>` : ''}</p></article>`).join('');
  const steps = copy.steps.map(([heading, text]) => `<article class="rounded-xl border border-outline-variant/20 bg-surface-low p-5"><h3 class="text-lg font-semibold text-white">${escapeHtml(heading)}</h3><p class="mt-3 text-sm leading-relaxed text-zinc-400">${escapeHtml(text)}</p></article>`).join('');
  const links = copy.links.map(([path, label]) => `<a href="${escapeHtml(path)}" class="text-primary">${escapeHtml(label)} →</a>`).join(' · ');
  const root = `<main class="pt-32 pb-24 px-6 max-w-[1100px] mx-auto"><nav class="mb-8 text-sm text-zinc-500"><a href="${zh ? '/zh' : '/'}">DLSS5NVIDIA</a> <span aria-hidden="true">/</span> <span>${escapeHtml(copy.heading)}</span></nav><header class="max-w-4xl"><p class="text-primary uppercase tracking-[0.2em] text-xs">${escapeHtml(copy.eyebrow)}</p><h1 class="text-4xl md:text-6xl font-bold text-white mt-4">${escapeHtml(copy.heading)}</h1><p class="text-lg leading-relaxed text-zinc-300 mt-6">${escapeHtml(copy.lead)}</p></header>${!zh ? renderToStaticMarkup(createElement(EnhancerEvidence)) + renderToStaticMarkup(createElement(EnhancerChecks)) : renderToStaticMarkup(createElement(ChineseEnhancer))}<section class="mt-10 rounded-2xl border border-primary/30 bg-primary/[0.06] p-6 sm:p-8"><h2 class="text-2xl font-bold text-white">${escapeHtml(copy.sampleHeading)}</h2><p class="mt-3 max-w-3xl text-zinc-300 leading-relaxed">${escapeHtml(copy.sampleIntro)}</p><p class="mt-6"><a href="/dashboard?tool=enhance&amp;sample=sample1" class="inline-block bg-primary text-black px-6 py-3 rounded-lg font-bold">${escapeHtml(copy.run)} →</a></p></section>${renderToStaticMarkup(createElement(EnhancerShortAnswers, {locale}))}${renderToStaticMarkup(createElement(VisualEnhancerLibrary, {locale}))}<section class="mt-14 max-w-4xl"><h2 class="text-2xl font-bold text-white">${escapeHtml(copy.explainHeading)}</h2><p class="mt-4 text-zinc-300 leading-relaxed">${escapeHtml(copy.explain)}</p></section><section class="mt-10 max-w-4xl rounded-xl border border-primary/20 bg-primary/[0.04] p-6"><h2 class="text-2xl font-bold text-white">${escapeHtml(copy.onlineHeading)}</h2><p class="mt-4 text-zinc-300 leading-relaxed">${escapeHtml(copy.onlineText)}</p></section><section class="mt-14"><h2 class="text-2xl font-bold text-white">${escapeHtml(copy.workflowHeading)}</h2><div class="mt-6 grid gap-4 md:grid-cols-3">${steps}</div></section><section class="mt-14 rounded-xl border border-amber-500/25 bg-amber-500/[0.05] p-6"><h2 class="text-2xl font-bold text-white">${escapeHtml(copy.limitsHeading)}</h2><p class="mt-4 text-zinc-300 leading-relaxed">${escapeHtml(copy.limits)}</p></section><section class="mt-14" id="faq"><h2 class="text-2xl font-bold text-white">${escapeHtml(copy.faqHeading)}</h2><div class="mt-6 grid gap-4">${faq}</div></section><section class="mt-14 border-t border-outline-variant/20 pt-8"><h2 class="text-xl font-bold text-white">${escapeHtml(copy.linksHeading)}</h2><p class="mt-4">${links}</p><p class="mt-5 text-xs text-zinc-500">${escapeHtml(copy.desktop)}</p></section></main>`;
  return withRoot(withHead(TEMPLATE, { title: copy.title, description: copy.description, canonicalPath: copy.path, language: zh ? 'zh-CN' : 'en-US', keywords: zh ? ['dlss 5 视觉增强器', 'dlss 5 图像增强', '图片质量增强'] : ['dlss 5 visual enhancer', 'dlss 5 visual enhancer online', 'free dlss 5 visual enhancer'], alternates: [{ hrefLang: 'en', href: `${BASE_URL}/visual-enhancer` }, { hrefLang: 'zh-CN', href: `${BASE_URL}/zh/visual-enhancer` }, { hrefLang: 'x-default', href: `${BASE_URL}/visual-enhancer` }], structuredData: visualEnhancerSchema(locale) }), root);
}

/**
 * The Chinese edition of the duo-portrait page, written as a document rather than hydrated from the
 * shell: `/zh/game-character-together` has to be indexable on its own URL, so the crawler has to
 * read the copy, the four steps and the FAQ without running JavaScript.
 */
function renderTogetherZh(): string {
  const copy = TOGETHER_ZH;
  const steps = copy.steps.map(step => `<article class="rounded-xl border border-outline-variant/20 bg-surface-low p-5"><h3 class="text-lg font-semibold text-white">${escapeHtml(step.name)}</h3><p class="mt-3 text-sm leading-relaxed text-zinc-400">${escapeHtml(step.text)}</p></article>`).join('');
  const gallery = copy.gallery.map(card => `<figure class="rounded-xl overflow-hidden border border-outline-variant/20 bg-surface-low"><img src="${card.src}" alt="${escapeHtml(`${copy.heading} — ${card.label}`)}" width="${card.width}" height="${card.height}" loading="lazy" /><figcaption class="p-4"><p class="text-xs uppercase tracking-widest text-primary">${escapeHtml(card.pose)}</p><p class="mt-2 text-sm font-semibold text-white">${escapeHtml(card.label)}</p><p class="mt-2 text-xs leading-relaxed text-zinc-400">${escapeHtml(card.note)}</p></figcaption></figure>`).join('');
  const fit = copy.fit.map(item => `<li>${escapeHtml(item)}</li>`).join('');
  const checks = copy.checks.map(item => `<li>${escapeHtml(item)}</li>`).join('');
  const limits = copy.limits.map(item => `<li>${escapeHtml(item)}</li>`).join('');
  const faq = copy.faqs.map(item => `<article class="rounded-xl border border-outline-variant/20 bg-surface-low p-5"><h3 class="text-white font-semibold">${escapeHtml(item.question)}</h3><p class="mt-3 text-sm leading-relaxed text-zinc-300">${escapeHtml(item.answer)}</p></article>`).join('');
  const related = copy.related.map(item => `<a href="${escapeHtml(item.path)}" class="text-primary">${escapeHtml(item.label)} →</a>`).join(' · ');
  const root = `<main class="pt-28 sm:pt-32 pb-20 px-5 max-w-[1200px] mx-auto w-full"><nav class="mb-8 text-sm text-zinc-500"><a href="/zh">DLSS5NVIDIA</a> <span aria-hidden="true">/</span> <span>${escapeHtml(copy.heading)}</span></nav><header class="max-w-3xl"><p class="text-primary uppercase tracking-[0.2em] text-xs">${escapeHtml(copy.eyebrow)}</p><h1 class="text-4xl md:text-5xl font-bold text-white mt-4">${escapeHtml(copy.heading)}</h1><p class="text-lg leading-relaxed text-zinc-300 mt-5">${escapeHtml(copy.lead)}</p><p class="mt-4 text-xs leading-relaxed text-zinc-400">${escapeHtml(copy.whatIsNot)}</p><p class="mt-6"><a href="/dashboard?tool=together&amp;sample=together" class="inline-block bg-primary text-black px-6 py-3 rounded-lg font-bold">${escapeHtml(copy.sampleRun)} →</a></p><p class="mt-3 text-xs text-zinc-500">${escapeHtml(copy.ctaNote)}</p></header><figure class="mt-8 rounded-xl overflow-hidden border border-outline-variant/20 bg-surface-low p-2"><img src="${copy.demo.after}" alt="${escapeHtml(`${copy.heading} — ${copy.demo.afterLabel}`)}" width="1024" height="1024" fetchpriority="high" class="w-full rounded-lg" /><img src="${copy.demo.before}" alt="${escapeHtml(`${copy.heading} — ${copy.demo.beforeLabel}`)}" width="1024" height="1024" loading="lazy" class="w-full rounded-lg" /><figcaption class="p-3 text-xs text-zinc-400">${escapeHtml(copy.demo.caption)}</figcaption></figure><section class="mt-14" aria-labelledby="gallery-heading"><h2 id="gallery-heading" class="text-2xl font-bold text-white">${escapeHtml(copy.galleryHeading)}</h2><p class="mt-3 text-zinc-400">${escapeHtml(copy.galleryIntro)}</p><div class="mt-7 grid grid-cols-1 sm:grid-cols-3 gap-4">${gallery}</div></section><section class="mt-14 max-w-4xl"><h2 class="text-2xl font-bold text-white">${escapeHtml(copy.whatHeading)}</h2><p class="mt-4 text-zinc-300 leading-relaxed">${escapeHtml(copy.whatIs)}</p></section><section class="mt-14"><h2 class="text-2xl font-bold text-white">${escapeHtml(copy.stepsHeading)}</h2><div class="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">${steps}</div></section><section class="mt-14 grid grid-cols-1 md:grid-cols-2 gap-6"><article class="rounded-xl border border-outline-variant/20 bg-surface-low p-6"><h2 class="text-2xl font-bold text-white">${escapeHtml(copy.fitHeading)}</h2><ul class="mt-5 space-y-3 text-sm text-zinc-300">${fit}</ul></article><article class="rounded-xl border border-outline-variant/20 bg-surface-low p-6"><h2 class="text-2xl font-bold text-white">${escapeHtml(copy.checksHeading)}</h2><ol class="mt-5 space-y-3 text-sm text-zinc-300">${checks}</ol></article></section><section class="mt-14 rounded-xl border border-amber-500/25 bg-amber-500/[0.05] p-6"><h2 class="text-2xl font-bold text-white">这些地方它做不到</h2><ul class="mt-5 space-y-3 text-sm text-zinc-300 leading-relaxed">${limits}</ul></section><section class="mt-14 grid grid-cols-1 md:grid-cols-2 gap-6"><article class="rounded-xl border border-primary/25 bg-primary/5 p-6"><h2 class="text-2xl font-bold text-white">${escapeHtml(copy.priceHeading)}</h2><p class="mt-4 text-sm text-zinc-300 leading-relaxed">${escapeHtml(copy.price)}</p></article><article class="rounded-xl border border-outline-variant/20 bg-surface-low p-6"><h2 class="text-2xl font-bold text-white">${escapeHtml(copy.reviewHeading)}</h2><p class="mt-4 text-sm text-zinc-400 leading-relaxed">${escapeHtml(copy.review)}</p></article></section><section class="mt-16 max-w-4xl" id="faq"><h2 class="text-3xl font-bold text-white">常见问题</h2><div class="mt-5 grid gap-4">${faq}</div></section><section class="mt-16 border-t border-outline-variant/20 pt-8"><h2 class="text-xl font-bold text-white">相关页面</h2><p class="mt-4">${related}</p><p class="mt-5"><a href="/game-character-together" hreflang="en" class="text-primary">English version of this page →</a></p></section></main>`;
  return withRoot(withHead(TEMPLATE, {
    title: copy.title,
    description: copy.description,
    canonicalPath: copy.path,
    language: copy.language,
    image: copy.demo.after,
    keywords: [...copy.keywords],
    structuredData: togetherZhSchema(),
    alternates: [
      { hrefLang: 'en', href: `${BASE_URL}/game-character-together` },
      { hrefLang: 'zh-CN', href: `${BASE_URL}${copy.path}` },
      { hrefLang: 'x-default', href: `${BASE_URL}/game-character-together` },
    ],
  }), root);
}

/**
 * The GTA VI duo-portrait page (`/gta6-character-photo`, `/zh/gta6-character-photo`).
 *
 * Written as a document rather than hydrated: the page's job is to be read, quoted and linked from a
 * post, and the one thing a crawler must not get wrong is that this is fan-made and not a game
 * feature — so the disclaimer sits in the header and again at the foot of the document.
 */
function renderGta6Duo(locale: 'en' | 'zh'): string {
  const copy = GTA6_DUO[locale];
  const zh = locale === 'zh';
  const list = (items: readonly string[]) => items.map(item => `<li>${escapeHtml(item)}</li>`).join('');
  const steps = copy.steps.map((step, index) => `<article class="rounded-xl border border-outline-variant/20 bg-surface-low p-5"><p class="font-mono text-xs text-primary">${String(index + 1).padStart(2, '0')}</p><h3 class="mt-2 text-lg font-semibold text-white">${escapeHtml(step.name)}</h3><p class="mt-3 text-sm leading-relaxed text-zinc-400">${escapeHtml(step.text)}</p></article>`).join('');
  const faq = GTA6_DUO.faqs[locale].map(([question, answer]) => `<article class="rounded-xl border border-outline-variant/20 bg-surface-low p-5"><h3 class="font-semibold text-white">${escapeHtml(question)}</h3><p class="mt-3 text-sm leading-relaxed text-zinc-300">${escapeHtml(answer)}</p></article>`).join('');
  const related = copy.related.map(item => `<a href="${escapeHtml(item.path)}" class="text-primary">${escapeHtml(item.label)} →</a>`).join(' · ');
  const root = `<main class="pt-28 sm:pt-32 pb-20 px-5 max-w-[1100px] mx-auto w-full"><nav class="mb-8 text-sm text-zinc-500"><a href="${zh ? '/zh' : '/'}">DLSS5NVIDIA</a> <span aria-hidden="true">/</span> <span>${escapeHtml(copy.heading)}</span></nav><header class="max-w-3xl"><p class="text-primary uppercase tracking-[0.2em] text-xs">${escapeHtml(copy.eyebrow)}</p><h1 class="mt-4 text-4xl md:text-5xl font-bold tracking-tight text-white leading-tight">${escapeHtml(copy.heading)}</h1><p class="mt-5 text-lg leading-relaxed text-zinc-300">${escapeHtml(copy.lead)}</p><p class="mt-4 text-xs leading-relaxed text-zinc-400">${escapeHtml(copy.trademarkNote)}</p></header><p class="mt-8"><a href="/dashboard?tool=together&amp;sample=together" class="inline-block bg-primary text-black px-6 py-3 rounded-lg font-bold">${escapeHtml(copy.sampleRun)} →</a></p><p class="mt-3 text-xs text-zinc-500">${escapeHtml(copy.ctaNote)}</p><figure class="mt-10 rounded-2xl overflow-hidden border border-outline-variant/20 bg-surface-low"><img src="${GTA6_DUO.compareImage[locale]}" alt="${escapeHtml(zh ? GTA6_DUO.imageAlt_cn : GTA6_DUO.imageAlt_en)}" width="1600" height="900" fetchpriority="high" class="w-full object-cover" /><figcaption class="px-5 py-3 text-xs text-zinc-400">${escapeHtml(zh ? GTA6_DUO.compareCaption_cn : GTA6_DUO.compareCaption_en)}</figcaption></figure><section class="mt-14 max-w-3xl"><h2 class="text-2xl font-bold text-white">${escapeHtml(copy.statusHeading)}</h2><ul class="mt-5 space-y-3 text-sm leading-relaxed text-zinc-300">${list(copy.status)}</ul></section><section class="mt-14"><h2 class="text-2xl font-bold text-white">${escapeHtml(copy.stepsHeading)}</h2><div class="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">${steps}</div></section><section class="mt-14 grid grid-cols-1 md:grid-cols-2 gap-6"><article class="rounded-xl border border-outline-variant/20 bg-surface-low p-6"><h2 class="text-xl font-bold text-white">${escapeHtml(copy.checksHeading)}</h2><ol class="mt-5 space-y-3 text-sm leading-relaxed text-zinc-300">${list(copy.checks)}</ol></article><article class="rounded-xl border border-amber-500/25 bg-amber-500/[0.05] p-6"><h2 class="text-xl font-bold text-white">${escapeHtml(copy.limitsHeading)}</h2><ul class="mt-5 space-y-3 text-sm leading-relaxed text-zinc-300">${list(copy.limits)}</ul></article></section><section class="mt-14 rounded-xl border border-primary/25 bg-primary/[0.05] p-6"><h2 class="text-xl font-bold text-white">${escapeHtml(copy.fanHeading)}</h2><ul class="mt-5 space-y-3 text-sm leading-relaxed text-zinc-300">${list(copy.fan)}</ul></section><section class="mt-14 rounded-2xl border border-primary/30 bg-primary/[0.06] p-6 sm:p-8"><h2 class="text-2xl font-bold text-white">${escapeHtml(copy.sampleHeading)}</h2><p class="mt-3 max-w-3xl text-sm leading-relaxed text-zinc-300">${escapeHtml(copy.sampleLead)}</p><p class="mt-6"><a href="/dashboard?tool=together" class="inline-block bg-primary text-black px-6 py-3 rounded-lg font-bold">${escapeHtml(copy.cta)} →</a></p></section><section class="mt-16" id="faq"><h2 class="text-2xl font-bold text-white">${escapeHtml(copy.faqHeading)}</h2><div class="mt-5 grid gap-4">${faq}</div></section><section class="mt-16 border-t border-outline-variant/20 pt-8"><h2 class="text-xl font-bold text-white">${escapeHtml(copy.relatedHeading)}</h2><p class="mt-4">${related}</p><p class="mt-6 text-xs leading-relaxed text-zinc-500">${escapeHtml(copy.trademarkNote)}</p></section></main>`;
  return withRoot(withHead(TEMPLATE, {
    title: copy.title,
    description: copy.description,
    canonicalPath: gta6DuoPath(locale),
    language: copy.language,
    image: GTA6_DUO.ogImage[locale],
    keywords: [...copy.keywords],
    structuredData: gta6DuoSchema(locale, BASE_URL),
    alternates: [
      { hrefLang: 'en', href: `${BASE_URL}${GTA6_DUO.path}` },
      { hrefLang: 'zh-CN', href: `${BASE_URL}${GTA6_DUO.zhPath}` },
      { hrefLang: 'x-default', href: `${BASE_URL}${GTA6_DUO.path}` },
    ],
  }), root);
}

/**
 * The try-on reference page (`/ai-try-on-reference-library`, `/zh/ai-try-on-reference-library`).
 *
 * Written from the same component the app routes to rather than rebuilt as a string: the page is all
 * text, so the document a crawler reads and the document a browser hydrates are the same markup. The
 * body links with plain anchors for exactly that reason — there is no router under
 * `renderToStaticMarkup`.
 */
function renderTryOnReferences(locale: 'en' | 'zh'): string {
  const copy = TRY_ON_REFERENCES[locale];
  const root = renderToStaticMarkup(createElement(TryOnReferencesBody, { locale }));
  return withRoot(withHead(TEMPLATE, {
    title: copy.title,
    description: copy.description,
    canonicalPath: tryOnReferencesPath(locale),
    language: copy.language,
    image: TRY_ON_REFERENCES.og,
    keywords: [...copy.keywords],
    structuredData: tryOnReferencesSchema(locale, BASE_URL),
    alternates: [
      { hrefLang: 'en', href: `${BASE_URL}${TRY_ON_REFERENCES.path}` },
      { hrefLang: 'zh-CN', href: `${BASE_URL}${TRY_ON_REFERENCES.zhPath}` },
      { hrefLang: 'x-default', href: `${BASE_URL}${TRY_ON_REFERENCES.path}` },
    ],
  }), root);
}

/**
 * The gallery (`/gallery`, `/zh/gallery`).
 *
 * The page is pictures and captions only, so the document is the component's own markup: every
 * `alt` and caption a crawler reads here is the one a browser shows. No `image` is passed to
 * `withHead` on purpose — the social card for a gallery would be a montage nobody has drawn, and
 * the generated page carries no image that stands for all of them.
 */
function renderGallery(locale: 'en' | 'zh'): string {
  const copy = GALLERY_PAGE[locale];
  const root = renderToStaticMarkup(createElement(GalleryBody, { locale }));
  return withRoot(withHead(TEMPLATE, {
    title: copy.title,
    description: copy.description,
    canonicalPath: galleryPath(locale),
    language: copy.language,
    keywords: [...copy.keywords],
    structuredData: gallerySchema(locale, BASE_URL),
    alternates: [
      { hrefLang: 'en', href: `${BASE_URL}${GALLERY_PAGE.path}` },
      { hrefLang: 'zh-CN', href: `${BASE_URL}${GALLERY_PAGE.zhPath}` },
      { hrefLang: 'x-default', href: `${BASE_URL}${GALLERY_PAGE.path}` },
    ],
  }), root);
}

/**
 * The no-login guest style-conversion entry (`/try`).
 * Share pages (`/s/:code`) are intentionally omitted here and marked noindex.
 */
function renderGuestTry(): string {
  const presets = GUEST_TRY_PRESETS.map(
    item => `<article class="rounded-xl border border-outline-variant/30 bg-black/20 p-4"><h3 class="text-sm font-bold text-white">${escapeHtml(item.label)}</h3><p class="mt-1.5 text-xs leading-relaxed text-zinc-400">${escapeHtml(item.summary)}</p></article>`,
  ).join('');
  const boundaries = GUEST_TRY_PAGE.boundaries.map(item => `<li>${escapeHtml(item)}</li>`).join('');
  const faqs = GUEST_TRY_PAGE.faqs.map(
    item => `<article class="rounded-xl border border-outline-variant/20 bg-surface-low p-5"><h3 class="font-semibold text-white">${escapeHtml(item.q)}</h3><p class="mt-2.5 text-sm leading-relaxed text-zinc-300">${escapeHtml(item.a)}</p></article>`,
  ).join('');
  const related = GUEST_TRY_PAGE.related.map(
    item => `<a href="${escapeHtml(item.path)}" class="text-primary">${escapeHtml(item.label)} →</a>`,
  ).join(' · ');
  const safety = renderToStaticMarkup(createElement(SynthesisSafetyNotice, { zh: false }));
  const root = `<main class="mx-auto max-w-4xl px-6 pb-24 pt-32"><nav class="mb-8 text-sm text-zinc-500" aria-label="breadcrumb"><a href="/">DLSS5NVIDIA</a> <span aria-hidden="true">/</span> <span>Guest style conversion</span></nav><header><p class="text-primary text-xs font-semibold uppercase tracking-[0.2em]">${escapeHtml(GUEST_TRY_PAGE.eyebrow)}</p><h1 class="mt-3 text-4xl md:text-5xl font-headline font-bold text-white leading-tight">${escapeHtml(GUEST_TRY_PAGE.heading)}</h1><p class="mt-5 max-w-3xl text-base leading-relaxed text-zinc-300">${escapeHtml(GUEST_TRY_PAGE.lead)}</p></header><section class="mt-10 rounded-2xl border border-outline-variant/30 bg-surface-low p-6 sm:p-8"><h2 class="text-lg font-bold text-white">Three visual directions</h2><p class="mt-2 text-sm text-zinc-400">Upload one JPEG, PNG, or WebP frame (up to 10 MiB) in the interactive page to run one free conversion per day.</p><div class="mt-4 grid gap-3 sm:grid-cols-3">${presets}</div></section>${safety}<section class="mt-12 rounded-2xl border border-outline-variant/20 bg-surface-low p-6"><h2 class="text-xl font-bold text-white">Guest try limits &amp; boundaries</h2><ul class="mt-4 list-disc space-y-2.5 pl-5 text-sm leading-relaxed text-zinc-300">${boundaries}</ul></section><section class="mt-14" id="faq"><h2 class="text-2xl font-bold text-white">Frequently asked questions</h2><div class="mt-5 grid gap-4">${faqs}</div></section><section class="mt-14 border-t border-outline-variant/20 pt-8"><h2 class="text-lg font-bold text-white">Related pages</h2><p class="mt-4">${related}</p><p class="mt-5 text-xs text-zinc-500">Last updated: ${escapeHtml(GUEST_TRY_PAGE.dateModified)}</p></section></main>`;
  return withRoot(withHead(TEMPLATE, {
    title: GUEST_TRY_PAGE.title,
    description: GUEST_TRY_PAGE.description,
    canonicalPath: GUEST_TRY_PAGE.path,
    language: 'en-US',
    keywords: [...GUEST_TRY_PAGE.keywords],
    structuredData: guestTrySchema(BASE_URL),
  }), root);
}

/**
 * The daily video-paper index (`/ai-papers-with-video`, `/zh/ai-papers-with-video`).
 *
 * The document is the component's own markup: the list, the abstracts and the `<video>` elements
 * are the page, so a crawler that never runs JavaScript still reads every paper in it.
 */
function renderVideoPapers(locale: 'en' | 'zh'): string {
  const copy = VIDEO_PAPERS_PAGE[locale];
  const root = renderToStaticMarkup(createElement(VideoPapersBody, { locale }));
  return withRoot(withHead(TEMPLATE, {
    title: copy.title,
    description: copy.description,
    canonicalPath: videoPapersPath(locale),
    noindex: true,
    language: copy.language,
    keywords: [...copy.keywords],
    structuredData: videoPapersSchema(locale, BASE_URL),
    alternates: [
      { hrefLang: 'en', href: `${BASE_URL}${VIDEO_PAPERS_PAGE.path}` },
      { hrefLang: 'zh-CN', href: `${BASE_URL}${VIDEO_PAPERS_PAGE.zhPath}` },
      { hrefLang: 'x-default', href: `${BASE_URL}${VIDEO_PAPERS_PAGE.path}` },
    ],
  }), root);
}

/**
 * The free-window pre-announcement (`/topaz-free`, `/zh/topaz-free`).
 *
 * Static rather than hydrated on purpose: the page's whole job is to be read and to hand over one
 * address, so the copy, the seven lane statuses and the mailto link all have to exist without
 * JavaScript.
 */
function renderTopazFree(locale: 'en' | 'zh'): string {
  const copy = locale === 'zh' ? TOPAZ_FREE.zh : TOPAZ_FREE.en;
  const path = locale === 'zh' ? TOPAZ_FREE.zhPath : TOPAZ_FREE.path;
  const breadcrumbHome = locale === 'zh' ? '/zh' : '/';
  const lanes = TOPAZ_FREE.lanes.map(lane => {
    const live = lane.status === 'live';
    return `<article class="rounded-xl border p-5 ${live ? 'border-emerald-500/30 bg-emerald-500/[0.06]' : 'border-amber-500/30 bg-amber-500/[0.06]'}"><p class="text-sm font-semibold text-white">${escapeHtml(locale === 'zh' ? lane.name_cn : lane.name_en)} <span class="text-xs uppercase tracking-widest ${live ? 'text-emerald-400' : 'text-amber-400'}">${live ? (locale === 'zh' ? '已上线' : 'Live') : (locale === 'zh' ? '建设中' : 'Building')}</span></p><p class="mt-3 text-sm leading-relaxed text-zinc-300">${escapeHtml(locale === 'zh' ? lane.detail_cn : lane.detail_en)}</p><p class="mt-3"><a href="${escapeHtml(lane.href)}" class="text-primary text-sm">${locale === 'zh' ? '打开这一页' : 'Open the page'} →</a></p></article>`;
  }).join('');
  const offer = copy.offer.map(item => `<li>${escapeHtml(item)}</li>`).join('');
  const steps = copy.joinSteps.map((step, index) => `<li>${index + 1}. ${escapeHtml(step)}</li>`).join('');
  const promise = copy.promise.map(item => `<li>${escapeHtml(item)}</li>`).join('');
  const notPromise = copy.notPromise.map(item => `<li>${escapeHtml(item)}</li>`).join('');
  const faq = TOPAZ_FREE.faqs[locale].map(([question, answer]) => `<article class="rounded-xl border border-outline-variant/20 bg-surface-low p-5"><h3 class="font-semibold text-white">${escapeHtml(question)}</h3><p class="mt-3 text-sm leading-relaxed text-zinc-300">${escapeHtml(answer)}</p></article>`).join('');
  const related = copy.related.map(item => `<a href="${escapeHtml(item.path)}" class="text-primary">${escapeHtml(item.label)} →</a>`).join(' · ');
  const root = `<main class="pt-28 sm:pt-32 pb-20 px-5 max-w-[1100px] mx-auto w-full"><nav class="mb-8 text-sm text-zinc-500"><a href="${breadcrumbHome}">DLSS5NVIDIA</a> <span aria-hidden="true">/</span> <span>${escapeHtml(copy.heading)}</span></nav><header><p class="text-primary uppercase tracking-[0.2em] text-xs">${escapeHtml(copy.eyebrow)}</p><h1 class="mt-4 text-4xl md:text-5xl font-bold text-white leading-tight">${escapeHtml(copy.heading)}</h1><p class="mt-5 text-lg leading-relaxed text-zinc-300">${escapeHtml(copy.lead)}</p></header><figure class="mt-8 rounded-2xl overflow-hidden border border-outline-variant/20 bg-surface-low"><img src="${TOPAZ_FREE.image}" alt="${escapeHtml(locale === 'zh' ? TOPAZ_FREE.imageAlt_cn : TOPAZ_FREE.imageAlt_en)}" width="1200" height="630" fetchpriority="high" class="w-full object-cover" /><figcaption class="px-5 py-3 text-xs text-zinc-400">${locale === 'zh' ? '七条功能线的状态板：图由本站绘制，没有第三方截图。' : 'Lane status board — drawn here; no third-party screenshot.'}</figcaption></figure><section class="mt-12"><h2 class="text-2xl font-bold text-white">${escapeHtml(copy.statusLead)}</h2><p class="mt-3 text-sm leading-relaxed text-zinc-400">${escapeHtml(copy.statusNote)}</p><div class="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">${lanes}</div></section><section class="mt-14 rounded-2xl border border-primary/30 bg-primary/[0.06] p-6 sm:p-8"><h2 class="text-2xl font-bold text-white">${escapeHtml(copy.offerHeading)}</h2><ul class="mt-5 space-y-3 text-sm leading-relaxed text-zinc-200">${offer}</ul><p class="mt-5 text-xs leading-relaxed text-zinc-400">${escapeHtml(copy.offerNote)}</p></section><section class="mt-10 rounded-2xl border border-dashed border-primary/40 bg-surface-low p-6 sm:p-8" id="join"><h2 class="text-2xl font-bold text-white">${escapeHtml(copy.joinHeading)}</h2><ol class="mt-5 space-y-2 text-sm leading-relaxed text-zinc-300">${steps}</ol><p class="mt-6 rounded-lg border border-outline-variant/30 bg-black/30 px-4 py-3 font-mono text-sm text-white break-all">${escapeHtml(TOPAZ_FREE.email)}</p><p class="mt-2 text-xs text-zinc-400">${locale === 'zh' ? '主题：' : 'Subject: '}<span class="font-mono text-zinc-200">${escapeHtml(copy.subject)}</span></p><p class="mt-5"><a href="${escapeHtml(topazFreeMailto(locale))}" class="inline-block bg-primary text-black px-6 py-3 rounded-lg font-bold">${escapeHtml(copy.mailLabel)}</a></p><p class="mt-3 text-xs leading-relaxed text-zinc-400">${escapeHtml(copy.mailNote)}</p><p class="mt-2 text-xs leading-relaxed text-zinc-500">${escapeHtml(copy.legalNote)}</p></section><section class="mt-14 grid grid-cols-1 md:grid-cols-2 gap-6"><article class="rounded-xl border border-outline-variant/20 bg-surface-low p-6"><h2 class="text-xl font-bold text-white">${escapeHtml(copy.promiseHeading)}</h2><ul class="mt-4 space-y-3 text-sm leading-relaxed text-zinc-300">${promise}</ul></article><article class="rounded-xl border border-amber-500/25 bg-amber-500/[0.05] p-6"><h2 class="text-xl font-bold text-white">${locale === 'zh' ? '不承诺的部分' : 'What we do not promise'}</h2><ul class="mt-4 space-y-3 text-sm leading-relaxed text-zinc-300">${notPromise}</ul></article></section><section class="mt-16" id="faq"><h2 class="text-2xl font-bold text-white">${escapeHtml(copy.faqHeading)}</h2><div class="mt-5 grid gap-4">${faq}</div></section><section class="mt-16 border-t border-outline-variant/20 pt-8"><h2 class="text-xl font-bold text-white">${escapeHtml(copy.relatedHeading)}</h2><p class="mt-4">${related}</p><p class="mt-6 text-xs leading-relaxed text-zinc-500">${escapeHtml(copy.trademarkNote)}</p></section></main>`;
  return withRoot(withHead(TEMPLATE, {
    title: copy.title,
    description: copy.description,
    canonicalPath: path,
    language: copy.language,
    image: TOPAZ_FREE.image,
    keywords: [...copy.keywords],
    structuredData: topazFreeSchema(locale, BASE_URL),
    alternates: [
      { hrefLang: 'en', href: `${BASE_URL}${TOPAZ_FREE.path}` },
      { hrefLang: 'zh-CN', href: `${BASE_URL}${TOPAZ_FREE.zhPath}` },
      { hrefLang: 'x-default', href: `${BASE_URL}${TOPAZ_FREE.path}` },
    ],
  }), root);
}

/** Routes that are not prerendered fall back to the shell, so it carries the same origin as well. */
writeFileSync(resolve(DIST, 'index.html'), forThisDeployment(markPrerendered(TEMPLATE, '/')));

/**
 * `public/` is copied verbatim, and these files state the origin as an absolute URL. Rewriting them
 * here keeps one set of files truthful for every deployment; the default project is a no-op.
 */
for (const file of ['llms.txt', 'llms-full.txt', 'sitemap.xml', 'robots.txt']) {
  const target = resolve(DIST, file);
  if (!existsSync(target)) continue;
  let original = readFileSync(target, 'utf8');
  if (file === 'sitemap.xml' && profileHas('blog')) {
    const additions = ARTICLES.filter(article => article.assetBase).flatMap(article =>
      [undefined, 'zh'].map(locale => {
        const url = `${BASE_URL}${articlePath(article.slug, locale as 'zh' | undefined)}`;
        return original.includes(`<loc>${url}</loc>`) ? '' : `<url><loc>${url}</loc><lastmod>${article.checkedDate}</lastmod></url>`;
      })).join('\n');
    original = original.replace('</urlset>', `${additions}\n</urlset>`);
    if (!original.includes('xmlns:video=')) original = original.replace('<urlset ', '<urlset xmlns:video="http://www.google.com/schemas/sitemap-video/1.1" ');
    for (const media of Object.values(CORE_VIDEOS)) for (const locale of [undefined, 'zh'] as const) {
      const url = `${BASE_URL}${articlePath(media.slug, locale)}`;
      const copy = coreVideoCopy(media.slug, locale === 'zh');
      const marker = `<loc>${url}</loc><lastmod>`;
      original = original.replace(marker, `<loc>${url}</loc><video:video><video:thumbnail_loc>${BASE_URL}${media.thumbnailPath}</video:thumbnail_loc><video:title>${escapeHtml(copy.title)}</video:title><video:description>${escapeHtml(copy.description)}</video:description><video:content_loc>${BASE_URL}${media.contentPath}</video:content_loc><video:publication_date>${media.uploadDate}</video:publication_date></video:video><lastmod>`);
    }
    writeFileSync(target, original);
  }
  const adapted = withoutHiddenUrls(
    forThisDeployment(
      original.replaceAll(DEFAULT_SITE_URL, BASE_URL).replaceAll(DEFAULT_SUPPORT_EMAIL, SUPPORT_EMAIL),
    ),
  );
  // Dropping a block from the crawler notes leaves the blank line that separated it behind, so the
  // notes close up. The default project drops nothing, and so is still written byte for byte.
  const tidied = file === 'llms.txt' ? adapted.replace(/\n{3,}/g, '\n\n') : adapted;
  if (tidied !== original) writeFileSync(target, tidied);
}

console.log(`Pre-rendered ${ARTICLES.length} articles in 3 locales plus ${PODCAST_EPISODES.length + 1} podcast routes, ${TOOL_LANDINGS.length} SEO tools, ${USE_CASES.length} workflow guides and ${publishableSpecs().length + 1} micro tool routes, blog indexes and dashboard noindex.`);

if (profileHas('blog')) assertArticleMarkdownRendered(DIST);

// The English home is the static template, so it does not pass through writeRoute.
const homeDownloadLinks = coreArticleLinksFor('/');
if (profileHas('download') && homeDownloadLinks.length) {
  const homePath = resolve(DIST, 'index.html');
  const homeHtml = readFileSync(homePath, 'utf8');
  const additions = homeDownloadLinks.map(link => `<p data-core-article-link class="mx-auto max-w-[1000px] px-6 pb-8"><a class="text-primary underline" href="${escapeHtml(link.path)}">${escapeHtml(link.label)}</a></p>`).join('');
  const rootEnd = '</div>\n    <noscript>';
  if (!homeHtml.includes(rootEnd)) throw new Error('Missing home root boundary for additive links');
  writeFileSync(homePath, homeHtml.replace(rootEnd, `${additions}${rootEnd}`));
}
