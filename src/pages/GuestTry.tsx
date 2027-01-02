import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import SEO from '../components/SEO';
import SynthesisSafetyNotice from '../components/SynthesisSafetyNotice';
import { useAuth } from '../contexts/AuthContext';
import { SITE_URL } from '../config/site';
import { MAX_UPLOAD_BYTES, sanitizeUploadFileName } from '../config/tools';
import {
  GUEST_TRY_PAGE,
  GUEST_TRY_PRESETS,
  guestTrySchema,
  isGuestPresetId,
  type GuestPresetId,
} from '../content/guestTry';
import { apiUrl } from '../lib/api';
import { fileSizeBucket, pixelBucket, trackEvent } from '../lib/analytics';
import { prepareUploadImage } from '../features/generation/useGeneration';

const OWNED_STORAGE_KEY = 'dlss5:guest-try:owned:v1';
const PENDING_STORAGE_KEY = 'dlss5:guest-try:pending:v1';
const MAX_POLL_ATTEMPTS = 80;
const MAX_TRANSIENT_POLL_ERRORS = 4;

function readPendingJob(): { code: string; preset: GuestPresetId } | null {
  try {
    const raw = window.sessionStorage.getItem(PENDING_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { code?: unknown; preset?: unknown };
    if (typeof parsed.code === 'string' && parsed.code.length === 22) {
      return {
        code: parsed.code,
        preset: isGuestPresetId(String(parsed.preset || '')) ? (parsed.preset as GuestPresetId) : 'cinematic',
      };
    }
  } catch {
    /* private mode */
  }
  return null;
}

function writePendingJob(code: string, preset: GuestPresetId) {
  try {
    window.sessionStorage.setItem(PENDING_STORAGE_KEY, JSON.stringify({ code, preset }));
  } catch {
    /* private mode */
  }
}

function clearPendingJob() {
  try {
    window.sessionStorage.removeItem(PENDING_STORAGE_KEY);
  } catch {
    /* private mode */
  }
}

function rememberOwnedCode(code: string) {
  try {
    const raw = window.sessionStorage.getItem(OWNED_STORAGE_KEY);
    const list: string[] = raw ? JSON.parse(raw) : [];
    if (!list.includes(code)) {
      window.sessionStorage.setItem(OWNED_STORAGE_KEY, JSON.stringify([...list.slice(-9), code]));
    }
  } catch {
    /* private mode */
  }
}

function forgetOwnedCode(code: string) {
  try {
    const raw = window.sessionStorage.getItem(OWNED_STORAGE_KEY);
    if (!raw) return;
    const list: string[] = JSON.parse(raw);
    window.sessionStorage.setItem(OWNED_STORAGE_KEY, JSON.stringify(list.filter(item => item !== code)));
  } catch {
    /* private mode */
  }
}

export default function GuestTry() {
  const { user } = useAuth();
  const [params] = useSearchParams();
  const initialPreset = params.get('preset');
  const [preset, setPreset] = useState<GuestPresetId>(
    isGuestPresetId(initialPreset) ? initialPreset : 'cinematic',
  );
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const [code, setCode] = useState('');
  const [phase, setPhase] = useState<'idle' | 'submitting' | 'polling' | 'ready' | 'deleted' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    trackEvent('guest_try_view');
    const pending = readPendingJob();
    if (pending) {
      setPreset(pending.preset);
      setCode(pending.code);
      setPhase('polling');
      setMessage('Resuming your in-progress visual reference…');
    }
  }, []);

  useEffect(() => {
    if (isGuestPresetId(initialPreset)) setPreset(initialPreset);
  }, [initialPreset]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const optionalAuthHeaders = async (): Promise<Record<string, string>> => {
    if (!user) return {};
    try {
      const token = await user.getIdToken();
      return token ? { Authorization: `Bearer ${token}` } : {};
    } catch {
      return {};
    }
  };

  const choose = (candidate: File | undefined) => {
    if (!candidate) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(candidate.type)) {
      setMessage('Choose a JPEG, PNG, or WebP image.');
      setPhase('error');
      return;
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    const objectUrl = URL.createObjectURL(candidate);
    setFile(candidate);
    setPreviewUrl(objectUrl);
    setSize(null);
    setCode('');
    setCopied(false);
    setPhase('idle');
    setMessage('');

    const image = new Image();
    image.onload = () => setSize({ width: image.naturalWidth, height: image.naturalHeight });
    image.onerror = () => {
      setMessage('Could not read image dimensions. Try another JPEG, PNG, or WebP file.');
      setPhase('error');
    };
    image.src = objectUrl;

    trackEvent('guest_try_upload', {
      file_type: candidate.type.replace('image/', ''),
      file_size: fileSizeBucket(candidate.size),
    });
  };

  const submit = async () => {
    if (!file || !size) return;
    setPhase('submitting');
    setMessage('Preparing your style conversion…');
    trackEvent('guest_try_start', { preset, pixels: pixelBucket(size.width, size.height) });
    try {
      const prepared = await prepareUploadImage(file, 'enhance', size);
      if (prepared.file.size > MAX_UPLOAD_BYTES) {
        throw new Error('Please choose an image under 10 MiB.');
      }
      if (prepared.resized) {
        setMessage('Optimized oversized photo locally — uploading…');
      }
      const authHeaders = await optionalAuthHeaders();
      const upload = await fetch(apiUrl('/api/studio/request?guest_route=upload'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({
          fileName: sanitizeUploadFileName(prepared.file.name, prepared.file.type),
          contentType: prepared.file.type,
          size: prepared.file.size,
          width: prepared.width,
          height: prepared.height,
        }),
      });
      const ticket = await upload.json().catch(() => ({}));
      if (!upload.ok) throw new Error(ticket.error || 'Upload request failed.');

      let putOk = false;
      for (let attempt = 0; attempt < 2; attempt += 1) {
        try {
          const put = await fetch(ticket.upload_url, {
            method: 'PUT',
            headers: ticket.headers,
            body: prepared.file,
            signal: AbortSignal.timeout(120_000),
          });
          if (put.ok) {
            putOk = true;
            break;
          }
        } catch {
          // Retry once on transient mobile/network blip
        }
        if (attempt === 0) await new Promise(resolve => window.setTimeout(resolve, 1200));
      }
      if (!putOk) throw new Error('Image upload was interrupted by a network issue. Click retry or try a smaller image.');

      const job = await fetch(apiUrl('/api/studio/request?guest_route=jobs'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({
          uploadId: ticket.file_id,
          preset,
          sourceWidth: prepared.width,
          sourceHeight: prepared.height,
        }),
      });
      const data = await job.json().catch(() => ({}));
      if (!job.ok) throw new Error(data.error || 'Conversion request was refused.');

      rememberOwnedCode(data.code);
      writePendingJob(data.code, preset);
      setCode(data.code);
      setPhase('polling');
      setMessage('Conversion is queued. Checking for your visual reference…');
    } catch (error) {
      trackEvent('guest_try_error', { preset, stage: 'submit' });
      setPhase('error');
      setMessage(error instanceof Error ? error.message : 'Try again later.');
    }
  };

  useEffect(() => {
    if (!code || phase !== 'polling') return;
    let cancelled = false;
    let timer = 0;
    let attempts = 0;
    let transientErrors = 0;

    const scheduleNext = (delayMs: number) => {
      timer = window.setTimeout(poll, delayMs);
    };

    const poll = async () => {
      attempts += 1;
      try {
        const authHeaders = await optionalAuthHeaders();
        const response = await fetch(apiUrl(`/api/studio/request?guest_route=jobs&code=${encodeURIComponent(code)}`), {
          headers: authHeaders,
          cache: 'no-store',
        });
        const data = await response.json().catch(() => ({}));
        if (cancelled) return;
        if (!response.ok) {
          const retryable = response.status >= 500 || response.status === 429 || data.retryable === true;
          if (retryable && transientErrors < MAX_TRANSIENT_POLL_ERRORS && attempts < MAX_POLL_ATTEMPTS) {
            transientErrors += 1;
            setMessage('Still finalizing your visual reference… retrying automatically.');
            scheduleNext(2200 * transientErrors);
            return;
          }
          if (response.status === 403 || response.status === 404) clearPendingJob();
          trackEvent('guest_try_error', { preset, stage: 'poll_http' });
          setPhase('error');
          setMessage(data.error || 'Could not check conversion status. Click "Check result status" to retry.');
          return;
        }
        transientErrors = 0;
        if (data.status === 'SUCCEEDED') {
          clearPendingJob();
          trackEvent('guest_try_success', { preset });
          setPhase('ready');
          setMessage('Your visual reference is ready.');
          return;
        }
        if (data.status === 'FAILED') {
          clearPendingJob();
          trackEvent('guest_try_error', { preset, stage: 'provider_failed' });
          setPhase('error');
          setMessage('The conversion did not finish. Try another frame or sign in to Studio.');
          return;
        }
        if (attempts >= MAX_POLL_ATTEMPTS) {
          trackEvent('guest_try_error', { preset, stage: 'poll_timeout' });
          setPhase('error');
          setMessage('This conversion is still processing. Click "Check result status" below in a moment.');
          return;
        }
        scheduleNext(1800);
      } catch {
        if (cancelled) return;
        if (transientErrors < MAX_TRANSIENT_POLL_ERRORS && attempts < MAX_POLL_ATTEMPTS) {
          transientErrors += 1;
          setMessage('Connection dipped while checking your result — retrying automatically…');
          scheduleNext(2200 * transientErrors);
          return;
        }
        trackEvent('guest_try_error', { preset, stage: 'poll_network' });
        setPhase('error');
        setMessage('Network interrupted while checking your result. Click "Check result status" to resume.');
      }
    };

    void poll();
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [code, phase, preset]);

  const copyShareUrl = async () => {
    if (!code) return;
    const url = `${window.location.origin}/s/${code}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      trackEvent('guest_share_created', { preset, action: 'copy' });
    } catch {
      setMessage(`Share link: ${url}`);
    }
  };

  const removeShare = async () => {
    if (!code) return;
    try {
      const authHeaders = await optionalAuthHeaders();
      const response = await fetch(apiUrl('/api/studio/request?guest_route=share'), {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({ code }),
      });
      if (!response.ok && response.status !== 404) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || 'Could not remove the shared result.');
      }
      forgetOwnedCode(code);
      clearPendingJob();
      setCode('');
      setCopied(false);
      setPhase('deleted');
      setMessage('Your shared result has been deleted and is no longer publicly readable.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not remove the shared result.');
    }
  };

  const busy = phase === 'submitting' || phase === 'polling';
  const resultUrl = code ? apiUrl(`/api/studio/request?guest_route=results&code=${encodeURIComponent(code)}`) : '';

  return (
    <main className="mx-auto max-w-4xl px-6 pb-24 pt-32">
      <SEO
        title={GUEST_TRY_PAGE.title}
        description={GUEST_TRY_PAGE.description}
        canonical={GUEST_TRY_PAGE.path}
        keywords={[...GUEST_TRY_PAGE.keywords]}
        structuredData={guestTrySchema(SITE_URL)}
      />

      <nav className="mb-8 text-sm text-zinc-500" aria-label="breadcrumb">
        <Link to="/" className="hover:text-primary">DLSS5NVIDIA</Link>
        <span aria-hidden="true" className="mx-2">/</span>
        <span>Guest style conversion</span>
      </nav>

      <header>
        <p className="text-primary text-xs font-semibold uppercase tracking-[0.2em]">
          {GUEST_TRY_PAGE.eyebrow}
        </p>
        <h1 className="mt-3 text-4xl md:text-5xl font-headline font-bold text-white leading-tight">
          {GUEST_TRY_PAGE.heading}
        </h1>
        <p className="mt-5 max-w-3xl text-base leading-relaxed text-zinc-300">
          {GUEST_TRY_PAGE.lead}
        </p>
      </header>

      <section className="mt-10 rounded-2xl border border-outline-variant/30 bg-surface-low p-6 sm:p-8">
        <label className="block text-sm font-semibold text-white">
          1. Choose one image · JPEG, PNG, or WebP · up to 10 MiB
          <input
            className="mt-3 block w-full rounded-lg border border-outline-variant/30 bg-black/30 p-3 text-sm text-zinc-300 file:mr-4 file:rounded-md file:border-0 file:bg-primary file:px-4 file:py-2 file:text-xs file:font-bold file:text-black hover:file:brightness-110"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            disabled={busy}
            onChange={e => choose(e.target.files?.[0])}
          />
        </label>

        {previewUrl && (
          <div className="mt-5 flex flex-wrap items-center gap-4 rounded-xl border border-outline-variant/20 bg-black/25 p-3">
            <img
              src={previewUrl}
              alt="Selected source frame preview"
              className="h-20 w-20 rounded-lg object-cover border border-outline-variant/20"
            />
            <div className="text-xs text-zinc-400 space-y-1">
              <p className="font-semibold text-zinc-200">{file?.name}</p>
              {size && <p>{size.width} × {size.height} px · keeps source aspect ratio (max 1536 px edge)</p>}
            </div>
          </div>
        )}

        <div className="mt-6">
          <p className="text-sm font-semibold text-white">2. Choose a visual direction</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            {GUEST_TRY_PRESETS.map(item => (
              <button
                key={item.id}
                type="button"
                disabled={busy}
                onClick={() => setPreset(item.id)}
                className={`rounded-xl border p-4 text-left transition-colors ${
                  preset === item.id
                    ? 'border-primary bg-primary/10 text-white'
                    : 'border-outline-variant/30 bg-black/20 text-zinc-300 hover:border-outline-variant/60'
                }`}
              >
                <span className={`block text-sm font-bold ${preset === item.id ? 'text-primary' : 'text-white'}`}>
                  {item.label}
                </span>
                <span className="mt-1.5 block text-xs leading-relaxed text-zinc-400">
                  {item.summary}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-4">
          <button
            type="button"
            disabled={!file || !size || busy || phase === 'ready'}
            onClick={() => void submit()}
            className="rounded-lg bg-primary px-6 py-3 text-sm font-bold text-black transition-opacity disabled:opacity-40"
          >
            {busy ? 'Working…' : 'Create style reference'}
          </button>
          <Link to="/gallery" className="text-sm font-semibold text-primary hover:underline">
            See published examples first →
          </Link>
        </div>

        {message && (
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <p
              role="status"
              className={`text-sm ${
                phase === 'error' ? 'text-amber-300' : phase === 'ready' ? 'text-emerald-300' : 'text-zinc-300'
              }`}
            >
              {message}
            </p>
            {phase === 'error' && code && (
              <button
                type="button"
                onClick={() => {
                  setPhase('polling');
                  setMessage('Checking your generated result…');
                }}
                className="rounded-lg border border-primary/60 bg-primary/10 px-3.5 py-1.5 text-xs font-bold text-primary hover:bg-primary hover:text-black transition-colors"
              >
                Check result status
              </button>
            )}
          </div>
        )}

        {code && phase === 'ready' && (
          <div className="mt-6 rounded-xl border border-primary/30 bg-black/30 p-5 space-y-5">
            <img
              src={resultUrl}
              alt="Generated game-frame style-conversion reference"
              className="w-full rounded-lg border border-outline-variant/20"
            />
            <div className="flex flex-wrap gap-3">
              <a
                href={resultUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg bg-white px-4 py-2.5 text-sm font-bold text-black"
              >
                Open my result
              </a>
              <Link
                to={`/s/${code}`}
                onClick={() => trackEvent('guest_share_created', { preset, action: 'open' })}
                className="rounded-lg border border-primary px-4 py-2.5 text-sm font-semibold text-primary"
              >
                Open share page
              </Link>
              <button
                type="button"
                onClick={() => void copyShareUrl()}
                className="rounded-lg border border-outline-variant/40 px-4 py-2.5 text-sm font-semibold text-zinc-200 hover:border-primary"
              >
                {copied ? 'Share link copied' : 'Copy share link'}
              </button>
              <button
                type="button"
                onClick={() => void removeShare()}
                className="rounded-lg border border-rose-500/40 px-4 py-2.5 text-sm font-semibold text-rose-300 hover:bg-rose-500/10"
              >
                Delete share
              </button>
            </div>
            <p className="text-xs text-zinc-400">
              Share pages under <code>/s/</code> are marked <code>noindex, nofollow</code> and can be deleted at any time by their creator.
            </p>
            {!user && (
              <div className="rounded-xl border border-primary/40 bg-primary/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-sm font-bold text-white">
                    Like this result? Claim 10 free credits &amp; unlock batch tools
                  </p>
                  <p className="text-xs text-zinc-300">
                    Free account takes 15 seconds (no credit card). Works in Web Studio and our lightweight Windows desktop batch app.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2.5 shrink-0">
                  <Link
                    to="/register?next=%2Fdashboard"
                    onClick={() => trackEvent('guest_try_register_click', { preset })}
                    className="rounded-lg bg-primary px-4 py-2.5 text-xs font-bold text-black hover:opacity-90"
                  >
                    Create Free Account (10 Credits) →
                  </Link>
                  <Link
                    to="/pricing"
                    onClick={() => trackEvent('guest_try_pricing_click', { preset })}
                    className="rounded-lg border border-primary/50 px-3.5 py-2.5 text-xs font-semibold text-primary hover:bg-primary/10"
                  >
                    View Pro Plans
                  </Link>
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      <SynthesisSafetyNotice />

      <section className="mt-12 rounded-2xl border border-outline-variant/20 bg-surface-low p-6">
        <h2 className="text-xl font-bold text-white">Guest try limits &amp; boundaries</h2>
        <ul className="mt-4 list-disc space-y-2.5 pl-5 text-sm leading-relaxed text-zinc-300">
          {GUEST_TRY_PAGE.boundaries.map(item => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <section className="mt-14" id="faq">
        <h2 className="text-2xl font-bold text-white">Frequently asked questions</h2>
        <div className="mt-5 grid gap-4">
          {GUEST_TRY_PAGE.faqs.map(item => (
            <article key={item.q} className="rounded-xl border border-outline-variant/20 bg-surface-low p-5">
              <h3 className="font-semibold text-white">{item.q}</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-zinc-300">{item.a}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-14 border-t border-outline-variant/20 pt-8">
        <h2 className="text-lg font-bold text-white">Related pages</h2>
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
          {GUEST_TRY_PAGE.related.map(item => (
            <Link key={item.path} to={item.path} className="text-primary hover:underline">
              {item.label} →
            </Link>
          ))}
        </div>
        <p className="mt-5 text-xs text-zinc-500">Last updated: {GUEST_TRY_PAGE.dateModified}</p>
      </section>
    </main>
  );
}
