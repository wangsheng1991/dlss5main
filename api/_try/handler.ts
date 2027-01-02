import type { VercelRequest, VercelResponse } from '@vercel/node';
import { alphaNet } from '../_lib/alphanet.js';
import { fail, requireUser } from '../_lib/auth.js';
import { preserveOutput } from '../../src/config/enhance.js';
import { MAX_UPLOAD_BYTES, pixelCheckNote, sanitizeUploadFileName } from '../../src/config/tools.js';
import { GUEST_TRY_PRESET_MAP, isGuestPresetId } from '../../src/content/guestTry.js';
import { database } from '../../server/admin.js';
import {
  GUEST_MAX_INLINE_BYTES,
  GuestTryStore,
  guestFingerprint,
  isImage,
  isShareCode,
  type GuestRecord,
} from '../../server/guest-try-store.js';

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

const clientIp = (req: VercelRequest): string =>
  String(req.headers?.['x-forwarded-for'] || req.headers?.['x-real-ip'] || '').split(',')[0].trim();

async function optionalUid(req: VercelRequest): Promise<string | undefined> {
  const auth = req.headers?.authorization || '';
  if (!auth.startsWith('Bearer ')) return undefined;
  try {
    const account = await requireUser(req);
    return account.uid;
  } catch {
    return undefined;
  }
}

async function resolveImageBytes(
  record: GuestRecord,
): Promise<{ bytes: Buffer; contentType: string } | null> {
  if (record.result?.data) {
    const bytes = Buffer.from(record.result.data, 'base64');
    const contentType = record.result.contentType || record.resultContentType || 'image/webp';
    return isImage(contentType, bytes) ? { bytes, contentType } : null;
  }
  if (!record.providerTaskId || record.status !== 'SUCCEEDED') return null;
  const task = await alphaNet.result(record.providerTaskId).catch(() => null) as {
    result?: { images?: Array<{ url?: string; content_type?: string }> };
    images?: Array<{ url?: string; content_type?: string }>;
  } | null;
  const source = task?.result?.images?.[0] || task?.images?.[0];
  if (!source?.url) return null;
  const response = await fetch(source.url, { signal: AbortSignal.timeout(20_000) }).catch(() => null);
  if (!response?.ok) return null;
  const bytes = Buffer.from(await response.arrayBuffer());
  const contentType = source.content_type || response.headers.get('content-type') || record.resultContentType || 'image/webp';
  return isImage(contentType, bytes) ? { bytes, contentType } : null;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    const route = String(req.query?.guest_route || req.query?.route || '');
    const fp = guestFingerprint(clientIp(req));

    if (route === 'upload') {
      if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
      const { fileName, contentType, size, width, height } = req.body || {};
      if (typeof fileName !== 'string' || !fileName.trim() || fileName.length > 500) {
        return res.status(400).json({ error: 'Invalid file name' });
      }
      if (!ALLOWED_TYPES.has(contentType) || !Number.isSafeInteger(size) || size < 1 || size > MAX_UPLOAD_BYTES) {
        return res.status(400).json({ error: 'Unsupported image or file size (max 10 MiB JPEG, PNG, or WebP).' });
      }
      const safeFileName = sanitizeUploadFileName(fileName, contentType);
      const note = pixelCheckNote(width, height, 'edit');
      if (note) return res.status(400).json({ error: note });
      return res.status(200).json(
        await alphaNet.createUpload({ fileName: safeFileName, contentType, size, model: 'flux-klein' }),
      );
    }

    const getStore = () => new GuestTryStore(database());

    if (route === 'jobs') {
      if (req.method === 'POST') {
        const uid = await optionalUid(req);
        const { uploadId, preset, sourceWidth, sourceHeight } = req.body || {};
        if (typeof uploadId !== 'string' || !uploadId.trim() || !isGuestPresetId(preset)) {
          return res.status(400).json({ error: 'Select one image and a style preset.' });
        }
        let targetWidth = 1024;
        let targetHeight = 1024;
        if (sourceWidth !== undefined || sourceHeight !== undefined) {
          if (
            !Number.isSafeInteger(sourceWidth)
            || !Number.isSafeInteger(sourceHeight)
            || sourceWidth < 16
            || sourceHeight < 16
            || sourceWidth > 8192
            || sourceHeight > 8192
          ) {
            return res.status(400).json({ error: 'Invalid image dimensions.' });
          }
          const note = pixelCheckNote(sourceWidth, sourceHeight, 'edit');
          if (note) return res.status(400).json({ error: note });
          const preserved = preserveOutput(sourceWidth, sourceHeight);
          targetWidth = preserved.width;
          targetHeight = preserved.height;
        }

        const store = getStore();
        await store.reserve(fp);
        const code = await store.create(fp, preset, uploadId.trim(), uid);
        try {
          const accepted = await alphaNet.submit(
            {
              prompt: GUEST_TRY_PRESET_MAP[preset].prompt,
              image_ids: [uploadId.trim()],
              width: targetWidth,
              height: targetHeight,
              seed: 42,
              num_inference_steps: 4,
              output_format: 'webp',
            },
            `guest:${code}`,
          );
          await store.ref(code).set({ providerTaskId: accepted.task_id }, { merge: true });
          return res.status(202).json({ code, status: 'QUEUED', preset, width: targetWidth, height: targetHeight });
        } catch (submitError) {
          await store.ref(code).set({ status: 'FAILED' }, { merge: true }).catch(() => null);
          throw submitError;
        }
      }

      if (req.method === 'GET') {
        const code = String(req.query.code || '');
        if (!isShareCode(code)) return res.status(400).json({ error: 'Invalid result code' });
        const uid = await optionalUid(req);
        const store = getStore();
        const record = await store.readOwned(code, fp, uid);
        if (record.status !== 'QUEUED' && record.status !== 'RUNNING') {
          return res.status(200).json({ code, status: record.status, preset: record.preset });
        }
        if (!record.providerTaskId) {
          return res.status(200).json({ code, status: record.status, preset: record.preset });
        }
        const task = await alphaNet.poll(String(record.providerTaskId)) as {
          status?: string;
          error?: string;
          fail_reason?: string;
          result?: { images?: Array<{ url?: string; content_type?: string }> };
        };
        let status =
          task.status === 'SUCCESS' ? 'SUCCEEDED' : task.status === 'FAILURE' ? 'FAILED' : 'RUNNING';

        if (status === 'SUCCEEDED' && !task.result?.images?.[0]?.url) {
          // Provider reported SUCCESS before the signed image URL was attached; keep polling cleanly.
          status = 'RUNNING';
        }

        if (status === 'SUCCEEDED' && task.result?.images?.[0]?.url) {
          const image = task.result.images[0];
          const response = await fetch(image.url, { signal: AbortSignal.timeout(20_000) }).catch(() => null);
          if (!response?.ok) {
            return res.status(502).json({ error: 'Generated image is still finalizing. Retrying…', retryable: true });
          }
          const buffer = Buffer.from(await response.arrayBuffer());
          const contentType = response.headers.get('content-type') || image.content_type || 'image/webp';
          if (!isImage(contentType, buffer)) {
            await store.ref(code).set({ status: 'FAILED', errorReason: 'invalid_output_image' }, { merge: true });
            return res.status(502).json({ error: 'Generated output did not pass image validation.' });
          }
          const fitsInline = buffer.length <= GUEST_MAX_INLINE_BYTES;
          await store.success(code, {
            contentType,
            inline: fitsInline,
            ...(fitsInline ? { data: buffer.toString('base64') } : {}),
          });
        } else if (status === 'FAILED') {
          const errorReason = String(task.fail_reason || task.error || 'provider_failed').slice(0, 200);
          await store.ref(code).set({ status: 'FAILED', errorReason }, { merge: true });
        } else {
          await store.ref(code).set({ status: 'RUNNING' }, { merge: true });
        }
        return res.status(200).json({ code, status, preset: record.preset });
      }

      return res.status(405).json({ error: 'Method not allowed' });
    }

    if (route === 'meta') {
      if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
      const code = String(req.query.code || '');
      if (!isShareCode(code)) return res.status(404).json({ error: 'Not found' });
      const record = await getStore().readPublic(code);
      if (!record) return res.status(404).json({ error: 'Not found' });
      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).json({
        code: record.code,
        preset: isGuestPresetId(record.preset) ? record.preset : 'cinematic',
        createdAt: record.createdAt || null,
      });
    }

    if (route === 'results') {
      if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
      const code = String(req.query.code || '');
      if (!isShareCode(code)) return res.status(400).json({ error: 'Invalid result code' });
      const uid = await optionalUid(req);
      const record = await getStore().readOwned(code, fp, uid);
      const media = await resolveImageBytes(record);
      if (!media) return res.status(404).json({ error: 'Result is not ready' });
      res.setHeader('Content-Type', media.contentType);
      res.setHeader('Cache-Control', 'private, max-age=3600');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      return res.status(200).send(media.bytes);
    }

    if (route === 'share') {
      if (req.method !== 'DELETE' && req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
      }
      const code = String(req.body?.code || req.query?.code || '');
      if (!isShareCode(code)) return res.status(400).json({ error: 'Invalid result code' });
      const uid = await optionalUid(req);
      await getStore().remove(code, fp, uid);
      return res.status(204).end();
    }

    if (route === 'public') {
      if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
      const code = String(req.query.code || '');
      if (!isShareCode(code)) return res.status(404).json({ error: 'Not found' });
      const record = await getStore().readPublic(code);
      if (!record) return res.status(404).json({ error: 'Not found' });
      const media = await resolveImageBytes(record);
      if (!media) return res.status(404).json({ error: 'Not found' });
      res.setHeader('Content-Type', media.contentType);
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      return res.status(200).send(media.bytes);
    }

    return res.status(404).json({ error: 'Not found' });
  } catch (error) {
    return fail(res, error);
  }
}
