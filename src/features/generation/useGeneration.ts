import { funnelErrorCategory, quotaPlanReason } from '../../../lib/conversion-events';
import { trackEvent } from '../../lib/analytics';
import { useEffect, useRef, useState } from 'react';
import { QueryClient, useQuery } from '@tanstack/react-query';
import type { User } from 'firebase/auth';
import { ApiError, request } from './client';
import { clearOperation, readOperation, saveOperation, terminal, type GenerationBody, type GenerationMode, type SavedOperation } from './operation';
import { enhanceOutput, preserveOutput, type EnhanceFactor } from '../../config/enhance';
import { failureNote, fetchUrlError, isFetchQuality, isToolId, MAX_UPLOAD_BYTES, MAX_UPLOAD_MIB, maxPixelsForMode, modelForTool, oversizeNote, parseFetchUrls, sanitizeUploadFileName, toolNeedsPrompt, toolNeedsImage, toolTakesImage, TOOL_EXTRA_MAX, TOOL_OPTIONS, TOOL_REFERENCES, FETCH_DEFAULT_QUALITY, type VectorizePreset } from '../../config/tools';
const queryClient = new QueryClient();
/** A queued task can wait minutes on the provider's spare machines, so keep polling well past that. */
const POLL_BUDGET_MS = 600000;
/**
 * The result of one task, whichever line it ran on: an image edit answers with `result.images`, the
 * media downloader answers with `result.artifacts` — a signed link to a file in object storage.
 * Reading only `images` left a finished download with no link to show, and the two never coexist.
 */
const resultUrlOf = (result: any): string | undefined =>
  result?.images?.[0]?.url ?? result?.artifacts?.[0]?.url;
/** Natural pixel size of the picked file, used to size an enhancement. */
const measureImage = (file: File) => new Promise<{ width: number; height: number }>((resolve, reject) => {
  const url = URL.createObjectURL(file);
  const image = new Image();
  image.onload = () => { URL.revokeObjectURL(url); resolve({ width: image.naturalWidth, height: image.naturalHeight }); };
  image.onerror = () => { URL.revokeObjectURL(url); reject(new Error('That image could not be read. Try another file.')); };
  image.src = url;
});
/**
 * Downscales oversized phone photos (> 16 MP or > 10 MiB) on a local browser canvas before asking
 * for an upload ticket so visitors avoid preventable upload failures.
 */
export async function prepareUploadImage(file: File, mode: string, knownSize?: { width: number; height: number }): Promise<{ file: File; width: number; height: number; resized: boolean }> {
  const maxPixels = maxPixelsForMode(mode);
  const measured = knownSize || await measureImage(file);
  const overPixels = maxPixels !== null && measured.width * measured.height > maxPixels;
  const overBytes = file.size > MAX_UPLOAD_BYTES;
  if ((!overPixels && !overBytes) || typeof document === 'undefined' || typeof File === 'undefined') {
    return { file, width: measured.width, height: measured.height, resized: false };
  }
  const url = URL.createObjectURL(file);
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => { URL.revokeObjectURL(url); resolve(el); };
    el.onerror = () => { URL.revokeObjectURL(url); reject(new Error('That image could not be read. Try another file.')); };
    el.src = url;
  });
  let scale = 1;
  if (overPixels && maxPixels) scale = Math.sqrt((maxPixels * 0.96) / (measured.width * measured.height));
  if (overBytes && scale > 0.85) scale = Math.min(scale, Math.sqrt((MAX_UPLOAD_BYTES * 0.75) / file.size));
  const targetW = Math.max(1, Math.floor(measured.width * scale));
  const targetH = Math.max(1, Math.floor(measured.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return { file, width: measured.width, height: measured.height, resized: false };
  ctx.drawImage(img, 0, 0, targetW, targetH);
  const outMime = file.type === 'image/png' && !overBytes ? 'image/png' : 'image/jpeg';
  const ext = outMime === 'image/png' ? 'png' : 'jpg';
  for (const quality of [0.9, 0.82, 0.72]) {
    const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, outMime, quality));
    if (blob && blob.size > 0 && blob.size <= MAX_UPLOAD_BYTES) {
      const base = (file.name || 'upload').replace(/\.[^.]+$/, '') || 'upload';
      return { file: new File([blob], `${base}.${ext}`, { type: outMime }), width: targetW, height: targetH, resized: true };
    }
  }
  return { file, width: measured.width, height: measured.height, resized: false };
}
export function useGeneration(user: User | null) {
  const [operation, setOperation] = useState<SavedOperation | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [quotaError, setQuotaError] = useState<ReturnType<typeof quotaPlanReason>>(null);
  const [phase, setPhase] = useState('');
  const [paused, setPaused] = useState(false);
  const active = useRef(false);
  const uid = useRef(user?.uid); uid.current = user?.uid;
  const pollingStarted = useRef(Date.now());
  const query = useQuery({
    queryKey: ['generation', user?.uid, operation?.jobId],
    enabled: !!user && !!operation?.jobId && !terminal(operation.status) && !paused,
    queryFn: async () => {
      const saved = operation!;
      const data = await request(`/api/image-edit/jobs/${encodeURIComponent(saved.jobId!)}`, await user!.getIdToken());
      const outputUrl = resultUrlOf(data.result);
      if (data.status === 'SUCCEEDED' && !outputUrl) throw new Error('Result link is not ready. Resume to refresh it.');
      const next = { ...saved, status: data.status, outputUrl, error: typeof data.error === 'string' && data.error ? data.error : undefined };
      saveOperation(next);
      if (uid.current === saved.userId) setOperation(next);
      return data;
    },
    retry: 2,
    retryDelay: attempt => Math.min(1000 * 2 ** attempt, 10000),
    refetchInterval: query => terminal(query.state.data?.status) || query.state.status === 'error' || Date.now() - pollingStarted.current > POLL_BUDGET_MS ? false : 2000,
    refetchOnWindowFocus: false,
  }, queryClient);
  useEffect(() => {
    setOperation(null); setError(''); setQuotaError(null); setPaused(false); pollingStarted.current = Date.now();
    if (!user) return;
    try { setOperation(readOperation(user.uid)); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Cannot restore saved operation.'); }
  }, [user?.uid]);
  async function replay(saved: SavedOperation) {
    if (!user || active.current) return;
    active.current = true; setSubmitting(true); setError(''); setQuotaError(null); setPhase('Confirming saved submission…');
    try {
      const token = await user.getIdToken();
      let data: any;
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          data = await request('/api/image-edit/jobs', token, { method: 'POST', headers: { 'Idempotency-Key': saved.key }, body: JSON.stringify(saved.body) });
          break;
        } catch (err) {
          // Only retry pure network/transport errors (never HTTP 4xx/5xx ApiError); the Idempotency-Key guarantees no duplicate job or double charge.
          if (err instanceof ApiError || attempt === 1) throw err;
          if (typeof setTimeout === 'function') await new Promise((r) => setTimeout(r, 1200));
        }
      }
      if (!data?.jobId) throw new Error('Submission response incomplete. Resume the same operation.');
      const next = { ...saved, jobId: data.jobId, status: data.status, outputUrl: resultUrlOf(data.result) };
      saveOperation(next);
      if (uid.current === saved.userId) { setOperation(next); setPaused(false); pollingStarted.current = Date.now(); }
    } catch (cause) {
      if (uid.current === saved.userId) setQuotaError(quotaPlanReason(cause));
      trackEvent('generation_request_error', { tool: saved.body.mode || 'edit', error_category: funnelErrorCategory(cause instanceof ApiError ? cause.status : undefined), error_reason: cause instanceof ApiError ? cause.code || 'unknown' : 'unknown' });
      if (cause instanceof ApiError && cause.status === 422 && cause.code === 'PROMPT_NOT_APPROVED') {
        clearOperation(saved.userId);
        if (uid.current === saved.userId) setOperation(null);
      }
      if (uid.current === saved.userId) setError(cause instanceof Error ? cause.message : 'Connection interrupted. Resume your saved operation.');
    }
    finally { active.current = false; setSubmitting(false); }
  }
  async function submit(file: File, prompt: string, settings: { mode?: GenerationMode; factor?: EnhanceFactor; source?: { width: number; height: number }; steps?: number; preset?: VectorizePreset; maxEdge?: number; second?: File; third?: File; options?: Record<string, string>; extra?: string } = {}) {
    if (!user) { setError('Sign in before generating an image.'); return; }
    if (active.current || (operation && !terminal(operation.status))) return;
    active.current = true; setSubmitting(true); setError(''); setQuotaError(null);
    try {
      const mode = settings.mode || 'edit';
      const enhancing = mode === 'enhance';
      const tool = isToolId(mode) ? mode : null;
      if (!enhancing && !tool && !prompt.trim()) throw new Error('Describe the edit you want to make.');
      if (tool && toolNeedsPrompt(tool) && !prompt.trim()) throw new Error(tool === 'erase' ? 'Describe what should be removed.' : 'Describe what you want to change.');
      if (tool && toolNeedsImage(tool, 2) && !settings.second) throw new Error(`This tool needs two images: ${TOOL_REFERENCES[tool].slots.slice(0, TOOL_REFERENCES[tool].min).join(', then ')}.`);
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || !file.size) throw new Error(`Use a JPEG, PNG or WebP image up to ${MAX_UPLOAD_MIB} MiB.`);
      if (settings.second && (!['image/jpeg', 'image/png', 'image/webp'].includes(settings.second.type) || !settings.second.size)) throw new Error(`The second image must also be a JPEG, PNG or WebP up to ${MAX_UPLOAD_MIB} MiB.`);
      if (settings.third && (!tool || !toolTakesImage(tool, 3))) throw new Error('This tool does not accept a third image.');
      if (settings.third && (!['image/jpeg', 'image/png', 'image/webp'].includes(settings.third.type) || !settings.third.size)) throw new Error(`The third image must also be a JPEG, PNG or WebP up to ${MAX_UPLOAD_MIB} MiB.`);
      const existing = readOperation(user.uid);
      if (existing && !terminal(existing.status)) { setOperation(existing); throw new Error('An operation is already saved. Resume it first.'); }
      localStorage.setItem(`dlss:storage-check:${user.uid}`, '1'); localStorage.removeItem(`dlss:storage-check:${user.uid}`);
      // Auto-downscale oversized phone photos (> 10 MiB or > 16 MP) locally and validate all slots before any upload.
      setPhase('Preparing image…');
      const preparedPrimary = await prepareUploadImage(file, mode, settings.source);
      const primaryFile = preparedPrimary.file;
      const source = { width: preparedPrimary.width, height: preparedPrimary.height };
      if (primaryFile.size > MAX_UPLOAD_BYTES) throw new Error(`Use a JPEG, PNG or WebP image up to ${MAX_UPLOAD_MIB} MiB.`);
      const tooBig = oversizeNote(source.width, source.height, mode);
      if (tooBig) throw new Error(tooBig);
      let preparedSecond: { file: File; width: number; height: number; resized: boolean } | null = null;
      if (tool && toolTakesImage(tool, 2) && settings.second) {
        preparedSecond = await prepareUploadImage(settings.second, mode);
        if (preparedSecond.file.size > MAX_UPLOAD_BYTES) throw new Error(`The second image must also be a JPEG, PNG or WebP up to ${MAX_UPLOAD_MIB} MiB.`);
        const secondTooBig = oversizeNote(preparedSecond.width, preparedSecond.height, mode);
        if (secondTooBig) throw new Error(secondTooBig);
      }
      let preparedThird: { file: File; width: number; height: number; resized: boolean } | null = null;
      if (tool && toolTakesImage(tool, 3) && settings.third) {
        preparedThird = await prepareUploadImage(settings.third, mode);
        if (preparedThird.file.size > MAX_UPLOAD_BYTES) throw new Error(`The third image must also be a JPEG, PNG or WebP up to ${MAX_UPLOAD_MIB} MiB.`);
        const thirdTooBig = oversizeNote(preparedThird.width, preparedThird.height, mode);
        if (thirdTooBig) throw new Error(thirdTooBig);
      }
      // The measured size travels with the upload request so the server can apply the same ceiling
      // the browser just did, instead of letting an oversized file reach the provider and fail there.
      const upload = async (candidate: File, dims: { width: number; height: number }) => {
        trackEvent('upload_start', { tool: mode });
        try {
          const ticket = await request('/api/image-edit/upload', await user!.getIdToken(), { method: 'POST', body: JSON.stringify({ fileName: sanitizeUploadFileName(candidate.name, candidate.type), contentType: candidate.type, size: candidate.size, width: dims.width, height: dims.height, model: tool ? modelForTool(tool) : 'flux-klein' }) });
          let lastPutErr: unknown = null;
          let putOk = false;
          for (let attempt = 0; attempt < 2; attempt++) {
            try {
              const put = await fetch(ticket.upload_url, { method: 'PUT', headers: ticket.headers, body: candidate, signal: AbortSignal.timeout(120000) });
              if (put.ok) { putOk = true; break; }
              lastPutErr = new Error(`Upload storage returned HTTP ${put.status}. No credit was spent — retry or try a smaller image.`);
            } catch (putErr) {
              lastPutErr = putErr;
            }
            if (attempt === 0 && typeof setTimeout === 'function') await new Promise((r) => setTimeout(r, 1200));
          }
          if (!putOk) {
            throw lastPutErr instanceof Error
              ? new Error('Image upload was interrupted by a network issue. No credit was spent — retry or use a smaller image.')
              : new Error('Image upload failed. No generation was submitted.');
          }
          trackEvent('upload_success', { tool: mode });
          return ticket.file_id as string;
        } catch (cause) {
          trackEvent('upload_failure', { tool: mode, error_category: funnelErrorCategory(cause instanceof ApiError ? cause.status : undefined), error_reason: cause instanceof ApiError ? cause.code || 'unknown' : 'network_or_put' });
          throw cause;
        }
      };
      setPhase(preparedPrimary.resized ? 'Uploading optimized image…' : 'Uploading image…');
      const imageIds = [await upload(primaryFile, source)];
      // A two-image tool reads its references in order, so the second upload is appended, never swapped.
      if (preparedSecond) {
        setPhase('Uploading the second image…');
        if (uid.current !== user.uid) throw new Error('Account changed. Sign in again before submitting.');
        imageIds.push(await upload(preparedSecond.file, { width: preparedSecond.width, height: preparedSecond.height }));
      }
      if (preparedThird) {
        setPhase('Uploading the third image…');
        if (uid.current !== user.uid) throw new Error('Account changed. Sign in again before submitting.');
        imageIds.push(await upload(preparedThird.file, { width: preparedThird.width, height: preparedThird.height }));
      }
      if (uid.current !== user.uid) throw new Error('Account changed. Sign in again before submitting.');
      let body: GenerationBody;
      if (tool) {
        // The tool's model decides the output geometry, so no width, height or format is sent: the
        // provider refuses those fields instead of ignoring them.
        body = { image_ids: imageIds, mode: tool };
        if (toolNeedsPrompt(tool)) body.prompt = prompt.trim();
        if (tool === 'erase' && settings.steps) body.num_inference_steps = settings.steps;
        if (tool === 'vectorize') {
          if (settings.preset) body.preset = settings.preset;
          if (settings.maxEdge) body.max_edge = settings.maxEdge;
        }
        // The A-line tools send names, never a prompt: the option tables above are the whole contract,
        // and the default travels explicitly so the page and the task agree on what was chosen.
        for (const spec of TOOL_OPTIONS[tool] || []) {
          const value = settings.options?.[spec.key];
          // An unset camera must not add even an empty field to a legacy request.
          if (spec.key === 'camera' && !value) continue;
          body[spec.key] = typeof value === 'string' && spec.choices.some(choice => choice.value === value) ? value : spec.default;
        }
        if (tool === 'interior') {
          const extra = (settings.extra || '').trim().slice(0, TOOL_EXTRA_MAX);
          if (extra) body.extra = extra;
        }
      } else {
        const output = enhancing ? enhanceOutput(source.width, source.height, settings.factor === 4 ? 4 : 2) : preserveOutput(source.width, source.height);
        body = enhancing
          ? { prompt: '', image_ids: imageIds, ...output, output_format: 'webp', mode: 'enhance', factor: settings.factor === 4 ? 4 : 2, source_width: source.width, source_height: source.height }
          : { prompt: prompt.trim(), image_ids: imageIds, ...output, output_format: 'webp', mode: 'edit', source_width: source.width, source_height: source.height };
      }
      const saved: SavedOperation = { version: 1, userId: user.uid, key: crypto.randomUUID(), body, createdAt: new Date().toISOString() };
      saveOperation(saved); setOperation(saved); active.current = false; await replay(saved);
    } catch (cause) { setQuotaError(quotaPlanReason(cause)); setError(cause instanceof Error ? cause.message : 'Could not upload your image.'); }
    finally { active.current = false; setSubmitting(false); }
  }
  /**
   * The media downloader's own intake.
   *
   * It shares everything after the intake with `submit` — the saved operation, the idempotency key,
   * the poll loop — but nothing before it: there is no file to measure, no upload ticket and no pixel
   * ceiling, because the only input is a link. The links and the quality are what the idempotency key
   * is bound to, which is why they are the body that gets saved.
   */
  async function submitFetch(links: string, quality: string) {
    if (!user) { setError('Sign in before fetching a link.'); return; }
    if (active.current || (operation && !terminal(operation.status))) return;
    const urls = parseFetchUrls(links);
    const problem = fetchUrlError(urls);
    if (problem) { setError(problem); return; }
    active.current = true; setSubmitting(true); setError(''); setQuotaError(null); setPhase('Sending the link…');
    try {
      const existing = readOperation(user.uid);
      if (existing && !terminal(existing.status)) { setOperation(existing); throw new Error('An operation is already saved. Resume it first.'); }
      localStorage.setItem(`dlss:storage-check:${user.uid}`, '1'); localStorage.removeItem(`dlss:storage-check:${user.uid}`);
      const body: GenerationBody = { mode: 'fetch', urls, quality: isFetchQuality(quality) ? quality : FETCH_DEFAULT_QUALITY };
      const saved: SavedOperation = { version: 1, userId: user.uid, key: crypto.randomUUID(), body, createdAt: new Date().toISOString() };
      saveOperation(saved); setOperation(saved); active.current = false; await replay(saved);
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not submit the link.'); }
    finally { active.current = false; setSubmitting(false); }
  }
  const resume = async () => {
    if (!operation) return;
    setError(''); setQuotaError(null); pollingStarted.current = Date.now(); setPaused(false);
    if (!operation.jobId || operation.status === 'SUBMISSION_UNCERTAIN') await replay(operation);
    else await query.refetch();
  };
  const pending = !!operation && !terminal(operation.status);
  const waiting = pending && !!operation.jobId && !paused && !query.isError && Date.now() - pollingStarted.current <= POLL_BUDGET_MS;
  const statusText = operation?.status === 'SUBMISSION_UNCERTAIN' ? 'Confirming submission. Resume safely with the same saved request.' : operation?.status === 'QUEUED' ? 'Queued — waiting for processing.' : operation?.body?.mode === 'fetch' ? 'Fetching your file…' : 'Processing your image…';
  // The provider now reports why a task failed (the gateway used to answer with an empty reason),
  // so a refund comes with the sentence that tells the customer what to change.
  const reason = failureNote(query.data?.error, operation?.body?.mode || 'edit');
  const failure = operation?.status === 'FAILED' ? `${query.data?.refunded ? (operation.body.mode === 'fetch' ? 'The download failed. Your credit has been refunded.' : 'Generation failed. Your credit has been refunded.') : 'Generation failed. Check your balance; refund reconciliation may still be pending.'}${reason ? ` ${reason}` : ''}` : '';
  return { operation, busy: submitting || waiting, submitting, pending, quotaError, error: error || query.error?.message || failure, phase: submitting ? phase : statusText, submit, submitFetch, resume,
    pause: () => setPaused(true),
    reset: () => { if (user && terminal(operation?.status)) { clearOperation(user.uid); setOperation(null); setError(''); setQuotaError(null); queryClient.removeQueries({ queryKey: ['generation', user.uid] }); } },
  };
}
