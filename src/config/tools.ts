import { RETIRED_MEDIA_MESSAGE } from './mediaRetirement.js';
/**
 * The studio's tools and the exact provider contract each one accepts.
 *
 * The tools own their output geometry, so a size or format field must never be sent: `cutout-fast`
 * keeps the input resolution and always answers PNG, `vectorize-fast` traces the input at its own
 * size and answers SVG, `erase-quality` answers a fixed 1024 px square. The gateway refuses those
 * fields with 422 rather than ignoring them, so a mistake here surfaces as a failed task instead of
 * a silently different image.
 *
 * The A-line tools (`tryon-quality`, `interior-quality`, `retouch-quality`, `makeup-quality`) are the
 * same rule taken one step further: they run the same generative editor as `erase-quality`, but their
 * **prompt is a server-side asset** built from a versioned template library, so the browser may only
 * pick named options (`style=nordic`, `look=korean`) — a `prompt` field is refused upstream as well.
 *
 * The media downloader (`media-fetch`) is the one tool that reads **links instead of pixels**. There is
 * no upload and no reference image at all: the body is the model, the links and a quality name, and
 * `image_ids` — which every other tool sends — is refused by the gateway with a 400. Its result is a
 * signed link to a file in object storage, not an image, so the browser fetches the file directly and
 * the studio never proxies the bytes through a serverless function.
 */
export const CUTOUT_MODEL = 'cutout-fast';
export const VECTORIZE_MODEL = 'vectorize-fast';
export const ERASE_MODEL = 'erase-quality';
export const TRYON_MODEL = 'tryon-quality';
export const INTERIOR_MODEL = 'interior-quality';
export const RETOUCH_MODEL = 'retouch-quality';
export const MAKEUP_MODEL = 'makeup-quality';
/** The media downloader: one link in, one file back. Measured on the live channel on 2026-09-29. */
export const FETCH_MODEL = 'media-fetch';

export const ERASE_OUTPUT_EDGE = 1024;
/** The erase model re-renders the whole frame, which takes about a minute on the shared GPU. */
export const ERASE_SECONDS_NOTE = 'about a minute';
/** Every A-line tool re-renders the frame on the same GPU, so they share the enhancer's wall clock. */
export const GENERATIVE_SECONDS_NOTE = 'about a minute';

/**
 * Input limits, checked in the browser as well as on the server.
 *
 * `MAX_UPLOAD_BYTES` is the file ceiling everywhere (studio picker, `/api/image-edit/upload`, the
 * gateway's upload ticket, every upstream service's own `MAX_BYTES` check).
 *
 * The pixel ceiling is **per mode**, because each upstream enforces its own: the FLUX editor
 * refuses more than 20 MP (`MAX_IMAGE_PIXELS` in the GPU service) and the two CPU tools 40 MP.
 * The numbers below are deliberately **stricter than any upstream**: the editor renders at a
 * 1536 px long edge and the cut keeps the input's size, so 16 MP (4928 × 3264) covers every phone
 * default — a 12 MP phone photo is 4032 × 3024 — plus 4K/5K screenshots, while a 24 MP or 48 MP
 * file is downscaled by the service anyway and only costs upload time and a queued wait. Measured
 * on the CPU services (2026-09-22): 16 MP → 3.1 s cutout, 20 MP → 3.6 s, 32 MP → 5.6 s. The eraser
 * downsizes its reference to a 1024 px long edge before rendering, so it has no pixel ceiling at
 * all. A phone photo is the case that matters: 48 MP is only about 15 MiB, so it passes the file
 * check and dies upstream — measuring the picture when it is picked turns that into an instant,
 * specific message.
 */
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
/** The same ceiling in whole MiB, for the copy the customer reads. */
export const MAX_UPLOAD_MIB = MAX_UPLOAD_BYTES / (1024 * 1024);

export const SAFE_UPLOAD_FILENAME_RE = /^[\w .-]{1,180}$/;

/**
 * Normalize any browser-provided filename (including CJK names like `微信图片.jpg` or OS duplicate
 * names like `Screenshot (1).png`) into the strict ASCII filename format accepted by the upload
 * gateway, while returning already-safe ASCII names verbatim.
 */
export function sanitizeUploadFileName(rawName: unknown, contentType = 'image/jpeg'): string {
  if (typeof rawName === 'string' && SAFE_UPLOAD_FILENAME_RE.test(rawName)) return rawName;
  const ext = contentType === 'image/png' ? 'png' : contentType === 'image/webp' ? 'webp' : 'jpg';
  const base = typeof rawName === 'string' ? rawName.split(/[\\/]/).pop() || '' : '';
  const withoutExt = base.replace(/\.[a-zA-Z0-9]{1,8}$/, '');
  const asciiStem = withoutExt
    .replace(/[^\w .-]+/g, '_')
    .replace(/[\s_]+/g, '_')
    .replace(/^[_.-]+|[_.-]+$/g, '')
    .slice(0, 100);
  const stem = asciiStem || 'dlss5-upload';
  return `${stem}.${ext}`;
}
/**
 * One ceiling for the whole studio — 4096 × 4096, which is what a customer would call 16 MP. It is
 * 2^24 rather than 16,000,000 on purpose: a 3:2 camera's 16 MP frame is 4928 × 3264 = 16.08 MP, and
 * a round 16 million would refuse it by half a percent. Only the eraser is exempt.
 */
export const STUDIO_MAX_PIXELS = 16_777_216;
/** What the copy calls that ceiling. Kept beside the number so the two can never drift apart. */
export const STUDIO_MAX_PIXELS_LABEL = '16 MP';
export const MODE_MAX_PIXELS: Record<'edit' | 'enhance' | 'cutout' | 'vectorize' | 'erase' | 'tryon' | 'interior' | 'retouch' | 'makeup' | 'together' | 'fetch', number | null> = {
  edit: STUDIO_MAX_PIXELS,        // flux-klein / editing
  enhance: STUDIO_MAX_PIXELS,     // flux-klein / HD enhance
  cutout: STUDIO_MAX_PIXELS,      // background removal (rembg)
  vectorize: STUDIO_MAX_PIXELS,   // vectorizer (VTracer)
  erase: null,                    // generative erase: the reference is scaled inside the service
  // The four A-line tools run the same generative editor as the eraser, so every reference frame is
  // scaled down inside the service before the render: a pixel ceiling here would only refuse an
  // upload the service would have handled.
  tryon: null,
  interior: null,
  retouch: null,
  makeup: null,
  // The duo portrait shares the editing model, and its references are uploaded under that model's
  // name, so the ceiling the upload API applies to them is the editing one. Stated here rather than
  // left to the fallback, so a page can print the same number the API enforces.
  together: STUDIO_MAX_PIXELS,
  // The downloader reads a link and produces a file, so no image of ours is ever measured against a
  // ceiling. It is `null` rather than the edit ceiling so a failure message for it cannot claim one.
  fetch: null,
};
/** Pixel ceiling for one mode; the strictest applies when the mode is unknown. */
export const maxPixelsForMode = (mode: string): number | null =>
  mode in MODE_MAX_PIXELS ? MODE_MAX_PIXELS[mode as keyof typeof MODE_MAX_PIXELS] : MODE_MAX_PIXELS.edit;

/** That ceiling in the words the pages use: the label when it is the studio's, else the raw number. */
export function pixelLimitLabel(mode = 'edit'): string {
  const limit = maxPixelsForMode(mode);
  if (!limit) return '';
  return limit === STUDIO_MAX_PIXELS ? STUDIO_MAX_PIXELS_LABEL : `${limit / 1_000_000} MP`;
}

/** One short line for the studio panel: what the input may be, in that mode's terms. */
export const inputLimitNote = (mode: string): string => {
  const limit = maxPixelsForMode(mode);
  return limit
    ? `input up to ${pixelLimitLabel(mode)} and ${MAX_UPLOAD_MIB} MiB`
    : `any pixel size, file up to ${MAX_UPLOAD_MIB} MiB`;
};

/** '' when the measured image is within that mode's limits, otherwise the sentence to show. */
export function oversizeNote(width: number, height: number, mode = 'edit'): string {
  if (!width || !height) return '';
  const limit = maxPixelsForMode(mode);
  if (!limit || width * height <= limit) return '';
  const megapixels = Math.round((width * height) / 1_000_000);
  return `That image is ${width} × ${height} (${megapixels} MP). This tool accepts up to ${pixelLimitLabel(mode)} — shrink it and try again.`;
}

/**
 * What a customer reads when the provider failed without a reason we can show. The GPU container
 * answers with JSON, and the gateway stringifies that object into the task's `fail_reason`, so the
 * only thing that reaches us is the useless `[object Object]` — the real cause is already gone by
 * then. A failure we cannot explain is a failure on our side, so the sentence says so instead of
 * pretending the customer's image or prompt was the problem.
 */
export const SERVICE_FAILURE_NOTE = 'The image service could not finish this request. Please try again in a few minutes.';

/** True for the shapes a provider reason arrives in when it carries no information at all. */
function unusableReason(text: string): boolean {
  if (/^\[object \w+\]$/.test(text)) return true;   // an object the gateway stringified on the way out
  if (/^[[{]/.test(text)) return true;              // a bare JSON fragment rather than a sentence
  return !/[a-z]/i.test(text);                      // a status code, a bare number, punctuation only
}

/**
 * Turns a provider failure into something a customer can act on. The provider's own words are kept
 * when they are already meaningful; the over-size case is the one worth translating, because the
 * raw text is `backend_413: ... exceeds 20000000 pixels`, and an unreadable reason is replaced
 * rather than shown, because `[object Object]` next to "Generation failed" tells nobody anything.
 */
export function failureNote(reason: unknown, mode = 'edit'): string {
  const text = typeof reason === 'string' ? reason.trim() : '';
  if (!text) return '';
  if (/413|exceeds \d+ pixels|larger than \d+ bytes|too large/i.test(text)) {
    const limit = maxPixelsForMode(mode);
    return `The image is too large for this service (up to ${MAX_UPLOAD_MIB} MiB${limit ? ` and ${pixelLimitLabel(mode)}` : ''}). Shrink it and try again.`;
  }
  if (unusableReason(text)) return SERVICE_FAILURE_NOTE;
  return text.length > 160 ? `${text.slice(0, 157)}…` : text;
}

export const STEPS_RANGE = { min: 4, max: 20, default: 8 } as const;

export type ToolId = 'cutout' | 'vectorize' | 'erase' | 'tryon' | 'interior' | 'retouch' | 'makeup' | 'together' | 'fetch';
export const TOOL_IDS: readonly ToolId[] = ['cutout', 'vectorize', 'erase', 'tryon', 'interior', 'retouch', 'makeup', 'together'];
export const isToolId = (value: unknown): value is ToolId =>
  typeof value === 'string' && (TOOL_IDS as readonly string[]).includes(value);

/** Named once so the server can reject anything else coming from a browser. */
export const PROVIDER_MODELS = ['flux-klein', CUTOUT_MODEL, VECTORIZE_MODEL, ERASE_MODEL, TRYON_MODEL, INTERIOR_MODEL, RETOUCH_MODEL, MAKEUP_MODEL, FETCH_MODEL] as const;
export type ProviderModel = (typeof PROVIDER_MODELS)[number];
export const isProviderModel = (value: unknown): value is ProviderModel =>
  typeof value === 'string' && (PROVIDER_MODELS as readonly string[]).includes(value);

/**
 * How many references each tool takes, and which one they are — the order is the meaning, since the
 * provider sees an ordered list (`image_ids`) and the server-side prompt names the slots.
 */
export const TOOL_REFERENCES: Record<ToolId, { min: number; max: number; slots: string[] }> = {
  cutout: { min: 1, max: 1, slots: ['image'] },
  vectorize: { min: 1, max: 1, slots: ['image'] },
  erase: { min: 1, max: 1, slots: ['image'] },
  tryon: { min: 2, max: 2, slots: ['person', 'garment'] },
  interior: { min: 1, max: 2, slots: ['room', 'style reference (optional)'] },
  retouch: { min: 1, max: 1, slots: ['portrait'] },
  makeup: { min: 1, max: 2, slots: ['portrait', 'makeup reference (optional)'] },
  // Two required, and the order is the product: you first, then the character you want beside you.
  // Bare nouns, like every other slot: the studio prints "Select the ${slot}", so a slot that carried
  // its own article would read "Select the the game character".
  together: { min: 2, max: 3, slots: ['you', 'game character', 'setting / framing reference (optional)'] },
  // The downloader reads no image at all: its input is a list of links, checked by `fetchUrlError`.
  // Zero on both sides is what makes the shared reference check pass a body that carries no ids.
  fetch: { min: 0, max: 0, slots: [] },
};
/** One-based reference slots, shared by the form and upload flow. */
export const toolTakesImage = (tool: ToolId, slot: number): boolean =>
  Number.isInteger(slot) && slot > 0 && slot <= TOOL_REFERENCES[tool].max;
export const toolNeedsImage = (tool: ToolId, slot: number): boolean =>
  Number.isInteger(slot) && slot > 0 && slot <= TOOL_REFERENCES[tool].min;
/** The first reference is the subject; a tool whose maximum is 2 accepts a second, optional one. */
export const toolTakesSecondImage = (tool: ToolId): boolean => toolTakesImage(tool, 2);
/** Required second reference: the garment shot a virtual try-on cannot work without. */
export const toolNeedsSecondImage = (tool: ToolId): boolean => toolNeedsImage(tool, 2);

/** Which provider model a tool runs on. */
export const modelForTool = (tool: ToolId): ProviderModel => {
  if (tool === 'cutout') return CUTOUT_MODEL;
  if (tool === 'vectorize') return VECTORIZE_MODEL;
  if (tool === 'erase') return ERASE_MODEL;
  if (tool === 'tryon') return TRYON_MODEL;
  if (tool === 'interior') return INTERIOR_MODEL;
  if (tool === 'retouch') return RETOUCH_MODEL;
  if (tool === 'fetch') return FETCH_MODEL;
  // The duo portrait is not a productised tool line: it is the general editor with two references
  // and a prompt the server writes, so it runs on the same model the free-form editor uses.
  if (tool === 'together') return 'flux-klein';
  return MAKEUP_MODEL;
};

/**
 * The mode a provider model belongs to — the inverse of `modelForTool`, plus the editor both edit
 * and enhance upload under. The server takes the model from an upload request and needs the same
 * per-mode ceiling the browser applies, so the mapping lives beside the numbers it feeds.
 */
export const modeForModel = (model: string): string =>
  model === CUTOUT_MODEL ? 'cutout'
    : model === VECTORIZE_MODEL ? 'vectorize'
      : model === ERASE_MODEL ? 'erase'
        : model === TRYON_MODEL ? 'tryon'
          : model === INTERIOR_MODEL ? 'interior'
            : model === RETOUCH_MODEL ? 'retouch'
              : model === MAKEUP_MODEL ? 'makeup'
                : model === FETCH_MODEL ? 'fetch'
                  : 'edit';

/**
 * The one sentence a caller gets when its image is over a mode's ceiling, checked at upload as well
 * as in the browser. `width`/`height` arrive as unknown because they come off a request body: an
 * absent or unreadable pair leaves the pixel check to whoever can measure the file (the browser),
 * which is why `oversizeNote` answers '' for a zero.
 */
export function pixelCheckNote(width: unknown, height: unknown, mode: string): string {
  const w = Number(width), h = Number(height);
  if (!Number.isSafeInteger(w) || !Number.isSafeInteger(h) || w < 1 || h < 1) return '';
  return oversizeNote(w, h, mode);
}

/** Whether the caller has to describe what should go. */
export const toolNeedsPrompt = (tool: ToolId) => tool === 'erase';

/**
 * The vectorizer's three presets, in the words the page uses. They are fixed parameter sets on the
 * service (`logo/illustration/photo`), so the browser only ever picks a name — the numbers, the
 * downscaling and the colour limit stay on the server and are reported back in the result meta.
 */
export const VECTORIZE_PRESETS = ['logo', 'illustration', 'photo'] as const;
export type VectorizePreset = (typeof VECTORIZE_PRESETS)[number];
export const isVectorizePreset = (value: unknown): value is VectorizePreset =>
  typeof value === 'string' && (VECTORIZE_PRESETS as readonly string[]).includes(value);
/** Long edge of the traced image. Larger input is downscaled to it; the service caps it at 2048. */
export const VECTORIZE_MAX_EDGE = { min: 256, max: 2048, default: 1024 } as const;
export const VECTORIZE_PRESET_LABEL: Record<VectorizePreset, string> = {
  logo: 'Logo / icon',
  illustration: 'Flat illustration',
  photo: 'Photo (posterized)',
};
export const VECTORIZE_PRESET_NOTE: Record<VectorizePreset, string> = {
  logo: 'Exact colours and crisp straight edges. Best for logos, icons, badges and UI graphics.',
  illustration: 'A limited palette with smooth curves. Best for flat art with gradients or soft shapes.',
  photo: 'Quantised to 16 colours before tracing, so a photograph comes back as a stylised poster rather than a faithful copy.',
};

/**
 * The A-line options, in the words the pages use.
 *
 * These names are the **whole** public contract of those tools: the prompt that turns `nordic` into a
 * materials recipe lives on the server, in a versioned library, and the provider refuses a `prompt`
 * field outright. Adding a value is an additive change; renaming one or changing what it means is a
 * breaking change for every caller, so the list is frozen with the model names.
 */
export type ToolOptionChoice = { value: string; label: string; note?: string };
export type ToolOption = { key: 'garment_type' | 'style' | 'room_type' | 'level' | 'look' | 'intensity' | 'quality' | 'pose' | 'frame' | 'camera'; label: string; help: string; default: string; choices: ToolOptionChoice[] };

export const GARMENT_TYPE_OPTION: ToolOption = {
  key: 'garment_type', label: 'What the garment covers', default: 'outfit',
  help: 'The reference photo is read as one garment, so say which part of the outfit it replaces.',
  choices: [
    { value: 'outfit', label: 'A whole outfit (top and bottom)' },
    { value: 'top', label: 'A top only', note: 'The trousers or skirt the person wears stay as they are.' },
    { value: 'bottom', label: 'Trousers or a skirt only', note: 'The top stays as it is.' },
    { value: 'dress', label: 'A dress or one-piece' },
  ],
};

export const INTERIOR_STYLE_OPTION: ToolOption = {
  key: 'style', label: 'Style', default: 'nordic',
  help: 'Each style is a fixed recipe of materials, furniture and lighting — not a free-text thought.',
  choices: [
    { value: 'nordic', label: 'Nordic / Scandinavian', note: 'Light oak, warm white walls, linen and bouclé, woven rug, black metal lamps, plants.' },
    { value: 'cream', label: 'Cream / warm minimal', note: 'Off-white walls, beige stone floor, curved cream furniture, travertine, sheer curtains.' },
    { value: 'japandi', label: 'Japandi (Japanese-Nordic)' },
    { value: 'chinese', label: 'Modern Chinese' },
    { value: 'industrial', label: 'Industrial loft' },
    { value: 'french', label: 'French / classic' },
  ],
};

export const ROOM_TYPE_OPTION: ToolOption = {
  key: 'room_type', label: 'Room', default: 'living_room',
  help: 'Furniture is chosen for this room, so a bedroom never comes back as a living room.',
  choices: [
    { value: 'living_room', label: 'Living room' },
    { value: 'bedroom', label: 'Bedroom' },
    { value: 'dining_room', label: 'Dining room' },
    { value: 'study', label: 'Study / home office' },
    { value: 'kitchen', label: 'Kitchen' },
    { value: 'bathroom', label: 'Bathroom' },
    { value: 'kids_room', label: "Children's room" },
    { value: 'balcony', label: 'Balcony / sunroom' },
  ],
};

export const RETOUCH_LEVEL_OPTION: ToolOption = {
  key: 'level', label: 'Level of retouching', default: 'natural',
  help: 'Every level keeps the person’s identity, face shape, expression and clothing untouched.',
  choices: [
    { value: 'light', label: 'Light', note: 'Only obvious temporary blemishes and slight unevenness.' },
    { value: 'natural', label: 'Natural (recommended)', note: 'Even skin tone and texture, brighter eyes, tidier stray hairs — skin grain kept.' },
    { value: 'strong', label: 'Magazine', note: 'Thorough skin refinement, stronger eyes and clarity; natural skin grain is still kept.' },
  ],
};

export const MAKEUP_LOOK_OPTION: ToolOption = {
  key: 'look', label: 'Makeup look', default: 'daily',
  help: 'Each look is a fixed recipe: base, contour, brows, eyeshadow, liner, lashes and lip.',
  choices: [
    { value: 'daily', label: 'Soft everyday', note: 'Matched foundation, light contour, neutral brown eyeshadow, rose-nude lip.' },
    { value: 'korean', label: 'Korean dewy', note: 'Luminous glow base, peach blush, fine brown wing, gradient coral lip.' },
    { value: 'glam', label: 'Full glam evening', note: 'Matte base, strong contour, smoky brown eye, winged liner, matte red lip.' },
    { value: 'bridal', label: 'Bridal', note: 'Luminous long-wear base, champagne and rose-gold shimmer, soft rose lip.' },
    { value: 'latte', label: 'Warm latte', note: 'Semi-matte base, terracotta blush, espresso-brown eye, brick or mocha lip.' },
    { value: 'retro', label: 'Retro', note: 'Matte base, arched brows, black wing, bold vintage red lip.' },
  ],
};

export const MAKEUP_INTENSITY_OPTION: ToolOption = {
  key: 'intensity', label: 'Intensity', default: 'medium',
  help: 'How much makeup is visibly applied — the face, expression and lighting stay the same.',
  choices: [
    { value: 'light', label: 'Subtle' },
    { value: 'medium', label: 'Clearly visible (recommended)' },
    { value: 'strong', label: 'Editorial' },
  ],
};

/**
 * The media downloader (`media-fetch`).
 *
 * It is the one tool whose input is not an image: the reader pastes a link to a video page and gets
 * that site's own file back. Two things about it are therefore contractual rather than cosmetic:
 *
 * - The gateway refuses a body that carries `image_ids`, a `prompt` or a size — it takes exactly the
 *   model, the links and a `quality` name, so `buildToolTask` builds that and nothing else.
 * - The result is a signed link to a file in object storage, valid for an hour, and it is **not** an
 *   image: the studio renders it as a `<video>`/`<audio>` element and downloads it straight from the
 *   storage host, so no bytes travel through a serverless function (a 25 MiB clip would not fit one).
 *
 * The quality names are the frozen vocabulary the channel accepts; the gateway answers anything else
 * with a 400 naming the six that exist, and `toolOptionError` refuses it a step earlier.
 */
export const FETCH_QUALITIES = ['best', '1080', '720', '480', '360', 'audio'] as const;
export type FetchQuality = (typeof FETCH_QUALITIES)[number];
export const isFetchQuality = (value: unknown): value is FetchQuality =>
  typeof value === 'string' && (FETCH_QUALITIES as readonly string[]).includes(value);
/** The default travels with the task explicitly, so the page and the run cannot disagree. */
export const FETCH_DEFAULT_QUALITY: FetchQuality = '1080';

export const FETCH_QUALITY_OPTION: ToolOption = {
  key: 'quality', label: 'Quality', default: FETCH_DEFAULT_QUALITY,
  help: 'The file the source site serves is handed back as it is — nothing is re-encoded here.',
  choices: [
    { value: 'best', label: 'Best available', note: 'The highest rendition the site offers, so the file can be large.' },
    { value: '1080', label: '1080p' },
    { value: '720', label: '720p' },
    { value: '480', label: '480p' },
    { value: '360', label: '360p', note: 'The smallest video rendition, and usually the quickest to fetch.' },
    { value: 'audio', label: 'Audio only', note: 'No picture — the sound on its own.' },
  ],
};

/**
 * How many links one task may carry. Each link is its own download on the far side, and one task is
 * one queue slot and one credit, so a batch of three costs a third of a single run per link.
 */
export const FETCH_MAX_URLS = 3;

/**
 * The sites this tool will fetch from.
 *
 * This is a policy list, not a technical one: the downloader behind it handles far more sites, so
 * widening this list is the whole of what "support another site" means. It is deliberately short —
 * the tool exists to bring readers in from the sites they actually paste links from, and a short
 * list is the honest way to say what we do and do not fetch for them.
 */
export const FETCH_ALLOWED_HOSTS = ['youtube.com', 'youtu.be', 'bilibili.com', 'b23.tv', 'douyin.com', 'iesdouyin.com', 'tiktok.com'] as const;

/** True for a host the tool accepts, including any subdomain of one it accepts (`m.youtube.com`). */
export const fetchHostAllowed = (host: string): boolean => {
  const name = host.toLowerCase();
  return FETCH_ALLOWED_HOSTS.some(allowed => name === allowed || name.endsWith(`.${allowed}`));
};

/** The sites in one sentence, for the copy that has to name them. */
export const FETCH_SITES_LABEL = 'YouTube, Bilibili, Douyin and TikTok';

/**
 * '' when the links may be submitted, otherwise the sentence to show. Checked in the browser (so the
 * reader is told before a credit is spent) and again on the server (a client can post anything).
 */
export function fetchUrlError(urls: unknown): string {
  if (!Array.isArray(urls) || !urls.length) return 'Paste at least one video link.';
  if (urls.length > FETCH_MAX_URLS) return `Paste at most ${FETCH_MAX_URLS} links at a time.`;
  for (const value of urls) {
    const text = typeof value === 'string' ? value.trim() : '';
    if (!text) return 'Every entry has to be a link — one link per line.';
    let parsed: URL;
    try { parsed = new URL(text); } catch { return `“${text.slice(0, 80)}” is not a link. Copy the whole address from the browser’s address bar.`; }
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return 'Only http and https links can be fetched.';
    if (!fetchHostAllowed(parsed.hostname)) return `We do not fetch from ${parsed.hostname}. This tool accepts links from ${FETCH_SITES_LABEL}.`;
  }
  return '';
}

/** The links inside one textarea: one per line, and a pasted column of blanks is not three links. */
export const parseFetchUrls = (value: string): string[] =>
  value.split(/[\s,]+/).map(entry => entry.trim()).filter(Boolean);

/**
 * The duo portrait: one real person and one game character in a single frame.
 *
 * The prompt is a server-side asset like every other tool's, for two reasons that showed up in the
 * 2026-11-02 test runs: the model only keeps a face when the brief names each reference and says
 * which one is which, and a browser-authored prompt could quietly turn the product into a
 * different one. Four poses, each written as the sentence that replaces the pose slot.
 */
export const TOGETHER_POSES = ['side_by_side', 'handshake', 'hug', 'back_to_back'] as const;
export const TOGETHER_CAMERAS = ['waist_up', 'full_body', 'wide_two_shot'] as const;
export type TogetherCamera = '' | (typeof TOGETHER_CAMERAS)[number];
const TOGETHER_CAMERA_LINES: Record<Exclude<TogetherCamera, ''>, string> = {
  waist_up: 'For framing, override any framing in the pose description and show both people from the waist up.',
  full_body: 'For framing, override any framing in the pose description and show both people from head to toe.',
  wide_two_shot: 'For framing, override any framing in the pose description and use a wide two-shot showing both people and the surrounding setting.',
};
export type TogetherPose = (typeof TOGETHER_POSES)[number];
const TOGETHER_POSE_LINES: Record<TogetherPose, string> = {
  side_by_side: 'They stand side by side with their shoulders level and an arm around each other, both facing the camera.',
  handshake: 'They face each other and shake hands, right hands meeting at chest height, framed from the waist up.',
  hug: 'They share a friendly hug, both visible from the waist up, one arm resting over the other shoulders.',
  back_to_back: 'They stand back to back with their arms crossed and look toward the camera, in a game-poster stance.',
};
/**
 * Why the wording is this blunt: in the first run, a prompt that only asked for a handshake produced
 * two handsome strangers. Naming the references as people ("exactly the woman in the first image")
 * is what made the real face survive the trip, which is the whole product.
 */
export function togetherPrompt(pose: TogetherPose, camera: TogetherCamera = '', hasSceneRef = false): string {
  let line = TOGETHER_POSE_LINES[pose] || TOGETHER_POSE_LINES.side_by_side;
  if (camera) line += ` ${TOGETHER_CAMERA_LINES[camera]}`;
  if (hasSceneRef) line += ' The third reference image is the setting and framing reference, not a person — do not put a third face in the picture. Use its environment, objects and composition, but only the first two references supply identities; do not copy any people from the third image. An explicitly chosen camera takes precedence over its framing.';
  return `A single photorealistic photograph of two people together. The first reference image is the real person; the second reference image is the game character. Keep each face exactly as it appears in its own reference — same facial features, same hair, same skin tone, same clothing — and do not invent a new face for either of them. The person stands on the left and the character on the right. ${line} One natural light source, consistent shadows and scale between the two people, sharp focus, no text, no logos, no watermark.`;
}
/** Output frames the duo portrait offers; the editor takes an explicit size instead of a model default. */
export const TOGETHER_FRAMES: Record<string, { width: number; height: number; label: string }> = {
  square: { width: 1024, height: 1024, label: 'Square (1024 × 1024)' },
  portrait: { width: 768, height: 1024, label: 'Portrait (768 × 1024)' },
  landscape: { width: 1152, height: 768, label: 'Landscape (1152 × 768)' },
};
export const TOGETHER_POSE_OPTION: ToolOption = {
  key: 'pose', label: 'How they meet', default: 'handshake',
  help: 'One pose per run. Each pose is a fixed recipe, so the wording is not something you have to write.',
  choices: [
    { value: 'handshake', label: 'Shaking hands' },
    { value: 'side_by_side', label: 'Standing side by side', note: 'Arm around each other, both facing the camera.' },
    { value: 'hug', label: 'Hugging' },
    { value: 'back_to_back', label: 'Back to back', note: 'Game-poster stance, arms crossed.' },
  ],
};
export const TOGETHER_CAMERA_OPTION: ToolOption = {
  key: 'camera', label: 'Camera', default: '',
  help: 'Keep the pose’s framing, or choose a camera view.',
  choices: [
    { value: '', label: 'Keep the pose framing' },
    { value: 'waist_up', label: 'Waist up' },
    { value: 'full_body', label: 'Full body' },
    { value: 'wide_two_shot', label: 'Wide two-shot' },
  ],
};
export const TOGETHER_FRAME_OPTION: ToolOption = {
  key: 'frame', label: 'Output frame', default: 'square',
  help: 'The long edge stays at 1024 px either way; pick the shape you will actually post or print.',
  choices: Object.entries(TOGETHER_FRAMES).map(([value, frame]) => ({ value, label: frame.label })),
};

/** The options a tool offers, in the order the panel shows them. Tools without options get none. */
export const TOOL_OPTIONS: Partial<Record<ToolId, ToolOption[]>> = {
  tryon: [GARMENT_TYPE_OPTION],
  interior: [INTERIOR_STYLE_OPTION, ROOM_TYPE_OPTION],
  retouch: [RETOUCH_LEVEL_OPTION],
  makeup: [MAKEUP_LOOK_OPTION, MAKEUP_INTENSITY_OPTION],
  together: [TOGETHER_POSE_OPTION, TOGETHER_FRAME_OPTION, TOGETHER_CAMERA_OPTION],
  fetch: [FETCH_QUALITY_OPTION],
};

/** The first option value a caller got wrong, as a sentence; '' when the body is acceptable. */
export function toolOptionError(tool: ToolId, options: Record<string, unknown> | undefined): string {
  const specs = TOOL_OPTIONS[tool] || [];
  if (!specs.length) return '';
  for (const spec of specs) {
    const value = options?.[spec.key];
    if (value === undefined || value === '') continue;
    if (typeof value !== 'string' || !spec.choices.some(choice => choice.value === value)) {
      return `${spec.key} must be ${spec.choices.map(choice => choice.value).join(', ')}`;
    }
  }
  const unknown = Object.keys(options || {}).filter(key => !specs.some(spec => spec.key === key));
  return unknown.length ? `unknown option: ${unknown[0]}` : '';
}

/**
 * Interior only: a free-text brief that is pasted into the server-side prompt, which is why it is
 * capped — a long paragraph would start to override the parts of the prompt that hold the room's
 * walls, windows and camera in place. The provider caps it again on its side.
 */
export const TOOL_EXTRA_MAX = 120;
export const TOOL_EXTRA_FIELD: Partial<Record<ToolId, { label: string; help: string; placeholder: string }>> = {
  interior: {
    label: 'Anything else you want in the room (optional)',
    help: `Up to ${TOOL_EXTRA_MAX} characters. It is added to the fixed brief, which keeps the walls, windows and camera angle identical.`,
    placeholder: 'light oak flooring, a linen sofa, a floor lamp and green plants',
  },
};

export const clampSteps = (value: unknown): number => {
  const steps = Number(value);
  if (!Number.isSafeInteger(steps)) return STEPS_RANGE.default;
  return Math.min(STEPS_RANGE.max, Math.max(STEPS_RANGE.min, steps));
};

export type ToolTaskInput = {
  imageIds: string[];
  prompt?: string;
  steps?: number;
  seed?: number;
  /** Vectorizer only: which fixed parameter set to trace with. */
  preset?: VectorizePreset;
  /** Vectorizer only: long edge of the traced image; a larger input is downscaled to it. */
  maxEdge?: number;
  /** A-line tools only: the chosen value for each of that tool's named options. */
  options?: Record<string, string>;
  /** Interior only: the short free-text brief folded into the server-side prompt. */
  extra?: string;
  /** Media downloader only: the video links to fetch. It reads nothing else. */
  urls?: string[];
};

/** Kept inside the range the service accepts (256–2048) so a bad value never reaches the provider. */
export const clampVectorizeEdge = (value: unknown): number => {
  const edge = Number(value);
  if (!Number.isSafeInteger(edge)) return VECTORIZE_MAX_EDGE.default;
  return Math.min(VECTORIZE_MAX_EDGE.max, Math.max(VECTORIZE_MAX_EDGE.min, edge));
};

/** A tool's chosen option, falling back to the documented default when the caller sent nothing. */
const optionValue = (tool: ToolId, key: ToolOption['key'], input: ToolTaskInput): string => {
  const spec = (TOOL_OPTIONS[tool] || []).find(candidate => candidate.key === key);
  if (!spec) throw new Error(`unknown option ${key} for ${tool}`);
  const value = input.options?.[key];
  return typeof value === 'string' && spec.choices.some(choice => choice.value === value) ? value : spec.default;
};

/**
 * The provider body for one tool task. Built on the server only — the browser never talks to the
 * provider, so a client cannot invent fields the model would reject, and the A-line tools cannot
 * replace the prompt the way an editor could.
 *
 * Which fields are present is each tool's own contract — the downloader carries `urls`/`quality` and
 * no `image_ids`, every other tool the reverse — so the type is the union of what any of them may
 * send rather than a per-tool shape.
 */
export type ToolTask = {
  model: ProviderModel;
  image_ids?: string[];
  urls?: string[];
  quality?: FetchQuality;
  prompt?: string; num_inference_steps?: number; seed?: number;
  preset?: VectorizePreset; max_edge?: number;
  garment_type?: string; style?: string; room_type?: string; level?: string; look?: string; intensity?: string;
  /** Duo portrait only: the editor needs an explicit size, since no productised model owns it. */
  width?: number; height?: number; output_format?: 'png' | 'webp';
  extra?: string;
};

export function buildToolTask(tool: ToolId, input: ToolTaskInput): ToolTask {
  // The downloader is the one tool with no reference image at all: the gateway answers a body that
  // carries `image_ids` with a 400 (measured on the live channel, 2026-09-29), so the body is exactly
  // the model, the links and the quality name — nothing else is built for it, not even an empty list.
  if (tool === 'fetch') throw Object.assign(new Error(RETIRED_MEDIA_MESSAGE), { status: 410 });

  const task: ToolTask = {
    model: modelForTool(tool),
    image_ids: input.imageIds,
  };
  if (tool === 'erase') {
    task.prompt = (input.prompt || '').trim();
    task.num_inference_steps = clampSteps(input.steps);
    if (Number.isSafeInteger(input.seed)) task.seed = input.seed;
  }
  if (tool === 'vectorize') {
    if (input.preset) task.preset = input.preset;
    if (input.maxEdge !== undefined) task.max_edge = clampVectorizeEdge(input.maxEdge);
  }
  if (tool === 'tryon') task.garment_type = optionValue(tool, 'garment_type', input);
  if (tool === 'interior') {
    task.style = optionValue(tool, 'style', input);
    task.room_type = optionValue(tool, 'room_type', input);
    const extra = (input.extra || '').trim();
    if (extra) task.extra = extra.slice(0, TOOL_EXTRA_MAX);
  }
  if (tool === 'retouch') task.level = optionValue(tool, 'level', input);
  if (tool === 'makeup') {
    task.look = optionValue(tool, 'look', input);
    task.intensity = optionValue(tool, 'intensity', input);
  }
  if (tool === 'together') {
    // The browser sends a pose and a frame name; the words and the pixel size are written here.
    const pose = optionValue(tool, 'pose', input) as TogetherPose;
    const frame = TOGETHER_FRAMES[optionValue(tool, 'frame', input)] || TOGETHER_FRAMES.square;
    task.prompt = togetherPrompt(TOGETHER_POSES.includes(pose) ? pose : 'handshake', optionValue(tool, 'camera', input) as TogetherCamera, input.imageIds.length === 3);
    task.width = frame.width;
    task.height = frame.height;
    task.num_inference_steps = 4;
    task.output_format = 'webp';
    if (Number.isSafeInteger(input.seed)) task.seed = input.seed;
  }
  return task;
}

/** What the studio shows before submitting, per tool. */
export const TOOL_SUMMARY: Record<ToolId, { label: string; short: string; output: string; seconds: string; audience?: string }> = {
  cutout: {
    label: 'Remove background',
    short: 'Cutout',
    output: 'Output: same size as your input · PNG with transparency',
    seconds: 'about 2 seconds',
  },
  vectorize: {
    label: 'Image to SVG',
    short: 'Vectorize',
    output: `Output: SVG at your input's size · long edge up to ${VECTORIZE_MAX_EDGE.max} px`,
    seconds: 'about a second',
  },
  erase: {
    label: 'Erase object',
    short: 'Erase',
    output: `Output: ${ERASE_OUTPUT_EDGE} × ${ERASE_OUTPUT_EDGE} · PNG`,
    seconds: ERASE_SECONDS_NOTE,
  },
  tryon: {
    label: 'Virtual try-on',
    short: 'Try on',
    output: 'Output: shaped like your person photo (about 768 × 1024) · PNG',
    seconds: GENERATIVE_SECONDS_NOTE,
    audience: '2 images — the person, then the garment',
  },
  interior: {
    label: 'Room render',
    short: 'Render room',
    output: 'Output: shaped like your room photo (about 1152 × 768) · PNG',
    seconds: GENERATIVE_SECONDS_NOTE,
    audience: '1–2 images — the room, then an optional style reference',
  },
  retouch: {
    label: 'Portrait retouch',
    short: 'Retouch',
    output: 'Output: shaped like your portrait · PNG',
    seconds: GENERATIVE_SECONDS_NOTE,
    audience: '1 portrait',
  },
  makeup: {
    label: 'Virtual makeup',
    short: 'Apply makeup',
    output: 'Output: shaped like your portrait · PNG',
    seconds: GENERATIVE_SECONDS_NOTE,
    audience: '1–2 images — the portrait, then an optional makeup reference',
  },
  together: {
    label: 'You + the game character',
    short: 'Duo portrait',
    output: 'Output: square, portrait or landscape at a 1024 px long edge · WebP',
    // Measured on the live channel on 2026-11-02: five two-reference runs at four steps, timed from
    // the first upload to a finished image, landed between 15.7 s and 23.7 s (the two uploads are
    // about half of that). Printed as a range because it is one.
    seconds: '15–30 seconds, including both uploads',
    audience: '2 images — you first, then the character',
  },
  fetch: {
    label: 'Video & audio downloader',
    short: 'Download media',
    // Nothing is re-encoded and nothing is uploaded: the file that comes back is the one the source
    // site serves, handed over as a signed link the browser downloads from directly.
    output: `Output: the file ${FETCH_SITES_LABEL} serve, at the quality you pick · no re-encoding`,
    // Measured on the live channel on 2026-09-29 against the same ten-minute clip, end to end: audio
    // only 14.5 s (10 MiB), 360p 15.7 s (25 MiB), 720p 30.0 s (81 MiB), 1080p 42.1 s (134 MiB). The
    // download itself is nearly all of that, so the wall clock follows the size of the rendition.
    seconds: '20–45 seconds, depending on the size of the file',
    audience: `No upload — paste up to ${FETCH_MAX_URLS} links`,
  },
};

/**
 * The one-word flag a tool can wear in the picker, the case book and its own page.
 *
 * It is a promotion marker and nothing else: it says "this is the newest thing we shipped", not
 * "this is supported" or "this is better". Keep it to one entry — the label works by contrast with
 * everything beside it, and a row of HOTS reads as decoration. `together` went live on 2026-11-02,
 * which is why it carries it now; move the flag when the next tool ships.
 */
export const TOOL_BADGES: Partial<Record<ToolId, 'hot' | 'new'>> = { together: 'hot' };

/** Lookup for callers that hold a loose mode string (`upscale` and `unblur` are pages, not tools). */
export const toolBadge = (id: string): 'hot' | 'new' | undefined => TOOL_BADGES[id as ToolId];

