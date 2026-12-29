import assert from 'node:assert/strict';
import { test } from './harness';
import { formatAuthError } from '../src/lib/auth-errors';

test('formatAuthError translates common Firebase error codes without swallowing them', () => {
  const weakZh = formatAuthError({ code: 'auth/weak-password' }, 'zh', 'fallback');
  assert.equal(weakZh.isNetworkBlocked, false);
  assert.ok(weakZh.message.includes('6'));

  const existsEn = formatAuthError({ code: 'auth/email-already-in-use' }, 'en', 'fallback');
  assert.equal(existsEn.isNetworkBlocked, false);
  assert.ok(/already registered/i.test(existsEn.message));

  const netZh = formatAuthError({ code: 'auth/network-request-failed' }, 'zh', 'fallback');
  assert.equal(netZh.isNetworkBlocked, true);
  assert.ok(netZh.message.includes('免登录'));

  const unknown = formatAuthError(new Error('mystery'), 'en', 'Custom fallback');
  assert.equal(unknown.isNetworkBlocked, false);
  assert.equal(unknown.message, 'Custom fallback');
});
