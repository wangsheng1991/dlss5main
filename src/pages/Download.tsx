import DownloadApkAnswer from '../components/DownloadApkAnswer';
import DownloadClientEntry from '../components/DownloadClientEntry';
import DownloadUsageGuide from '../components/DownloadUsageGuide';
import DownloadActionPanel from '../components/DownloadActionPanel';
import DownloadIntent from '../components/DownloadIntent';
import DownloadReferenceVideos from '../components/DownloadReferenceVideos';
import { DownloadEvidence } from '../components/RoiEvidence';
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Gauge,
  Layers,
  Mail,
  Monitor,
  Package,
  ShieldCheck,
} from 'lucide-react';
import SEO from '../components/SEO';
import StudioRequest from '../components/StudioRequest';
import { STUDIO_COPY } from '../content/studioPage';
import { STUDIO_REQUEST_COPY } from '../content/studioRequest';
import { SITE_URL } from '../config/site';
import { trackEventOnce } from '../lib/analytics';

/**
 * `/download` doubles as the DLSS5 Studio product page.
 *
 * Two jobs, in this order: explain what the tool is (real captures, measured numbers, requirements),
 * and hand the request mailbox to a registered visitor — the build itself is never posted as a file
 * and never mirrored here. Copy comes from `content/studioPage.ts` (extracted from the finished
 * landing page) plus `content/studioRequest.ts` (the request gate and the honesty block).
 */

const STUDIO_SHOTS = {
  hero: { src: '/studio/studio-overview.jpg', width: 1440, height: 778 },
  nightLens: { src: '/studio/studio-night-lens.jpg', width: 1440, height: 778 },
  diff: { src: '/studio/studio-diff.jpg', width: 1440, height: 778 },
  photoRestore: { src: '/studio/studio-photo-restore.jpg', width: 1440, height: 778 },
  live: { src: '/studio/live-panel.jpg', width: 1424, height: 789 },
  video: { src: '/studio/studio-video-compare.jpg', width: 1440, height: 778 },
  queue: { src: '/studio/studio-queue.jpg', width: 1440, height: 778 },
  keys: { src: '/studio/studio-shortcuts.jpg', width: 1440, height: 772 },
};

/** The Live table, measured on the test machine — kept in one place so a re-run updates one line. */
const LIVE_ROWS = [
  { cap: '480p', frame: '108 ms', fps: '8.5 fps', ok: true, key: '480p' },
  { cap: '720p', frame: '197 ms', fps: '4.7 fps', ok: true, key: '720p' },
  { cap: '1080p', frame: '391 ms', fps: '2.4 fps', ok: false, key: '1080p' },
  { capKey: 'live.row.scale', frame: '63 ms', fps: '13.3 fps', ok: true, key: 'scale' },
];

const REQUIREMENTS = ['os', 'gpu', 'driver', 'ram', 'disk', 'browser', 'engine'] as const;
const FEATURES = [1, 2, 3, 4, 5, 6, 7, 8] as const;

const stripTags = (value: string) => value.replace(/<[^>]+>/g, '');

export default function Download({ forceLocale }: { forceLocale?: 'en-US' | 'zh-CN' } = {}) {
  const { i18n } = useTranslation();
  const locale: 'en-US' | 'zh-CN' = forceLocale ?? (i18n.language?.startsWith('zh') ? 'zh-CN' : 'en-US');
  const isZh = locale === 'zh-CN';
  const [zoomShot, setZoomShot] = useState<{ src: string; alt: string } | null>(null);

  useEffect(() => {
    trackEventOnce(`download_view:${locale}`, 'download_view', { locale });
  }, [locale]);

  useEffect(() => {
    if (!zoomShot) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomShot(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoomShot]);

  // English first, the reader's language on top of it: a key that only exists in one of the two
  // request tables still resolves instead of rendering as a raw key name.
  const copy: Record<string, string> = {
    ...(STUDIO_COPY['en-US'] as unknown as Record<string, string>),
    ...(STUDIO_COPY[locale] as unknown as Record<string, string>),
    ...(STUDIO_REQUEST_COPY['en-US'] as unknown as Record<string, string>),
    ...(STUDIO_REQUEST_COPY[locale] as unknown as Record<string, string>),
  };
  const t = (key: string) => copy[key] ?? key;
  const rich = (key: string) => ({ dangerouslySetInnerHTML: { __html: t(key) } });

  const faqIndexes = [1, 2, 3, 4, 5, 6, 7, 8];

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication',
        name: 'DLSS5 Studio',
        applicationCategory: 'MultimediaApplication',
        operatingSystem: 'Windows 10, Windows 11',
        softwareVersion: '12.0',
        description: t('hero.action.studio.note'),
        url: `${SITE_URL}/download`,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      },
      {
        '@type': 'FAQPage',
        mainEntity: faqIndexes.map((n) => ({
          '@type': 'Question',
          name: stripTags(t(`faq.q${n}`)),
          acceptedAnswer: { '@type': 'Answer', text: stripTags(t(`faq.a${n}`)) },
        })),
      },
    ],
  };

  return (
    <main className="pt-32 pb-24 px-6 max-w-[1100px] mx-auto">
      <SEO
        title={t('meta.title')}
        description={t('meta.desc')}
        canonical={isZh ? "/zh/download" : "/download"}
        language={locale}
        keywords={['dlss 5 download', 'dlss 5 download mobile', 'dlss 5 download android', 'dlss 5 online', 'free dlss 5 converter', 'dlss 5 studio download', 'dlss 5 studio', 'dlss 5 neural rendering tool', 'local dlss pipeline']}
        structuredData={structuredData}
      />

      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <section className="mb-14">
        <p className="text-nvidia-green text-xs font-label mb-4">{t('hero.eyebrow')}</p>
        <h1
          className="text-3xl md:text-5xl font-headline font-bold text-white leading-tight mb-5 [&_em]:not-italic [&_em]:text-nvidia-green"
          {...rich('hero.h1')}
        />
        <p className="text-zinc-400 text-lg leading-relaxed max-w-3xl">{t('hero.sub')}</p>
        <DownloadActionPanel chinese={isZh} />

        <h2 className="mt-12 text-2xl font-bold text-white">{t('hero.studio.title')}</h2>
        <section className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3" aria-label={t('hero.answer.title')}>
          {(['what', 'output', 'limit'] as const).map((key) => (
            <div key={key} className="rounded-xl border border-outline-variant/20 bg-surface-low px-4 py-4">
              <p className="text-[11px] text-zinc-500">{t(`hero.answer.${key}.label`)}</p>
              <p className="mt-2 text-sm leading-relaxed text-zinc-200">{t(`hero.answer.${key}.body`)}</p>
            </div>
          ))}
        </section>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <a
            href="#features"
            className="inline-flex items-center gap-2 px-6 py-3.5 border border-outline-variant/30 text-white font-semibold rounded-xl hover:bg-surface-high transition-colors"
          >
            {t('hero.ctaSecondary')}
          </a>
        </div>

        <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-zinc-500">
          <li>{t('hero.meta.os')}</li>
          <li>{t('hero.meta.gpu')}</li>
          <li className="text-zinc-400">{t('request.meta')}</li>
        </ul>

        <figure className="mt-10">
          <button
            type="button"
            onClick={() => setZoomShot({ src: STUDIO_SHOTS.hero.src, alt: t('hero.shot.alt') })}
            className="group relative block w-full text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-nvidia-green rounded-2xl overflow-hidden"
            aria-label={isZh ? '放大查看 Studio 界面截图' : 'Enlarge Studio screenshot'}
          >
            <img
              src={STUDIO_SHOTS.hero.src}
              width={STUDIO_SHOTS.hero.width}
              height={STUDIO_SHOTS.hero.height}
              fetchPriority="high"
              decoding="async"
              alt={t('hero.shot.alt')}
              className="w-full h-auto aspect-[1440/778] rounded-2xl border border-outline-variant/20 transition-transform duration-300 group-hover:scale-[1.01]"
            />
            <span className="absolute bottom-3 right-3 rounded-lg bg-black/75 px-3 py-1 text-xs text-zinc-200 border border-white/15">
              {isZh ? '点击查看大图' : 'Click to enlarge'}
            </span>
          </button>
          <figcaption className="mt-3 text-sm text-zinc-500">{t('hero.shot.cap')}</figcaption>
        </figure>
        {zoomShot && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={zoomShot.alt}
            onClick={() => setZoomShot(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          >
            <div className="relative max-w-6xl w-full" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                onClick={() => setZoomShot(null)}
                className="absolute -top-10 right-0 rounded-lg border border-white/20 bg-black/70 px-3 py-1 text-xs text-white hover:bg-white/10"
              >
                {isZh ? '关闭 (Esc)' : 'Close (Esc)'}
              </button>
              <img src={zoomShot.src} alt={zoomShot.alt} className="w-full max-h-[85vh] object-contain rounded-xl border border-white/15" />
            </div>
          </div>
        )}
      </section>

      <DownloadClientEntry chinese={isZh} />
      <DownloadApkAnswer chinese={isZh} />
      <DownloadIntent chinese={isZh} />
      <DownloadUsageGuide chinese={isZh} />
      {!isZh && <DownloadEvidence />}

      {/* ── 索取下载（注册后可见邮箱 + 一键发信） ─────────────────────── */}
      <section id="request" className="mb-16 scroll-mt-28">
        <h2 className="sr-only">{t('request.anchor')}</h2>
        <StudioRequest t={t} />
      </section>

      {/* ── 你要找的是哪个 DLSS ──────────────────────────────────────── */}
      <section id="which" className="mb-16 scroll-mt-28">
        <h2 className="text-2xl md:text-3xl font-headline font-bold text-white mb-3">{t('which.title')}</h2>
        <p className="text-zinc-400 leading-relaxed max-w-3xl">{t('which.sub')}</p>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="p-6 bg-surface-low rounded-2xl border border-outline-variant/20">
            <span className="inline-block text-[11px] font-label text-zinc-500 mb-3">
              {t('which.official.tag')}
            </span>
            <h3 className="text-white font-bold text-lg mb-3">{t('which.official.title')}</h3>
            <p className="text-sm text-zinc-400 leading-relaxed [&_code]:font-mono [&_code]:text-zinc-300" {...rich('which.official.body')} />
            <a
              href="https://www.nvidia.com/en-us/geforce/news/dlss-5-3d-guided-neural-rendering/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 mt-5 text-sm text-primary hover:underline"
            >
              {t('which.official.cta')}
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>

          <div className="p-6 rounded-2xl border border-nvidia-green/25 bg-nvidia-green/[0.06]">
            <span className="inline-block text-[11px] font-label text-nvidia-green mb-3">
              {t('which.mine.tag')}
            </span>
            <h3 className="text-white font-bold text-lg mb-3">{t('which.mine.title')}</h3>
            <p className="text-sm text-zinc-300 leading-relaxed">{t('which.mine.body')}</p>
            <a href="#request" className="inline-flex items-center gap-2 mt-5 text-sm text-nvidia-green hover:underline">
              {t('which.mine.cta')}
            </a>
          </div>
        </div>
      </section>

      {/* ── 功能 ─────────────────────────────────────────────────────── */}
      <section id="features" className="mb-16 scroll-mt-28">
        <h2 className="text-2xl md:text-3xl font-headline font-bold text-white mb-3">{t('feat.title')}</h2>
        <p className="text-zinc-400 leading-relaxed max-w-3xl">{t('feat.sub')}</p>

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {FEATURES.map((n) => (
            <article key={n} className="p-5 bg-surface-low rounded-xl border border-outline-variant/20">
              <h3 className="text-white font-bold mb-2">{t(`feat.${n}.t`)}</h3>
              <p
                className="text-sm text-zinc-400 leading-relaxed [&_code]:font-mono [&_code]:text-zinc-300 [&_strong]:text-zinc-200"
                {...rich(`feat.${n}.d`)}
              />
            </article>
          ))}
        </div>
      </section>

      {/* ── Live 实测 ────────────────────────────────────────────────── */}
      <section id="live" className="mb-16 scroll-mt-28">
        <h2 className="text-2xl md:text-3xl font-headline font-bold text-white mb-3">{t('live.title')}</h2>
        <p className="text-zinc-400 leading-relaxed max-w-3xl [&_strong]:text-zinc-200" {...rich('live.sub')} />

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          <div>
            <div className="overflow-x-auto rounded-xl border border-outline-variant/20">
              <table className="w-full text-left">
                <caption className="px-5 py-3 text-xs text-zinc-500 text-left border-b border-outline-variant/20">
                  {t('live.table.cap')}
                </caption>
                <thead>
                  <tr className="bg-surface-high border-b border-outline-variant/20">
                    {['live.th.cap', 'live.th.frame', 'live.th.fps', 'live.th.buffer'].map((key) => (
                      <th key={key} scope="col" className="px-4 py-3 text-xs font-label text-primary">
                        {t(key)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/10">
                  {LIVE_ROWS.map((row) => (
                    <tr key={row.key} className="hover:bg-surface-low transition-colors">
                      <th scope="row" className="px-4 py-3 text-sm text-white font-medium">
                        {row.capKey ? t(row.capKey) : row.cap}
                      </th>
                      <td className="px-4 py-3 text-sm text-zinc-300 font-mono">{row.frame}</td>
                      <td className="px-4 py-3 text-sm text-zinc-300 font-mono">{row.fps}</td>
                      <td className="px-4 py-3 text-sm">
                        <span className={row.ok ? 'text-nvidia-green' : 'text-amber-400'}>
                          {row.ok ? t('live.ok') : t('live.bad')}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-5 p-5 rounded-xl border border-amber-500/25 bg-amber-500/[0.07]">
              <p className="text-sm text-zinc-300 leading-relaxed">
                <strong className="text-white">{t('live.note.lead')}</strong> {t('live.note.body')}
              </p>
              <p className="mt-3 text-sm text-zinc-400 leading-relaxed">{t('live.note.badge')}</p>
            </div>

            <ul className="mt-5 space-y-2 text-sm text-zinc-400 [&_strong]:text-zinc-200">
              <li {...rich('live.fact.input')} />
              <li {...rich('live.fact.screen')} />
              <li>{t('live.fact.hls')}</li>
            </ul>
          </div>

          <figure>
            <img
              src={STUDIO_SHOTS.live.src}
              width={STUDIO_SHOTS.live.width}
              height={STUDIO_SHOTS.live.height}
              loading="lazy"
              decoding="async"
              alt={t('live.shot.alt')}
              className="w-full h-auto aspect-[1424/789] rounded-2xl border border-outline-variant/20"
            />
            <figcaption className="mt-3 text-sm text-zinc-500">{t('live.shot.cap')}</figcaption>
          </figure>
        </div>
      </section>

      {/* ── 界面截图 ─────────────────────────────────────────────────── */}
      <section id="shots" className="mb-16 scroll-mt-28">
        <h2 className="text-2xl md:text-3xl font-headline font-bold text-white mb-3">{t('shots.title')}</h2>
        <p className="text-zinc-400 leading-relaxed max-w-3xl">{t('shots.sub')}</p>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-5">
          {([
            ['nightLens', STUDIO_SHOTS.nightLens],
            ['photoRestore', STUDIO_SHOTS.photoRestore],
            ['video', STUDIO_SHOTS.video],
            ['diff', STUDIO_SHOTS.diff],
            ['queue', STUDIO_SHOTS.queue],
            ['keys', STUDIO_SHOTS.keys],
          ] as const).map(([id, shot]) => (
            <figure key={id}>
              <img
                src={shot.src}
                width={shot.width}
                height={shot.height}
                loading="lazy"
                decoding="async"
                alt={t(`shots.${id}.alt`)}
                className="w-full h-auto aspect-[1440/778] rounded-xl border border-outline-variant/20"
              />
              <figcaption className="mt-2.5 text-sm text-zinc-500">{t(`shots.${id}.cap`)}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* ── 真实业务展示 ─────────────────────────────────────────────── */}
      <section id="showcase" className="mb-16 scroll-mt-28">
        <h2 className="text-2xl md:text-3xl font-headline font-bold text-white mb-4">{t('showcase.title')}</h2>
        <p className="text-zinc-400 leading-relaxed max-w-3xl mb-8 [&_a]:text-primary [&_a]:underline" {...rich('showcase.intro')} />
        <div className="grid grid-cols-1 gap-8">
          {([
            ['night', STUDIO_SHOTS.hero],
            ['photo', STUDIO_SHOTS.photoRestore],
            ['video', STUDIO_SHOTS.video],
          ] as const).map(([id, shot]) => (
            <article key={id} className="overflow-hidden rounded-2xl border border-outline-variant/20 bg-surface-low">
              <img
                src={shot.src}
                width={shot.width}
                height={shot.height}
                loading="lazy"
                decoding="async"
                alt={t(`showcase.${id}.alt`)}
                className="w-full h-auto aspect-[1440/778]"
              />
              {id === 'video' && (
                <img
                  src={STUDIO_SHOTS.queue.src}
                  width={STUDIO_SHOTS.queue.width}
                  height={STUDIO_SHOTS.queue.height}
                  loading="lazy"
                  decoding="async"
                  alt={t('showcase.video.queueAlt')}
                  className="w-full h-auto aspect-[1440/778] border-t border-outline-variant/20"
                />
              )}
              <div className="p-5 md:p-6">
                <h3 className="text-xl font-headline font-bold text-white mb-2">{t(`showcase.${id}.title`)}</h3>
                <p className="text-sm text-zinc-300 leading-relaxed [&_a]:text-primary [&_a]:underline" {...rich(`showcase.${id}.body`)} />
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ── 前后对比视频（预渲染版里一直有，用户却看不到） ─────────────── */}
      <DownloadReferenceVideos chinese={isZh} />

      {/* ── 系统要求 ─────────────────────────────────────────────────── */}
      <section id="requirements" className="mb-16 scroll-mt-28">
        <h2 className="text-2xl md:text-3xl font-headline font-bold text-white mb-3">{t('req.title')}</h2>
        <p className="text-zinc-400 leading-relaxed max-w-3xl">{t('req.sub')}</p>

        <dl className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-4">
          {REQUIREMENTS.map((key) => (
            <div key={key} className="p-5 bg-surface-low rounded-xl border border-outline-variant/20">
              <dt className="flex items-center gap-2 text-white font-bold mb-1.5">
                {key === 'os' && <Monitor className="w-4 h-4 text-zinc-400" aria-hidden="true" />}
                {key === 'gpu' && <Layers className="w-4 h-4 text-zinc-400" aria-hidden="true" />}
                {key === 'driver' && <Gauge className="w-4 h-4 text-zinc-400" aria-hidden="true" />}
                {key === 'disk' && <Package className="w-4 h-4 text-zinc-400" aria-hidden="true" />}
                {key === 'engine' && <ShieldCheck className="w-4 h-4 text-zinc-400" aria-hidden="true" />}
                {t(`req.${key}.t`)}
              </dt>
              <dd className="text-sm text-zinc-400 leading-relaxed">{t(`req.${key}.d`)}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* ── 它不做什么 ───────────────────────────────────────────────── */}
      <section id="honest" className="mb-16 scroll-mt-28">
        <h2 className="text-2xl md:text-3xl font-headline font-bold text-white mb-4 flex items-center gap-2.5">
          <AlertTriangle className="w-6 h-6 text-amber-400" aria-hidden="true" />
          {t('honest.title')}
        </h2>
        <ul className="space-y-3">
          {[1, 2, 3, 4].map((n) => (
            <li key={n} className="flex items-start gap-3 p-4 bg-surface-low rounded-xl border border-outline-variant/20">
              <CheckCircle2 className="w-5 h-5 text-zinc-500 shrink-0 mt-0.5" aria-hidden="true" />
              <span className="text-sm text-zinc-300 leading-relaxed">{t(`honest.${n}`)}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* ── FAQ ──────────────────────────────────────────────────────── */}
      <section id="faq" className="mb-16 scroll-mt-28">
        <h2 className="text-2xl md:text-3xl font-headline font-bold text-white mb-6">{t('faq.title')}</h2>
        <div className="space-y-4">
          {faqIndexes.map((n) => (
            <details key={n} className="group bg-surface-low rounded-xl border border-outline-variant/20 overflow-hidden">
              <summary className="flex items-center justify-between cursor-pointer p-5 text-white font-medium hover:bg-surface-highest transition-colors list-none">
                <span>{t(`faq.q${n}`)}</span>
                <span className="text-zinc-500 group-open:rotate-180 transition-transform shrink-0" aria-hidden="true">
                  ⌄
                </span>
              </summary>
              <div
                className="px-5 pb-5 text-zinc-300 text-sm leading-relaxed border-t border-outline-variant/10 pt-4 [&_code]:font-mono [&_code]:text-zinc-200 [&_strong]:text-white"
                {...rich(`faq.a${n}`)}
              />
            </details>
          ))}
        </div>
      </section>

      {/* ── 底部 CTA + 免责 ─────────────────────────────────────────── */}
      <section className="text-center p-8 bg-gradient-to-br from-nvidia-green/10 to-primary/5 rounded-2xl border border-nvidia-green/20">
        <h2 className="text-2xl font-headline font-bold text-white mb-3">{t('dl.title')}</h2>
        <p className="text-zinc-400 mb-6 max-w-2xl mx-auto">{t('request.meta')}</p>
        <a
          href="#request"
          className="inline-flex items-center gap-2 px-8 py-4 bg-nvidia-green text-black text-lg font-bold rounded-xl hover:bg-nvidia-green/90 transition-colors"
        >
          <Mail className="w-5 h-5" aria-hidden="true" />
          {t('request.ctaHero')}
        </a>
        <p className="mt-6 text-xs text-zinc-500 leading-relaxed max-w-2xl mx-auto">
          {t('foot.legal')} {t('foot.engine')} {t('foot.year')}
        </p>
        <p className="mt-3 text-xs text-zinc-600">
          {isZh
            ? '第三方组件（含 GPL 组件 ffmpeg / mpv）的许可与源码获取途径随包提供，细节可在索取邮件里询问。'
            : 'Third-party components, including the GPL build of ffmpeg and mpv, ship with their licence and source-access information; ask in the request email for the details.'}
        </p>
        <Link to="/dashboard" className="inline-block mt-5 text-sm text-primary hover:underline">
          {isZh ? '不想等邮件？先在浏览器里试用在线工具' : 'Do not want to wait for an email? Try the browser tools instead'}
        </Link>
        <Link to="/dlss-checker" className="block mt-3 text-sm text-primary hover:underline">
          {isZh ? '查看逐型号显卡证据与本地运行条件 →' : 'Check per-GPU evidence and local readiness →'}
        </Link>
        <Link to="/before-after" className="block mt-3 text-sm text-primary hover:underline">
          {isZh ? '查看前后对比与视频参考 →' : 'See before-and-after cases and video references →'}
        </Link>
      </section>
    </main>
  );
}
