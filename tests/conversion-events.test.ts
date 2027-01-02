import assert from 'node:assert/strict';
import { test } from './harness';
import { parseFunnelEvent, funnelFields, funnelErrorCategory, quotaPlanReason, normalizeAcquisition, classifyGenerationError } from '../lib/conversion-events';

test('conversion endpoint strips personal content and rejects invented events or invalid idempotency keys', () => {
  const id = '7ab91912-0996-41d5-b1c3-a9d6d77aac01';
  assert.equal(parseFunnelEvent({ event: 'purchase', id }), null);
  assert.equal(parseFunnelEvent({ event: 'pricing_view', id: '../account' }), null);
  assert.deepEqual(parseFunnelEvent({ event: 'plan_select', id, uid: 'victim', dimensions: {
    plan: 'pro', email: 'private@example.com', prompt: 'sensitive', filename: 'person.png',
    source: 'https://private.example', tool: '<script>', provider: 'waffo',
  } }), {event: 'plan_select', id, dimensions: { plan: 'pro', provider: 'waffo' }});
  assert.deepEqual(funnelFields({plan:'pro\nprivate', source:{uid:'secret'}, error_category:'authentication'}), {error_category:'authentication'});
});

import { recordConversion } from '../server/conversion-log';
import type { Firestore } from 'firebase-admin/firestore';

test('conversion records are owner scoped, idempotent and bounded, without financial writes', async () => {
  const records = new Map<string, Record<string, any>>();
  const db = {
    doc: (id: string) => ({id}),
    runTransaction: async (callback: (tx: unknown) => Promise<unknown>) => callback({
      getAll: async (...refs: Array<{id:string}>) => refs.map(r => ({exists:records.has(r.id),data:()=>records.get(r.id)})),
      create: (r: {id:string}, value:Record<string,any>) => { assert(!records.has(r.id));records.set(r.id,value); },
      set: (r:{id:string}, value:Record<string,any>) => records.set(r.id,value),
    }),
  } as unknown as Firestore;
  const event={event:'pricing_view',id:'7ab91912-0996-41d5-b1c3-a9d6d77aac01',uid:'someone-else'};
  assert.equal(await recordConversion('owner-one',event,'browser',db),'recorded');
  assert.equal(await recordConversion('owner-one',event,'browser',db),'duplicate');
  assert.equal(await recordConversion('owner-two',event,'browser',db),'recorded');
  const saved=[...records].filter(([k])=>k.startsWith('conversion_events/'));
  assert.equal(saved.length,2); assert.equal(saved[0][1].uid,'owner-one');
  for (const [key,value] of records) if(key.startsWith('conversion_event_limits/')) value.count=200;
  assert.equal(await recordConversion('owner-one',{...event,id:'7ab91912-0996-41d5-b1c3-a9d6d77aac02'},'browser',db),'limited');
  assert.equal(records.size,4);
  assert.equal(await recordConversion('owner-one',{event:'purchase'},'browser',db),'invalid');
});

test('generation request errors distinguish credit exhaustion from provider outages without logging text', () => {
  assert.equal(funnelErrorCategory(402), 'credits'); assert.equal(funnelErrorCategory(429), 'rate_limit');
  assert.equal(funnelErrorCategory(422), 'validation'); assert.equal(funnelErrorCategory(503), 'provider');
  assert.equal(funnelErrorCategory(401), 'authentication'); assert.equal(funnelErrorCategory(), 'network');
});

test('a plan link only follows an explicit credit or daily application limit, never concurrency or provider throttling', () => {
  assert.equal(quotaPlanReason({status:402,code:'insufficient_credits'}),'insufficient_credits');
  assert.equal(quotaPlanReason({status:429,code:'daily_limit'}),'daily_limit');
  for (const e of [null,{status:429,code:'concurrency_limit'},{status:429,code:'upload_limit'},{status:429},{status:503},{status:402,code:'provider_error'},{status:401,code:'insufficient_credits'}]) assert.equal(quotaPlanReason(e),null);
  assert.deepEqual(funnelFields({error_reason:'daily_limit',prompt:'private'}),{error_reason:'daily_limit'});
});

test('signup_complete and acquisition attribution accept bounded enums only and strip arbitrary strings', () => {
  const id = '7ab91912-0996-41d5-b1c3-a9d6d77aac99';
  assert.deepEqual(
    parseFunnelEvent({
      event: 'signup_complete',
      id,
      dimensions: {
        auth_method: 'google',
        acq_source: 'dlss5_app',
        acq_page: 'open_source',
        acq_placement: 'next_step_card',
        email: 'never-stored@example.com',
        arbitrary: 'drop-me',
      },
    }),
    {
      event: 'signup_complete',
      id,
      dimensions: {
        auth_method: 'google',
        acq_source: 'dlss5_app',
        acq_page: 'open_source',
        acq_placement: 'next_step_card',
      },
    },
  );
  assert.deepEqual(
    normalizeAcquisition({ utm_source: 'dlss5_app', utm_campaign: 'gpu_detail', utm_content: 'next_step_card' }),
    { acq_source: 'dlss5_app', acq_page: 'gpu_detail', acq_placement: 'next_step_card' },
  );
  assert.deepEqual(
    normalizeAcquisition({ referrer_domain: 'www.dlss5.app', utm_campaign: 'injected-url', utm_content: '<script>' }),
    { acq_source: 'dlss5_app', acq_page: 'other', acq_placement: 'other' },
  );
  assert.deepEqual(
    normalizeAcquisition({ referrer_domain: 'direct' }),
    { acq_source: 'direct', acq_page: 'other', acq_placement: 'other' },
  );
});

test('classifyGenerationError maps raw provider errors to bounded enum dimensions without leaking text', () => {
  assert.deepEqual(
    classifyGenerationError("POST /v1/images/edit -> HTTP 422: {'detail': 'width must be between 256 and 1536'}"),
    { error_category: 'validation', error_reason: 'provider_422' },
  );
  assert.deepEqual(classifyGenerationError('provider_404'), { error_category: 'provider', error_reason: 'provider_404' });
  assert.deepEqual(classifyGenerationError('Request timed out'), { error_category: 'network', error_reason: 'timeout' });
  assert.deepEqual(classifyGenerationError(''), { error_category: 'unknown', error_reason: 'unknown' });
  assert.deepEqual(
    funnelFields({ error_category: 'network', error_reason: 'network_or_put' }),
    { error_category: 'network', error_reason: 'network_or_put' },
  );
});
