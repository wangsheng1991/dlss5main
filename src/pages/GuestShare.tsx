import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import SEO from '../components/SEO';
import { useAuth } from '../contexts/AuthContext';
import { GUEST_TRY_PRESET_MAP, isGuestPresetId, type GuestPresetId } from '../content/guestTry';
import { apiUrl } from '../lib/api';
import { trackEvent } from '../lib/analytics';

const OWNED_STORAGE_KEY = 'dlss5:guest-try:owned:v1';

function isKnownOwnedCode(code: string): boolean {
  try {
    const raw = window.sessionStorage.getItem(OWNED_STORAGE_KEY);
    if (!raw) return false;
    const list: string[] = JSON.parse(raw);
    return Array.isArray(list) && list.includes(code);
  } catch {
    return false;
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

export default function GuestShare() {
  const { code = '' } = useParams();
  const { user } = useAuth();
  const [status, setStatus] = useState<'loading' | 'ready' | 'missing' | 'deleted'>('loading');
  const [preset, setPreset] = useState<GuestPresetId>('cinematic');
  const [canDelete, setCanDelete] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    trackEvent('guest_share_open');
  }, []);

  useEffect(() => {
    setCanDelete(Boolean(code && (isKnownOwnedCode(code) || user)));
  }, [code, user]);

  useEffect(() => {
    if (!code) {
      setStatus('missing');
      return;
    }
    let cancelled = false;
    setStatus('loading');
    fetch(apiUrl(`/api/studio/request?guest_route=meta&code=${encodeURIComponent(code)}`))
      .then(async response => {
        if (cancelled) return;
        if (!response.ok) {
          setStatus('missing');
          return;
        }
        const data = await response.json().catch(() => ({}));
        if (cancelled) return;
        setPreset(isGuestPresetId(data.preset) ? data.preset : 'cinematic');
        setStatus('ready');
      })
      .catch(() => {
        if (!cancelled) setStatus('missing');
      });
    return () => {
      cancelled = true;
    };
  }, [code]);

  const removeShare = async () => {
    if (!code) return;
    setNotice('Removing shared result…');
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (user) {
        const token = await user.getIdToken().catch(() => '');
        if (token) headers.Authorization = `Bearer ${token}`;
      }
      const response = await fetch(apiUrl('/api/studio/request?guest_route=share'), {
        method: 'DELETE',
        headers,
        body: JSON.stringify({ code }),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || 'Only the creator can delete this shared result.');
      }
      forgetOwnedCode(code);
      setStatus('deleted');
      setNotice('This shared result has been removed.');
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Could not delete this share.');
    }
  };

  const presetMeta = GUEST_TRY_PRESET_MAP[preset];

  return (
    <main className="mx-auto max-w-6xl px-6 pb-24 pt-32">
      <SEO
        title="Shared style-conversion reference | DLSS5NVIDIA Studio"
        description="A shared independent game-frame style-conversion visual reference."
        canonical={`/s/${code}`}
        robots="noindex,nofollow"
      />

      {status === 'loading' && (
        <section className="rounded-2xl border border-outline-variant/25 bg-surface-low p-10 text-center text-sm text-zinc-400">
          Loading shared visual reference…
        </section>
      )}

      {(status === 'missing' || status === 'deleted') && (
        <section className="mx-auto max-w-2xl rounded-2xl border border-outline-variant/30 bg-surface-low p-8 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">DLSS5NVIDIA Studio</p>
          <h1 className="mt-3 text-3xl font-bold text-white">
            {status === 'deleted' ? 'This shared result was removed' : 'Shared result not found'}
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-zinc-300">
            {status === 'deleted'
              ? 'The creator deleted this share link, so both the page and image endpoint are no longer available.'
              : 'This share link is invalid or has been removed by its creator. You can still generate your own visual reference without signing in.'}
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              to="/try"
              onClick={() => trackEvent('guest_share_cta_click', { cta: 'try_style' })}
              className="rounded-lg bg-primary px-5 py-3 text-sm font-bold text-black"
            >
              Try one image free
            </Link>
            <Link
              to="/gallery"
              onClick={() => trackEvent('guest_share_cta_click', { cta: 'gallery' })}
              className="rounded-lg border border-primary px-5 py-3 text-sm font-semibold text-primary"
            >
              See what it can do
            </Link>
          </div>
        </section>
      )}

      {status === 'ready' && (
        <div className="grid gap-8 md:grid-cols-[1.2fr_.8fr]">
          <section className="rounded-2xl border border-outline-variant/30 bg-surface-low p-4">
            <img
              src={apiUrl(`/api/studio/request?guest_route=public&code=${encodeURIComponent(code)}`)}
              alt={`Shared game-frame style-conversion result (${presetMeta.label})`}
              className="w-full rounded-xl"
              onError={() => setStatus('missing')}
            />
          </section>

          <section className="self-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              DLSS5NVIDIA Studio · {presetMeta.label}
            </p>
            <h1 className="mt-3 text-3xl font-headline font-bold text-white">
              A shared style-conversion visual reference
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-zinc-300">
              {presetMeta.summary} Explore this visual direction, then create one reference from your own game frame without signing in. This is an independent neural-render redraw workflow, not an NVIDIA feature.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to={`/try?preset=${preset}`}
                onClick={() => trackEvent('guest_share_cta_click', { cta: 'try_style', preset })}
                className="rounded-lg bg-primary px-5 py-3 text-sm font-bold text-black"
              >
                Try this style on one image
              </Link>
              <Link
                to="/gallery"
                onClick={() => trackEvent('guest_share_cta_click', { cta: 'gallery', preset })}
                className="rounded-lg border border-primary px-5 py-3 text-sm font-semibold text-primary"
              >
                See what it can do
              </Link>
            </div>

            {canDelete && (
              <div className="mt-8 border-t border-outline-variant/20 pt-5">
                <button
                  type="button"
                  onClick={() => void removeShare()}
                  className="text-xs font-semibold text-rose-300 hover:text-rose-200 underline underline-offset-4"
                >
                  Delete this shared result (creator only)
                </button>
                {notice && <p role="status" className="mt-2 text-xs text-zinc-400">{notice}</p>}
              </div>
            )}
          </section>
        </div>
      )}
    </main>
  );
}
