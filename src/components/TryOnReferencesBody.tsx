import { TRY_ON_REFERENCES, type TryOnReferencesLocale } from '../content/tryOnReferences';

/**
 * The body of the try-on reference page, in its own module because `scripts/prerender-seo.ts` renders
 * it to static markup for crawlers: the page's job is to be read and quoted, so its text must exist
 * without JavaScript. That import happens in Node, where the page module's `SEO` import (and with it
 * `react-helmet-async`) would fail to load — so the body links with plain anchors and pulls in
 * nothing but content. Anything added here shows up in both the document and the app.
 */
export default function TryOnReferencesBody({ locale }: { locale: TryOnReferencesLocale }) {
  const copy = TRY_ON_REFERENCES[locale];
  return (
    <main lang={copy.language} className="pt-28 sm:pt-32 pb-20 px-5 max-w-[1100px] mx-auto w-full">
      <nav className="mb-8 text-sm text-zinc-500" aria-label="breadcrumb">
        <a href={locale === 'zh' ? '/zh' : '/'} className="hover:text-primary">DLSS5NVIDIA</a>
        <span aria-hidden="true" className="mx-2">/</span>
        <span>{copy.heading}</span>
      </nav>

      <header className="max-w-3xl">
        <p className="text-primary uppercase tracking-[0.2em] text-xs">{copy.eyebrow}</p>
        <h1 className="mt-4 text-4xl md:text-5xl font-bold tracking-tight text-white leading-tight">{copy.heading}</h1>
        <p className="mt-5 text-lg leading-relaxed text-zinc-300">{copy.lead}</p>
        <p className="mt-4 text-xs leading-relaxed text-zinc-400">{copy.attributionNote}</p>
      </header>

      <figure className="mt-12">
        <figcaption className="max-w-3xl">
          <h2 className="text-2xl font-bold text-white">{copy.caseHeading}</h2>
          <p className="mt-3 text-sm leading-relaxed text-zinc-400">{copy.caseLead}</p>
        </figcaption>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
          {copy.caseInputs.map(input => (
            <figure key={input.src} className="overflow-hidden rounded-xl border border-outline-variant/20 bg-surface-low">
              <img src={input.src} alt={input.alt} width={input.width} height={input.height} loading="lazy" decoding="async" className="w-full object-cover" />
              <figcaption className="px-3 py-2 text-xs text-zinc-400">{input.label}</figcaption>
            </figure>
          ))}
          <figure className="col-span-2 overflow-hidden rounded-xl border border-primary/40 bg-surface-low sm:col-span-1">
            <img src={copy.caseOutput.src} alt={copy.caseOutput.alt} width={copy.caseOutput.width} height={copy.caseOutput.height} fetchPriority="high" decoding="async" className="w-full object-cover" />
            <figcaption className="px-3 py-2 text-xs text-primary">{copy.caseOutput.label}</figcaption>
          </figure>
        </div>
        <div className="mt-6 rounded-xl border border-outline-variant/20 bg-surface-low p-5">
          <h3 className="text-sm font-semibold text-white">{copy.caseLookHeading}</h3>
          <ul className="mt-3 space-y-2 text-sm leading-relaxed text-zinc-300">
            {copy.caseLook.map(item => (
              <li key={item} className="flex gap-2"><span aria-hidden="true" className="text-primary">·</span>{item}</li>
            ))}
          </ul>
        </div>
      </figure>

      <section className="mt-14" aria-labelledby="details-heading">
        <h2 id="details-heading" className="text-2xl font-bold text-white">{copy.detailsHeading}</h2>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-zinc-400">{copy.detailsLead}</p>
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {copy.details.map(detail => (
            <figure key={detail.src} className="overflow-hidden rounded-xl border border-outline-variant/20 bg-surface-low">
              <img src={detail.src} alt={detail.alt} width={detail.width} height={detail.height} loading="lazy" decoding="async" className="w-full bg-black/20 object-cover" />
              <figcaption className="p-4">
                <p className="text-xs uppercase tracking-widest text-primary">{detail.label}</p>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">{detail.text}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="mt-14" aria-labelledby="inputs-heading">
        <h2 id="inputs-heading" className="text-2xl font-bold text-white">{copy.inputsHeading}</h2>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-zinc-400">{copy.inputsIntro}</p>
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          {copy.inputs.map((item, index) => (
            <article key={item.name} className="rounded-xl border border-outline-variant/20 bg-surface-low p-5">
              <p className="font-mono text-xs text-primary">{String(index + 1).padStart(2, '0')}</p>
              <h3 className="mt-2 text-lg font-semibold text-white">{item.name}</h3>
              <p className="mt-3 text-sm leading-relaxed text-zinc-400">{item.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-14 rounded-2xl border border-primary/25 bg-primary/[0.05] p-6 sm:p-8" aria-labelledby="library-heading">
        <h2 id="library-heading" className="text-2xl font-bold text-white">{copy.libraryHeading}</h2>
        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-zinc-300">{copy.libraryLead}</p>
        <h3 className="mt-8 text-lg font-semibold text-white">{copy.libraryFactsHeading}</h3>
        <ul className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3 text-sm leading-relaxed text-zinc-300">
          {copy.libraryFacts.map(item => (
            <li key={item} className="flex gap-2"><span aria-hidden="true" className="text-primary">·</span>{item}</li>
          ))}
        </ul>
        <h3 className="mt-8 text-lg font-semibold text-white">{copy.libraryPointsHeading}</h3>
        <ul className="mt-4 space-y-3 text-sm leading-relaxed text-zinc-300">
          {copy.libraryPoints.map(item => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <section className="mt-14" aria-labelledby="steps-heading">
        <h2 id="steps-heading" className="text-2xl font-bold text-white">{copy.stepsHeading}</h2>
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          {copy.steps.map((step, index) => (
            <article key={step.name} className="rounded-xl border border-outline-variant/20 bg-surface-low p-5">
              <p className="font-mono text-xs text-primary">{String(index + 1).padStart(2, '0')}</p>
              <h3 className="mt-2 text-lg font-semibold text-white">{step.name}</h3>
              <p className="mt-3 text-sm leading-relaxed text-zinc-400">{step.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-14 rounded-xl border border-amber-500/25 bg-amber-500/[0.05] p-6" aria-labelledby="limits-heading">
        <h2 id="limits-heading" className="text-xl font-bold text-white">{copy.limitsHeading}</h2>
        <ul className="mt-5 space-y-3 text-sm leading-relaxed text-zinc-300">
          {copy.limits.map(item => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <section className="mt-14 rounded-2xl border border-primary/30 bg-primary/[0.06] p-6 sm:p-8">
        <h2 className="text-2xl font-bold text-white">{copy.sampleHeading}</h2>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-zinc-300">{copy.sampleLead}</p>
        <p className="mt-6">
          <a href="/dashboard?tool=tryon&amp;sample=tryon" className="inline-block bg-primary text-black px-6 py-3 rounded-lg font-bold">
            {copy.cta} →
          </a>
        </p>
        <p className="mt-3 text-xs text-zinc-500">{copy.ctaNote}</p>
      </section>

      <section className="mt-16" id="faq" aria-labelledby="faq-heading">
        <h2 id="faq-heading" className="text-2xl font-bold text-white">{copy.faqHeading}</h2>
        <div className="mt-5 grid gap-4">
          {copy.faqs.map(([question, answer]) => (
            <article key={question} className="rounded-xl border border-outline-variant/20 bg-surface-low p-5">
              <h3 className="font-semibold text-white">{question}</h3>
              <p className="mt-3 text-sm leading-relaxed text-zinc-300">{answer}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-16 border-t border-outline-variant/20 pt-8">
        <h2 className="text-xl font-bold text-white">{copy.relatedHeading}</h2>
        <p className="mt-4 space-x-3">
          {copy.related.map(item => (
            <a key={item.path} href={item.path} className="text-primary">{item.label} →</a>
          ))}
        </p>
        <h2 className="mt-10 text-xl font-bold text-white">{locale === 'zh' ? '来源与边界' : 'Sources and boundaries'}</h2>
        <ul className="mt-4 space-y-2 text-sm text-zinc-400">
          {TRY_ON_REFERENCES.sources.map(source => (
            <li key={source.url}>
              <a href={source.url} target="_blank" rel="noreferrer noopener" className="text-primary underline decoration-dotted">{source.label}</a>
            </li>
          ))}
        </ul>
        <p className="mt-5 text-xs leading-relaxed text-zinc-500">{copy.attributionNote}</p>
      </section>
    </main>
  );
}
