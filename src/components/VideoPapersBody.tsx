import {
  EARLIER_VIDEO_PAPER_DAYS,
  LATEST_VIDEO_PAPER_DAY,
  VIDEO_PAPER_TOTALS,
  videoPaperSourceUrl,
  type VideoPaper,
} from '../content/videoPapers';
import { VIDEO_PAPERS_PAGE, type VideoPapersLocale, videoPapersPath } from '../content/videoPapersPage';

/**
 * The daily video-paper index, in its own module because `scripts/prerender-seo.ts` renders it to
 * static markup: the list, the abstracts and the `<video>` elements have to exist without
 * JavaScript. It carries no state and links with plain anchors (no router under
 * `renderToStaticMarkup`).
 *
 * The videos are Hugging Face's, embedded with `preload="none"` and a poster, so opening the page
 * costs one thumbnail per card rather than a clip per card. Nothing is copied onto this site.
 */
function authorLine(paper: VideoPaper, label: string) {
  const named = paper.authors.join(', ');
  const rest = paper.authorCount > paper.authors.length ? ` +${paper.authorCount - paper.authors.length}` : '';
  return `${named}${rest}${paper.org ? ` · ${paper.org}` : ''} · ${paper.authorCount} ${label}`;
}

function PaperCard({ paper, locale }: { paper: VideoPaper; locale: VideoPapersLocale; key?: string }) {
  const copy = VIDEO_PAPERS_PAGE[locale];
  const video = paper.videos[0];
  const poster = paper.poster ?? paper.fallbackPoster ?? undefined;
  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-outline-variant/20 bg-surface-low">
      <video
        controls
        preload="none"
        playsInline
        poster={poster}
        aria-label={paper.title}
        className="aspect-video w-full bg-black object-cover"
      >
        <source src={video} />
        <a href={paper.paperUrl}>{paper.title}</a>
      </video>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <h3 className="text-base font-semibold leading-snug text-white">
          <a href={paper.paperUrl} className="hover:text-primary">{paper.title}</a>
        </h3>
        <p className="text-xs leading-relaxed text-zinc-400">{authorLine(paper, copy.meta.authors)}</p>
        <p className="text-sm leading-relaxed text-zinc-300">{paper.summary}</p>
        {paper.keywords.length > 0 && (
          <ul className="flex flex-wrap gap-1.5">
            {paper.keywords.slice(0, 4).map(keyword => (
              <li key={keyword} className="rounded-md border border-outline-variant/25 px-2 py-0.5 text-[11px] text-zinc-400">{keyword}</li>
            ))}
          </ul>
        )}
        <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-outline-variant/15 pt-3 text-xs">
          <a href={paper.paperUrl} className="text-primary">{copy.cardLinks.paper} ↗</a>
          <a href={paper.arxivUrl} className="text-primary">{copy.cardLinks.arxiv} ↗</a>
          {paper.github && <a href={paper.github} className="text-primary">{copy.cardLinks.code} ↗</a>}
          {paper.project && <a href={paper.project} className="text-primary">{copy.cardLinks.project} ↗</a>}
          <span className="text-zinc-500">▲ {paper.upvotes} {copy.meta.upvotes}</span>
          <span className="text-zinc-500">💬 {paper.comments} {copy.meta.comments}</span>
          {paper.videos.length > 1 && <span className="text-zinc-500">+{paper.videos.length - 1} {copy.cardLinks.more}</span>}
        </div>
      </div>
    </article>
  );
}

export default function VideoPapersBody({ locale }: { locale: VideoPapersLocale }) {
  const copy = VIDEO_PAPERS_PAGE[locale];
  const day = LATEST_VIDEO_PAPER_DAY;
  const home = locale === 'zh' ? '/zh' : '/';
  const otherLocale: VideoPapersLocale = locale === 'zh' ? 'en' : 'zh';
  return (
    <main className="mx-auto w-full max-w-[1200px] px-5 pb-24 pt-28 sm:pt-32">
      <nav className="mb-8 text-sm text-zinc-500">
        <a href={home} className="hover:text-primary">{locale === 'zh' ? '首页' : 'DLSS5NVIDIA'}</a>
        <span aria-hidden="true"> / </span>
        <span>{copy.heading}</span>
      </nav>

      <header className="max-w-4xl">
        <p className="text-xs uppercase tracking-[0.2em] text-primary">{copy.eyebrow}</p>
        <h1 className="mt-4 text-4xl font-bold leading-tight text-white md:text-5xl">{copy.heading}</h1>
        <p className="mt-5 text-lg leading-relaxed text-zinc-300">
          {copy.lead(day.videoPaperCount, day.totalPapers, day.date)}
        </p>
        <p className="mt-3 text-xs text-zinc-500">
          {copy.meta.updated} {VIDEO_PAPERS_PAGE.checkedDate} · {copy.figureNote(day.papers.length)}
        </p>
      </header>

      <section className="mt-10 rounded-2xl border border-outline-variant/20 bg-surface-low p-6 sm:p-8" aria-labelledby="method-heading">
        <h2 id="method-heading" className="text-xl font-bold text-white">{copy.methodHeading}</h2>
        <ul className="mt-4 space-y-3 text-sm leading-relaxed text-zinc-300">
          {copy.method.map(item => <li key={item.slice(0, 40)} className="flex gap-2"><span className="text-primary" aria-hidden="true">·</span><span>{item}</span></li>)}
        </ul>
      </section>

      <section className="mt-14" aria-labelledby="list-heading">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="list-heading" className="text-2xl font-bold text-white">{copy.latestHeading(day.date)}</h2>
          <p className="text-xs text-zinc-500">{copy.archiveCount(day.videoPaperCount, day.totalPapers)}</p>
        </div>
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {day.papers.map(paper => <PaperCard key={paper.id} paper={paper} locale={locale} />)}
        </div>
      </section>

      {EARLIER_VIDEO_PAPER_DAYS.length > 0 && (
        <section className="mt-16" aria-labelledby="archive-heading">
          <h2 id="archive-heading" className="text-2xl font-bold text-white">{copy.archiveHeading}</h2>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-zinc-400">{copy.archiveNote}</p>
          <ul className="mt-6 divide-y divide-outline-variant/15 rounded-xl border border-outline-variant/20 bg-surface-low">
            {EARLIER_VIDEO_PAPER_DAYS.map(previous => (
              <li key={previous.date} className="p-4 sm:p-5">
                {previous.redirectedTo ? (
                  <p className="text-sm text-zinc-400">{copy.archiveRedirect(previous.date, previous.redirectedTo)}</p>
                ) : (
                  <>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <a href={videoPaperSourceUrl(previous.date)} className="text-sm font-semibold text-white hover:text-primary">{previous.date}</a>
                      <span className="text-xs text-zinc-500">{copy.archiveCount(previous.videoPaperCount, previous.totalPapers)}</span>
                    </div>
                    <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                      {previous.archive.slice(0, 4).map(paper => (
                        <li key={paper.id}><a href={paper.paperUrl} className="text-zinc-300 hover:text-primary">{paper.title}</a></li>
                      ))}
                    </ul>
                  </>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-2" aria-labelledby="sources-heading">
        <article className="rounded-xl border border-outline-variant/20 bg-surface-low p-6">
          <h2 id="sources-heading" className="text-xl font-bold text-white">{copy.sourceHeading}</h2>
          <p className="mt-4 text-sm leading-relaxed text-zinc-300">{copy.sourceNote(day.date)}</p>
          <p className="mt-4 break-all text-xs text-zinc-500">
            <a href={videoPaperSourceUrl(day.date)} className="hover:text-primary">{videoPaperSourceUrl(day.date)}</a>
          </p>
        </article>
        <article className="rounded-xl border border-primary/25 bg-primary/5 p-6">
          <h2 className="text-xl font-bold text-white">{copy.ctaHeading}</h2>
          <p className="mt-4 text-sm leading-relaxed text-zinc-300">{copy.ctaBody(VIDEO_PAPER_TOTALS.days, VIDEO_PAPER_TOTALS.papers)}</p>
          <p className="mt-5">
            <a href={copy.ctaHref} className="inline-block rounded-lg bg-primary px-5 py-3 font-bold text-black">{copy.cta} →</a>
          </p>
          <p className="mt-4">
            <a href={videoPapersPath(otherLocale)} className="text-sm text-primary">
              {otherLocale === 'zh' ? '中文版 →' : 'English version →'}
            </a>
          </p>
        </article>
      </section>

      <section className="mt-16 border-t border-outline-variant/20 pt-8">
        <h2 className="text-xl font-bold text-white">{copy.relatedHeading}</h2>
        <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
          {copy.related.map(item => (
            <li key={item.path}><a href={item.path} className="text-primary">{item.label} →</a></li>
          ))}
        </ul>
        <p className="mt-6 text-xs leading-relaxed text-zinc-500">{copy.trademark}</p>
      </section>
    </main>
  );
}
