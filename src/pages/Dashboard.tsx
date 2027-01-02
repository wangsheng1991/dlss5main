import QuotaPlanLink from '../components/QuotaPlanLink';
import MediaRetired from './MediaRetired';
import { REAL_PERSON_UPLOAD_NOTICE } from '../config/legal';
import { DashboardEvidenceLinks } from '../components/SearchEvidence';
import React, { useEffect, useRef, useState } from 'react';
import { UploadCloud, Download, RefreshCw, AlertCircle, Gift } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import ImageSlider from '../components/ImageSlider';
import ShowcasePanel from '../components/ShowcasePanel';
import ToolBadge from '../components/ToolBadge';
import { type ShowcaseCase } from '../config/showcase';
import { useAuth } from '../contexts/AuthContext';
import { SAMPLES, SAMPLE_IDS, GUEST_SAMPLE_IDS, isSampleId, type SampleId } from '../config/samples';
import { ENHANCE_FACTORS, ENHANCE_MAX_EDGE, enhanceOutput, type EnhanceFactor } from '../config/enhance';
import {
  STEPS_RANGE, TOOL_SUMMARY, isToolId, ERASE_OUTPUT_EDGE, TOOL_IDS,
  VECTORIZE_MAX_EDGE, VECTORIZE_PRESETS, VECTORIZE_PRESET_LABEL, VECTORIZE_PRESET_NOTE,
  TOOL_OPTIONS, TOOL_EXTRA_FIELD, TOOL_EXTRA_MAX, TOOL_REFERENCES,
  toolNeedsImage, toolTakesImage, FETCH_MAX_URLS, FETCH_SITES_LABEL, FETCH_QUALITY_OPTION,
  MAX_UPLOAD_BYTES, MAX_UPLOAD_MIB, failureNote, inputLimitNote, oversizeNote,
  type VectorizePreset, type ToolId,
} from '../config/tools';
import type { GenerationMode } from '../features/generation/operation';
import { useGeneration } from '../features/generation/useGeneration';
import { useSampleRun } from '../features/generation/useSampleRun';
import { useHistory } from '../features/generation/useHistory';
import { claimShareReward } from '../features/rewards/shareClaim';
import { SHARE_REWARD } from '../config/promos';
import SEO from '../components/SEO';
import { fileSizeBucket, pixelBucket, trackEvent, trackEventOnce } from '../lib/analytics';
import { classifyGenerationError } from '../../lib/conversion-events';
import { GAME_STYLE_CASES } from '../content/gameStyleCases';
import { CHARACTER_STYLE_PRESETS, type CharacterStylePreset } from '../config/characterStyle';

/** Query values the SEO tool pages use to open the studio with a preset already selected. */
const MODE_BY_TOOL_QUERY: Record<string, GenerationMode> = {
  upscale: 'enhance', enhance: 'enhance', unblur: 'enhance', edit: 'edit',
  'game-character-style': 'edit',
  'remove-background': 'cutout', erase: 'erase', 'erase-object': 'erase',
  'image-to-svg': 'vectorize', vectorize: 'vectorize',
  // The A-line tool pages. Each path has a short alias so a hand-written link still lands right.
  'virtual-try-on': 'tryon', tryon: 'tryon', 'try-on': 'tryon',
  'interior-design': 'interior', 'room-render': 'interior', 'interior-render': 'interior', interior: 'interior',
  'portrait-retouch': 'retouch', retouch: 'retouch',
  'virtual-makeup': 'makeup', makeup: 'makeup',
  // The duo portrait is the one workflow whose landing page path is a sentence, so both the readable
  // path and a short alias resolve to it.
  'game-character-together': 'together', together: 'together',
  // The downloader is the one tool the studio opens without an upload slot.
  'video-downloader': 'fetch', 'media-downloader': 'fetch', fetch: 'fetch',
};

/**
 * The character page is a style-conversion workflow, not a generic “enhance” job. It still uses
 * the provider's supported edit mode, but the brief is explicit about preserving identity and the
 * user chooses a direction before uploading. Keeping these presets here makes the landing-page CTA
 * open the same focused workflow every time instead of dropping the reader into all nine tools.
 */
const CHARACTER_STYLE_DEFAULT_PROMPT = CHARACTER_STYLE_PRESETS[0].prompt;
/** The default workflow must show character evidence, not examples from unrelated tools. */
const CHARACTER_STYLE_CASE_PREVIEW = GAME_STYLE_CASES.slice(0, 5);

/** The presets offered in the studio, in display order. */
const MODES: GenerationMode[] = ['enhance', 'edit', 'cutout', 'vectorize', 'erase', 'tryon', 'interior', 'retouch', 'makeup', 'together'];

/** Each secondary mode has a crawlable guide with its own case before it enters the studio. */
const TOOL_PAGE_BY_MODE: Partial<Record<GenerationMode, string>> = {
  enhance: '/image-quality-enhancer',
  edit: '/game-character-style',
  cutout: '/remove-background',
  vectorize: '/image-to-svg',
  erase: '/erase-object',
  tryon: '/virtual-try-on',
  interior: '/interior-design',
  retouch: '/portrait-retouch',
  makeup: '/virtual-makeup',
  fetch: '/video-downloader',
};

/**
 * The name of each mode in `dashboard.*`. The labels used to be English literals taken from the
 * provider vocabulary, which left a Chinese session reading an English tool grid.
 */
const MODE_LABEL_KEY: Record<GenerationMode, string> = {
  enhance: 'modeEnhance', edit: 'modeEdit', cutout: 'modeCutout', vectorize: 'modeVectorize', erase: 'modeErase',
  tryon: 'modeTryon', interior: 'modeInterior', retouch: 'modeRetouch', makeup: 'modeMakeup', together: 'modeTogether', fetch: 'modeFetch',
};

/** The catalog carries both names of an example; the studio prints the reader's own. */
const sampleName = (id: unknown, isZh: boolean) => {
  const sample = typeof id === 'string' && isSampleId(id) ? SAMPLES[id] : undefined;
  return sample ? (isZh ? sample.nameZh : sample.name) : (isZh ? '示例' : 'Example');
};

const TOOL_LABEL = Object.fromEntries(TOOL_IDS.map(id => [id, TOOL_SUMMARY[id].label])) as Record<ToolId, string>;

/** Traced long edges the studio offers; the service accepts 256–2048. */
const VECTORIZE_EDGES = [1024, 1536, VECTORIZE_MAX_EDGE.max] as const;

/** Results are owner-only, so the image is fetched with the ID token instead of a plain <img src>. */
function HistoryResult({ jobId, token, alt }: { jobId: string; token: string; alt: string }) {
  const [url, setUrl] = useState('');
  const [state, setState] = useState<'loading' | 'ready' | 'expired'>('loading');
  useEffect(() => {
    let active = true, objectUrl = '';
    setState('loading');
    fetch(`/api/image-edit/results/${encodeURIComponent(jobId)}`, { headers: { Authorization: `Bearer ${token}` } })
      .then(async (response) => {
        if (!active) return;
        if (!response.ok) { setState('expired'); return; }
        objectUrl = URL.createObjectURL(await response.blob());
        setUrl(objectUrl);
        setState('ready');
      })
      .catch(() => { if (active) setState('expired'); });
    return () => { active = false; if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [jobId, token]);
  if (state === 'loading') return <div className="aspect-video rounded-lg bg-surface-lowest border border-outline-variant/20 flex items-center justify-center"><RefreshCw className="w-4 h-4 animate-spin text-zinc-500"/></div>;
  if (state === 'expired') return <div className="aspect-video rounded-lg bg-surface-lowest border border-outline-variant/20 flex items-center justify-center text-xs text-zinc-500 px-3 text-center">Result no longer available</div>;
  return <a href={url} target="_blank" rel="noreferrer" className="block aspect-video rounded-lg overflow-hidden border border-outline-variant/20 hover:border-primary transition-colors"><img src={url} alt={alt} className="w-full h-full object-cover"/></a>;
}

export default function Dashboard() {
  const { t, i18n } = useTranslation();
  const { user, profile, dailyCheckIn } = useAuth();
  const generation = useGeneration(user);
  const sampleRun = useSampleRun();
  const [selectedSample, setSelectedSample] = useState<SampleId | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState('');
  const [fileError, setFileError] = useState('');
  // The A-line tools read up to two references in a fixed order, so the second one gets its own slot
  // rather than being folded into the first: swapping them would change what the tool is asked to do.
  const [file3, setFile3] = useState<File | null>(null);
  const [preview3, setPreview3] = useState('');
  const [file3Error, setFile3Error] = useState('');
  const thirdSelection = useRef(0);
  const [file2, setFile2] = useState<File | null>(null);
  /** The tool the second image was picked for — see the effect below. */
  const [file2Mode, setFile2Mode] = useState<GenerationMode | ''>('');
  /** The downloader's intake: one link per line. It has no file, so it has no other input state. */
  const [links, setLinks] = useState('');
  /** Why the second slot is empty, when we are the ones who emptied it. Silence looked like a bug. */
  const [file2Notice, setFile2Notice] = useState('');
  const [preview2, setPreview2] = useState('');
  const [file2Error, setFile2Error] = useState('');
  /** The named options of the selected tool, keyed exactly as the provider contract names them. */
  const [toolChoices, setToolChoices] = useState<Record<string, string>>({});
  const [toolExtra, setToolExtra] = useState('');
  const [prompt, setPrompt] = useState('Make the lighting more natural and preserve the composition.');
  /** The style workflow's own brief — see `activePrompt`, which keeps the two from overwriting. */
  const [stylePrompt, setStylePrompt] = useState(CHARACTER_STYLE_DEFAULT_PROMPT);
  const [characterStylePreset, setCharacterStylePreset] = useState<CharacterStylePreset>('cyberpunk');
  // Usage data shows enhancement is the primary job; make the high-intent path the default.
  const [mode, setMode] = useState<GenerationMode>('enhance');
  const [factor, setFactor] = useState<EnhanceFactor>(2);
  const [steps, setSteps] = useState<number>(STEPS_RANGE.default);
  const [preset, setPreset] = useState<VectorizePreset>('logo');
  const [vectorEdge, setVectorEdge] = useState<number>(VECTORIZE_MAX_EDGE.default);
  const [sourceSize, setSourceSize] = useState<{ width: number; height: number } | null>(null);
  const [checkingIn, setCheckingIn] = useState(false);
  const [checkInNotice, setCheckInNotice] = useState('');
  const [billingNotice, setBillingNotice] = useState('');
  const [shareFile, setShareFile] = useState<File | null>(null);
  const [shareBusy, setShareBusy] = useState(false);
  const [shareClaimed, setShareClaimed] = useState(false);
  const [shareNotice, setShareNotice] = useState('');
  const trackedOperation = useRef('');
  const input = useRef<HTMLInputElement>(null);
  const secondInput = useRef<HTMLInputElement>(null);
  const thirdInput = useRef<HTMLInputElement>(null);
  const shareInput = useRef<HTMLInputElement>(null);
  const isZh = i18n.language.startsWith('zh');
  // The router's location, not `window.location`: reading the latter during render only reflects a
  // change when something else happens to re-render this page, so the "All tools" link stayed on
  // the style workflow with the URL already back at /dashboard.
  const { pathname, search } = useLocation();
  const initialParams = new URLSearchParams(search);
  const initialSample = initialParams.get('sample');
  // The product's primary path is DLSS 5 convert. Explicit tool links still select their own
  // operation; a bare /dashboard opens the focused style-conversion workflow instead of a flat
  // nine-tool picker.
  const initialTool = initialParams.get('tool') || (!initialSample || initialSample === 'characterStyle' ? 'game-character-style' : null);
  const characterStyleWorkflow = initialTool === 'game-character-style';
  const { history, historyToken } = useHistory(user, !characterStyleWorkflow, generation.operation);
  /**
   * The two workflows hold their briefs apart. They used to share one `prompt`, so opening the
   * style workflow from a link replaced whatever the reader had written in the general editor —
   * and the link does not remount the page, so the loss was silent.
   */
  const activePrompt = characterStyleWorkflow ? stylePrompt : prompt;
  const setActivePrompt = (value: string) => (characterStyleWorkflow ? setStylePrompt(value) : setPrompt(value));
  // A CTA can be clicked after the visitor has scrolled deep into another page. Reset the new
  // studio route to its own first screen so the title, primary workflow and result panel are visible.
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname, search]);
  // SEO tool pages link into the same studio with the matching preset already selected.
  useEffect(() => {
    const params = new URLSearchParams(search);
    const sample = params.get('sample');
    const tool = params.get('tool') || (!sample || sample === 'characterStyle' ? 'game-character-style' : undefined);
    const preset = tool ? MODE_BY_TOOL_QUERY[tool] : undefined;
    if (preset) setMode(preset);
    if (tool === 'game-character-style') {
      setMode('edit');
      setStylePrompt(CHARACTER_STYLE_DEFAULT_PROMPT);
    }
    // A landing page may hand its reader one example to run, so the free first click is a tap on
    // "Run this example" rather than a hunt through the grid. The sample's own brief wins over the
    // workflow default because it is the conversion this reader was promised.
    if (isSampleId(sample)) {
      setSelectedSample(sample);
    thirdSelection.current++; setFile3(null); setFile3Error('');
      // A landing page can choose a mode and a cached example together. Productised samples such
      // as cutout/vectorize carry their own tool; the generic image examples inherit the URL mode.
      setMode(SAMPLES[sample].tool ?? preset ?? 'edit');
      setActivePrompt(SAMPLES[sample].prompt);
    }
    trackEvent('studio_open', { tool: tool || 'direct' });
  }, [search]);
  useEffect(() => {
    const current = generation.operation;
    if (!current?.jobId || !['SUCCEEDED', 'FAILED'].includes(current.status || '')) return;
    const key = `${current.jobId}:${current.status}`;
    if (trackedOperation.current === key) return;
    // Persist terminal event dedup across reloads so a FAILED job stored in localStorage never
    // inflates generation_failure counts when the visitor refreshes or returns to /dashboard.
    const storageKey = `dlss:op-tracked:${key}`;
    try {
      if (window.localStorage.getItem(storageKey)) {
        trackedOperation.current = key;
        return;
      }
      window.localStorage.setItem(storageKey, '1');
    } catch { /* private mode */ }
    trackedOperation.current = key;
    const errDims = current.status === 'FAILED' ? classifyGenerationError(current.error || generation.error) : {};
    trackEvent(current.status === 'SUCCEEDED' ? 'generation_success' : 'generation_failure', {
      mode: current.body.mode || 'edit',
      tool: current.body.mode || 'edit',
      status: current.status,
      ...errDims,
    });
  }, [generation.operation?.jobId, generation.operation?.status, generation.operation?.error, generation.error]);
  // Stripe and PayPal both return buyers here; the server confirms the purchase and grants credits.
  useEffect(() => {
    const url = new URL(window.location.href);
    const sessionId = url.searchParams.get('session_id') || '';
    if (url.searchParams.get('plan') === 'changed') {
      setBillingNotice('Plan changed — your new allowance appears as soon as Stripe confirms the proration.');
      url.searchParams.delete('plan');
      window.history.replaceState({}, '', url);
    }
    if (url.searchParams.get('waffo') === 'success') {
      trackEventOnce('waffo-checkout-return', 'checkout_return', { provider: 'waffo' });
      setBillingNotice('Returned from checkout. Your account updates only after the payment has been verified. If confirmation is delayed, check your billing portal.');
      url.searchParams.delete('waffo');
      window.history.replaceState({}, '', url);
      return;
    }
    if (url.searchParams.get('dodo') === 'success') {
      setBillingNotice('Dodo checkout completed. Your credits will appear after the verified payment webhook arrives.');
      url.searchParams.delete('dodo');
      window.history.replaceState({}, '', url);
    }
    if (!user) return;
    // PayPal's return carries no subscription id of its own: the account bound at checkout is the one
    // the server confirms, which also covers a buyer who approves on PayPal and lands back here.
    if (url.searchParams.get('paypal') === 'success') {
      let active = true;
      user.getIdToken()
        .then((token) => fetch('/api/billing/paypal-confirm', { headers: { Authorization: `Bearer ${token}` } }))
        .then((r) => r.json())
        .then((data) => {
          if (!active) return;
          setBillingNotice(data.status === 'active'
            ? `Payment confirmed — ${data.tier} plan active with ${data.credits} credits.`
            : 'PayPal is still confirming this subscription — your credits appear as soon as it does.');
        })
        .catch(() => { if (active) setBillingNotice('We could not confirm this payment yet. Refresh in a moment or contact support.'); })
        .finally(() => { url.searchParams.delete('paypal'); window.history.replaceState({}, '', url); });
      return () => { active = false; };
    }
    if (url.searchParams.get('checkout') !== 'success' || !sessionId) return;
    let active = true;
    user.getIdToken()
      .then((token) => fetch(`/api/billing/checkout?session_id=${encodeURIComponent(sessionId)}`, { headers: { Authorization: `Bearer ${token}` } }))
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        setBillingNotice(data.status === 'active'
          ? `Payment confirmed — ${data.tier} plan active with ${data.credits} credits.`
          : 'Payment received. Access is still being confirmed; refresh in a moment.');
      })
      .catch(() => { if (active) setBillingNotice('We could not confirm this payment yet. Refresh in a moment or contact support.'); })
      .finally(() => { url.searchParams.delete('checkout'); url.searchParams.delete('session_id'); window.history.replaceState({}, '', url); });
    return () => { active = false; };
  }, [user]);
  useEffect(() => { if (!file) { setPreview(''); return; } const url = URL.createObjectURL(file); setPreview(url); return () => URL.revokeObjectURL(url); }, [file]);
  useEffect(() => { if (!file2) { setPreview2(''); return; } const url = URL.createObjectURL(file2); setPreview2(url); return () => URL.revokeObjectURL(url); }, [file2]);
  useEffect(() => { if (!file3) { setPreview3(''); return; } const url = URL.createObjectURL(file3); setPreview3(url); return () => URL.revokeObjectURL(url); }, [file3]);
  useEffect(() => { thirdSelection.current++; setFile3(null); setFile3Error(''); }, [user?.uid, mode]);
  // A different account must not inherit the previous one's image, so drop the file and its measured size together.
  useEffect(() => { setFile(null); setSourceSize(null); setFile2(null); setFile2Error(''); }, [user?.uid]);
  // The second slot does not mean the same thing in any two tools — it is the garment for the try-on,
  // the style photo for the interior tool, the makeup photo for the makeup tool — so a file picked
  // for one tool must not travel into another, not even when both of them accept a second image (a
  // garment silently read as a style reference would change the render without the reader seeing it).
  // The comparison is against the tool the file was picked for, so a case that sets the tool and its
  // image together is not cleared by its own switch.
  useEffect(() => {
    if (!file2 || file2Mode === mode) return;
    setFile2(null); setFile2Error(''); setFile2Mode(''); setFile2Notice(t('dashboard.secondImageChanged'));
  }, [mode, file2, file2Mode]);
  const checkIn = async () => {
    setCheckingIn(true); setCheckInNotice('');
    const outcome = await dailyCheckIn();
    setCheckInNotice(outcome.success
      ? `${outcome.message} ${t('dashboard.creditsEarned')}`
      : outcome.code === 'already_checked_in' ? t('dashboard.alreadyCheckedIn') : outcome.message);
    setCheckingIn(false);
  };
  const claimShare = async () => {
    if (!user || !shareFile) return;
    setShareBusy(true); setShareNotice('');
    try {
      const result = await claimShareReward(user, shareFile);
      setShareClaimed(true); setShareFile(null);
      setShareNotice(result.granted ? t('dashboard.shareGranted', { count: result.awarded }) : t('dashboard.shareAlready'));
    } catch (cause) {
      setShareNotice(cause instanceof Error ? cause.message : t('dashboard.shareFailed'));
    } finally { setShareBusy(false); }
  };
  /**
   * `mode` is passed in when the caller is switching tool and image together (a case being loaded),
   * because the state update has not been applied when this runs and the per-mode limits and the
   * telemetry would otherwise describe the tool the reader is leaving.
   */
  const choose = (candidate?: File, effectiveMode: GenerationMode = mode) => {
    if (!candidate) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(candidate.type) || !candidate.size || candidate.size > MAX_UPLOAD_BYTES) { setFileError(`Choose a JPEG, PNG or WebP image up to ${MAX_UPLOAD_MIB} MiB.`); return; }
    setFileError(''); setFile(candidate); setSourceSize(null);
    trackEvent('image_selected', { mode: effectiveMode, file_type: candidate.type.replace('image/', ''), file_size: fileSizeBucket(candidate.size) });
    // Enhancement is sized from the original pixels, so measure the file as soon as it is picked.
    const url = URL.createObjectURL(candidate);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      setSourceSize({ width: image.naturalWidth, height: image.naturalHeight });
      trackEvent('image_measured', { mode: effectiveMode, pixels: pixelBucket(image.naturalWidth, image.naturalHeight) });
      // The studio caps the input at 16 MP; a 48 MP phone photo is only ~15 MiB, so it would pass
      // the size check above and then fail inside the service with no visible reason.
      const tooBig = oversizeNote(image.naturalWidth, image.naturalHeight, effectiveMode);
      if (tooBig) { setFileError(tooBig); setFile(null); setSourceSize(null); }
    };
    image.onerror = () => { URL.revokeObjectURL(url); setSourceSize(null); };
    image.src = url;
  };
  /**
   * The second reference of a two-image tool (the garment, the style photo, the makeup reference).
   * It is read for its pixels only, so it is not measured into the source size the output follows.
   */
  const chooseSecond = (candidate?: File, effectiveMode: GenerationMode = mode) => {
    if (!candidate) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(candidate.type) || !candidate.size || candidate.size > MAX_UPLOAD_BYTES) { setFile2Error(`Choose a JPEG, PNG or WebP image up to ${MAX_UPLOAD_MIB} MiB.`); return; }
    setFile2Error(''); setFile2(candidate); setFile2Mode(effectiveMode); setFile2Notice('');
    trackEvent('image_selected', { mode: effectiveMode, file_type: candidate.type.replace('image/', ''), file_size: fileSizeBucket(candidate.size), slot: 2 });
    const url = URL.createObjectURL(candidate);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      const tooBig = oversizeNote(image.naturalWidth, image.naturalHeight, effectiveMode);
      if (tooBig) { setFile2Error(tooBig); setFile2(null); }
    };
    image.onerror = () => URL.revokeObjectURL(url);
    image.src = url;
  };
  const chooseThird = (candidate?: File) => {
    if (!candidate) return;
    const selection = ++thirdSelection.current;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(candidate.type) || !candidate.size || candidate.size > MAX_UPLOAD_BYTES) { setFile3Error(`Choose a JPEG, PNG or WebP image up to ${MAX_UPLOAD_MIB} MiB.`); return; }
    setFile3Error(''); setFile3(candidate);
    trackEvent('image_selected', { mode, file_type: candidate.type.replace('image/', ''), file_size: fileSizeBucket(candidate.size), slot: 3 });
    const url = URL.createObjectURL(candidate);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      if (thirdSelection.current !== selection) return;
      const tooBig = oversizeNote(image.naturalWidth, image.naturalHeight, mode);
      if (tooBig) { setFile3Error(tooBig); setFile3(null); }
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      if (thirdSelection.current !== selection) return;
      setFile3Error('That image could not be read. Try another file.'); setFile3(null);
    };
    image.src = url;
  };
  /**
   * Signed in: an example becomes the input File and runs like an upload.
   * Signed out: the example is previewed and the server generates it for free from its own catalog.
   */
  const useExample = async (sample: SampleId) => {
    setFileError('');
    sampleRun.reset();
    setSelectedSample(sample);
    thirdSelection.current++; setFile3(null); setFile3Error('');
    setActivePrompt(SAMPLES[sample].prompt);
    // An example may belong to a tool: picking it also selects the tool it belongs to, and the
    // vectorizer example also selects the preset it was traced with.
    const tool = SAMPLES[sample].tool;
    trackEvent('experience_click', { tool: tool || 'edit', sample, intent: 'sample', auth_required: !!user });
    setMode(tool ?? 'edit');
    if (tool === 'vectorize' && 'preset' in SAMPLES[sample]) setPreset(SAMPLES[sample].preset as VectorizePreset);
    // A sample that names its own options — the duo portrait's pose and frame — sets them too, so the
    // studio shows the same controls the example was generated with instead of whatever was there.
    const picked = SAMPLES[sample];
    setToolChoices('options' in picked ? { ...picked.options } : {});
    if (!user) return;
    try {
      const load = async (src: string, name: string) => {
        const response = await fetch(src);
        if (!response.ok) throw new Error('unavailable');
        const blob = await response.blob();
        return new File([blob], name, { type: blob.type || SAMPLES[sample].contentType });
      };
      const entry = SAMPLES[sample];
      const first = await load(entry.src, entry.fileName);
      // The duo portrait is the one example that reads a second reference, and its slot order is the
      // meaning (you, then the character), so the pair is loaded before either slot is filled.
      const second = 'src2' in entry && 'fileName2' in entry ? await load(entry.src2, entry.fileName2) : null;
      choose(first, tool ?? 'edit');
      if (second) chooseSecond(second, tool ?? 'edit');
    } catch {
      setFileError('That example could not be loaded. Choose your own image instead.');
    }
  };
  /**
   * A case from the panel beside the studio: its references become the input files and its controls
   * become the settings, so the reader can see the same run happen with their own eyes (and change
   * anything before running it). The controls are set here rather than in the panel because the
   * provider contract lives in one place — `buildToolTask` reads the same option values the studio
   * holds, so a case cannot invent a setting the server would refuse.
   */
  const loadCase = async (entry: ShowcaseCase) => {
    if (!user) return;
    setFileError(''); setFile2Error('');
    thirdSelection.current++; setFile3(null); setFile3Error('');
    sampleRun.reset();
    setSelectedSample(null);
    setMode(entry.mode);
    setToolChoices(entry.options || {});
    setToolExtra(entry.extra || '');
    if (entry.prompt) setActivePrompt(entry.prompt);
    if (entry.mode === 'vectorize') setPreset('logo');
    try {
      const files = await Promise.all(entry.inputs.map(async (input, index) => {
        const response = await fetch(input.src);
        if (!response.ok) throw new Error('unavailable');
        const blob = await response.blob();
        const name = input.src.split('/').pop() || `${entry.id}-${index + 1}.jpg`;
        return new File([blob], name, { type: blob.type || 'image/jpeg' });
      }));
      // The order is the meaning: the first reference is the subject, the second is what it wears,
      // or the style / makeup reference. `choose` runs first so the slots cannot be swapped.
      choose(files[0], entry.mode);
      if (files[1]) chooseSecond(files[1], entry.mode);
      trackEvent('showcase_loaded', { mode: entry.mode, case: entry.id });
    } catch {
      setFileError('That case could not be loaded. Choose your own image instead.');
    }
  };
  const openPortal = async () => {
    if (!user) return;
    setBillingNotice('Opening the billing portal…');
    try {
      const token = await user.getIdToken();
      const response = await fetch('/api/billing/portal', { method: 'POST', headers: { Authorization: `Bearer ${token}` } });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.url) throw new Error(data.error || 'The billing portal is unavailable right now.');
      window.location.assign(data.url);
    } catch (cause) {
      setBillingNotice((cause as Error).message);
    }
  };
  const result = generation.operation?.outputUrl;
  const locked = generation.busy || generation.pending || !!result;
  const enhance = mode === 'enhance' && sourceSize ? enhanceOutput(sourceSize.width, sourceSize.height, factor) : null;
  // The A-line controls are table-driven: the same tables the server validates against, so a value the
  // page shows is a value the provider accepts, and nothing here can invent a prompt.
  const toolReferences = isToolId(mode) ? TOOL_REFERENCES[mode] : null;
  const toolOptions = isToolId(mode) ? (TOOL_OPTIONS[mode] || []) : [];
  const toolExtraField = isToolId(mode) ? TOOL_EXTRA_FIELD[mode] : undefined;
  const toolSecondRequired = isToolId(mode) && toolNeedsImage(mode, 2);
  /** The quality the downloader will submit: the reader's pick, or the documented default. */
  const fetchQuality = toolChoices.quality ?? FETCH_QUALITY_OPTION.default;
  if (mode === 'fetch') return <MediaRetired />;
  return <>
    <SEO
      title={`${t(characterStyleWorkflow ? 'dashboard.styleWorkflowTitle' : 'dashboard.studioTitle')} — DLSS5NVIDIA`}
      description="Private AI image editing workspace for signed-in DLSS5NVIDIA users."
      canonical="/dashboard"
      robots="noindex,nofollow"
    />
    <main className="pt-24 pb-24 px-4 sm:px-6 max-w-[1440px] mx-auto min-h-[80vh]">
    <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
      <div>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-3xl font-headline font-bold text-white">{t(characterStyleWorkflow ? 'dashboard.styleWorkflowTitle' : 'dashboard.studioTitle')}</h1>
          {characterStyleWorkflow && <a href="/image-quality-enhancer" className="text-xs text-primary hover:text-white">{t('dashboard.browseToolPages')}</a>}
        </div>
        <p className="text-zinc-400 text-sm mt-2 max-w-2xl">{t(characterStyleWorkflow ? 'dashboard.styleWorkflowDescription' : 'dashboard.studioDescription')}</p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {(user || !characterStyleWorkflow) && <span className="px-4 py-2 bg-surface-low rounded-lg border border-outline-variant/20 text-sm text-zinc-300">{user ? `${profile?.tier ?? 'free'} · ${profile?.credits ?? '—'}${profile?.bonusCredits ? ` + ${profile.bonusCredits} ${t('dashboard.bonusCredits')}` : ''} ${t('dashboard.creditsLabel')}` : t('dashboard.signInToGenerate')}</span>}
        {user && <Link to="/pricing" className="px-4 py-2 rounded-lg border border-primary/40 text-primary text-sm hover:bg-primary/10">{profile?.tier && profile.tier !== 'free' ? t('dashboard.changePlan') : t('dashboard.upgrade')}</Link>}
        {user && <button onClick={() => void openPortal()} className="px-4 py-2 rounded-lg border border-outline-variant/30 text-zinc-300 text-sm hover:border-primary/40">{t('dashboard.manageBilling')}</button>}
      </div>
    </div>
    {billingNotice && <p role="status" className="mb-6 text-sm text-zinc-200 bg-primary/10 border border-primary/25 rounded-lg px-4 py-3">{billingNotice}</p>}
    {user && !characterStyleWorkflow && <section aria-labelledby="share-heading" className="mb-6 bg-surface-low rounded-xl border border-outline-variant/20 p-5">
      <h2 id="share-heading" className="text-xs font-label uppercase tracking-widest text-zinc-400 mb-2">{t('dashboard.shareHeading', { count: SHARE_REWARD.credits })}</h2>
      <p className="text-sm text-zinc-300 max-w-3xl">{t('dashboard.shareBody', { count: SHARE_REWARD.credits })}</p>
      <input ref={shareInput} type="file" accept="image/jpeg,image/png,image/webp" aria-label={t('dashboard.shareUpload')} onChange={e => { setShareFile(e.target.files?.[0] ?? null); setShareNotice(''); e.target.value = ''; }} className="sr-only"/>
      <div className="flex flex-wrap items-center gap-3 mt-4">
        <button type="button" onClick={() => shareInput.current?.click()} className="px-4 py-3 rounded-lg border border-outline-variant/30 text-white">{shareFile ? `${shareFile.name} · ${(shareFile.size / 1024).toFixed(0)} KB` : t('dashboard.shareUpload')}</button>
        <button type="button" disabled={!shareFile || shareBusy || shareClaimed} onClick={() => void claimShare()} className="px-5 py-3 rounded-lg bg-primary text-black font-bold disabled:opacity-40 disabled:cursor-not-allowed">{shareBusy ? t('dashboard.shareUploading') : t('dashboard.shareClaim', { count: SHARE_REWARD.credits })}</button>
        {shareClaimed && <span className="text-sm text-nvidia-green">{t('dashboard.shareAlready')}</span>}
      </div>
      {shareNotice && <p role="status" aria-live="polite" className="text-sm text-nvidia-green mt-3">{shareNotice}</p>}
    </section>}
    {user && !characterStyleWorkflow && <section aria-labelledby="history-heading" className="mb-6 bg-surface-low rounded-xl border border-outline-variant/20 p-5">
      <h2 id="history-heading" className="text-xs font-label uppercase tracking-widest text-zinc-400 mb-3">{t('dashboard.historyTitle')}</h2>
      {history.length === 0
        ? <p className="text-sm text-zinc-500">{t('dashboard.historyEmpty')}</p>
        : <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{history.map(job => <article key={job.id} className="rounded-lg border border-outline-variant/20 p-3 flex flex-col gap-3">
          {job.status === 'SUCCEEDED' && historyToken
            ? <HistoryResult jobId={job.id} token={historyToken} alt={job.prompt || t('dashboard.generatedImage')}/>
            : <div className="aspect-video rounded-lg bg-surface-lowest border border-outline-variant/20 flex items-center justify-center px-3 text-center text-xs text-zinc-500">{job.status === 'FAILED' ? `${t('dashboard.failed')}${job.errorCode ? ` · ${failureNote(job.errorCode, job.tool || 'edit')}` : ''} · ${t('dashboard.creditRefunded')}` : job.status.toLowerCase()}</div>}
          <div className="flex-1">
            <div className="flex justify-between gap-2 text-xs"><span className={job.status === 'SUCCEEDED' ? 'text-nvidia-green' : job.status === 'FAILED' ? 'text-red-300' : 'text-zinc-300'}>{job.status}</span><span className="text-zinc-500">{new Date(job.completedAt || job.createdAt).toLocaleString()}</span></div>
            <p className="text-sm text-zinc-400 mt-2 line-clamp-2">{job.tool ? `${TOOL_LABEL[job.tool as ToolId] ?? job.tool}${job.prompt ? ` · ${job.prompt}` : ''}` : job.prompt || t('dashboard.imageEdit')}</p>
            {job.width ? <p className="text-xs text-zinc-600 mt-1">{job.width} × {job.height}{job.saved ? '' : ` · ${t('dashboard.copyNotKept')}`}</p> : null}
          </div>
        </article>)}</div>}
    </section>}
    <div className={characterStyleWorkflow
      ? 'grid grid-cols-1 gap-6 lg:grid-cols-[minmax(280px,0.85fr)_minmax(0,1.6fr)]'
      : 'grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,3fr)] xl:grid-cols-[minmax(0,1fr)_minmax(0,2.4fr)_minmax(320px,1.1fr)]'}>
      <section aria-labelledby="settings-heading" className={`bg-surface-low p-6 rounded-xl border border-outline-variant/20 h-fit space-y-6 ${characterStyleWorkflow ? 'order-2 lg:order-1' : ''}`}>
        <h2 id="settings-heading" className="text-xs font-label uppercase tracking-widest text-zinc-400">{t(characterStyleWorkflow ? 'dashboard.styleSettings' : 'dashboard.generationSettings')}</h2>
        <div><div className="grid grid-cols-2 gap-2">
          {characterStyleWorkflow
            ? <div role="status" className="w-full bg-primary/15 border border-primary/40 rounded-lg p-4 text-primary font-semibold text-left">
                <span className="block text-sm">{t('dashboard.modeCharacterStyle')}</span>
              </div>
            : MODES.map(value => <button key={value} type="button" onClick={() => { setMode(value); trackEvent('studio_mode_select', { mode: value }); }} disabled={locked} className={mode === value ? 'bg-primary/15 border border-primary/40 rounded-lg p-3 text-primary font-semibold' : 'bg-surface-highest border border-outline-variant/20 rounded-lg p-3 text-zinc-300 disabled:opacity-60'}>{t(`dashboard.${MODE_LABEL_KEY[value]}`)}<ToolBadge tool={value} className="ml-1.5"/></button>)}
        </div>
          {characterStyleWorkflow ? <details className="mt-3 rounded-lg border border-outline-variant/20 bg-surface-highest/40 group">
            <summary className="cursor-pointer list-none px-3 py-3 flex items-center justify-between gap-3 text-sm text-white">
              <span>{t('dashboard.styleOptionsSummary')}</span>
              <span className="text-xs text-primary">{isZh ? CHARACTER_STYLE_PRESETS.find(item => item.id === characterStylePreset)?.labelZh : CHARACTER_STYLE_PRESETS.find(item => item.id === characterStylePreset)?.label}</span>
            </summary>
            <div className="px-3 pb-3 space-y-3">
              <p className="text-xs leading-relaxed text-zinc-400">{t('dashboard.chooseStyleHint')}</p>
              <div className="grid grid-cols-1 gap-2" role="radiogroup" aria-label={t('dashboard.styleDirection')}>
                {CHARACTER_STYLE_PRESETS.map(preset => <button key={preset.id} type="button" role="radio" aria-checked={characterStylePreset === preset.id} onClick={() => { setCharacterStylePreset(preset.id); setStylePrompt(preset.prompt); }} disabled={locked} className={characterStylePreset === preset.id ? 'bg-primary/15 border border-primary/40 rounded-lg px-3 py-3 text-primary font-semibold text-left' : 'bg-surface-highest border border-outline-variant/20 rounded-lg px-3 py-3 text-zinc-300 text-left disabled:opacity-60'}>{isZh ? preset.labelZh : preset.label}</button>)}
              </div>
            </div>
          </details> : mode === 'enhance' ? <div className="mt-3">
            <div className="grid grid-cols-2 gap-2">{ENHANCE_FACTORS.map(value => <button key={value} type="button" onClick={() => setFactor(value)} disabled={locked} className={factor === value ? 'bg-primary/20 text-primary border border-primary font-bold rounded-lg py-2 text-sm' : 'bg-surface-highest text-white border border-outline-variant/20 rounded-lg py-2 text-sm disabled:opacity-60'}>{value}×</button>)}</div>
            <p className="text-xs text-zinc-400 mt-2">{enhance
              ? <>Output <span className="text-white">{enhance.width} × {enhance.height}</span>{enhance.clamped ? ` · ${factor}× capped by the model's ${ENHANCE_MAX_EDGE} px edge, ${enhance.factor}× achieved` : ` · ${factor}× the ${sourceSize?.width} × ${sourceSize?.height} original`}</>
              : 'Pick an image first — the output size follows its pixels.'}</p>
            <p className="text-xs text-zinc-500 mt-2">The model re-renders detail at the larger size, so this is AI enhancement rather than a pixel-exact upscale. The instruction is fixed by the server.</p>
          </div> : mode === 'erase' ? <div className="mt-3">
            <label className="block text-xs text-zinc-400 mb-2" htmlFor="erase-steps">Detail steps · {steps}</label>
            <input id="erase-steps" type="range" min={STEPS_RANGE.min} max={STEPS_RANGE.max} step={2} value={steps} disabled={locked} onChange={e => setSteps(Number(e.target.value))} className="w-full accent-[var(--color-primary,#b1fa50)]"/>
            <p className="text-xs text-zinc-400 mt-2">The model rebuilds the whole frame, so the result becomes {ERASE_OUTPUT_EDGE} × {ERASE_OUTPUT_EDGE} and takes {TOOL_SUMMARY.erase.seconds}. More steps refine the rebuilt area and take longer.</p>
          </div> : mode === 'vectorize' ? <div className="mt-3">
            <div className="grid grid-cols-1 gap-2">{VECTORIZE_PRESETS.map(value => <button key={value} type="button" onClick={() => setPreset(value)} disabled={locked} aria-pressed={preset === value} className={preset === value ? 'bg-primary/15 border border-primary/40 rounded-lg px-3 py-2 text-primary font-semibold text-sm text-left' : 'bg-surface-highest border border-outline-variant/20 rounded-lg px-3 py-2 text-zinc-300 text-sm text-left disabled:opacity-60'}>{VECTORIZE_PRESET_LABEL[value]}</button>)}</div>
            <p className="text-xs text-zinc-400 mt-2">{VECTORIZE_PRESET_NOTE[preset]}</p>
            <label className="block text-xs text-zinc-400 mt-3 mb-1" htmlFor="vector-edge">Long edge of the trace</label>
            <div className="grid grid-cols-3 gap-2">{VECTORIZE_EDGES.map(value => <button key={value} type="button" onClick={() => setVectorEdge(value)} disabled={locked} aria-pressed={vectorEdge === value} className={vectorEdge === value ? 'bg-primary/20 text-primary border border-primary font-bold rounded-lg py-2 text-sm' : 'bg-surface-highest text-white border border-outline-variant/20 rounded-lg py-2 text-sm disabled:opacity-60'}>{value} px</button>)}</div>
            <p className="text-xs text-zinc-500 mt-2">A larger image is traced down to this edge; the SVG keeps your colours{sourceSize ? ` (this image is ${sourceSize.width} × ${sourceSize.height})` : ''}.</p>
          </div> : toolOptions.length || toolExtraField ? <div className="mt-3 space-y-4">
            {TOOL_SUMMARY[mode as ToolId].audience && <p className="text-xs text-zinc-400">{TOOL_SUMMARY[mode as ToolId].audience}</p>}
            {toolOptions.map(option => {
              const selected = toolChoices[option.key] ?? option.default;
              const choice = option.choices.find(candidate => candidate.value === selected);
              return <div key={option.key}>
                <label className="block text-xs text-zinc-400 mb-1" htmlFor={`tool-option-${option.key}`}>{option.label}</label>
                <select id={`tool-option-${option.key}`} value={selected} disabled={locked} onChange={e => setToolChoices(current => ({ ...current, [option.key]: e.target.value }))} className="w-full bg-surface-lowest border border-outline-variant/30 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-primary disabled:opacity-60">
                  {option.choices.map(candidate => <option key={candidate.value} value={candidate.value}>{candidate.label}</option>)}
                </select>
                <p className="text-xs text-zinc-500 mt-1">{choice?.note || option.help}</p>
              </div>;
            })}
            {toolExtraField && <div>
              <label className="block text-xs text-zinc-400 mb-1" htmlFor="tool-extra">{toolExtraField.label}</label>
              <textarea id="tool-extra" value={toolExtra} onChange={e => setToolExtra(e.target.value)} maxLength={TOOL_EXTRA_MAX} disabled={locked} rows={2} placeholder={toolExtraField.placeholder} className="w-full bg-surface-lowest border border-outline-variant/30 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-primary resize-y disabled:opacity-60"/>
              <p className="text-xs text-zinc-500 mt-1">{toolExtraField.help}{toolExtra.trim() ? ` · ${toolExtra.trim().length}/${TOOL_EXTRA_MAX}` : ''}</p>
            </div>}
          </div> : mode === 'cutout' ? <p className="text-xs text-zinc-400 mt-3">The cut keeps your pixel size and returns a transparent PNG. No instruction is needed.</p> : <p className="text-xs text-zinc-400 mt-2">Edit a photo by describing the change you want.</p>}</div>
        {mode === 'fetch' && <p className="text-xs leading-relaxed text-zinc-400">{`The file comes back exactly as the site serves it — nothing is re-encoded, and nothing is uploaded, because the whole input is the link. One task takes up to ${FETCH_MAX_URLS} links and costs 1 credit.`}</p>}
        {/* The nine other tools keep working, but they render after the convert controls. Whichever
            the page draws first is the one a visitor reads as the main path, so the primary panel
            no longer has nine rival entries sitting between its own title and its own buttons. */}
        {characterStyleWorkflow && <details className="mt-6 border-t border-outline-variant/20 pt-5 group">
          <summary className="cursor-pointer list-none flex items-center justify-between gap-3 text-xs text-zinc-400">
            <span className="font-label uppercase tracking-widest">{t('dashboard.moreTools')}</span>
            <span className="text-zinc-500">{MODES.length}</span>
          </summary>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3">
            {MODES.map(value => <div key={value} className="rounded-lg border border-outline-variant/15 bg-surface-highest/60 px-3 py-2 flex items-center justify-between gap-2">
              <a href={TOOL_PAGE_BY_MODE[value] ?? `/dashboard?tool=${value}`} className="min-w-0 text-xs text-zinc-300 hover:text-primary transition-colors truncate">{t(`dashboard.${MODE_LABEL_KEY[value]}`)}</a>
              <Link to={`/dashboard?tool=${value}`} className="shrink-0 text-[11px] text-zinc-500 hover:text-white transition-colors">{t('dashboard.useInStudio')}</Link>
            </div>)}
          </div>
        </details>}
        {mode === 'edit' || mode === 'erase'
          ? user
            ? <div><label htmlFor="edit-prompt" className="block text-sm text-white mb-2">{t(characterStyleWorkflow ? 'dashboard.stylePromptLabel' : mode === 'erase' ? 'dashboard.erasePromptLabel' : 'dashboard.editPromptLabel')}</label><textarea id="edit-prompt" value={activePrompt} onChange={e => setActivePrompt(e.target.value)} disabled={locked} maxLength={4000} className="w-full bg-surface-lowest border border-outline-variant/30 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-primary h-36 resize-y disabled:opacity-60"/><p className="text-xs text-zinc-400 mt-2">{t(characterStyleWorkflow ? 'dashboard.stylePromptHint' : mode === 'erase' ? 'dashboard.erasePromptHint' : 'dashboard.editPromptHint')}</p></div>
            : <div className="rounded-lg border border-outline-variant/20 bg-surface-highest/40 p-3"><p className="text-xs leading-relaxed text-zinc-400">{t('dashboard.signInPromptHint')}</p><Link to="/login" className="inline-block mt-2 text-xs text-primary hover:text-white">{t('dashboard.signInToUpload')} →</Link></div>
          : mode === 'fetch' ? <div><p className="text-sm text-white mb-2">{TOOL_SUMMARY.fetch.label}</p><p className="text-xs text-zinc-400">There is nothing to write here: paste the link to the video you want in the panel, pick a quality, and the file comes back exactly as the site serves it. <span className="text-zinc-300">Download only what you have the right to download</span> — the copyright in a video stays with the person who made it, and a link being public does not make it yours to take.</p></div>
          : <div><p className="text-sm text-white mb-2">{mode === 'cutout' ? 'Background removal' : mode === 'vectorize' ? 'Vectorizing' : isToolId(mode) ? TOOL_SUMMARY[mode].label : 'Enhancement instruction'}</p><p className="text-xs text-zinc-400">{mode === 'cutout' ? 'Fixed by the server: keep the subject, drop the background, return transparency. No prompt needed.' : mode === 'vectorize' ? 'No prompt needed: the preset decides how the pixels are traced. You get an SVG file you can scale to any size and edit in a vector tool.' : isToolId(mode) ? `The instruction is written for you by the server from a versioned prompt library, so it cannot be edited here — pick the options above instead.${TOOL_REFERENCES[mode].max > 1 ? ` Your images are read in this order: ${TOOL_REFERENCES[mode].slots.join(', then ')}.` : ''}` : 'Fixed by the server: restore realistic detail, texture and sharpness at the target size while keeping the composition identical. No prompt needed.'}</p></div>}
        {user && <div>
          <p className="text-sm text-white mb-2">{t('dashboard.dailyCheckIn')}</p>
          <button type="button" onClick={() => void checkIn()} disabled={checkingIn || !profile || profile.lastCheckIn === new Date().toISOString().slice(0, 10)} className="w-full px-4 py-3 rounded-lg bg-primary text-black font-bold disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2"><Gift className="w-4 h-4"/>{profile?.lastCheckIn === new Date().toISOString().slice(0, 10) ? t('dashboard.checkedIn') : checkingIn ? t('dashboard.checkingIn') : t('dashboard.claimCredits')}</button>
          <p className="text-xs text-zinc-400 mt-2">{t('dashboard.checkInReward')}</p>
          {checkInNotice && <p role="status" className="text-xs text-nvidia-green mt-2">{checkInNotice}</p>}
        </div>}
        <div className="text-sm text-zinc-400 space-y-2"><p>{mode === 'fetch' ? TOOL_SUMMARY.fetch.output : isToolId(mode) ? `${TOOL_SUMMARY[mode].output} · ${inputLimitNote(mode)}` : mode === 'enhance' ? `${t('dashboard.outputLabel')}: ${enhance ? `${enhance.width} × ${enhance.height}` : t('dashboard.followsImage')} · up to ${ENHANCE_MAX_EDGE} px per edge · ${inputLimitNote('enhance')}` : `${t('dashboard.outputLabel')}: preserves your image aspect ratio · WebP · ${inputLimitNote('edit')}`}</p>{user ? <p>{t('dashboard.costLabel')}</p> : <p>{t('dashboard.guestCostLabel')}</p>}<Link to="/pricing" className="text-primary underline inline-block">{t('dashboard.viewPlans')}</Link></div>
      </section>
      <section aria-label="Image workspace" className={`bg-surface-low rounded-xl border border-outline-variant/20 p-4 sm:p-6 flex flex-col min-h-[500px] ${characterStyleWorkflow ? 'order-1 lg:order-2' : ''}`}>
        {(fileError || generation.error) && <div role="alert" className="mb-4 p-4 bg-red-500/10 border border-red-500/20 rounded-lg flex gap-3 text-red-300 text-sm"><AlertCircle className="w-5 h-5 shrink-0"/><span>{fileError || generation.error}{!fileError && generation.quotaError && <QuotaPlanLink reason={generation.quotaError} tool={mode}/>}</span></div>}
        {!user && !characterStyleWorkflow && <div className="mb-4 p-4 rounded-lg bg-primary/10 text-zinc-200 text-sm">{t('dashboard.guestNotice')} <Link to="/login" className="ml-1 text-primary underline hover:text-white">{t('dashboard.signInToUpload')}</Link></div>}
        {sampleRun.state.status === 'error' && <div role="alert" className="mb-4 p-4 bg-red-500/10 border border-red-500/20 rounded-lg flex gap-3 text-red-300 text-sm"><AlertCircle className="w-5 h-5 shrink-0"/><span>{sampleRun.state.message}</span></div>}
        {file2Notice && <p role="status" aria-live="polite" className="mb-4 text-xs text-zinc-400">{file2Notice}</p>}
        {!user && sampleRun.state.status === 'running' && <div role="status" aria-live="polite" className="flex-1 flex flex-col items-center justify-center gap-4 text-center py-12"><RefreshCw className="w-8 h-8 animate-spin text-primary"/><h2 className="text-xl text-white">{t('dashboard.preparing', { name: sampleName(sampleRun.state.sample, isZh) })}</h2><p className="text-zinc-400 text-sm max-w-md">{t('dashboard.exampleCachedBody')}</p></div>}
        {!user && sampleRun.state.status === 'ready' && <div className="flex-1 flex flex-col gap-5">
          <div className="flex-1 min-h-64"><ImageSlider highRes={sampleRun.state.run.result} lowRes={sampleRun.state.run.input} alt={`${sampleName(sampleRun.state.run.sample, isZh)} example`} inputLabel={isZh ? '输入' : 'Input'} outputLabel={isZh ? '输出' : 'Output'} compareLabel={isZh ? `${sampleName(sampleRun.state.run.sample, true)}前后对比` : `${sampleName(sampleRun.state.run.sample, false)} before and after`} outputBackdrop={SAMPLES[sampleRun.state.run.sample].tool === 'cutout' ? '#ffffff' : undefined}/></div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p role="status" className="text-nvidia-green text-sm">{t('dashboard.exampleReady')}{sampleRun.state.run.cached ? ` · ${t('dashboard.servedFromCache')}` : ''}</p>
            <div className="flex flex-wrap gap-3">
              <a href={sampleRun.state.run.result} download={`${sampleRun.state.run.sample}.${sampleRun.state.run.extension}`} onClick={() => { trackEvent('download_click', { tool: SAMPLES[sampleRun.state.run.sample].tool || 'edit', sample: sampleRun.state.run.sample, result: 'free_sample' }); trackEvent('example_download', { sample: sampleRun.state.run.sample }); }} className="px-4 py-3 bg-primary text-black font-bold rounded-lg inline-flex items-center gap-2"><Download className="w-4 h-4"/>{t('dashboard.downloadExample')}</a>
              <button onClick={() => { sampleRun.reset(); setSelectedSample(null); }} className="px-4 py-3 border border-outline-variant/30 rounded-lg text-white">{t('dashboard.tryAnother')}</button>
              <Link to="/login" className="px-4 py-3 rounded-lg border border-primary/40 text-primary hover:bg-primary/10">{t('dashboard.signInOwnImage')}</Link>
            </div>
          </div>
        </div>}
        {generation.operation && <div className="mb-4 text-xs text-zinc-400 break-all">Operation: {generation.operation.jobId || generation.operation.key}<br/>{t('dashboard.operationSaved')}</div>}
        {generation.busy && <div role="status" aria-live="polite" className="flex-1 flex flex-col items-center justify-center gap-4 text-center py-12"><RefreshCw className="w-8 h-8 animate-spin text-primary"/><h2 className="text-xl text-white">{generation.phase}</h2><p className="text-zinc-400 text-sm">{t('dashboard.leaveOperation')}</p>{!generation.submitting && <button onClick={generation.pause} className="px-4 py-2 border border-outline-variant/30 rounded-lg text-zinc-300">Pause checking</button>}</div>}
        {!generation.busy && generation.pending && <div className="flex-1 flex flex-col items-center justify-center text-center gap-4 py-10"><h2 className="text-white text-xl">{t('dashboard.resumeTitle')}</h2><p className="text-sm text-zinc-400 max-w-md">{t('dashboard.resumeBody')}</p><button onClick={() => void generation.resume()} className="px-6 py-3 bg-primary text-black rounded-lg font-bold">{t('dashboard.resume')}</button></div>}
        {!generation.busy && result && (generation.operation?.body.mode === 'fetch'
          // A downloaded file is not an image and cannot be proxied through our own API — a 25 MiB clip
          // exceeds the response ceiling — so the studio plays it from the provider's signed link and
          // links straight to it. The link lasts an hour, which is why the sentence says so.
          ? <div className="flex-1 flex flex-col gap-4">
              <div className="flex-1 min-h-64 flex items-center justify-center bg-black/40 rounded-lg p-2">
                {generation.operation?.body.quality === 'audio'
                  ? <audio controls src={result} className="w-full"/>
                  : <video controls playsInline src={result} className="max-h-[600px] w-full rounded-lg"/>}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p role="status" className="text-nvidia-green text-sm">Your file is ready · the link works for about an hour</p>
                <div className="flex flex-wrap gap-3">
                  <button onClick={() => void generation.resume()} className="text-sm text-zinc-300 px-3 py-2">{t('dashboard.refreshResult')}</button>
                  <a href={result} download onClick={() => { trackEvent('download_click', { tool: 'fetch', result: 'generation' }); trackEvent('result_download', { mode: 'fetch' }); }} className="px-4 py-2 bg-primary text-black font-bold rounded-lg inline-flex items-center gap-2"><Download className="w-4 h-4"/>Download the file</a>
                  <button onClick={() => { generation.reset(); setLinks(''); }} className="px-4 py-2 border border-outline-variant/30 rounded-lg text-white">Another link</button>
                </div>
              </div>
              <p className="text-xs leading-relaxed text-zinc-500">Download it now — the link is signed and expires, and the file stays in the source site&rsquo;s own format. We do not keep a copy of a downloaded video.</p>
            </div>
          : <div className="flex-1 flex flex-col gap-5"><div className="flex-1 min-h-64">{preview ? <ImageSlider highRes={result} lowRes={preview} alt="Your AI image edit" privacyMask outputBackdrop={generation.operation?.body.mode === 'cutout' ? '#ffffff' : undefined}/> : <img data-clarity-mask="true" src={result} alt="Completed AI image edit" className="max-h-[600px] w-full object-contain rounded-lg"/>}</div><div className="flex flex-wrap items-center justify-between gap-3"><p role="status" className="text-nvidia-green text-sm">{t('dashboard.imageReady')}</p><div className="flex flex-wrap gap-3"><button onClick={() => void generation.resume()} className="text-sm text-zinc-300 px-3 py-2">{t('dashboard.refreshResult')}</button><a href={result} target="_blank" rel="noreferrer" onClick={() => { const tool = generation.operation?.body.mode || 'edit'; trackEvent('download_click', { tool, result: 'generation' }); trackEvent('result_download', { mode: tool }); }} className="px-4 py-2 bg-primary text-black font-bold rounded-lg inline-flex items-center gap-2"><Download className="w-4 h-4"/>{t(generation.operation?.body.mode === 'vectorize' ? 'dashboard.openSvg' : 'dashboard.openFullImage')}</a><button onClick={() => { generation.reset(); setFile(null); }} className="px-4 py-2 border border-outline-variant/30 rounded-lg text-white">{t('dashboard.newImage')}</button></div></div></div>)}
        {/* The duo portrait is the one tool whose failure is a face: a run keeps one reference's person
            more reliably than the other, and which one is swapped moves with the image, not the run
            order (16 measured runs, docs/third-reference-20261123/RESULT.md). So the result is shown
            next to what went in, with the one action that actually helps: another draw. */}
        {!generation.busy && result && mode === 'together' && file2 && <div className="rounded-xl border border-amber-400/30 bg-amber-400/5 p-4 flex flex-col gap-3">
          <div>
            <p className="text-sm font-semibold text-white">{isZh ? '先对一下脸，再发' : 'Compare the faces before you post'}</p>
            <p className="text-xs text-zinc-400 mt-1 leading-relaxed">{isZh
              ? '这一张不一定把两张脸都保住了：被换掉通常是随机的，换一张参考图重新跑，常常留住的是另一张。看左图的脸、再看右边的成品——哪个人变了？'
              : 'One run does not always keep both faces, and which one it drops is close to chance. Look at the reference on the left, then at the result: which person changed?'}</p>
          </div>
          <div className={`grid gap-2 ${file3 ? 'grid-cols-4' : 'grid-cols-3'}`}>
            {[{ src: preview, label: isZh ? '① 你' : '1 · you' }, { src: preview2, label: isZh ? '② 角色' : '2 · character' },
              ...(file3 ? [{ src: preview3, label: isZh ? '③ 场景（不看脸）' : '3 · setting (no face)' }] : []),
              { src: result, label: isZh ? '成品' : 'result' }].map(({ src, label }) => (
              <figure key={label} className="m-0">
                <img data-clarity-mask="true" src={src} alt={label} className="w-full aspect-square object-cover rounded-lg border border-outline-variant/20"/>
                <figcaption className="text-[11px] text-zinc-400 mt-1">{label}</figcaption>
              </figure>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button onClick={() => { trackEvent('generation_submit', { mode, intent: 'identity_rerun' }); generation.reset(); void generation.submit(file!, activePrompt, { mode, second: file2 || undefined, third: file3 || undefined, options: toolChoices, extra: toolExtra }); }} className="px-4 py-2 rounded-lg bg-primary text-black font-bold">{(isZh ? '换一张（再跑一次）· 1 额度' : 'Try another draw · 1 credit')}</button>
            <span className="text-xs text-zinc-500">{isZh ? '手和两个人相接的位置，也顺手看一眼。' : 'While you are there: hands, and where the two bodies meet.'}</span>
          </div>
        </div>}
        {!generation.busy && !generation.pending && !result && sampleRun.state.status !== 'running' && sampleRun.state.status !== 'ready' && <div className="flex-1 flex flex-col gap-5 justify-center">
          {/* The downloader takes a link, not a file, so its intake replaces the drop zone entirely:
              there is nothing to upload and no second slot to offer. */}
          {mode === 'fetch' && <div className="flex flex-col gap-4">
            <div>
              <label htmlFor="fetch-links" className="block text-sm text-white mb-2">Video links</label>
              <textarea id="fetch-links" value={links} onChange={e => setLinks(e.target.value)} disabled={locked} rows={3} spellCheck={false} aria-describedby="fetch-links-hint" placeholder={'https://www.youtube.com/watch?v=…\nhttps://www.bilibili.com/video/…'} className="w-full bg-surface-lowest border border-outline-variant/30 rounded-lg px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-primary resize-y disabled:opacity-60"/>
              <p id="fetch-links-hint" className="text-xs text-zinc-400 mt-2">One link per line, up to {FETCH_MAX_URLS} per task. Accepted sites: {FETCH_SITES_LABEL}.</p>
            </div>
            <p className="text-xs leading-relaxed text-zinc-500">Only download what you have the right to download — the copyright in a video stays with whoever published it.</p>
            {user
              ? <button type="button" disabled={locked || !links.trim()} onClick={() => { trackEvent('generation_start', { tool: 'fetch', intent: 'download' }); trackEvent('generation_submit', { mode: 'fetch' }); if (generation.operation?.status === 'FAILED') generation.reset(); void generation.submitFetch(links, fetchQuality); }} className="px-5 py-3 rounded-lg bg-primary text-black font-bold disabled:opacity-40 disabled:cursor-not-allowed self-start">{generation.operation?.status === 'FAILED' ? 'Try this link again' : 'Download the file · 1 credit'}</button>
              : <Link to="/login" className="px-5 py-3 rounded-lg border border-primary/40 text-primary hover:bg-primary/10 self-start">Sign in to download</Link>}
          </div>}
          {mode !== 'fetch' && <>
          <p className="text-xs leading-relaxed text-zinc-400">{REAL_PERSON_UPLOAD_NOTICE[isZh ? 'zh' : 'en']} <Link className="underline" to="/terms">{isZh ? '服务条款' : 'Terms of Service'}</Link></p>
          <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" aria-label={t('dashboard.selectImage')} onChange={e => { choose(e.target.files?.[0]); e.target.value = ''; }} disabled={!user} className="sr-only"/>
          {user && (preview ? <img data-clarity-mask="true" src={preview} alt="Selected image preview" className="w-full max-h-[480px] object-contain rounded-lg"/> : <button type="button" onClick={() => input.current?.click()} onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); choose(e.dataTransfer.files[0]); }} className="w-full min-h-[300px] border-2 border-dashed border-outline-variant/40 rounded-xl flex flex-col items-center justify-center gap-3 hover:border-primary focus-visible:outline-2 focus-visible:outline-primary p-5"><UploadCloud className="w-12 h-12 text-zinc-400"/><span className="text-xl text-white">{t('dashboard.dropBrowse')}</span><span className="text-sm text-zinc-400">{toolReferences ? `${toolReferences.slots[0]} · ` : ''}{`JPEG, PNG or WebP · up to ${MAX_UPLOAD_MIB} MiB`}</span></button>)}
          {user && toolReferences && isToolId(mode) && toolTakesImage(mode, 2) && <div className="rounded-xl border border-outline-variant/20 bg-surface-highest/40 p-4">
            <p className="text-sm text-white mb-1">{t('dashboard.secondImage')} · {toolReferences.slots[1]}</p>
            <p className="text-xs text-zinc-400 mb-3">{t(toolSecondRequired ? 'dashboard.requiredSecondImage' : 'dashboard.optionalSecondImage')}</p>
            <input ref={secondInput} type="file" accept="image/jpeg,image/png,image/webp" aria-label={`Select the ${toolReferences.slots[1]}`} onChange={e => { chooseSecond(e.target.files?.[0]); e.target.value = ''; }} className="sr-only"/>
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" onClick={() => secondInput.current?.click()} className="px-4 py-2 rounded-lg border border-outline-variant/30 text-white">{t(file2 ? 'dashboard.replaceImage' : 'dashboard.chooseImage')}</button>
              {file2 && <span className="text-xs text-zinc-400 break-all flex-1">{file2.name}</span>}
              {file2 && <button type="button" onClick={() => { setFile2(null); setFile2Error(''); }} className="px-3 py-2 rounded-lg border border-outline-variant/30 text-zinc-300 text-sm">{t('dashboard.remove')}</button>}
            </div>
            {preview2 && <img data-clarity-mask="true" src={preview2} alt="Second image preview" className="mt-3 max-h-52 object-contain rounded-lg"/>}
            {file2Error && <p role="alert" className="text-xs text-red-300 mt-2">{file2Error}</p>}
          </div>}
          {user && toolReferences && isToolId(mode) && toolTakesImage(mode, 3) && <div className="rounded-xl border border-outline-variant/20 bg-surface-highest/40 p-4">
            <p className="text-sm text-white mb-1">{isZh ? '第三张参考图' : 'Third reference image'} · {toolReferences.slots[2]}</p>
            <p className="text-xs text-zinc-400 mb-3">{isZh ? '可选：只参考场景和构图，不添加第三个人。' : 'Optional: use the setting and framing, without adding a third person.'}</p>
            <input ref={thirdInput} type="file" accept="image/jpeg,image/png,image/webp" aria-label={`Select the ${toolReferences.slots[2]}`} onChange={e => { chooseThird(e.target.files?.[0]); e.target.value = ''; }} className="sr-only"/>
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" onClick={() => thirdInput.current?.click()} className="px-4 py-2 rounded-lg border border-outline-variant/30 text-white">{t(file3 ? 'dashboard.replaceImage' : 'dashboard.chooseImage')}</button>
              {file3 && <span className="text-xs text-zinc-400 break-all flex-1">{file3.name}</span>}
              {file3 && <button type="button" onClick={() => { thirdSelection.current++; setFile3(null); setFile3Error(''); }} className="px-3 py-2 rounded-lg border border-outline-variant/30 text-zinc-300 text-sm">{t('dashboard.remove')}</button>}
            </div>
            {preview3 && <img data-clarity-mask="true" src={preview3} alt="Setting and framing reference preview" className="mt-3 max-h-52 object-contain rounded-lg"/>}
            {file3Error && <p role="alert" className="text-xs text-red-300 mt-2">{file3Error}</p>}
          </div>}
          {!user && selectedSample && <div className="flex flex-wrap items-center gap-3"><span className="text-xs text-zinc-400 flex-1">{sampleName(selectedSample, isZh)}</span><button onClick={() => { trackEvent('experience_click', { tool: SAMPLES[selectedSample].tool || 'edit', sample: selectedSample, intent: 'free_sample', auth_required: false }); void sampleRun.run(selectedSample); }} className="px-5 py-3 rounded-lg bg-primary text-black font-bold">{t('dashboard.runExample')}</button></div>}
          {!user && selectedSample && (() => {
            // A tool that reads two references shows both before the run, or the reader would be
            // promised a duo portrait and shown one photo.
            const entry = SAMPLES[selectedSample];
            const sources = 'src2' in entry ? [entry.src, entry.src2] : [entry.src];
            return <div className={`grid gap-2 ${sources.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>{sources.map((src, index) => <img key={src} src={src} alt={`${sampleName(selectedSample, isZh)} ${sources.length > 1 ? `${isZh ? '参考' : 'reference'} ${index + 1}` : 'preview'}`} className="w-full max-h-[480px] object-contain rounded-lg"/>)}</div>;
          })()}
          {characterStyleWorkflow && !file && !selectedSample && sampleRun.state.status === 'idle' && <section aria-labelledby="style-cases-heading" className="pt-1 space-y-4">
            {/* Keep the first action above proof: a visitor can run the free conversion without
                opening a gallery or choosing a direction that already has a sensible default. */}
            <button type="button" onClick={() => { trackEvent('experience_click', { tool: SAMPLES.characterStyle.tool || 'edit', sample: 'characterStyle', intent: 'free_sample', auth_required: false }); setSelectedSample('characterStyle'); setActivePrompt(SAMPLES.characterStyle.prompt); void sampleRun.run('characterStyle'); }} className="w-full rounded-lg bg-primary px-4 py-4 text-base font-bold text-black hover:bg-white">{isZh ? '免费运行赛博朋克人物转换 · 无需账户' : 'Run the free cyberpunk conversion · no account needed'}</button>
            <details className="rounded-lg border border-outline-variant/20 bg-surface-highest/30 group">
              <summary id="style-cases-heading" className="cursor-pointer list-none flex items-center justify-between gap-3 px-4 py-3 text-sm text-white">
                <span>{isZh ? '查看人物前后案例' : 'See character before / after cases'}</span>
                <span className="text-xs text-zinc-500">5</span>
              </summary>
              <div className="px-3 pb-3 space-y-3">
                <p className="text-xs leading-relaxed text-zinc-500">{isZh ? '先检查轮廓、服装和材质是否保持。素材为原创参考，不是 NVIDIA 官方截图。' : 'Check the silhouette, costume and materials first. Original references, not NVIDIA captures.'}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {CHARACTER_STYLE_CASE_PREVIEW.map((item, index) => <article key={item.id} className="overflow-hidden rounded-lg border border-outline-variant/20 bg-surface-lowest">
                    <ImageSlider highRes={item.after} lowRes={item.before} alt={item.alt} inputLabel={isZh ? '转换前' : 'Before'} outputLabel={isZh ? '风格参考' : 'After'} compareLabel={isZh ? `${item.titleZh}前后对比` : `${item.title} before and after`} initialAspectRatio={1.5} priority={index < 2}/>
                    <div className="p-3"><p className="text-[10px] uppercase tracking-widest text-primary">{isZh ? item.styleZh : item.style}</p><h4 className="mt-1 text-sm font-bold text-white">{isZh ? item.titleZh : item.title}</h4><p className="mt-1 text-xs leading-relaxed text-zinc-500">{isZh ? item.descriptionZh : item.description}</p></div>
                  </article>)}
                </div>
              </div>
            </details>
          </section>}
          {!file && (!characterStyleWorkflow || !!user) && <div className="pt-1"><h3 className="text-xs font-label uppercase tracking-widest text-zinc-400 mb-3 text-center">{t('dashboard.examplesHeading')}</h3><div className="grid grid-cols-2 gap-4 max-w-md mx-auto">{(characterStyleWorkflow ? ['characterStyle' as SampleId] : (user ? SAMPLE_IDS : GUEST_SAMPLE_IDS)).map(id => <button key={id} type="button" onClick={() => void useExample(id)} className={`relative aspect-video rounded-lg overflow-hidden border transition-colors group ${selectedSample === id ? 'border-primary' : 'border-outline-variant/20 hover:border-primary'}`}><img src={SAMPLES[id].src} alt={sampleName(id, isZh)} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"/><span className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center p-2 text-center text-xs font-bold text-white">{sampleName(id, isZh)}</span></button>)}</div></div>}
          {/* The line that needs an account comes after the things that do not: a signed-out reader
              should meet something they can run before the door. */}
          {!user && !selectedSample && <Link to="/login" className="w-full rounded-lg border border-outline-variant/30 px-4 py-3 text-center text-sm text-zinc-300 hover:border-primary">{t('dashboard.guestUnlock', { count: MODES.length })}</Link>}
          {user && file && <div className="flex flex-wrap items-center gap-3"><span data-clarity-mask="true" className="text-xs text-zinc-400 break-all flex-1">{file.name}{mode === 'enhance' && enhance ? ` · ${enhance.width} × ${enhance.height}` : ''}{toolSecondRequired && !file2 ? ' · second image still required' : ''}</span><button onClick={() => { setFile(null); setSourceSize(null); setFileError(''); }} className="px-4 py-3 rounded-lg border border-outline-variant/30 text-white">{t('dashboard.clearImage')}</button><button disabled={!profile || ((mode === 'edit' || mode === 'erase') && !activePrompt.trim()) || (mode === 'enhance' && !sourceSize) || (toolSecondRequired && !file2)} onClick={() => { trackEvent('generation_start', { tool: mode, intent: 'upload', factor: mode === 'enhance' ? factor : undefined, pixels: sourceSize ? pixelBucket(sourceSize.width, sourceSize.height) : undefined }); trackEvent('generation_submit', { mode, factor: mode === 'enhance' ? factor : undefined, pixels: sourceSize ? pixelBucket(sourceSize.width, sourceSize.height) : undefined }); if (generation.operation?.status === 'FAILED') generation.reset(); void generation.submit(file, activePrompt, { mode, factor, source: sourceSize || undefined, steps, preset, maxEdge: vectorEdge, second: file2 || undefined, third: mode === 'together' ? file3 || undefined : undefined, options: toolChoices, extra: toolExtra }); }} className="px-5 py-3 rounded-lg bg-primary text-black font-bold disabled:opacity-40 disabled:cursor-not-allowed">{generation.operation?.status === 'FAILED' ? t(characterStyleWorkflow ? 'dashboard.retryConversion' : 'dashboard.retry') : characterStyleWorkflow ? t('dashboard.convertStyle') : isToolId(mode) ? `${TOOL_SUMMARY[mode].short} · 1 credit` : t(mode === 'enhance' ? 'dashboard.enhanceCredit' : 'dashboard.generateCredit')}</button></div>}
          {!user && selectedSample && <Link to="/login" className="text-sm text-zinc-400 underline hover:text-primary">{t('dashboard.signInEditPrompt')}</Link>}
          </>}
        </div>}
      </section>
      {!characterStyleWorkflow && <div className="lg:col-span-2 xl:col-span-1">
        <ShowcasePanel mode={mode} signedIn={!!user} locked={locked} onUse={loadCase}/>
      </div>}
    </div>
    <DashboardEvidenceLinks />
    </main>
  </>;
}
