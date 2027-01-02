import assert from 'node:assert/strict';
import type { Firestore } from 'firebase-admin/firestore';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { test } from './harness';
import { collectOwnerMetrics } from '../server/owner-metrics';
import adminOverview from '../api/admin/overview';

function fakeFirestore(collections: Record<string, Array<{ id: string; data: Record<string, unknown> }>>): Firestore {
  return {
    collection(name: string) {
      const docs = (collections[name] || []).map((entry) => ({
        id: entry.id,
        data: () => entry.data,
      }));
      return {
        select() { return this; },
        limit() { return this; },
        async get() { return { docs }; },
      };
    },
  } as unknown as Firestore;
}

test('collectOwnerMetrics excludes owner/test users and builds per-page acquisition funnel accurately', async () => {
  const now = Date.now();
  const db = fakeFirestore({
    users: [
      { id: 'owner-uid', data: { email: 'wustwangsheng@gmail.com', tier: 'pro', createdAt: new Date(now - 1000).toISOString() } },
      { id: 'smoke-1', data: { email: 'desktop-smoke-1@example.com', tier: 'free', createdAt: new Date(now - 1000).toISOString() } },
      { id: 'u1', data: { email: 'real1@gmail.com', tier: 'free', createdAt: new Date(now - 2 * 3600e3).toISOString() } },
      { id: 'u2', data: { email: 'real2@gmail.com', tier: 'pro', currentPeriodEnd: Math.floor(now / 1000) + 86400, createdAt: new Date(now - 30 * 3600e3).toISOString() } },
    ],
    billing_orders: [
      { id: 'o1', data: { uid: 'u2', kind: 'subscription', amountTotal: 1900, currency: 'usd', createdAt: now - 3600e3, stale: false } },
      { id: 'o-test', data: { uid: 'owner-uid', kind: 'subscription', amountTotal: 1900, currency: 'usd', createdAt: now - 3600e3, stale: false } },
    ],
    guest_try_results: [
      { id: 'g1', data: { status: 'SUCCEEDED', createdAt: now - 1800e3 } },
      { id: 'g2', data: { status: 'FAILED', createdAt: now - 1800e3 } },
    ],
    conversion_events: [
      { id: 'e1', data: { uid: 'u1', event: 'signup_complete', createdAt: now - 2 * 3600e3, dimensions: { acq_source: 'dlss5_app', acq_page: 'open_source', auth_method: 'google' } } },
      { id: 'e2', data: { uid: 'u1', event: 'generation_success', createdAt: now - 3600e3, dimensions: { acq_source: 'dlss5_app', acq_page: 'open_source' } } },
      { id: 'e3', data: { uid: 'u2', event: 'signup_complete', createdAt: now - 20 * 3600e3, dimensions: { acq_source: 'dlss5_app', acq_page: 'gpu_detail' } } },
      { id: 'e4', data: { uid: 'u2', event: 'checkout_redirect', createdAt: now - 19 * 3600e3, dimensions: { acq_source: 'dlss5_app', acq_page: 'gpu_detail', plan: 'pro' } } },
      { id: 'e5', data: { uid: 'owner-uid', event: 'signup_complete', createdAt: now - 1000, dimensions: { acq_source: 'dlss5_app', acq_page: 'home' } } },
    ],
  });

  const report = await collectOwnerMetrics(db, {
    windowHours: 72,
    excludedUids: new Set(['owner-uid']),
    excludedEmails: new Set(['wustwangsheng@gmail.com']),
  });

  assert.equal(report.usersSummary.totalRealUsers, 2);
  assert.equal(report.usersSummary.signups24h, 1);
  assert.equal(report.usersSummary.signupsWindow, 2);
  assert.equal(report.usersSummary.activePaidSubscribers, 1);
  assert.equal(report.revenueSummary.paidOrdersWindow, 1);
  assert.equal(report.revenueSummary.grossUsdWindow, 19);
  assert.equal(report.guestTrySummary.runsWindow, 2);
  assert.equal(report.guestTrySummary.succeededWindow, 1);
  assert.equal(report.monetizationSummary.signupsAttributed, 2);
  assert.equal(report.monetizationSummary.signupSampleVerdict, 'INSUFFICIENT_SAMPLE');
  assert.equal(report.acquisitionFunnel.length, 2);
  const osRow = report.acquisitionFunnel.find((r) => r.key === 'dlss5_app|open_source');
  assert.equal(osRow?.signups, 1);
  assert.equal(osRow?.uniqueActivatedUsers, 1);
  const gpuRow = report.acquisitionFunnel.find((r) => r.key === 'dlss5_app|gpu_detail');
  assert.equal(gpuRow?.checkoutRedirects, 1);
});

test('admin overview endpoint rejects unauthenticated callers and non-GET methods before touching Firestore', async () => {
  const call = async (method: string, headers: Record<string, string> = {}) => {
    const out = { status: 0, body: undefined as unknown };
    const res = {
      setHeader() { return this; },
      status(code: number) { out.status = code; return this; },
      json(v: unknown) { out.body = v; return this; },
    };
    await adminOverview({ method, headers, query: {} } as unknown as VercelRequest, res as unknown as VercelResponse);
    return out;
  };
  assert.equal((await call('POST')).status, 405);
  assert.equal((await call('GET')).status, 401);
});
