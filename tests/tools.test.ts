/**
 * Assertions for the studio's intake limits, which are now enforced in three places: the browser
 * that picks the file, the upload API that signs it and the job API that spends a credit. All three
 * read the same numbers, so what these tests pin down is that they keep reading the same numbers —
 * and that the sentence a caller gets is the one the studio shows, not a provider's 413 text.
 */

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import {
  MAX_UPLOAD_BYTES, MAX_UPLOAD_MIB, SERVICE_FAILURE_NOTE, STUDIO_MAX_PIXELS, buildToolTask, clampSteps, clampVectorizeEdge,
  failureNote, fetchUrlError, inputLimitNote, maxPixelsForMode, modeForModel, oversizeNote, parseFetchUrls, pixelCheckNote,
  SAFE_UPLOAD_FILENAME_RE, sanitizeUploadFileName,
  VECTORIZE_MAX_EDGE, TOOL_IDS, TOOL_OPTIONS, TOOL_REFERENCES, TOOL_EXTRA_MAX, isToolId, modelForTool,
  TOOL_BADGES, toolBadge,
  toolNeedsSecondImage, toolOptionError, toolTakesSecondImage, FETCH_MAX_URLS,
  TOGETHER_POSES, TOGETHER_CAMERAS, togetherPrompt, toolTakesImage, toolNeedsImage,
} from '../src/config/tools';
import { SHOWCASE, SHOWCASE_TOOLS, casesForTool } from '../src/config/showcase';
import { ENHANCE_FACTORS, ENHANCE_MAX_EDGE, ENHANCE_MIN_EDGE, enhanceOutput, enhancePrompt, isEnhanceFactor, preserveOutput, roundTo16 } from '../src/config/enhance';
import { GUEST_SAMPLE_IDS, SAMPLES, SAMPLE_IDS, sampleCacheKey, sampleOutputSize, sampleResultUrl } from '../src/config/samples';
import { TOOL_LANDINGS } from '../src/content/toolLandings';
import { VISUAL_ENHANCER_COPY } from '../src/content/visualEnhancer';
import { STUDIO_COPY } from '../src/content/studioPage';
import { GAME_STYLE_LANDING } from '../src/content/gameStyleLanding';
import { VIDEO_LANDING } from '../src/content/videoLanding';
import { BEFORE_AFTER_CASES, BEFORE_AFTER_FAQ } from '../src/content/beforeAfter';
import { RELATED_PROJECTS } from '../src/content/relatedProjects';

import { test } from './harness';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';
import * as tools from '../src/config/tools';
import * as operations from '../src/features/generation/operation';

/** A 48 MP phone photo: 8000 × 6000, and at quality 90 only about 15 MiB, so the byte check lets it through. */
const PHONE_48MP = { width: 8000, height: 6000 };
/** The 3:2 frame a 16 MP camera produces; it is why the ceiling is 2^24 and not sixteen million. */
const CAMERA_16MP = { width: 4928, height: 3264 };

test('every provider model maps back to the mode it was uploaded for', () => {
  assert.equal(modeForModel('flux-klein'), 'edit');
  assert.equal(modeForModel('cutout-fast'), 'cutout');
  assert.equal(modeForModel('vectorize-fast'), 'vectorize');
  assert.equal(modeForModel('erase-quality'), 'erase');
  // An unknown model never reaches the provider from the upload API, but the check must still pick
  // the strictest ceiling rather than none.
  assert.equal(maxPixelsForMode(modeForModel('something-else')), STUDIO_MAX_PIXELS);
});

test('the two enhancer pages claim different queries instead of sharing one title', () => {
  const quality = TOOL_LANDINGS.find((landing) => landing.path === '/image-quality-enhancer');
  const visual = VISUAL_ENHANCER_COPY.en;
  assert.ok(quality);
  // Two indexable pages with the same <title> compete for one query and Google shows only one of them.
  assert.notEqual(quality.title, visual.title, 'the enhancer pages must not ship the same title');
  assert.match(quality.title.toLowerCase(), /image quality enhancer/);
  assert.ok(quality.keywords.includes('image quality enhancer'));
  assert.doesNotMatch(quality.keywords.join(' '), /dlss 5/, 'the DLSS 5 visual enhancer wording belongs to /visual-enhancer');
  assert.match(STUDIO_COPY['en-US']['meta.title'].toLowerCase(), /dlss 5 download/);
  assert.match(STUDIO_COPY['en-US']['meta.desc'].toLowerCase(), /mobile|android/);
});

test('the upload check refuses a 48 MP photo under every mode that has a ceiling', () => {
  for (const model of ['flux-klein', 'cutout-fast', 'vectorize-fast']) {
    const note = pixelCheckNote(PHONE_48MP.width, PHONE_48MP.height, modeForModel(model));
    assert.equal(note, oversizeNote(PHONE_48MP.width, PHONE_48MP.height, modeForModel(model)), `${model}: the API and the browser must say the same thing`);
    assert.match(note, /8000 × 6000 \(48 MP\)/, `${model}: the caller is told the size it sent`);
    assert.match(note, /up to 16 MP/, `${model}: and the ceiling it broke`);
    assert.match(note, /shrink it and try again/i, `${model}: and what to do about it`);
  }
});

test('the check passes what the studio already accepts', () => {
  // 4096² is the ceiling exactly; a hair over it is not.
  assert.equal(pixelCheckNote(4096, 4096, 'edit'), '');
  assert.equal(pixelCheckNote(4097, 4096, 'edit'), oversizeNote(4097, 4096, 'edit'));
  // A 16 MP camera frame is 16.08 MP and must survive, or every 3:2 photo would be refused.
  assert.equal(pixelCheckNote(CAMERA_16MP.width, CAMERA_16MP.height, 'edit'), '');
  assert.ok(CAMERA_16MP.width * CAMERA_16MP.height > 16_000_000);
});

test('the eraser has no pixel ceiling, and the file ceiling still applies to it', () => {
  assert.equal(maxPixelsForMode('erase'), null);
  assert.equal(pixelCheckNote(12_000, 9_000, modeForModel('erase-quality')), '');
  assert.equal(oversizeNote(12_000, 9_000, 'erase'), '');
  assert.equal(inputLimitNote('erase'), `any pixel size, file up to ${MAX_UPLOAD_MIB} MiB`);
  // The bytes are a separate ceiling, and the upload API checks them before any pixel check.
  assert.equal(MAX_UPLOAD_BYTES, 10 * 1024 * 1024);
  assert.equal(MAX_UPLOAD_MIB, 10);
});

test('a caller that reports no size is not blocked, and a reported size over the edge is', () => {
  // The server never sees the bytes — they go straight to the provider's upload URL — so a request
  // without a usable pair is left to the browser check rather than refused on a guess.
  for (const [width, height] of [[undefined, undefined], [null, null], ['', ''], ['wide', 6000], [0, 6000], [-1, -1], [8000.5, 6000]]) {
    assert.equal(pixelCheckNote(width, height, 'edit'), '', `width/height ${String(width)}×${String(height)} must not be refused`);
  }
  // A string pair is what a form-encoded or hand-rolled request sends, and it is read as numbers.
  assert.match(pixelCheckNote('8000', '6000', 'edit'), /48 MP/);
});

test('the upstream 413 is translated, so a failure still reads like advice', () => {
  const note = failureNote('backend_413: image exceeds 20000000 pixels', 'edit');
  assert.match(note, /10 MiB/);
  assert.match(note, /16 MP/);
  assert.doesNotMatch(note, /413/);
  // Anything the provider says that is not about size is kept as it is.
  assert.equal(failureNote('prompt was rejected by the safety filter', 'edit'), 'prompt was rejected by the safety filter');
});

/**
 * A reason that carries no information must never reach the page as it arrived. The gateway
 * stringifies the GPU container's JSON answer, so a failed generation comes back as the literal
 * `[object Object]` — which is what a customer was reading next to "Generation failed".
 */
test('a failure reason nobody can read is replaced instead of shown', () => {
  for (const reason of ['[object Object]', '{"platform":"alphanet-flux","status":"FAILURE"}', '[{"code":500}]', '500', '', '   ', undefined, null, {}]) {
    const note = failureNote(reason, 'enhance');
    assert.ok(note === SERVICE_FAILURE_NOTE || note === '', `unreadable reason ${JSON.stringify(reason)} must not be shown, got ${JSON.stringify(note)}`);
  }
  assert.match(failureNote('[object Object]', 'edit'), /image service could not finish this request/);
  assert.doesNotMatch(failureNote('[object Object]', 'edit'), /\[object/);
  // A real sentence still survives untouched, including one about the size limit.
  assert.equal(failureNote('The model refused this prompt.', 'edit'), 'The model refused this prompt.');
});

/** The guest examples run through their own handler, which must map the cause the same way. */
test('the example warm-up reads the failure reason the gateway actually fills', () => {
  const source = readFileSync(new URL('../api/image-edit/samples.ts', import.meta.url), 'utf8');
  assert.match(source, /task\.fail_reason/, 'the warm-up must read fail_reason, not only error');
  assert.match(source, /failureNote\(/, 'the warm-up must show the mapped sentence');
});

/**
 * The tool pages are the site's traffic entry points, and three files have to agree about them: the
 * router and the menu read TOOL_LANDINGS, the crawler-facing homepage lists the same paths, and the
 * sitemap is where a crawler finds them without a link. A page added to one and forgotten in the
 * others is a page nobody reaches, which is what these read.
 */const publicFile = (name: string) => readFileSync(new URL(`../public/${name}`, import.meta.url), 'utf8');
const homepage = () => readFileSync(new URL('../index.html', import.meta.url), 'utf8');

test('every tool page has its own path, and its related links stay inside the set', () => {
  const paths = TOOL_LANDINGS.map(tool => tool.path);
  assert.equal(new Set(paths).size, paths.length, 'two tool pages share a path, so one overwrites the other');
  for (const tool of TOOL_LANDINGS) {
    assert.match(tool.path, /^\/[a-z0-9/-]+$/, `${tool.path} is not a plain path`);
    for (const field of ['title', 'description', 'heading', 'intro', 'cta'] as const) {
      assert.ok(tool[field].trim().length > 0, `${tool.path} has an empty ${field}`);
    }
  }
  const known = new Set(paths);
  for (const tool of TOOL_LANDINGS) {
    for (const related of tool.related) {
      assert.ok(known.has(related.path), `${tool.path} links to ${related.path}, which is not a tool page`);
    }
  }
});

test('a pose gallery shows real runs, and every picture in it is deployed', () => {
  const gallery = TOOL_LANDINGS.find(landing => landing.path === '/game-character-together')?.gallery;
  assert.ok(gallery, 'the duo page needs its pose gallery');
  assert.ok(gallery.cards.length >= 3, 'three poses is the point of a gallery');
  assert.ok(gallery.heading.trim() && gallery.intro.trim(), 'the section needs a heading and an intro');
  for (const card of gallery.cards) {
    assert.ok(card.label.trim() && card.note.trim() && card.pose.trim(), `${card.src} is missing its label, pose or note`);
    // The size on the card is the size the run produced, so it cannot claim a frame it does not have.
    assert.ok(card.width === 1024 && card.height === 1024, `${card.src}: ${card.width}×${card.height} is not the frame the run produced`);
    assert.doesNotThrow(() => readFileSync(new URL(`../public${card.src}`, import.meta.url)), `${card.src} is not deployed`);
    // A real run of the pose recipe, not a studio illustration: the studio never writes a caption that
    // promises a face, and neither may the page.
    assert.doesNotMatch(card.note, /guarantee|exactly like|100%/i, `${card.src}: do not promise identity`);
  }
  // Every other page keeps the plain layout: a gallery with nothing truthful to put in it is decoration.
  assert.deepEqual(TOOL_LANDINGS.filter(landing => landing.gallery).map(landing => landing.path), ['/game-character-together']);
});

test('every tool page is in the sitemap, so a crawler finds it without a link', () => {
  const sitemap = publicFile('sitemap.xml');
  for (const tool of TOOL_LANDINGS) {
    assert.ok(sitemap.includes(`<loc>https://www.dlss5nvidia.com${tool.path}</loc>`), `${tool.path} is missing from the sitemap`);
  }
});

test('high-intent tool pages show a matching free case and ship every referenced asset', () => {
  for (const path of ['/image-upscaler', '/image-quality-enhancer', '/unblur-image', '/es/mejorar-calidad-imagen']) {
    const tool = TOOL_LANDINGS.find((landing) => landing.path === path);
    assert.ok(tool?.demo, `${path} needs a visible case instead of the generic fallback`);
    for (const asset of [tool.demo.before, tool.demo.after]) {
      assert.doesNotThrow(() => readFileSync(new URL(`../public${asset}`, import.meta.url)), `${path} references missing demo asset ${asset}`);
    }
  }
  assert.ok(!TOOL_LANDINGS.some(landing => landing.dashboardTool === 'fetch'));
});

test('the served homepage links every tool page, for the crawler and for the visitor who runs no scripts', () => {
  const html = homepage();
  const block = html.match(/<!-- begin:tools -->[\s\S]*?<!-- end:tools -->/)?.[0] ?? '';
  assert.ok(block, 'the homepage has no tools block to drop on a deployment that publishes none');
  for (const tool of TOOL_LANDINGS) {
    assert.ok(block.includes(`href="${tool.path}"`), `${tool.path} is not linked from the homepage`);
  }
});

test('the game character gallery contains 20 complete before-and-after pairs', () => {
  assert.equal(GAME_STYLE_LANDING.cases.length, 20);
  for (const item of GAME_STYLE_LANDING.cases) {
    assert.match(item.before, /^\/examples\/generated\/game-.+-before\.jpg$/);
    assert.match(item.after, /^\/examples\/generated\/game-.+-after\.jpg$/);
    assert.ok(item.prompt.length > 20, `${item.id} needs a usable conversion prompt`);
  }
  const ids = GAME_STYLE_LANDING.cases.map(item => item.id);
  assert.equal(new Set(ids).size, ids.length);
  const sitemap = publicFile('sitemap.xml');
  assert.ok(sitemap.includes('<loc>https://www.dlss5nvidia.com/game-character-style</loc>'));
  assert.ok(homepage().includes('href="/game-character-style"'));
});

test('the video workflow has crawlable demos, FAQ copy and a sitemap entry', () => {
  assert.equal(VIDEO_LANDING.demos.length, 2);
  assert.ok(VIDEO_LANDING.demos.every((demo) => demo.src.endsWith('.mp4')));
  assert.ok(VIDEO_LANDING.faqs.length >= 3);
  const sitemap = publicFile('sitemap.xml');
  assert.ok(sitemap.includes('<loc>https://www.dlss5nvidia.com/video-upscaler</loc>'));
  assert.ok(homepage().includes('href="/video-upscaler"'));
  assert.ok(publicFile('llms.txt').includes('https://www.dlss5nvidia.com/video-upscaler'));
});

test('the before-and-after page keeps measured cases, videos and both locale routes discoverable', () => {
  assert.ok(BEFORE_AFTER_CASES.length >= 22);
  assert.ok(new Set(BEFORE_AFTER_CASES.map((item) => item.category)).size >= 6);
  assert.ok(BEFORE_AFTER_FAQ.length >= 9);
  for (const item of BEFORE_AFTER_CASES) {
    assert.ok(item.beforeSize.length > 0 && item.afterSize.length > 0, `${item.id} needs dimensions`);
    assert.ok(item.record.length > 0 && item.limit.length > 0, `${item.id} needs provenance and a limit`);
    assert.doesNotThrow(() => readFileSync(new URL(`../public${item.before}`, import.meta.url)), `${item.id} input is missing`);
    assert.doesNotThrow(() => readFileSync(new URL(`../public${item.after}`, import.meta.url)), `${item.id} output is missing`);
  }
  const sitemap = publicFile('sitemap.xml');
  assert.ok(sitemap.includes('<loc>https://www.dlss5nvidia.com/before-after</loc>'));
  assert.ok(sitemap.includes('<loc>https://www.dlss5nvidia.com/zh/before-after</loc>'));
  assert.ok(homepage().includes('href="/before-after"'));
});

test('the static homepage exposes the same search intent and crawlable structured data before JavaScript runs', () => {
  const html = homepage();
  assert.match(html, /<title>DLSS 5 Style Converter Online — Free Image Quality &amp; Visual Enhancer<\/title>/);
  assert.match(html, /name="description"[^>]+independent image quality enhancer/);
  assert.match(html, /property="og:image"[^>]+game-cyber-1-after\.jpg/);
  assert.match(html, /name="twitter:card"[^>]+summary_large_image/);
  assert.match(html, /type="application\/ld\+json"/);
  assert.match(html, /"@type": "WebApplication"/);
  assert.match(html, /"@type": "VideoObject"/);
});

test('related visual projects are crawlable from the static homepage and llms profile', () => {
  const html = homepage();
  const llms = publicFile('llms.txt');
  const robots = publicFile('robots.txt');
  assert.match(robots, /User-agent:\s*\*/);
  assert.match(robots, /Allow:\s*\//);
  for (const project of RELATED_PROJECTS) {
    assert.ok(html.includes(project.href), `${project.href} is missing from the static homepage`);
    assert.ok(llms.includes(project.href), `${project.href} is missing from llms.txt`);
  }
});

/**
 * What each tool asks the provider for. These sizes were measured against the live endpoint, so the
 * tests pin the numbers rather than the arithmetic: 4× on a 1024 px input comes back 1536 × 1536
 * because that is the model's ceiling, an upscale of a 4000 × 3000 photo comes back 1536 × 1152, and
 * both edges are always multiples of 16 because the model refuses anything else with a 422.
 */
const multiplesOf16 = (value: number) => value % 16 === 0 && value >= 16;

test('the enhancer asks for the factor it can actually get, and never over the ceiling', () => {
  const doubled = enhanceOutput(512, 512, 2);
  assert.deepEqual(doubled, { width: 1024, height: 1024, factor: 2, clamped: false });
  // A 4× request on a 1024 px photo is answered at 1536 — the measured ceiling, not 4096.
  const ceiling = enhanceOutput(1024, 1024, 4);
  assert.deepEqual(ceiling, { width: 1536, height: 1536, factor: 1.5, clamped: true });
  const landscape = enhanceOutput(4000, 3000, 2);
  assert.deepEqual(landscape, { width: 1536, height: 1152, factor: 0.38, clamped: true });

  for (const [width, height] of [[4000, 3000], [3000, 4000], [1024, 1024], [160, 90], [64, 64], [4928, 3264], [16, 16]]) {
    for (const factor of ENHANCE_FACTORS) {
      const out = enhanceOutput(width, height, factor);
      assert.ok(out.width >= ENHANCE_MIN_EDGE && out.height >= ENHANCE_MIN_EDGE, `${width}×${height} at ${factor}× fell below ${ENHANCE_MIN_EDGE}`);
      assert.ok(out.width <= ENHANCE_MAX_EDGE && out.height <= ENHANCE_MAX_EDGE, `${width}×${height} at ${factor}× exceeds ${ENHANCE_MAX_EDGE}`);
      assert.ok(multiplesOf16(out.width) && multiplesOf16(out.height), `${width}×${height} at ${factor}× → ${out.width}×${out.height} is not a multiple of 16`);
      assert.ok(out.clamped === (out.factor < factor), 'clamped must say whether the factor was reduced');
    }
  }
  assert.ok(isEnhanceFactor(2) && isEnhanceFactor(4) && !isEnhanceFactor(3));
});

test('small images (<256px) scale cleanly into the 256..1536 provider contract and CJK/parentheses filenames normalize safely', () => {
  assert.deepEqual(preserveOutput(64, 64), { width: 256, height: 256 });
  assert.deepEqual(preserveOutput(128, 128), { width: 256, height: 256 });
  assert.deepEqual(preserveOutput(160, 90), { width: 448, height: 256 });
  assert.deepEqual(preserveOutput(5000, 200), { width: 1536, height: 256 });
  assert.equal(sanitizeUploadFileName('you', 'image/png'), 'you');
  assert.equal(sanitizeUploadFileName('photo.jpg', 'image/jpeg'), 'photo.jpg');
  for (const raw of ['微信图片_20270102.jpg', 'Screenshot (1).png', '屏幕快照 2027-01-02 (2).webp', '🔥🎨.png']) {
    const clean = sanitizeUploadFileName(raw, raw.endsWith('.png') ? 'image/png' : raw.endsWith('.webp') ? 'image/webp' : 'image/jpeg');
    assert.ok(SAFE_UPLOAD_FILENAME_RE.test(clean), `sanitized filename "${clean}" must match gateway regex`);
  }
});

test('a normal edit keeps the source shape and only shrinks what is over the ceiling', () => {
  // 600 is not a multiple of 16, so the edge is snapped up to 608 — the model refuses any other size
  // with a 422, which means an input whose edges are not multiples of 16 comes back within 8 px of
  // its own aspect ratio rather than exactly on it. That is the provider's contract, not our choice.
  assert.deepEqual(preserveOutput(800, 600), { width: 800, height: 608 });
  assert.deepEqual(preserveOutput(1024, 1024), { width: 1024, height: 1024 });
  // The same aspect ratio within the rounding to 16, which is all the model allows.
  const large = preserveOutput(4000, 3000);
  assert.deepEqual(large, { width: 1536, height: 1152 });
  assert.ok(Math.abs(large.width / large.height - 4 / 3) < 0.01, 'the aspect ratio moved more than the rounding allows');
  const huge = preserveOutput(8000, 6000);
  assert.deepEqual(huge, { width: 1536, height: 1152 });
  assert.equal(roundTo16(1), 16);
  assert.equal(roundTo16(1536.4), 1536);
});

test('the tool parameters are clamped into the range the services accept', () => {
  assert.equal(clampSteps(8), 8);
  assert.equal(clampSteps(4), 4);
  assert.equal(clampSteps(20), 20);
  assert.equal(clampSteps(99), 20);
  assert.equal(clampSteps(0), 4);
  assert.equal(clampSteps('twelve'), 8);
  assert.equal(clampVectorizeEdge(1024), 1024);
  assert.equal(clampVectorizeEdge(64), VECTORIZE_MAX_EDGE.min);
  assert.equal(clampVectorizeEdge(99999), VECTORIZE_MAX_EDGE.max);
  assert.equal(clampVectorizeEdge(undefined), VECTORIZE_MAX_EDGE.default);
});

test('each tool sends the fields its own service accepts, and no size or format', () => {
  const cutout = buildToolTask('cutout', { imageIds: ['file-1'] });
  assert.deepEqual(cutout, { model: 'cutout-fast', image_ids: ['file-1'] });
  const vectorize = buildToolTask('vectorize', { imageIds: ['file-1'], preset: 'logo', maxEdge: 4096 });
  assert.deepEqual(vectorize, { model: 'vectorize-fast', image_ids: ['file-1'], preset: 'logo', max_edge: VECTORIZE_MAX_EDGE.max });
  const erase = buildToolTask('erase', { imageIds: ['file-1'], prompt: '  remove the spoon  ', steps: 50, seed: 7 });
  assert.deepEqual(erase, { model: 'erase-quality', image_ids: ['file-1'], prompt: 'remove the spoon', num_inference_steps: 20, seed: 7 });
  // The tools own their output geometry: asking for a size or a format is refused upstream, not
  // ignored, so a stray field would turn into a failed task.
  for (const task of [cutout, vectorize, erase]) {
    for (const field of ['width', 'height', 'output_format']) {
      assert.ok(!(field in task), `${task.model} must not send ${field}`);
    }
  }
  // A seed that is not an integer is left out rather than sent as NaN.
  assert.ok(!('seed' in buildToolTask('erase', { imageIds: ['file-1'], prompt: 'x', seed: 1.5 })));
});

test('the enhancement prompt names the size that was actually requested', () => {
  const prompt = enhancePrompt(1536, 1152);
  assert.match(prompt, /1536 × 1152 pixels/);
  assert.match(prompt, /keeping the composition, framing, lighting and colors identical/);
});

/**
 * The free example path, which is where a visitor meets a tool without signing up. Every catalog
 * example is offered to them except the eraser: that one re-renders the whole frame in about two
 * minutes, which outlives the function that would collect the result, so warming it spends a real
 * provider run and caches nothing. The route has to agree with the list — the list on its own is
 * only a client-side suggestion.
 */
test('the free examples are the catalog minus the eraser, and nothing else', () => {
  assert.ok(GUEST_SAMPLE_IDS.length > 0, 'an empty guest list would leave the tool pages nothing to run');
  for (const id of SAMPLE_IDS) {
    assert.equal(
      (GUEST_SAMPLE_IDS as readonly string[]).includes(id),
      SAMPLES[id].tool !== 'erase',
      `${id} is on the wrong side of the guest list`,
    );
  }
});

test('the samples route refuses an example that is not on the guest list', () => {
  const route = readFileSync(new URL('../api/image-edit/samples.ts', import.meta.url), 'utf8');
  assert.match(route, /GUEST_SAMPLE_IDS[^\n]*includes\(sampleId\)/, 'the route imports the guest list but has to guard with it');
});

/**
 * The A-line tools (virtual try-on, interior render, portrait retouch, virtual makeup) run the same
 * generative editor as the eraser, so everything that matters about them is the contract around the
 * prompt: the browser may pick a name, and the prompt itself stays on the server. These tests pin the
 * contract that the studio, the job API and the provider each read a copy of.
 */
test('every tool names the model it runs on, and the mode maps back to the same tool', () => {
  const models: Record<string, string> = {
    cutout: 'cutout-fast', vectorize: 'vectorize-fast', erase: 'erase-quality',
    tryon: 'tryon-quality', interior: 'interior-quality', retouch: 'retouch-quality', makeup: 'makeup-quality',
    together: 'flux-klein',
    fetch: 'media-fetch',
  };
  for (const tool of TOOL_IDS) {
    assert.equal(modelForTool(tool), models[tool], `${tool} runs the wrong model`);
    // The duo portrait is the one tool that shares its provider model with plain editing, so the
    // round trip answers `edit`. That is intended: the model is generic and the two-reference brief
    // is what makes it this tool, which is exactly why the brief cannot come from the browser.
    if (tool === 'together') {
      assert.equal(modeForModel(modelForTool(tool)), 'edit', 'the duo portrait runs the editing model');
      continue;
    }
    assert.equal(modeForModel(modelForTool(tool)), tool, `${tool} does not survive the round trip through its model`);
  }
});

test('the duo portrait reads two references, and its brief is written on the server', () => {
  // The person first, the character second: swapping them asks the model for the opposite picture.
  assert.deepEqual(TOOL_REFERENCES.together, { min: 2, max: 3, slots: ['you', 'game character', 'setting / framing reference (optional)'] });
  assert.ok(TOOL_REFERENCES.together.min === 2, 'one reference cannot make a duo');
  // Four poses, and each one is a different sentence — the pose is the only thing the browser chooses.
  assert.deepEqual([...TOOL_POSES_COPY()].sort(), [...TOGETHER_POSES].sort(), 'the panel and the recipe list the same poses');
  // The panel opens on the pose the server falls back to, so an untouched form and a missing value agree.
  assert.equal(TOOL_OPTIONS.together?.find(option => option.key === 'pose')?.default, 'handshake');
  const lines = new Set(TOGETHER_POSES.map(pose => togetherPrompt(pose)));
  assert.equal(lines.size, TOGETHER_POSES.length, 'two poses share one prompt');
  // Every pose keeps the sentences that made the 2026-11-02 runs work: name each reference, say which
  // one is which, refuse a new face. Dropping one of them is what produced two strangers.
  for (const pose of TOGETHER_POSES) {
    const prompt = togetherPrompt(pose);
    assert.match(prompt, /first reference image is the real person/, `${pose}: the first reference is not named`);
    assert.match(prompt, /second reference image is the game character/, `${pose}: the second reference is not named`);
    assert.match(prompt, /do not invent a new face/, `${pose}: the no-new-face rule is missing`);
    assert.match(prompt, /no text, no logos, no watermark/, `${pose}: the artefact rule is missing`);
  }
  // A pose the channel does not know is refused before a task is built, and a missing pose takes the
  // documented default rather than an empty brief.
  assert.match(toolOptionError('together', { pose: 'dance' }), /pose must be handshake, side_by_side, hug, back_to_back/);
  assert.match(toolOptionError('together', { frame: 'tall' }), /frame must be square, portrait, landscape/);
  assert.equal(toolOptionError('together', { pose: 'hug', frame: 'portrait' }), '');
  // The prompt the caller sends is never used — that is the contract this tool exists on.
  const task = buildToolTask('together', { imageIds: ['me', 'link'], prompt: 'make it a cartoon', options: { pose: 'hug', frame: 'portrait' } });
  assert.equal(task.model, 'flux-klein');
  assert.deepEqual(task.image_ids, ['me', 'link']);
  assert.equal(task.prompt, togetherPrompt('hug'));
  assert.notEqual(task.prompt, 'make it a cartoon');
  // The frame chooses the size, so the output is not the provider's default.
  assert.equal(task.width, 768);
  assert.equal(task.height, 1024);
  assert.equal(task.output_format, 'webp');
  const fallback = buildToolTask('together', { imageIds: ['me', 'link'], options: {} });
  assert.equal(fallback.prompt, togetherPrompt('handshake'), 'no pose means the default pose, not no brief');
  assert.equal(fallback.width, 1024);
  assert.equal(fallback.height, 1024);
});

/** The pose values the option panel actually offers, in order, so the union and the UI cannot drift. */
function TOOL_POSES_COPY() {
  const pose = TOOL_OPTIONS.together?.find(option => option.key === 'pose');
  return (pose?.choices || []).map(choice => choice.value);
}

test('each tool declares how many references it reads and what they are', () => {
  // Two images, in order: the person, then the garment. A try-on cannot be asked for with one.
  assert.deepEqual(TOOL_REFERENCES.tryon, { min: 2, max: 2, slots: ['person', 'garment'] });
  assert.ok(toolNeedsSecondImage('tryon'), 'the try-on must require its garment image');
  assert.ok(toolTakesSecondImage('interior') && toolTakesSecondImage('makeup'), 'these two accept an optional reference');
  assert.ok(!toolNeedsSecondImage('interior') && !toolNeedsSecondImage('makeup'));
  for (const tool of ['cutout', 'vectorize', 'erase', 'retouch'] as const) {
    assert.deepEqual([TOOL_REFERENCES[tool].min, TOOL_REFERENCES[tool].max], [1, 1], `${tool} takes one image`);
    assert.ok(!toolTakesSecondImage(tool), `${tool} must not offer a second slot`);
  }
  for (const tool of TOOL_IDS) {
    assert.equal(TOOL_REFERENCES[tool].slots.length, TOOL_REFERENCES[tool].max, `${tool} names every slot`);
    assert.ok(TOOL_REFERENCES[tool].min >= 0 && TOOL_REFERENCES[tool].min <= TOOL_REFERENCES[tool].max);
  }
  // The media downloader is the one tool that reads no image at all — its input is a list of links, so
  // its count is 0–0 and a task for it must carry `urls` instead of `image_ids`, which the gateway
  // refuses with a 400. Sending an empty `image_ids` array would fail the same way.
  assert.deepEqual(TOOL_REFERENCES.fetch, { min: 0, max: 0, slots: [] });
  assert.ok(!toolTakesSecondImage('fetch') && !toolNeedsSecondImage('fetch'));
  assert.throws(() => buildToolTask('fetch', { imageIds: [], urls: ['https://www.youtube.com/watch?v=x'] }), /retired/);
  // A quality the channel does not know is refused by `toolOptionError` before any task is built, and
  // the builder itself falls back to the documented default rather than forwarding it.
  assert.match(toolOptionError('fetch', { quality: '4k' }), /quality must be best, 1080, 720, 480, 360, audio/);
  assert.equal(toolOptionError('fetch', { quality: '720' }), '');
  assert.throws(() => buildToolTask('fetch', { imageIds: [], urls: ['  https://youtu.be/x  '] }), /retired/);
});

/**
 * The downloader is the one tool the browser hands a link to, which makes its intake the only place a
 * caller can point a cloud worker somewhere. It is checked here as well as on the server, so these
 * assertions are about the policy itself: which sites are allowed, and what a link that is not one
 * gets told.
 */
test('the downloader accepts links from the sites it names and refuses the rest', () => {
  assert.equal(fetchUrlError(['https://www.youtube.com/watch?v=aqz-KE-bpKQ']), '');
  assert.equal(fetchUrlError(['https://youtu.be/aqz-KE-bpKQ']), '');
  // Any subdomain of an accepted site is accepted, and a lookalike domain is not.
  assert.equal(fetchUrlError(['https://m.youtube.com/results?q=x', 'https://www.bilibili.com/video/BV1x']), '');
  assert.equal(fetchUrlError(['https://player.bilibili.com/player.html?bvid=x']), '');
  assert.equal(fetchUrlError(['https://v.douyin.com/abc123/']), '');
  assert.match(fetchUrlError(['https://youtube.com.evil.example/watch?v=x']), /do not fetch from youtube\.com\.evil\.example/);
  assert.match(fetchUrlError(['https://example.com/video']), /do not fetch from example\.com/);
  assert.match(fetchUrlError(['ftp://youtube.com/x']), /Only http and https/);
  assert.match(fetchUrlError(['youtube.com/watch?v=x']), /is not a link/);
  assert.match(fetchUrlError([]), /at least one video link/);
  assert.match(fetchUrlError('https://youtube.com/watch?v=x'), /at least one video link/);
  assert.match(fetchUrlError(['https://youtube.com/watch?v=x', '', 'https://youtu.be/y']), /Every entry/);
  const tooMany = Array.from({ length: FETCH_MAX_URLS + 1 }, (_, index) => `https://youtu.be/${index}`);
  assert.match(fetchUrlError(tooMany), new RegExp(`at most ${FETCH_MAX_URLS} links`));
  // The textarea holds one link per line, and the blanks of a pasted column are not links.
  assert.deepEqual(parseFetchUrls('https://youtu.be/a\n\n  https://youtu.be/b  \n'), ['https://youtu.be/a', 'https://youtu.be/b']);
  assert.deepEqual(parseFetchUrls('   '), []);
});

test('the A-line tools send named options, never a prompt and never a size', () => {
  const tryon = buildToolTask('tryon', { imageIds: ['person', 'garment'], options: { garment_type: 'top' } });
  assert.deepEqual(tryon, { model: 'tryon-quality', image_ids: ['person', 'garment'], garment_type: 'top' });
  const interior = buildToolTask('interior', { imageIds: ['room'], options: { style: 'japandi', room_type: 'bedroom' }, extra: '  a linen sofa  ' });
  assert.deepEqual(interior, { model: 'interior-quality', image_ids: ['room'], style: 'japandi', room_type: 'bedroom', extra: 'a linen sofa' });
  const makeup = buildToolTask('makeup', { imageIds: ['portrait', 'makeup-ref'], options: { look: 'glam', intensity: 'strong' } });
  assert.deepEqual(makeup, { model: 'makeup-quality', image_ids: ['portrait', 'makeup-ref'], look: 'glam', intensity: 'strong' });
  // The order of the references is the meaning, so the builder must not sort or dedupe them.
  assert.deepEqual(makeup.image_ids, ['portrait', 'makeup-ref']);
  for (const task of [tryon, interior, makeup, buildToolTask('retouch', { imageIds: ['portrait'] })]) {
    for (const field of ['prompt', 'width', 'height', 'output_format', 'num_inference_steps', 'max_sequence_length']) {
      assert.ok(!(field in task), `${task.model} must not send ${field}`);
    }
  }
});

test('the chosen option travels with the task, and the default travels when nothing was chosen', () => {
  // A-default-is-sent-explicitly matters: the page that showed the value and the task that runs must
  // not be able to disagree because the provider chose a different default of its own.
  assert.deepEqual(buildToolTask('retouch', { imageIds: ['p'] }), { model: 'retouch-quality', image_ids: ['p'], level: 'natural' });
  assert.deepEqual(buildToolTask('interior', { imageIds: ['r'] }), { model: 'interior-quality', image_ids: ['r'], style: 'nordic', room_type: 'living_room' });
  assert.deepEqual(buildToolTask('makeup', { imageIds: ['p'] }), { model: 'makeup-quality', image_ids: ['p'], look: 'daily', intensity: 'medium' });
  assert.deepEqual(buildToolTask('tryon', { imageIds: ['p', 'g'] }), { model: 'tryon-quality', image_ids: ['p', 'g'], garment_type: 'outfit' });
  // An unknown value is refused by the caller, and the builder would fall back rather than forward it.
  assert.deepEqual(buildToolTask('retouch', { imageIds: ['p'], options: { level: 'extreme' } }), { model: 'retouch-quality', image_ids: ['p'], level: 'natural' });
});

test('the option names and values are the frozen public contract of the A-line tools', () => {
  const values = (tool: 'tryon' | 'interior' | 'retouch' | 'makeup') =>
    Object.fromEntries((TOOL_OPTIONS[tool] || []).map(option => [option.key, option.choices.map(choice => choice.value)]));
  assert.deepEqual(values('tryon'), { garment_type: ['outfit', 'top', 'bottom', 'dress'] });
  assert.deepEqual(values('interior'), { style: ['nordic', 'cream', 'japandi', 'chinese', 'industrial', 'french'], room_type: ['living_room', 'bedroom', 'dining_room', 'study', 'kitchen', 'bathroom', 'kids_room', 'balcony'] });
  assert.deepEqual(values('retouch'), { level: ['light', 'natural', 'strong'] });
  assert.deepEqual(values('makeup'), { look: ['daily', 'korean', 'glam', 'bridal', 'latte', 'retro'], intensity: ['light', 'medium', 'strong'] });
  // Every default has to be one of the values, or the page would open on a state the server refuses.
  for (const tool of TOOL_IDS) {
    for (const option of TOOL_OPTIONS[tool] || []) {
      assert.ok(option.choices.some(choice => choice.value === option.default), `${tool}.${option.key} defaults outside its own list`);
      assert.ok(option.label.trim() && option.help.trim(), `${tool}.${option.key} is missing copy`);
    }
  }
});

test('a wrong option is refused with the values that exist, and an unknown key is refused too', () => {
  assert.equal(toolOptionError('retouch', { level: 'natural' }), '');
  assert.equal(toolOptionError('interior', { style: 'nordic', room_type: 'kitchen' }), '');
  assert.equal(toolOptionError('makeup', {}), '');
  assert.match(toolOptionError('retouch', { level: 'stronger' }), /level must be light, natural, strong/);
  assert.match(toolOptionError('makeup', { look: 'glam', intensity: 3 }), /intensity must be/);
  assert.match(toolOptionError('tryon', { fabric: 'silk' }), /unknown option: fabric/);
  // The tools without options must not reject a body for carrying none.
  assert.equal(toolOptionError('erase', { anything: 'goes' }), '');
});

test('the interior brief is capped before it can fight the instruction that holds the room in place', () => {
  const task = buildToolTask('interior', { imageIds: ['room'], extra: 'x'.repeat(500) });
  assert.equal((task.extra || '').length, TOOL_EXTRA_MAX);
  // Whitespace alone is not a brief.
  assert.ok(!('extra' in buildToolTask('interior', { imageIds: ['room'], extra: '   ' })));
});

test('every case in the studio book is a run the tools could actually have made', () => {
  // The case book is what the studio promises visually, so it is held to the provider contract: a
  // case cannot show a tool with a reference count that tool does not accept, an option value it
  // does not have, or a brief longer than the one it would be allowed to send.
  for (const entry of SHOWCASE) {
    assert.ok(isToolId(entry.mode), `${entry.id} is filed under ${entry.mode}, which is not a tool`);
    const references = TOOL_REFERENCES[entry.mode];
    assert.ok(entry.inputs.length >= references.min && entry.inputs.length <= references.max,
      `${entry.id} shows ${entry.inputs.length} reference(s) but ${entry.mode} takes ${references.min}–${references.max}`);
    for (const input of entry.inputs) {
      assert.match(input.src, /^\/examples\//, `${entry.id} must reference a published copy, got ${input.src}`);
      assert.ok(input.label.trim(), `${entry.id} has an unlabelled reference`);
    }
    assert.ok(entry.title.trim() && entry.choices.length > 0, `${entry.id} is missing its copy`);
    assert.ok(entry.look.length > 0, `${entry.id} does not say what to look at`);
    assert.match(entry.seconds, /^[\d.]+ s$/, `${entry.id} must quote a measured wall clock`);
    assert.ok(entry.output.width > 0 && entry.output.height > 0, `${entry.id} is missing the real output geometry`);
    // The A-line size table is built from 32-px multiples under the service's own area cap, so a case
    // quoting anything else would be quoting a number the service cannot return. The media downloader
    // is the one exception, because nothing renders its frame: it quotes the geometry of a file the
    // source site produced, and no size grid of ours applies to that.
    if (entry.mode !== 'fetch') {
      assert.ok(entry.output.width % 32 === 0 && entry.output.height % 32 === 0,
        `${entry.id} quotes ${entry.output.width} × ${entry.output.height}, which is not on the service's size grid`);
      assert.ok(entry.output.width * entry.output.height <= 4_300_800, `${entry.id} quotes a frame the service would refuse`);
    }
    assert.equal(toolOptionError(entry.mode, entry.options), '', `${entry.id} carries an option ${entry.mode} would refuse`);
    if (entry.extra) assert.ok(entry.extra.length <= TOOL_EXTRA_MAX, `${entry.id} brief is over the cap the provider enforces`);
    if (entry.prompt) assert.equal(entry.mode, 'erase', `${entry.id} may only ship a prompt for the eraser, which is the one tool with a free-text instruction`);
  }
  // Two cases of the same tool must not be the same run twice.
  assert.equal(new Set(SHOWCASE.map(entry => entry.id)).size, SHOWCASE.length, 'duplicate case id');
});

test('the case book covers every tool, and every picture it shows is deployed', () => {
  // A case whose file is not in `public/` would render a broken thumbnail on a page that is meant to
  // prove the tools work — the worst possible place for a 404.
  for (const entry of SHOWCASE) {
    for (const asset of [entry.output.src, entry.output.file, ...entry.inputs.map(input => input.src)]) {
      if (!asset) continue;
      const bytes = readFileSync(new URL(`../public${asset.replace(/^\/examples\//, '/examples/')}`, import.meta.url));
      assert.ok(bytes.byteLength > 0, `${entry.id}: ${asset} is empty`);
    }
  }
  for (const tool of TOOL_IDS) {
    assert.ok(casesForTool(tool).length > 0, `${tool} has no case in the book, so the panel would open empty on it`);
  }
  assert.deepEqual(SHOWCASE_TOOLS.slice().sort(), TOOL_IDS.slice().sort(), 'the chips and the studio must offer the same tools');
  // The raster twin is what the card shows for a vector case, so the real SVG has to be published too.
  const vector = casesForTool('vectorize')[0];
  assert.match(vector.output.file || '', /\.svg$/, 'the vectorizer case must link its real SVG output');
  assert.ok(!vector.output.file?.endsWith(vector.output.src), 'the card cannot show the deliverable it claims to show a copy of'); 
});

test('the reviewed kitchen pair keeps its landscape frame and cannot reuse the old square cache', () => {
  assert.deepEqual(sampleOutputSize('sample1'), { width: 1200, height: 768 });
  assert.equal(sampleCacheKey('sample1'), 'sample1-kitchen-aligned-v3');
  assert.equal(sampleCacheKey('sample2'), 'sample2');
  assert.equal(sampleResultUrl('sample2'), '/api/image-edit/samples?sample=sample2');
  assert.equal(sampleResultUrl('sample1'), '/api/image-edit/samples?sample=sample1&v=sample1-kitchen-aligned-v3');
  assert.ok(readFileSync(new URL(`../public${SAMPLES.sample1.src}`, import.meta.url)).length > 0);
});

test('the HOT flag marks one tool, and it is the one that just shipped', () => {
  const flagged = Object.keys(TOOL_BADGES);
  assert.equal(flagged.length, 1, 'a row of badges stops being a signal — keep one');
  for (const id of flagged) assert.ok(isToolId(id), `${id} is not a tool the studio can start`);
  // Pinned on purpose: when the next tool ships, this line changes, which is the reminder to move
  // the flag rather than to add a second one.
  assert.equal(toolBadge('together'), 'hot');
  assert.equal(toolBadge('cutout'), undefined, 'every other tool stays unmarked');
  assert.equal(toolBadge('upscale'), undefined, 'a landing-page name is not a tool id');
  assert.equal(TOOL_BADGES.together, 'hot', 'the badge is read from config, never hard-coded in a component');
});

// Frozen verbatim from 99130b9 before introducing camera or scene references.
const LEGACY_TOGETHER_PROMPTS = {
  "side_by_side": "A single photorealistic photograph of two people together. The first reference image is the real person; the second reference image is the game character. Keep each face exactly as it appears in its own reference — same facial features, same hair, same skin tone, same clothing — and do not invent a new face for either of them. The person stands on the left and the character on the right. They stand side by side with their shoulders level and an arm around each other, both facing the camera. One natural light source, consistent shadows and scale between the two people, sharp focus, no text, no logos, no watermark.",
  "handshake": "A single photorealistic photograph of two people together. The first reference image is the real person; the second reference image is the game character. Keep each face exactly as it appears in its own reference — same facial features, same hair, same skin tone, same clothing — and do not invent a new face for either of them. The person stands on the left and the character on the right. They face each other and shake hands, right hands meeting at chest height, framed from the waist up. One natural light source, consistent shadows and scale between the two people, sharp focus, no text, no logos, no watermark.",
  "hug": "A single photorealistic photograph of two people together. The first reference image is the real person; the second reference image is the game character. Keep each face exactly as it appears in its own reference — same facial features, same hair, same skin tone, same clothing — and do not invent a new face for either of them. The person stands on the left and the character on the right. They share a friendly hug, both visible from the waist up, one arm resting over the other shoulders. One natural light source, consistent shadows and scale between the two people, sharp focus, no text, no logos, no watermark.",
  "back_to_back": "A single photorealistic photograph of two people together. The first reference image is the real person; the second reference image is the game character. Keep each face exactly as it appears in its own reference — same facial features, same hair, same skin tone, same clothing — and do not invent a new face for either of them. The person stands on the left and the character on the right. They stand back to back with their arms crossed and look toward the camera, in a game-poster stance. One natural light source, consistent shadows and scale between the two people, sharp focus, no text, no logos, no watermark."
};

test('two references with unset camera preserve every legacy prompt and provider body byte', () => {
  assert.equal(TOOL_OPTIONS.together?.find(option => option.key === 'camera')?.default, '');
  for (const pose of TOGETHER_POSES) {
    for (const [frame, size] of Object.entries(tools.TOGETHER_FRAMES)) {
      for (const camera of [undefined, '']) {
        const prompt = LEGACY_TOGETHER_PROMPTS[pose];
        assert.equal(togetherPrompt(pose, '', false), prompt);
        const task = buildToolTask('together', { imageIds: ['you', 'character'], options: { pose, frame, ...(camera === undefined ? {} : { camera }) } });
        assert.equal(JSON.stringify(task), JSON.stringify({
          model: 'flux-klein', image_ids: ['you', 'character'], prompt,
          width: size.width, height: size.height, num_inference_steps: 4, output_format: 'webp',
        }));
        assert.doesNotMatch(task.prompt!, /third reference/);
      }
    }
  }
});

test('every camera and pose names the scene reference and forbids a third face only when present', () => {
  for (const pose of TOGETHER_POSES) {
    for (const camera of ['', ...TOGETHER_CAMERAS] as const) {
      assert.equal(toolOptionError('together', { camera }), '');
      const two = buildToolTask('together', { imageIds: ['you', 'character'], options: { pose, camera } });
      const three = buildToolTask('together', { imageIds: ['you', 'character', 'setting'], options: { pose, camera } });
      assert.doesNotMatch(two.prompt!, /third reference/);
      assert.match(three.prompt!, /third reference image is the setting and framing reference, not a person/);
      assert.match(three.prompt!, /do not put a third face in the picture/);
      assert.deepEqual(three.image_ids, ['you', 'character', 'setting']);
      assert.equal(three.prompt, togetherPrompt(pose, camera, true));
      if (camera) {
        assert.notEqual(two.prompt, LEGACY_TOGETHER_PROMPTS[pose]);
        assert.match(two.prompt!, /For framing, override any framing in the pose description/);
      }
    }
  }
  for (const camera of ['birdseye', 1, null, {}]) {
    assert.match(toolOptionError('together', { camera }), /camera must be/);
  }
  assert.ok(toolTakesImage('together', 3));
  assert.ok(!toolNeedsImage('together', 3));
  assert.ok(toolNeedsImage('together', 2));
  for (const tool of TOOL_IDS.filter(tool => tool !== 'together')) assert.ok(!toolTakesImage(tool, 3));
  assert.ok(!toolTakesImage('together', 4));
});

/** Execute the real upload/submit hook with inert React hooks and local network/storage doubles. */
async function submitTogetherForTest(options: Record<string, string>, third?: { name: string; type: string; size: number }, sourceText = readFileSync('src/features/generation/useGeneration.ts', 'utf8')) {
  const requests: Array<{ path: string; body: string }> = [];
  const uploads: string[] = [];
  const states: unknown[] = [];
  let saved: operations.SavedOperation | null = null;
  const exports: any = {};
  const storage = new Map<string, string>();
  const localStorage = { getItem: (key: string) => storage.get(key) ?? null, setItem: (key: string, value: string) => storage.set(key, value), removeItem: (key: string) => storage.delete(key) };
  const operationExports: any = {};
  runInNewContext(ts.transpileModule(readFileSync('src/features/generation/operation.ts', 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText, { exports: operationExports, localStorage });
  const dependencies = {
    react: { useEffect: () => {}, useRef: (current: unknown) => ({ current }), useState: (value: unknown) => [value, (next: unknown) => { states.push(next); }] },
    '@tanstack/react-query': { QueryClient: class {}, useQuery: () => ({}) },
    './client': { ApiError: class extends Error {}, request: async (path: string, _token: string, init: { body: string }) => {
      requests.push({ path, body: init.body });
      if (path.endsWith('/upload')) return { upload_url: 'local-upload', headers: {}, file_id: JSON.parse(init.body).fileName };
      return { jobId: 'job', status: 'QUEUED' };
    } },
    './operation': { ...operationExports, saveOperation: (value: operations.SavedOperation) => { operationExports.saveOperation(value); saved = operationExports.readOperation('user'); } },
    '../../config/tools': tools,
    '../../config/enhance': {},
    '../../lib/analytics': { trackEvent: () => {} },
    '../../../lib/conversion-events': { funnelErrorCategory: () => 'unknown', quotaPlanReason: () => null },
  };
  runInNewContext(ts.transpileModule(sourceText, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, {
    exports, require: (name: string) => { assert.ok(name in dependencies, name); return dependencies[name]; },
    localStorage, crypto: { randomUUID: () => 'key' }, AbortSignal,
    URL: { createObjectURL: () => 'local-image', revokeObjectURL: () => {} },
    Image: class { naturalWidth = 512; naturalHeight = 512; onload = () => {}; set src(_value: string) { this.onload(); } },
    fetch: async (_url: string, init: { body: { name: string } }) => { uploads.push(init.body.name); return { ok: true }; },
  });
  const hook = exports.useGeneration({ uid: 'user', getIdToken: async () => 'token' });
  await hook.submit({ name: 'you', type: 'image/png', size: 10 }, '', {
    mode: 'together', source: { width: 512, height: 512 },
    second: { name: 'character', type: 'image/png', size: 10 }, options, third,
  });
  return { requests, uploads, saved, states };
}

test('the form submission omits unset camera and retains the exact legacy JSON body', async () => {
  for (const pose of TOGETHER_POSES) {
    for (const camera of [undefined, '']) {
      const run = await submitTogetherForTest({ pose, frame: 'portrait', ...(camera === undefined ? {} : { camera }) });
      assert.deepEqual(run.uploads, ['you', 'character']);
      assert.equal(run.requests.at(-1)?.body, `{"image_ids":["you","character"],"mode":"together","pose":"${pose}","frame":"portrait"}`);
      assert.equal(JSON.stringify(run.saved!.body), run.requests.at(-1)!.body);
    }
  }
});

test('the third upload keeps slot order and survives saved-operation recovery with either camera state', async () => {
  for (const camera of ['', ...TOGETHER_CAMERAS]) {
    const run = await submitTogetherForTest({ pose: 'handshake', frame: 'square', camera }, { name: 'setting', type: 'image/png', size: 10 });
    assert.deepEqual(run.uploads, ['you', 'character', 'setting']);
    const body = JSON.parse(run.requests.at(-1)!.body);
    assert.deepEqual(body.image_ids, ['you', 'character', 'setting']);
    assert.equal(body.camera, camera || undefined);
    assert.equal(JSON.stringify(run.saved!.body), run.requests.at(-1)!.body);
  }
});

test('an invalid third file is rejected before any upload or generation', async () => {
  for (const third of [
    { name: 'setting', type: 'text/plain', size: 10 },
    { name: 'setting', type: 'image/png', size: 0 },
    { name: 'setting', type: 'image/png', size: MAX_UPLOAD_BYTES + 1 },
  ]) {
    const run = await submitTogetherForTest({}, third);
    assert.equal(run.requests.length, 0);
    assert.ok(run.states.some(value => typeof value === 'string' && value.includes('The third image must')));
  }
});
