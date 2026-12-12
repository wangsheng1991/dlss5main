import { ToolEvidence } from './LocalizedEvidence';
import { LiveTryOnTeaser } from './LiveTryOnPreview';
import SynthesisSafetyNotice from './SynthesisSafetyNotice';
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, UploadCloud } from 'lucide-react';
import ImageSlider from './ImageSlider';
import ToolBadge from './ToolBadge';
import { toolAlternates, toolLongForm, toolSteps, type ToolLanding } from '../content/toolLandings';
import { ENHANCE_MAX_EDGE } from '../config/enhance';
import { profileHas } from '../config/profile';
import { trackEvent } from '../lib/analytics';
import { USE_CASES } from '../content/useCases';
import { MICRO_TOOLS } from '../content/microTools';
import { AI_OVERVIEW_DEFINITION } from '../content/seoDefinitions';

export function ToolUploadIntro({ tool }: { tool: ToolLanding }) {
  const es = tool.locale === 'es';
  /**
   * These two CTAs must be router links, not plain anchors: a raw <a href> reloads the document, and
   * the click event pushed into the GA queue in the same tick dies with it. Measured from the outside
   * on 2026-10-13: the /image-upscaler anchor lost experience_click + tool_sample_click, while the
   * router <Link> on /use-cases/product-photo-enhancer delivered experience_click. A Link still renders
   * the same <a href> (and the pre-rendered HTML is unchanged), so SEO and deep links are untouched.
   */
  return <div className="rounded-xl border border-dashed border-primary/40 bg-primary/5 p-6 text-center">
    <UploadCloud aria-hidden="true" className="w-8 h-8 mx-auto mb-3 text-primary" />
    <div className="flex flex-wrap items-center justify-center gap-3">
      {tool.freeSample && <Link to={`/dashboard?tool=${tool.dashboardTool}&sample=${tool.freeSample}`} onClick={() => { trackEvent('experience_click', { tool: tool.dashboardTool, sample: tool.freeSample, intent: 'sample', locale: tool.locale }); trackEvent('tool_sample_click', { tool: tool.dashboardTool, sample: tool.freeSample, locale: tool.locale }); }} className="inline-flex items-center rounded-lg bg-primary px-6 py-3 font-bold text-black hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">{es ? 'Probar ejemplo gratis' : 'Try free example'}</Link>}
      <Link to={`/dashboard?tool=${tool.dashboardTool}`} onClick={() => { trackEvent('experience_click', { tool: tool.dashboardTool, intent: 'upload', locale: tool.locale }); trackEvent('tool_cta_click', { tool: tool.dashboardTool, locale: tool.locale }); }} className="inline-flex items-center rounded-lg border border-primary/50 px-5 py-3 text-sm font-semibold text-primary hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">{tool.freeSample ? (es ? 'Subir mi imagen' : 'Upload my image') : tool.cta}</Link>
    </div>
    <p className="mt-3 text-xs leading-relaxed text-zinc-400">{es ? 'Prueba el caso gratuito primero; para subir tu propia imagen se abrirá el estudio y se te pedirá iniciar sesión.' : 'Try the free case first; uploading your own image opens the studio and asks you to sign in.'}</p>
    <p className="mt-2 text-xs text-zinc-400">{tool.ctaNote}</p>
    <p className="mt-3 text-xs font-semibold text-primary">{es ? 'Caso de referencia gratuito abajo · tus propias cargas requieren iniciar sesión.' : 'Free reference case below · your own upload requires sign-in.'}</p>
  </div>;
}

/** Shared public content: rendered at build time and in React to prevent SEO/content drift. */
export default function ToolLandingView({ tool, workspace }: { tool: ToolLanding; workspace?: React.ReactNode }) {
  const es = tool.locale === 'es';
  const isUnblur = tool.dashboardTool === 'unblur';
  const alternates = toolAlternates(tool).filter(a => a.hrefLang !== 'x-default');
  const steps = toolSteps(tool);
  const checks = tool.checks ?? (es
    ? ['Comprueba que las líneas y los bordes mantengan su forma.', 'Revisa que no aparezcan letras ni objetos nuevos.', 'Compara los colores y la iluminación con el original.']
    : isUnblur
      ? ['Inspect eyes and hair for invented texture or altered identity.', 'Look for halos along high-contrast edges at 100%.', 'Use another source if text or numbers remain unreadable.']
      : tool.dashboardTool === 'upscale'
        ? ['Check the displayed output dimensions before spending a credit.', 'Keep the original aspect ratio and compare straight edges.', 'For print, calculate the required pixel dimensions first.']
        : ['Inspect blocky compression areas and fine product textures.', 'Check that labels and logos have not been rewritten.', 'Compare colors and lighting against your original.']);
  const longForm = toolLongForm(tool);
  const evidenceLabel = es
    ? 'Consultar evidencia de GPU y VRAM →'
    : tool.path.includes('video')
      ? 'Check GPU evidence before a video workflow →'
      : tool.dashboardTool === 'enhance'
        ? 'Check model-level evidence for visual enhancement →'
        : tool.dashboardTool === 'upscale'
          ? 'Check VRAM and DLSS 5 evidence by GPU →'
          : 'Check the source-linked GPU evidence →';
  return <>
    <main lang={tool.locale} className="pt-28 sm:pt-32 pb-20 px-5 max-w-[1200px] mx-auto w-full">
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start" id="tool">
        <div className="lg:col-span-6">
          <p className="text-primary font-label text-xs uppercase tracking-[0.2em] mb-4">{tool.eyebrow}<ToolBadge tool={tool.dashboardTool} className="ml-2"/></p>
          <h1 className="text-4xl md:text-5xl font-headline font-bold tracking-tight text-white leading-[1.08]">{tool.heading}</h1>
          <p className="mt-5 text-lg leading-relaxed text-zinc-300">{tool.intro}</p>
          <p className="mt-4 text-sm leading-relaxed text-zinc-400">{AI_OVERVIEW_DEFINITION}</p>
          <div className="mt-6">{workspace ?? <ToolUploadIntro tool={tool} />}</div>
          <p className="mt-4 text-xs leading-relaxed text-zinc-400">{tool.sharedNote ?? (es ? `Objetivos de 2× / 4×; máximo ${ENHANCE_MAX_EDGE} px por lado. La IA puede cambiar detalles. No garantiza recuperar información perdida.` : `2× / 4× targets; maximum ${ENHANCE_MAX_EDGE} px per edge. AI can alter details and cannot guarantee recovery of lost information.`)}</p>
        </div>
        {tool.demo ? <figure className="lg:col-span-6 rounded-2xl border border-outline-variant/20 bg-surface-low p-2 overflow-hidden">
          <div className="relative">
            {tool.demo.kind === 'poster'
              ? <img src={tool.demo.after} alt={`${tool.heading} — ${tool.demo.afterLabel}`} className="w-full rounded-xl object-cover" style={{ aspectRatio: tool.demo.aspectRatio }} fetchPriority="high" />
              : <ImageSlider highRes={tool.demo.after} lowRes={tool.demo.before} alt={`${tool.heading} — before and after`} inputLabel={tool.demo.beforeLabel} outputLabel={tool.demo.afterLabel} compareLabel={es ? 'Arrastra o usa las flechas para comparar' : 'Drag or use arrow keys to compare'} initialAspectRatio={tool.demo.aspectRatio} outputBackdrop={tool.demo.backdrop} priority />}
            <span className="absolute left-3 top-3 rounded-full border border-primary/50 bg-black/75 px-2.5 py-1 text-[10px] font-label uppercase tracking-widest text-primary">{es ? 'Caso gratuito' : 'Free reference case'}</span>
          </div>
          <figcaption className="px-3 py-4 text-xs leading-relaxed text-zinc-400">{tool.demo.caption}</figcaption>
        </figure> : <figure className="lg:col-span-6 rounded-2xl border border-outline-variant/20 bg-surface-low p-2 overflow-hidden">
          <ImageSlider highRes="/examples/sample1-photo.webp" lowRes="/examples/sample1-photo-low.webp" alt={es ? 'Comparación ilustrativa de calidad de imagen' : 'Illustrative image quality comparison'} inputLabel={es ? 'Baja resolución' : 'Low resolution'} outputLabel={es ? 'Referencia' : 'Reference'} compareLabel={es ? 'Arrastra o usa las flechas para comparar' : 'Drag or use arrow keys to compare'} initialAspectRatio={1.5} priority />
          <figcaption className="px-3 py-4 text-xs leading-relaxed text-zinc-400">{es ? 'Demostración ilustrativa: copia de baja resolución frente a la imagen de referencia. No es una medición del resultado del modelo. Tu resultado dependerá de la imagen original.' : 'Illustrative demo: a low-resolution copy compared with its reference image. This is not a measured model output. Your result depends on the source image.'}</figcaption>
        </figure>}
      </section>
      {/* Real runs under the hero: a pose gallery is the honest version of "here is what it makes",
          because one before-and-after slider can only ever show the run that happened to work. */}
      {tool.gallery && <section className="mt-14" aria-labelledby="gallery-heading">
        <h2 id="gallery-heading" className="text-2xl md:text-3xl font-headline font-bold text-white">{tool.gallery.heading}</h2>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-zinc-400">{tool.gallery.intro}</p>
        <div className="mt-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
          {tool.gallery.cards.map(card => <figure key={card.src} className="rounded-xl overflow-hidden border border-outline-variant/20 bg-surface-low">
            <img src={card.src} alt={`${tool.heading} — ${card.label}`} width={card.width} height={card.height} loading="lazy" className="w-full" />
            <figcaption className="p-4">
              <p className="text-xs uppercase tracking-widest text-primary">{card.pose}</p>
              <p className="mt-2 text-sm font-semibold text-white">{card.label}</p>
              <p className="mt-2 text-xs leading-relaxed text-zinc-400">{card.note}</p>
            </figcaption>
          </figure>)}
        </div>
      </section>}
      <ToolEvidence tool={tool} />

      <section className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-3" aria-label={es ? 'Resumen de la herramienta' : 'Tool at a glance'}>
        <div className="rounded-xl border border-outline-variant/20 bg-surface-low px-5 py-4">
          <p className="text-[11px] uppercase tracking-widest text-zinc-500">{es ? 'Uso principal' : 'Use it for'}</p>
          <p className="mt-2 text-sm leading-relaxed text-zinc-200">{tool.useCases.slice(0, 2).join(' · ')}</p>
        </div>
        <div className="rounded-xl border border-outline-variant/20 bg-surface-low px-5 py-4">
          <p className="text-[11px] uppercase tracking-widest text-zinc-500">{es ? 'Qué obtienes' : 'Output'}</p>
          <p className="mt-2 text-sm leading-relaxed text-zinc-200">{tool.resultLabel} · {es ? `hasta ${ENHANCE_MAX_EDGE} px por lado` : `up to ${ENHANCE_MAX_EDGE}px per edge`}</p>
        </div>
        <div className="rounded-xl border border-outline-variant/20 bg-surface-low px-5 py-4">
          <p className="text-[11px] uppercase tracking-widest text-zinc-500">{es ? 'Límite' : 'Limit'}</p>
          <p className="mt-2 text-sm leading-relaxed text-zinc-200">{es ? 'La IA puede reconstruir detalles inciertos; revisa antes de descargar.' : 'AI may reconstruct uncertain detail; review before downloading.'}</p>
        </div>
      </section>

      <section className="mt-16 max-w-4xl space-y-7" aria-labelledby="definition-heading">
        <div><h2 id="definition-heading" className="text-2xl font-headline font-bold text-white">What is {tool.heading}?</h2><p className="mt-4 text-sm leading-relaxed text-zinc-300">{longForm.definition}</p></div>
        <div><h2 className="text-2xl font-headline font-bold text-white">How the workflow works</h2><p className="mt-4 text-sm leading-relaxed text-zinc-400">{longForm.workflow}</p></div>
        <div><h2 className="text-2xl font-headline font-bold text-white">Input, output and source quality</h2><p className="mt-4 text-sm leading-relaxed text-zinc-400">{longForm.inputs}</p></div>
      </section>

      <section className="mt-16 grid grid-cols-1 md:grid-cols-2 gap-6" id="examples" aria-labelledby="use-cases-heading">
        <div className="rounded-xl border border-outline-variant/20 bg-surface-low p-6 sm:p-7">
          <h2 id="use-cases-heading" className="text-2xl font-headline font-bold text-white">{es ? 'Cuándo usar esta herramienta' : 'When to use this tool'}</h2>
          <ul className="mt-5 grid gap-3">{tool.useCases.map(useCase => <li key={useCase} className="flex items-start gap-2 text-sm text-zinc-300"><Check aria-hidden="true" className="mt-0.5 w-4 h-4 shrink-0 text-primary" />{useCase}</li>)}</ul>
          <p className="mt-5 text-sm leading-relaxed text-zinc-400">{tool.whenToUse ?? (es ? 'Conserva siempre el archivo original. Para una foto demasiado borrosa o para documentos, usa una captura mejor cuando sea posible.' : isUnblur ? 'Best for mild softness. Heavy motion blur, unreadable text and forensic detail cannot be reliably restored. Start with a sharper original if one is available.' : tool.dashboardTool === 'upscale' ? 'Useful when a small source needs more pixels. Large originals may be reduced by the output limit; the tool shows this before submission.' : 'Useful for a cleaner visual finish on small photos. It does not guarantee faithful restoration of text, product labels or faces.')}</p>
        </div>
        <div className="rounded-xl border border-outline-variant/20 bg-surface-low p-6 sm:p-7">
          <h2 className="text-2xl font-headline font-bold text-white">{es ? 'Qué revisar en el resultado' : 'What to check in the result'}</h2>
          <ol className="mt-5 space-y-4 text-sm text-zinc-300">{checks.map((check, i) => <li key={check} className="flex gap-3"><span className="text-primary font-bold">0{i + 1}</span><span>{check}</span></li>)}</ol>
          <p className="mt-5 text-xs leading-relaxed text-zinc-400">{tool.disclaimer ?? (es ? 'Estas herramientas utilizan la misma mejora de imagen con IA. No hay un modelo independiente de eliminación de desenfoque.' : 'These tools share the same AI enhancement mode. The unblur page uses this enhancement capability, not a separate deblurring model.')}</p>
        </div>
      </section>

      <section className="mt-16" aria-labelledby="steps-heading">
        <h2 id="steps-heading" className="text-3xl font-headline font-bold text-white mb-6">{tool.stepsHeading ?? (es ? 'Cómo mejorar tu imagen' : 'How to enhance your image')}</h2>
        <ol className="grid grid-cols-1 md:grid-cols-3 gap-6">{steps.map((step, i) => <li key={step.name} className="border-t border-outline-variant/30 pt-5"><span className="text-primary text-sm font-mono">0{i + 1}</span><h3 className="text-lg text-white font-semibold mt-3">{step.name}</h3><p className="mt-3 text-sm leading-relaxed text-zinc-400">{step.text}</p></li>)}</ol>
      </section>
      <section className="mt-16 grid grid-cols-1 md:grid-cols-2 gap-6" aria-labelledby="fit-heading">
        <div className="rounded-xl border border-outline-variant/20 bg-surface-low p-6 sm:p-7"><h2 id="fit-heading" className="text-2xl font-headline font-bold text-white">When this workflow fits</h2><p className="mt-4 text-sm leading-relaxed text-zinc-400">{longForm.fit}</p></div>
        <div className="rounded-xl border border-outline-variant/20 bg-surface-low p-6 sm:p-7"><h2 className="text-2xl font-headline font-bold text-white">Limits and responsible use</h2><p className="mt-4 text-sm leading-relaxed text-zinc-400">{longForm.limits}</p></div>
      </section>
      <section className="mt-16 grid grid-cols-1 md:grid-cols-2 gap-6" aria-labelledby="cost-heading">
        <div className="rounded-xl border border-primary/25 bg-primary/5 p-6 sm:p-7"><h2 id="cost-heading" className="text-2xl font-headline font-bold text-white">Credits and delivery</h2><p className="mt-4 text-sm leading-relaxed text-zinc-300">{longForm.cost}</p></div>
        <div className="rounded-xl border border-outline-variant/20 bg-surface-low p-6 sm:p-7"><h2 className="text-2xl font-headline font-bold text-white">A practical quality review</h2><p className="mt-4 text-sm leading-relaxed text-zinc-400">{longForm.review}</p></div>
      </section>
      <section className="mt-16 max-w-4xl" id="faq" aria-labelledby="faq-heading">
        <h2 id="faq-heading" className="text-3xl font-headline font-bold text-white mb-6">{es ? 'Preguntas frecuentes' : 'Frequently asked questions'}</h2>
        <div className="space-y-3">{tool.faqs.map(faq => <article key={faq.question} className="rounded-xl border border-outline-variant/20 bg-surface-low p-5"><h3 className="font-semibold text-white">{faq.question}</h3><details className="mt-3"><summary className="cursor-pointer text-xs text-primary">{es ? 'Ver respuesta' : 'Read the answer'}</summary><p className="mt-3 text-sm leading-relaxed text-zinc-400">{faq.answer}</p></details></article>)}</div>
      </section>
      <section className="mt-16 border-t border-outline-variant/20 pt-8" aria-labelledby="related-heading">
        <h2 id="related-heading" className="text-xl font-headline font-bold text-white">{es ? 'Herramientas relacionadas (en inglés)' : 'Related tools'}</h2>
        <div className="mt-4 flex flex-wrap gap-3">{tool.related.map(related => <a key={related.path} href={related.path} hrefLang="en" className="rounded-lg border border-outline-variant/30 px-4 py-3 text-sm text-zinc-300 hover:border-primary hover:text-primary">{related.label} <ArrowRight aria-hidden="true" className="ml-1 inline w-4 h-4" /></a>)}</div>
        {profileHas('useCases') && <>
          <h3 className="text-lg font-headline font-bold text-white mt-8">Workflow guides</h3>
          <div className="mt-4 flex flex-wrap gap-3">{USE_CASES.filter(item => item.toolPath === tool.path).map(item => <a key={item.path} href={item.path} className="rounded-lg border border-primary/30 px-4 py-3 text-sm text-primary hover:bg-primary/10">{item.heading} <ArrowRight aria-hidden="true" className="ml-1 inline w-4 h-4" /></a>)}</div>
        </>}
        {profileHas('microTools') && <>
          <h3 className="text-lg font-headline font-bold text-white mt-8">Small utilities</h3>
          <div className="mt-4 flex flex-wrap gap-3">{MICRO_TOOLS.map(item => <a key={item.path} href={item.path} className="rounded-lg border border-primary/30 px-4 py-3 text-sm text-primary hover:bg-primary/10">{item.heading} <ArrowRight aria-hidden="true" className="ml-1 inline w-4 h-4" /></a>)}</div>
        </>}
        {profileHas('blog') && <a className="inline-block mt-6 text-sm text-primary" href="/blog/dlss-5-online-image-upscaler-guide">{es ? 'Guía sobre mejora de imágenes (en inglés) →' : 'Read the online image enhancement guide →'}</a>}
        <p className="mt-6"><a className="text-sm text-primary" href="https://www.dlss5.app/en/supported-cards">{evidenceLabel}</a></p>
      </section>
      {tool.path === '/virtual-try-on' && <><SynthesisSafetyNotice /><LiveTryOnTeaser /></>}
    </main>
  </>;
}
