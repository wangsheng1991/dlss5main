import { createHmac, randomBytes } from 'node:crypto';
import type { Firestore } from 'firebase-admin/firestore';

export const GUEST_SUBMIT_LIMIT = 3;
export const GUEST_SUCCESS_LIMIT = 1;
export const DEFAULT_GUEST_GLOBAL_DAILY_LIMIT = 200;
/** Keep inline Firestore documents safely below the 1 MiB ceiling (base64 expands by ~4/3). */
export const GUEST_MAX_INLINE_BYTES = 650 * 1024;
export const SHARE_CODE_LENGTH = 22;

const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const day = () => new Date().toISOString().slice(0, 10);

const hashSecret = () =>
  process.env.GUEST_HASH_SECRET
  || process.env.MAILOPS_WEBHOOK_SECRET
  || process.env.ALPHANET_API_KEY
  || 'dlss5-guest-hash-fallback-v1';

export const guestFingerprint = (ip: string) =>
  createHmac('sha256', hashSecret()).update(ip || 'missing-ip').digest('hex');

export const shareCode = () =>
  Array.from(randomBytes(SHARE_CODE_LENGTH), byte => ALPHABET[byte & 31]).join('');

export const isShareCode = (value: string) => /^[0-9ABCDEFGHJKMNPQRSTVWXYZ]{22}$/.test(value);

export type GuestRecord = {
  code: string;
  fingerprint: string;
  ownerUid?: string;
  preset: string;
  status: string;
  uploadId?: string;
  providerTaskId?: string;
  result?: { data: string; contentType: string } | null;
  resultContentType?: string;
  inline?: boolean;
  createdAt?: number;
  completedAt?: number;
  deleted?: boolean;
  public?: boolean;
};

export type GuestSuccessPayload = {
  data?: string;
  contentType: string;
  inline?: boolean;
};

export class GuestTryStore {
  constructor(readonly db: Firestore) {}

  private usage(fp: string) {
    return this.db.doc(`guest_try_usage/${day()}-${fp}`);
  }

  private global() {
    return this.db.doc(`guest_try_global/${day()}`);
  }

  ref(code: string) {
    return this.db.doc(`guest_try_results/${code}`);
  }

  async reserve(fp: string) {
    const max = Number(process.env.GUEST_TRY_GLOBAL_DAILY_LIMIT || DEFAULT_GUEST_GLOBAL_DAILY_LIMIT);
    return this.db.runTransaction(async tx => {
      const [own, all] = await tx.getAll(this.usage(fp), this.global());
      const usage = own.data() || {};
      const global = all.data() || {};
      if (Number(usage.successes || 0) >= GUEST_SUCCESS_LIMIT) {
        throw Object.assign(
          new Error('You have already completed today’s free guest try. Sign in for more runs.'),
          { status: 429, code: 'guest_success_limit' },
        );
      }
      if (Number(usage.submits || 0) >= GUEST_SUBMIT_LIMIT) {
        throw Object.assign(
          new Error('You have reached today’s guest submission limit.'),
          { status: 429, code: 'guest_submit_limit' },
        );
      }
      if (Number(global.successes || 0) >= max) {
        throw Object.assign(
          new Error('Today’s guest capacity is full. Please try again tomorrow or sign in.'),
          { status: 429, code: 'guest_global_limit' },
        );
      }
      tx.set(
        this.usage(fp),
        { fingerprint: fp, day: day(), submits: Number(usage.submits || 0) + 1 },
        { merge: true },
      );
    });
  }

  async create(fp: string, preset: string, uploadId: string, ownerUid?: string) {
    const code = shareCode();
    await this.ref(code).create({
      code,
      fingerprint: fp,
      ...(ownerUid ? { ownerUid } : {}),
      preset,
      uploadId,
      status: 'QUEUED',
      createdAt: Date.now(),
      public: false,
      deleted: false,
    });
    return code;
  }

  async success(code: string, payload: GuestSuccessPayload) {
    await this.db.runTransaction(async tx => {
      const ref = this.ref(code);
      const snap = await tx.get(ref);
      const record = (snap.data() || {}) as Partial<GuestRecord>;
      if (!snap.exists || record.deleted) {
        throw Object.assign(new Error('Result not found'), { status: 404 });
      }
      // Idempotent if a concurrent poll already marked this job succeeded.
      if (record.status === 'SUCCEEDED') return;
      const fp = String(record.fingerprint || '');
      const [usage, global] = await tx.getAll(this.usage(fp), this.global());
      const used = usage.data() || {};
      if (Number(used.successes || 0) >= GUEST_SUCCESS_LIMIT) {
        throw Object.assign(
          new Error('You have already completed today’s free guest try.'),
          { status: 429, code: 'guest_success_limit' },
        );
      }
      const inline = payload.inline ?? Boolean(payload.data);
      tx.set(
        ref,
        {
          status: 'SUCCEEDED',
          public: true,
          inline,
          resultContentType: payload.contentType,
          ...(payload.data ? { result: { data: payload.data, contentType: payload.contentType } } : {}),
          completedAt: Date.now(),
        },
        { merge: true },
      );
      tx.set(this.usage(fp), { successes: Number(used.successes || 0) + 1 }, { merge: true });
      tx.set(
        this.global(),
        { day: day(), successes: Number(global.data()?.successes || 0) + 1 },
        { merge: true },
      );
    });
  }

  async readOwned(code: string, fp: string, uid?: string): Promise<GuestRecord> {
    const snap = await this.ref(code).get();
    const data = snap.data() as GuestRecord | undefined;
    if (!data || data.deleted) {
      throw Object.assign(new Error('Result not found'), { status: 404 });
    }
    const ownsByIp = data.fingerprint === fp;
    const ownsByUid = Boolean(uid && data.ownerUid && data.ownerUid === uid);
    if (!ownsByIp && !ownsByUid) {
      throw Object.assign(new Error('This result belongs to another visitor.'), { status: 403 });
    }
    return data;
  }

  async readPublic(code: string): Promise<GuestRecord | null> {
    const snap = await this.ref(code).get();
    const data = snap.data() as GuestRecord | undefined;
    return data && data.public && !data.deleted && data.status === 'SUCCEEDED' ? data : null;
  }

  async remove(code: string, fp: string, uid?: string) {
    const record = await this.readOwned(code, fp, uid);
    await this.ref(code).set(
      { deleted: true, public: false, result: null, deletedAt: Date.now() },
      { merge: true },
    );
    return record;
  }
}

/** Exact magic-byte check used by public result routes; do not trust a response Content-Type alone. */
export function isImage(contentType: string | null, buffer: Buffer): boolean {
  if (!buffer || buffer.length < 4) return false;
  if (!(contentType || '').toLowerCase().startsWith('image/')) return false;
  const isJpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  const isPng = buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47;
  const isWebp =
    buffer.length >= 12
    && buffer.subarray(0, 4).toString('latin1') === 'RIFF'
    && buffer.subarray(8, 12).toString('latin1') === 'WEBP';
  return isJpeg || isPng || isWebp;
}
