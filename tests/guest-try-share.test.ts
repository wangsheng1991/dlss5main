import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import type { Firestore } from 'firebase-admin/firestore';
import { test } from './harness';
import {
  GUEST_MAX_INLINE_BYTES,
  GUEST_SUBMIT_LIMIT,
  GuestTryStore,
  isImage,
  isShareCode,
  shareCode,
} from '../server/guest-try-store';
import { GUEST_TRY_PAGE, GUEST_TRY_PRESETS, isGuestPresetId } from '../src/content/guestTry';
import { preserveOutput } from '../src/config/enhance';

const memoryDb = () => {
  const rows = new Map<string, Record<string, any>>();
  const db = {
    doc: (id: string) => ({
      id,
      get: async () => ({ exists: rows.has(id), data: () => rows.get(id) }),
      create: async (value: Record<string, any>) => {
        if (rows.has(id)) throw new Error('exists');
        rows.set(id, { ...value });
      },
      set: async (value: Record<string, any>) => rows.set(id, { ...rows.get(id), ...value }),
    }),
    runTransaction: async (fn: (tx: any) => Promise<any>) =>
      fn({
        get: async (ref: { id: string }) => ({ exists: rows.has(ref.id), data: () => rows.get(ref.id) }),
        getAll: async (...refs: Array<{ id: string }>) =>
          refs.map(ref => ({ exists: rows.has(ref.id), data: () => rows.get(ref.id) })),
        set: (ref: { id: string }, value: Record<string, any>) =>
          rows.set(ref.id, { ...rows.get(ref.id), ...value }),
      }),
  };
  return { db: db as unknown as Firestore, rows };
};

test('guest share codes are 22-char base32 random and non-enumerable', () => {
  const codes = new Set(Array.from({ length: 100 }, shareCode));
  assert.equal(codes.size, 100);
  for (const code of codes) {
    assert.equal(code.length, 22);
    assert.equal(isShareCode(code), true);
  }
  assert.equal(isShareCode('123'), false);
  assert.equal(isShareCode('INVALID_LOWERCASE_CODE'), false);
});

test('guest rate limit rejects a second successful generation on the same day', async () => {
  const { db } = memoryDb();
  const store = new GuestTryStore(db);
  const first = await store.create('visitor', 'cinematic', 'file1');
  await store.success(first, { data: 'iVBORw0KGgo=', contentType: 'image/png' });
  const second = await store.create('visitor', 'cinematic', 'file2');
  await assert.rejects(
    () => store.success(second, { data: 'iVBORw0KGgo=', contentType: 'image/png' }),
    { code: 'guest_success_limit' },
  );
});

test('guest reserve refuses submission after one success, after submit cap, and after global cap', async () => {
  const { db } = memoryDb();
  const store = new GuestTryStore(db);
  const first = await store.create('done-visitor', 'neon', 'file1');
  await store.success(first, { data: 'iVBORw0KGgo=', contentType: 'image/png' });
  await assert.rejects(() => store.reserve('done-visitor'), { code: 'guest_success_limit' });

  for (let i = 0; i < GUEST_SUBMIT_LIMIT; i += 1) {
    await store.reserve('retry-visitor');
  }
  await assert.rejects(() => store.reserve('retry-visitor'), { code: 'guest_submit_limit' });

  const prevLimit = process.env.GUEST_TRY_GLOBAL_DAILY_LIMIT;
  process.env.GUEST_TRY_GLOBAL_DAILY_LIMIT = '1';
  try {
    await assert.rejects(() => store.reserve('fresh-visitor'), { code: 'guest_global_limit' });
  } finally {
    if (prevLimit === undefined) delete process.env.GUEST_TRY_GLOBAL_DAILY_LIMIT;
    else process.env.GUEST_TRY_GLOBAL_DAILY_LIMIT = prevLimit;
  }
});

test('guest result ownership refuses another visitor with 403 and honors signed-in creator uid', async () => {
  const { db } = memoryDb();
  const store = new GuestTryStore(db);
  const code = await store.create('ip-one', 'neon', 'file', 'uid-owner');
  await assert.rejects(() => store.readOwned(code, 'ip-two'), { status: 403 });
  await assert.rejects(() => store.readOwned(code, 'ip-two', 'uid-other'), { status: 403 });
  const owned = await store.readOwned(code, 'ip-two', 'uid-owner');
  assert.equal(owned.code, code);
});

test('deleted guest share is no longer publicly readable and clears stored bytes', async () => {
  const { db, rows } = memoryDb();
  const store = new GuestTryStore(db);
  const code = await store.create('one', 'neon', 'file');
  await store.success(code, { data: 'iVBORw0KGgo=', contentType: 'image/png' });
  assert.ok(await store.readPublic(code));
  await store.remove(code, 'one');
  assert.equal(await store.readPublic(code), null);
  assert.equal(rows.get(`guest_try_results/${code}`)?.result, null);
  await assert.rejects(() => store.readOwned(code, 'one'), { status: 404 });
});

test('large guest result can succeed metadata-only without exceeding inline Firestore cap', async () => {
  const { db } = memoryDb();
  const store = new GuestTryStore(db);
  assert.ok(GUEST_MAX_INLINE_BYTES <= 700 * 1024);
  const code = await store.create('large-visitor', 'concept', 'file');
  await store.success(code, { contentType: 'image/webp', inline: false });
  const pub = await store.readPublic(code);
  assert.ok(pub);
  assert.equal(pub.inline, false);
  assert.equal(pub.result, undefined);
  assert.equal(pub.resultContentType, 'image/webp');
});

test('public image check rejects HTML and non-WebP RIFF while accepting JPEG, PNG and WebP', () => {
  assert.equal(isImage('image/png', Buffer.from('<html>no</html>')), false);
  assert.equal(isImage('image/webp', Buffer.from('RIFF1234WAVEfmt ')), false);
  assert.equal(isImage('text/plain', Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d])), false);
  assert.equal(isImage('image/jpeg', Buffer.from([0xff, 0xd8, 0xff, 0xe0])), true);
  assert.equal(isImage('image/png', Buffer.from([0x89, 0x50, 0x4e, 0x47])), true);
  assert.equal(isImage('image/webp', Buffer.from('RIFF\x00\x00\x00\x00WEBP')), true);
});

test('guest try preserves non-square aspect ratio and guards share deletion against GET', async () => {
  const wide = preserveOutput(1920, 1080);
  assert.equal(wide.width, 1536);
  assert.equal(wide.height, 864);
  assert.equal(GUEST_TRY_PRESETS.length, 3);
  assert.equal(isGuestPresetId('cinematic'), true);
  assert.equal(isGuestPresetId('unknown'), false);
  assert.equal(GUEST_TRY_PAGE.path, '/try');

  const source = await readFile('api/_try/handler.ts', 'utf8');
  assert.match(source, /route === 'share'[\s\S]*req\.method !== 'DELETE' && req\.method !== 'POST'/);
  const vercel = JSON.parse(await readFile('vercel.json', 'utf8'));
  const hasShareNoindex = vercel.headers.some(
    (entry: any) =>
      entry.source === '/s/(.*)'
      && entry.headers?.some((h: any) => h.key === 'X-Robots-Tag' && /noindex/.test(h.value)),
  );
  assert.equal(hasShareNoindex, true);
  const hasTryRewrite = vercel.rewrites.some((r: any) => r.source === '/try' && r.destination === '/try/index.html');
  const hasShareRewrite = vercel.rewrites.some((r: any) => r.source === '/s/:code' && r.destination === '/index.html');
  assert.equal(hasTryRewrite, true);
  assert.equal(hasShareRewrite, true);
});

test('studio request dispatch preserves IncomingMessage prototype headers and method for guest_route', async () => {
  const { default: studioRequest } = await import('../api/studio/request');
  const proto = {
    get method() { return 'GET'; },
    get headers() { return { 'x-forwarded-for': '203.0.113.7' }; },
  };
  const req = Object.create(proto);
  req.query = { guest_route: 'share', code: '0123456789ABCDEFGHJKMN' };
  let statusCode = 0;
  let jsonBody: unknown = null;
  const res = {
    status(code: number) {
      statusCode = code;
      return this;
    },
    json(body: unknown) {
      jsonBody = body;
      return this;
    },
    end() {
      return this;
    },
    setHeader() {},
  };
  await studioRequest(req, res as any);
  assert.equal(statusCode, 405);
  assert.deepEqual(jsonBody, { error: 'Method not allowed' });
});
