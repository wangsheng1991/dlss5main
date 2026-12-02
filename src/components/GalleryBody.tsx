import { GALLERY_GROUPS, GALLERY_IMAGES, type GalleryGroup, type GalleryItem } from '../content/gallery';
import { GALLERY_PAGE, type GalleryLocale } from '../content/galleryPage';

/**
 * The gallery body, in its own module because `scripts/prerender-seo.ts` renders it to static markup
 * for crawlers: a page whose point is its pictures must still have its text — and its alt text —
 * without JavaScript. It carries no state and links with plain anchors (no router under
 * `renderToStaticMarkup`).
 */

const COLUMNS: Record<number, string> = { 1: 'grid-cols-1', 2: 'grid-cols-2', 3: 'grid-cols-3' };

function Tile({ item, locale }: { item: GalleryItem; locale: GalleryLocale; key?: string }) {
  const copy = GALLERY_PAGE[locale];
  const framed = [
    ...(item.before
      ? [{ src: item.before, width: item.beforeWidth ?? item.width, height: item.beforeHeight ?? item.height, label: copy.runLabel }]
      : []),
    ...(item.extra
      ? [{ src: item.extra, width: item.extraWidth ?? item.width, height: item.extraHeight ?? item.height, label: copy.extraLabel }]
      : []),
    { src: item.after, width: item.width, height: item.height, label: copy.resultLabel },
  ];
  const caption = item.caption[locale];
  return (
    <figure className="mb-4 break-inside-avoid overflow-hidden rounded-xl border border-outline-variant/20 bg-surface-low">
      <div className={`grid gap-px bg-outline-variant/20 ${COLUMNS[framed.length] ?? 'grid-cols-1'}`}>
        {framed.map((image, index) => (
          <div
            key={image.src}
            /* Every picture in a multi-picture card gets the result's frame and is fitted inside it,
               so a pair of different shapes never crops the input it is being compared with. */
            style={framed.length > 1 ? { aspectRatio: `${item.width} / ${item.height}` } : undefined}
            className="bg-black/30"
          >
            <img
              src={image.src}
              alt={framed.length > 1 ? `${caption} — ${image.label}` : caption}
              width={image.width}
              height={image.height}
              loading={index === 0 ? 'eager' : 'lazy'}
              decoding="async"
              className={`w-full ${framed.length > 1 ? 'h-full object-contain' : 'object-cover'}`}
            />
          </div>
        ))}
      </div>
      <figcaption className="px-3 py-2 text-xs text-zinc-400">
        {item.href ? <a href={item.href} className="hover:text-primary">{caption} →</a> : caption}
      </figcaption>
    </figure>
  );
}

function Group({ group, locale }: { group: GalleryGroup; locale: GalleryLocale; key?: string }) {
  const copy = GALLERY_PAGE[locale];
  // A group of wide strips is laid out full width; everything else flows in columns, so a portrait
  // pair and a square example can sit next to each other without either being cropped to a frame.
  const wideOnly = group.items.every(item => item.width / item.height >= 2);
  return (
    <section className="mt-14" aria-labelledby={`${group.id}-heading`}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id={`${group.id}-heading`} className="text-2xl font-bold text-white">{group.title[locale]}</h2>
        <p className="text-xs text-zinc-500">{copy.countLabel(group.items.length)}</p>
      </div>
      {group.note && <p className="mt-3 max-w-3xl text-sm leading-relaxed text-zinc-400">{group.note[locale]}</p>}
      {wideOnly ? (
        <div className="mt-6 grid grid-cols-1 gap-4">
          {group.items.map(item => <Tile key={item.after + item.caption.en} item={item} locale={locale} />)}
        </div>
      ) : (
        <div className="mt-6 columns-1 gap-4 sm:columns-2 lg:columns-3">
          {group.items.map(item => <Tile key={item.after + item.caption.en} item={item} locale={locale} />)}
        </div>
      )}
    </section>
  );
}

export default function GalleryBody({ locale }: { locale: GalleryLocale }) {
  const copy = GALLERY_PAGE[locale];
  return (
    <main lang={copy.language} className="pt-28 sm:pt-32 pb-20 px-5 max-w-[1200px] mx-auto w-full">
      <nav className="mb-8 text-sm text-zinc-500" aria-label="breadcrumb">
        <a href={locale === 'zh' ? '/zh' : '/'} className="hover:text-primary">DLSS5NVIDIA</a>
        <span aria-hidden="true" className="mx-2">/</span>
        <span>{copy.heading}</span>
      </nav>

      <header className="max-w-3xl">
        <p className="text-primary uppercase tracking-[0.2em] text-xs">{copy.eyebrow}</p>
        <h1 className="mt-4 text-4xl md:text-5xl font-bold tracking-tight text-white leading-tight">{copy.heading}</h1>
        <p className="mt-5 text-lg leading-relaxed text-zinc-300">{copy.lead}</p>
        <p className="mt-4 text-xs leading-relaxed text-zinc-400">{copy.note}</p>
      </header>

      <nav className="mt-8 flex flex-wrap gap-2 text-xs" aria-label={locale === 'zh' ? '跳转到某一组' : 'Jump to a group'}>
        {GALLERY_GROUPS.map(group => (
          <a key={group.id} href={`#${group.id}-heading`} className="rounded-full border border-outline-variant/30 px-3 py-1.5 text-zinc-300 hover:border-primary hover:text-primary">
            {group.title[locale]} · {group.items.length}
          </a>
        ))}
      </nav>

      {GALLERY_GROUPS.map(group => <Group key={group.id} group={group} locale={locale} />)}

      <section className="mt-16 rounded-2xl border border-primary/30 bg-primary/[0.06] p-6 sm:p-8">
        <h2 className="text-2xl font-bold text-white">{locale === 'zh' ? `${GALLERY_IMAGES} 张之后` : `After ${GALLERY_IMAGES} pictures`}</h2>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-zinc-300">
          {locale === 'zh'
            ? '每张图都来自站上的某个工具，顶栏里挑一个就能自己跑一次；带参数的运行记录在证据页，试衣的两张参考怎么选写在参考指南里。'
            : 'Every picture here came from one of the tools in the top menu — run one yourself. The runs with their settings are on the evidence page, and how to choose a try-on\u2019s two references is in the reference guide.'}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href="/dashboard?tool=tryon&amp;sample=tryon" className="inline-block bg-primary text-black px-6 py-3 rounded-lg font-bold">{copy.cta} →</a>
          <a href={copy.evidenceHref} className="inline-block border border-primary/50 text-primary px-5 py-3 rounded-lg font-semibold">{copy.evidenceCta} →</a>
        </div>
        <p className="mt-3 text-xs text-zinc-500">{copy.ctaNote}</p>
      </section>

      <section className="mt-16 border-t border-outline-variant/20 pt-8">
        <h2 className="text-xl font-bold text-white">{copy.relatedHeading}</h2>
        <p className="mt-4 space-x-3">
          {copy.related.map(item => (
            <a key={item.path} href={item.path} className="text-primary">{item.label} →</a>
          ))}
        </p>
      </section>
    </main>
  );
}
