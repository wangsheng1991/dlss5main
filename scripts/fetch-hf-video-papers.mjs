#!/usr/bin/env node
/**
 * Builds `src/content/videoPapers.json` — the papers behind `/ai-papers-with-video`.
 *
 * Hugging Face publishes a daily paper list at `huggingface.co/papers/date/<YYYY-MM-DD>`. The page
 * is server-rendered and carries the whole list as one `data-props` JSON attribute, so the scraper
 * reads that attribute instead of scraping card markup: `paper.id`, the authors, the abstract, the
 * GitHub and project links and `mediaUrls` all come from there.
 *
 * A paper counts as "with video" when its `mediaUrls` holds a video file (`mp4`, `mov`, `webm`) —
 * a GIF or a still image is not a video, and saying otherwise would inflate the count this page
 * prints. Videos are never downloaded or re-hosted: the page embeds the Hugging Face CDN URL the
 * paper itself publishes.
 *
 * Run:
 *   node scripts/fetch-hf-video-papers.mjs                  # yesterday (UTC), merged into the store
 *   node scripts/fetch-hf-video-papers.mjs --date 2026-12-01
 *   node scripts/fetch-hf-video-papers.mjs --backfill 7      # the last 7 complete days
 *   node scripts/fetch-hf-video-papers.mjs --keep 21         # how many days the store keeps
 *
 * Proxy: every request goes through `--proxy` (default `http://127.0.0.1:1082`, or `HF_PROXY`);
 * pass `--no-proxy` on a host that reaches Hugging Face directly.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const OUT = resolve('src/content/videoPapers.json');
const POSTERS = resolve('public/papers');
const POSTER_WIDTH = 1200;
const VIDEO_EXTENSIONS = ['.mp4', '.mov', '.webm', '.qt'];
const SUMMARY_LIMIT = 460;
const KEYWORD_LIMIT = 6;

const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const index = args.indexOf(`--${name}`);
  return index === -1 ? fallback : args[index + 1];
};
const has = (name) => args.includes(`--${name}`);

const proxy = has('no-proxy') ? null : flag('proxy', process.env.HF_PROXY || 'http://127.0.0.1:1082');
const posters = !has('no-posters');
const keep = Number(flag('keep', '14'));
const backfill = flag('backfill', null);
const explicitDate = flag('date', null);

/** The most recent day Hugging Face has finished publishing: yesterday in UTC. */
function yesterdayUtc() {
  const now = new Date();
  const day = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 1));
  return day.toISOString().slice(0, 10);
}

const dates = backfill
  ? Array.from({ length: Number(backfill) }, (_, offset) => {
      const day = new Date(`${explicitDate || yesterdayUtc()}T00:00:00Z`);
      day.setUTCDate(day.getUTCDate() - offset);
      return day.toISOString().slice(0, 10);
    })
  : [explicitDate || yesterdayUtc()];

function fetchPage(date) {
  const url = `https://huggingface.co/papers/date/${date}`;
  const argv = ['--silent', '--show-error', '--location', '--compressed', '-A', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)'];
  if (proxy) argv.push('--proxy', proxy);
  argv.push('-w', '\n%{http_code}', url);
  const raw = execFileSync('curl', argv, { encoding: 'utf8', maxBuffer: 24 * 1024 * 1024 });
  const split = raw.lastIndexOf('\n');
  const status = Number(raw.slice(split + 1));
  const html = raw.slice(0, split);
  if (status !== 200) throw new Error(`${url} answered ${status}`);
  return html;
}

/** Decodes the entity-escaped JSON in `data-props="…"` (no raw quote appears inside it). */
function readDailyPapers(html, date) {
  const marker = 'data-target="DailyPapers" data-props="';
  const start = html.indexOf(marker);
  if (start === -1) throw new Error(`${date}: the daily list is not in the page (layout changed?)`);
  const from = start + marker.length;
  const end = html.indexOf('"', from);
  const escaped = html.slice(from, end);
  const json = escaped.replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
  const data = JSON.parse(json);
  if (!Array.isArray(data.dailyPapers)) throw new Error(`${date}: no dailyPapers array in the payload`);
  return data;
}

const isVideo = (url) => VIDEO_EXTENSIONS.some((extension) => url.toLowerCase().split('?')[0].endsWith(extension));

/** Cuts the authors' abstract at a word boundary; the full text stays one click away. */
function excerpt(text) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (clean.length <= SUMMARY_LIMIT) return clean;
  const cut = clean.slice(0, SUMMARY_LIMIT);
  const space = cut.lastIndexOf(' ');
  return `${(space > SUMMARY_LIMIT * 0.7 ? cut.slice(0, space) : cut).replace(/[,;:.\s]+$/, '')}…`;
}

function toPaper(entry) {
  const paper = entry.paper || {};
  const media = [...new Set([...(entry.mediaUrls || []), ...(paper.mediaUrls || [])])];
  const videos = media.filter(isVideo);
  if (!videos.length) return null;
  const authors = (paper.authors || []).map((author) => author.name).filter(Boolean);
  const keywords = (paper.ai_keywords || [])
    .filter((keyword) => typeof keyword === 'string' && keyword.length <= 48)
    .slice(0, KEYWORD_LIMIT);
  return {
    id: paper.id,
    title: entry.title || paper.title,
    summary: excerpt(entry.summary || paper.summary),
    authors: authors.slice(0, 4),
    authorCount: authors.length,
    org: entry.organization?.fullname || entry.organization?.name || paper.organization?.fullname || paper.organization?.name || null,
    upvotes: paper.upvotes ?? 0,
    comments: entry.numComments ?? 0,
    publishedAt: (paper.publishedAt || entry.publishedAt || '').slice(0, 10),
    poster: null,
    fallbackPoster: entry.thumbnail || paper.thumbnail || null,
    videos,
    github: paper.githubRepo || null,
    project: paper.projectPage || null,
    keywords,
    paperUrl: `https://huggingface.co/papers/${paper.id}`,
    arxivUrl: `https://arxiv.org/abs/${paper.id}`,
  };
}

/**
 * A poster frame, cut from the paper's own video.
 *
 * The card is a video card, so the still above the play button should be the demo — not the paper's
 * teaser image, which is mostly text. `ffmpeg` reads only what it needs from the remote file (the
 * Hugging Face CDN answers range requests), so this costs a few hundred kilobytes per paper rather
 * than the whole clip. When it fails the card falls back to the teaser Hugging Face publishes.
 */
/** The measured frame already on disk, so a re-run keeps the poster it cut yesterday. */
function existingPoster(paper, date) {
  const target = resolve(POSTERS, date, `${paper.id}.jpg`);
  if (!existsSync(target) || statSync(target).size < 2000) return null;
  const size = execFileSync('sips', ['-g', 'pixelWidth', '-g', 'pixelHeight', target], { encoding: 'utf8' });
  const width = Number(size.match(/pixelWidth:\s*(\d+)/)?.[1]);
  const height = Number(size.match(/pixelHeight:\s*(\d+)/)?.[1]);
  if (!width || !height) return null;
  return { poster: `/papers/${date}/${paper.id}.jpg`, posterWidth: width, posterHeight: height };
}

function posterFor(paper, date) {
  const known = existingPoster(paper, date);
  if (known) return known;
  const dir = resolve(POSTERS, date);
  mkdirSync(dir, { recursive: true });
  const target = resolve(dir, `${paper.id}.jpg`);
  const env = proxy ? { ...process.env, http_proxy: proxy, https_proxy: proxy } : process.env;
  if (!existsSync(target) || statSync(target).size < 2000) {
    let wrote = false;
    for (const at of ['2', '0.5']) {
      try {
        execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-ss', at, '-i', paper.videos[0], '-frames:v', '1', '-vf', `scale=${POSTER_WIDTH}:-2`, '-q:v', '4', target], { stdio: 'ignore', timeout: 180_000, env });
        if (existsSync(target) && statSync(target).size > 2000) { wrote = true; break; }
      } catch { /* try the next timestamp */ }
    }
    if (!wrote) return null;
  }
  return existingPoster(paper, date);
}

function scrape(date) {
  const data = readDailyPapers(fetchPage(date), date);
  // A day with no list redirects to the nearest one, so the payload names its own date. Trusting the
  // requested date here would publish yesterday's papers under today's name — the whole point of
  // the check is that the archive never repeats a list it already showed.
  if (data.dateString && data.dateString !== date) {
    return { date, redirectedTo: data.dateString, totalPapers: 0, videoPaperCount: 0, papers: [] };
  }
  const papers = data.dailyPapers.map(toPaper).filter(Boolean);
  const videosInList = data.dailyPapers.filter((entry) => [...(entry.mediaUrls || [])].some(isVideo)).length;
  return {
    date,
    totalPapers: data.dailyPapers.length,
    videoPaperCount: videosInList,
    papers,
  };
}

/*
 * The file the site imports carries the newest published day in full and every older day as a
 * short archive (eight titles), because only the newest day's cards are rendered: keeping fourteen
 * days of abstracts and video URLs in the bundle would add tens of kilobytes a day for markup no
 * page shows. An older day can always be re-scraped with `--date`.
 */
const store = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : { latest: null, earlier: [] };
const byDate = new Map();
if (store.latest) byDate.set(store.latest.date, store.latest);
for (const day of store.earlier || []) byDate.set(day.date, day);

for (const date of dates) {
  const day = scrape(date);
  byDate.set(day.date, day);
  console.log(day.redirectedTo
    ? `${date}: no list published (redirects to ${day.redirectedTo})`
    : `${date}: ${day.videoPaperCount} of ${day.totalPapers} papers carry a video, ${day.papers.length} records kept`);
}

const days = [...byDate.values()].sort((a, b) => b.date.localeCompare(a.date)).slice(0, keep);
const leadDate = days.find((day) => !day.redirectedTo)?.date;
const latest = days.find((day) => day.date === leadDate) || null;
const earlier = days
  .filter((day) => day.date !== leadDate)
  .map((day) => ({
    date: day.date,
    totalPapers: day.totalPapers,
    videoPaperCount: day.videoPaperCount,
    ...(day.redirectedTo ? { redirectedTo: day.redirectedTo } : {}),
    archive: (day.papers || day.archive || []).slice(0, 8).map((paper) => ({ id: paper.id, title: paper.title, paperUrl: paper.paperUrl })),
  }));

if (latest && !posters) {
  // `--no-posters` skips ffmpeg, it does not throw away frames already on disk.
  for (const paper of latest.papers) Object.assign(paper, existingPoster(paper, latest.date) ?? {});
}

if (latest && posters) {
  const queue = latest.papers.filter((paper) => paper.videos[0]);
  let cursor = 0;
  const worker = async () => {
    while (cursor < queue.length) {
      const paper = queue[cursor++];
      const poster = posterFor(paper, latest.date);
      if (poster) Object.assign(paper, poster);
    }
  };
  await Promise.all(Array.from({ length: 4 }, worker));
  const done = latest.papers.filter((paper) => paper.poster).length;
  console.log(`posters: ${done} of ${latest.papers.length} frames cut from the videos, the rest fall back to Hugging Face's teaser`);
}

// Only the newest day is rendered as cards, so its posters are the only ones worth keeping — older
// frames would grow the repository by a few megabytes a day for pictures no page shows.
if (existsSync(POSTERS)) {
  for (const entry of readdirSync(POSTERS)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(entry) || entry === latest?.date) continue;
    rmSync(resolve(POSTERS, entry), { recursive: true, force: true });
  }
}

writeFileSync(OUT, `${JSON.stringify({
  generatedAt: new Date().toISOString(),
  sourceTemplate: 'https://huggingface.co/papers/date/{date}',
  videoRule: 'a paper whose media list contains an mp4, mov or webm file',
  latest,
  earlier,
}, null, 2)}\n`);
console.log(`wrote src/content/videoPapers.json — ${latest?.papers.length ?? 0} paper(s) for ${latest?.date ?? 'no day'}, ${earlier.length} earlier day(s)`);
