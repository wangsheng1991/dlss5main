import data from './videoPapers.json';

/**
 * The papers behind `/ai-papers-with-video`, typed.
 *
 * `videoPapers.json` is written by `scripts/fetch-hf-video-papers.mjs` — it reads
 * `huggingface.co/papers/date/<date>` once a day. Everything on the page comes from that file: the
 * counts it prints, the abstracts it quotes, the video URLs it embeds. Nothing here is hand-typed.
 *
 * The file keeps the newest published day in full (titles, abstracts, authors, videos) and older
 * days as eight titles each, because only the newest day is rendered as cards. A day Hugging Face
 * has no list for stays in the file with `redirectedTo`, so the page can say so instead of showing
 * the previous list under a new date.
 */
export type VideoPaper = {
  id: string;
  title: string;
  /** The authors' own abstract, cut at a word boundary — see `SUMMARY_LIMIT` in the scraper. */
  summary: string;
  authors: string[];
  authorCount: number;
  org: string | null;
  upvotes: number;
  comments: number;
  /** The arXiv submission date, as Hugging Face prints it. */
  publishedAt: string;
  /** A frame cut from the paper's own video, served from this site (`/papers/<date>/<id>.jpg`). */
  poster: string | null;
  posterWidth?: number;
  posterHeight?: number;
  /** Hugging Face's teaser image, used when no frame could be cut. */
  fallbackPoster: string | null;
  videos: string[];
  github: string | null;
  project: string | null;
  keywords: string[];
  paperUrl: string;
  arxivUrl: string;
};

export type VideoPaperDay = {
  date: string;
  totalPapers: number;
  videoPaperCount: number;
  /** Set when Hugging Face has no list for this date and redirects to another one. */
  redirectedTo?: string;
  papers: VideoPaper[];
};

export type VideoPaperArchiveDay = Omit<VideoPaperDay, 'papers'> & {
  archive: Array<Pick<VideoPaper, 'id' | 'title' | 'paperUrl'>>;
};

type Store = {
  generatedAt: string;
  sourceTemplate: string;
  videoRule: string;
  latest: VideoPaperDay | null;
  earlier: VideoPaperArchiveDay[];
};

const store = data as unknown as Store;

export const VIDEO_PAPERS_GENERATED_AT = store.generatedAt;
export const VIDEO_PAPERS_UPDATED_AT = store.generatedAt.slice(0, 10);

/** The newest day that published a list — the day the page leads with. */
export const LATEST_VIDEO_PAPER_DAY: VideoPaperDay =
  store.latest ?? { date: '', totalPapers: 0, videoPaperCount: 0, papers: [] };

/** Older days, newest first: real lists with eight titles, and the empty dates marked as such. */
export const EARLIER_VIDEO_PAPER_DAYS: VideoPaperArchiveDay[] = store.earlier;

export const VIDEO_PAPER_TOTALS = {
  days: [LATEST_VIDEO_PAPER_DAY, ...EARLIER_VIDEO_PAPER_DAYS].filter(day => !day.redirectedTo).length,
  papers: [LATEST_VIDEO_PAPER_DAY, ...EARLIER_VIDEO_PAPER_DAYS].reduce((sum, day) => sum + day.videoPaperCount, 0),
};

export const videoPaperSourceUrl = (date: string) => `https://huggingface.co/papers/date/${date}`;
