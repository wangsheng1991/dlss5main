import { GEO_GUIDE_FAQ } from '../content/geoAnswers';
import { STYLE_HELP_COPY, STYLE_HELP_IMAGES, styleHelpEvidencePath, type StyleHelpLocale } from '../content/styleConversionHelp';

/** Shared by the interactive route and Node prerender; no router or Helmet dependency. */
export default function StyleConversionHelpBody({ locale = 'en' }: { locale?: StyleHelpLocale }) {
  const copy = STYLE_HELP_COPY[locale];
  const zh = locale === 'zh';
  return <main className="pt-28 sm:pt-32 pb-24 px-5 max-w-[1100px] mx-auto" data-content-tier="core">
    <nav className="mb-8 text-sm text-zinc-500" aria-label="Breadcrumb"><a href={zh ? '/zh' : '/'}>DLSS5NVIDIA</a><span className="mx-2" aria-hidden="true">/</span>{copy.heading}</nav>
    <header className="max-w-4xl">
      <p className="text-xs uppercase tracking-[0.2em] text-primary">{copy.eyebrow}</p>
      <h1 className="mt-4 text-4xl md:text-6xl leading-tight font-headline font-bold text-white">{copy.heading}</h1>
      <p className="mt-6 text-lg leading-relaxed text-zinc-300">{copy.lead}</p>
      <p className="mt-4 text-sm leading-relaxed text-zinc-400">{copy.boundary}</p>
      <div className="mt-7 flex flex-wrap gap-3"><a href="/dashboard?tool=game-character-style&sample=characterStyle" className="rounded-lg bg-primary text-black font-semibold px-5 py-3">{copy.start} →</a><a href={zh ? '/zh/download' : '/download'} className="rounded-lg border border-outline-variant/40 text-zinc-200 px-5 py-3">{copy.studio} →</a></div>
    </header>
    <section className="mt-12 rounded-2xl border border-outline-variant/20 bg-surface-low p-5 sm:p-7" aria-labelledby="help-visual-heading">
      <h2 id="help-visual-heading" className="text-2xl font-headline font-bold text-white">{copy.visualHeading}</h2>
      <p className="mt-3 text-sm leading-relaxed text-zinc-400">{copy.visualNote}</p>
      <div className="mt-6 grid sm:grid-cols-2 gap-4">{STYLE_HELP_IMAGES.game.map((img, i) => <figure key={img.src} className="overflow-hidden rounded-xl border border-outline-variant/20"><img src={img.src} width={img.width} height={img.height} alt={copy.gameAlts[i]} className="w-full h-auto" loading={i === 0 ? 'eager' : 'lazy'} fetchPriority={i === 0 ? 'high' : undefined}/><figcaption className="p-3 text-sm text-zinc-300">{copy.gameLabels[i]}</figcaption></figure>)}</div>
    </section>
    {copy.groups.map((group, groupIndex) => <section key={group.title} className="mt-14" aria-labelledby={`help-group-${groupIndex}`}>
      <p className="text-primary text-xs font-label tracking-widest">0{groupIndex + 1}</p>
      <h2 id={`help-group-${groupIndex}`} className="mt-2 text-2xl md:text-3xl font-headline font-bold text-white">{group.title}</h2>
      <p className="mt-3 text-sm leading-relaxed text-zinc-400">{group.note}</p>
      <div className="mt-6 grid gap-4">{GEO_GUIDE_FAQ[locale].slice(groupIndex * 4, groupIndex * 4 + 4).map(([question, answer], offset) => <article key={question} className="rounded-xl border border-outline-variant/20 bg-surface-low p-5 sm:p-6" data-help-question>
        <h3 className="text-lg font-semibold text-white">{question}</h3>
        <p className="mt-3 text-zinc-300 text-sm leading-relaxed" data-help-answer>{answer}</p>
        <a href={styleHelpEvidencePath(groupIndex * 4 + offset, locale)} className="inline-block mt-3 text-sm text-primary hover:underline">{copy.evidence} →</a>
      </article>)}</div>
      <nav className="mt-5 flex flex-wrap gap-x-6 gap-y-3 rounded-xl border border-primary/25 bg-primary/5 p-5" aria-label={group.title}>{group.links.map(([href, label]) => <a key={href} href={href} className="text-sm font-semibold text-primary hover:underline">{label} →</a>)}</nav>
    </section>)}
    <section className="mt-14 rounded-2xl border border-outline-variant/20 bg-surface-low p-5 sm:p-7" aria-labelledby="help-measured-heading">
      <h2 id="help-measured-heading" className="text-2xl font-headline font-bold text-white">{copy.measuredHeading}</h2>
      <p className="mt-3 text-sm leading-relaxed text-zinc-400">{copy.measuredNote}</p>
      <div className="mt-6 grid sm:grid-cols-2 gap-5 max-w-3xl mx-auto">{STYLE_HELP_IMAGES.measured.map((img, i) => <figure key={img.src} className="overflow-hidden rounded-xl border border-outline-variant/20"><img src={img.src} width={img.width} height={img.height} alt={copy.measuredAlts[i]} className="w-full h-auto" loading="lazy"/><figcaption className="p-3 text-sm text-zinc-300">{copy.measuredLabels[i]}</figcaption></figure>)}</div>
      <a className="inline-block mt-5 text-sm text-primary hover:underline" href={`${zh ? '/zh' : ''}/before-after`}>{copy.measuredLink} →</a>
    </section>
    <section className="mt-14 border-t border-outline-variant/20 pt-8" aria-labelledby="help-related-heading"><h2 id="help-related-heading" className="text-2xl font-headline font-bold text-white">{copy.relatedHeading}</h2><ul className="mt-5 grid sm:grid-cols-2 gap-4">{copy.related.map(([href, label]) => <li key={href}><a href={href} className="text-primary hover:underline">{label} →</a></li>)}</ul></section>
  </main>;
}
