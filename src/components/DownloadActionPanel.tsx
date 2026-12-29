import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Download, ExternalLink, Monitor, Play } from 'lucide-react';
import { STUDIO_COPY } from '../content/studioPage';
import kit from '../content/reviewKit.json';
import { trackEvent } from '../lib/analytics';
import { DESKTOP_RELEASE, WINDOWS_RELEASE } from '../content/desktopRelease';

export default function DownloadActionPanel({ chinese }: { chinese: boolean }) {
  const copy = STUDIO_COPY[chinese ? 'zh-CN' : 'en-US'];
  const t = (key: keyof typeof copy) => copy[key];
  const [activeDownload, setActiveDownload] = useState<'windows' | 'macos' | null>(null);
  const button = 'flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg px-3 py-3 text-center text-sm leading-5 focus-visible:outline-2 focus-visible:outline-offset-4';
  const activeRelease = activeDownload === 'windows' ? WINDOWS_RELEASE : activeDownload === 'macos' ? DESKTOP_RELEASE : null;
  const activeSizeMb = activeRelease ? Math.round(activeRelease.bytes / (1024 * 1024)) : 0;

  return <div data-download-action-panel className="mt-4">
    <p className="mb-2 text-sm font-semibold text-white">{t('hero.action.title')}</p>
    <div className="grid gap-3 sm:grid-cols-3">
      <article className="rounded-xl border border-nvidia-green/40 bg-nvidia-green/5 p-4 flex flex-col">
        <p className="text-xs text-nvidia-green">{t('hero.action.desktop.status')}</p>
        <h2 className="mt-2 font-bold text-white">{DESKTOP_RELEASE.name}</h2>
        <p className="mt-2 mb-4 text-sm leading-relaxed text-zinc-400">{t('hero.action.desktop.note')}</p>
        <a data-action="windows" href={WINDOWS_RELEASE.url} className={`${button} mt-auto bg-nvidia-green text-black font-bold hover:bg-nvidia-green/90`} onClick={() => { setActiveDownload('windows'); trackEvent('download_click', { file: WINDOWS_RELEASE.fileName, surface: 'download_hero' }); }}>
          <Download className="h-4 w-4 shrink-0" aria-hidden="true" /><span>{chinese ? '下载 Windows x64 · v0.1.1' : 'Download Windows x64 · v0.1.1'}</span>
        </a>
        <a data-action="desktop" href={DESKTOP_RELEASE.url} className={`${button} mt-2 border border-nvidia-green/50 text-nvidia-green hover:bg-nvidia-green/10`} onClick={() => { setActiveDownload('macos'); trackEvent('download_click', { file: DESKTOP_RELEASE.fileName, surface: 'download_hero' }); }}>
          <Download className="h-4 w-4 shrink-0" aria-hidden="true" /><span>{t('hero.action.desktop')}</span>
        </a>
        <a href="#install-steps" className="mt-2.5 text-center text-xs text-zinc-300 underline underline-offset-4 hover:text-white">
          {chinese ? '安装步骤、SHA-256 校验与积分说明 ↓' : 'Install steps, SHA-256 & credit rules ↓'}
        </a>
      </article>
      <article className="rounded-xl border border-outline-variant/30 bg-surface-low p-4 flex flex-col">
        <p className="text-xs text-zinc-400">{t('hero.action.browser.status')}</p>
        <h2 className="mt-2 font-bold text-white">{t('hero.action.browser.title')}</h2>
        <p className="mt-2 mb-4 text-sm leading-relaxed text-zinc-400">{t('hero.action.browser.note')}</p>
        <Link data-action="browser" to="/dashboard?tool=game-character-style&sample=characterStyle" className={`${button} mt-auto border border-outline-variant/30 text-white hover:bg-surface-high`} onClick={() => trackEvent('tool_cta_click', { tool: 'game-character-style', surface: 'download_hero' })}>
          <Play className="h-4 w-4 shrink-0" aria-hidden="true" /><span>{t('hero.action.browser')}</span>
        </Link>
        <Link to="/try" className="mt-2.5 text-center text-xs text-nvidia-green underline underline-offset-4 hover:text-white" onClick={() => trackEvent('tool_cta_click', { tool: 'guest-try', surface: 'download_hero' })}>
          {chinese ? '免登录传一张自己的图试用 →' : 'Try 1 of your own photos without signing in →'}
        </Link>
      </article>
      <article className="rounded-xl border border-outline-variant/30 bg-surface-low p-4 flex flex-col">
        <p className="text-xs text-zinc-400">{t('hero.action.studio.status')}</p>
        <h2 className="mt-2 font-bold text-white">DLSS5 Studio</h2>
        <p className="mt-2 mb-4 text-sm leading-relaxed text-zinc-400">{t('hero.action.studio.note')}</p>
        <Link data-action="studio" to={chinese ? '/zh/studio-beta' : '/studio-beta'} className={`${button} mt-auto border border-outline-variant/30 text-white hover:bg-surface-high`} onClick={() => trackEvent('studio_request_click', { surface: 'download_hero' })}>
          <Monitor className="h-4 w-4 shrink-0" aria-hidden="true" /><span>{t('hero.action.studio')}</span>
        </Link>
      </article>
    </div>
    {activeRelease && (
      <div role="status" aria-live="polite" className="mt-3 rounded-xl border border-nvidia-green/40 bg-nvidia-green/10 p-4 text-sm text-zinc-100">
        <div className="flex items-start gap-2.5">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-nvidia-green" aria-hidden="true" />
          <div className="space-y-1.5">
            <p className="font-semibold text-white">
              {chinese
                ? `已触发下载 ${activeRelease.fileName}（约 ${activeSizeMb} MB，托管在 GitHub Releases）`
                : `Started downloading ${activeRelease.fileName} (~${activeSizeMb} MB via GitHub Releases)`}
            </p>
            <p className="text-xs leading-relaxed text-zinc-300">
              {chinese
                ? '如果浏览器 5 秒内未弹出下载（国内直连 GitHub 有时较慢或超时），无需反复点击：可打开 GitHub Release 页面手动获取，或先免登录在线试用。'
                : 'If the browser download does not start within 5 seconds, open the GitHub Release page directly instead of clicking repeatedly, or try the no-login browser flow first.'}
            </p>
            <div className="flex flex-wrap gap-4 pt-1 text-xs">
              <a href={activeRelease.releaseNotes} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-nvidia-green underline">
                {chinese ? '打开 GitHub Release 页面' : 'Open GitHub Release page'}
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <Link to="/try" className="text-primary underline">
                {chinese ? '免登录在线传图试用 →' : 'Try with your own image (no login) →'}
              </Link>
            </div>
          </div>
        </div>
      </div>
    )}
    <p className="mt-3 text-xs leading-relaxed text-zinc-500">{t('hero.action.note')}{' '}<a className="text-primary underline" href={chinese ? '/zh/dlss-5-apk' : '/dlss-5-apk'}>{t('hero.action.apk')}</a></p>
    <a data-action="kit" href={kit.path} download="dlss5-style-recipe-kit-v2.zip" className="mt-3 inline-block text-sm text-zinc-400 underline hover:text-white" onClick={() => trackEvent('download_click', { file: 'recipe-kit-v2', surface: 'download_hero' })}>{t('hero.action.kit')}</a>
  </div>;
}
