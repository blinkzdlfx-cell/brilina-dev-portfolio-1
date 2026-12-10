import test from 'node:test';
import assert from 'node:assert/strict';
import { SlidingWindowRateLimiter, validateFirebaseClaims } from './security';

test('validateFirebaseClaims accepts valid verified admin token', () => {
  const now = 1_800_000_000;
  const identity = validateFirebaseClaims(
    {
      aud: 'brilina-prod',
      iss: 'https://securetoken.google.com/brilina-prod',
      sub: 'admin-uid-123',
      exp: now + 3600,
      iat: now - 60,
      email: 'owner@brilina.dev',
      email_verified: true,
      admin: true,
    },
    'brilina-prod',
    'owner@brilina.dev',
    now
  );

  assert.equal(identity.uid, 'admin-uid-123');
  assert.equal(identity.isAdmin, true);
});

test('validateFirebaseClaims rejects missing admin claim or unverified email', () => {
  const now = 1_800_000_000;
  assert.throws(() =>
    validateFirebaseClaims(
      {
        aud: 'brilina-prod',
        iss: 'https://securetoken.google.com/brilina-prod',
        sub: 'user-1',
        exp: now + 300,
        iat: now - 10,
        email: 'owner@brilina.dev',
        email_verified: true,
        admin: false,
      },
      'brilina-prod',
      undefined,
      now
    )
  );

  assert.throws(() =>
    validateFirebaseClaims(
      {
        aud: 'brilina-prod',
        iss: 'https://securetoken.google.com/brilina-prod',
        sub: 'user-1',
        exp: now + 300,
        iat: now - 10,
        email: 'owner@brilina.dev',
        email_verified: false,
        admin: true,
      },
      'brilina-prod',
      undefined,
      now
    )
  );
});

test('SlidingWindowRateLimiter blocks requests past threshold within window', () => {
  const limiter = new SlidingWindowRateLimiter(3, 60_000);
  const t0 = 1_000_000;

  assert.equal(limiter.check('ip-1', t0).allowed, true);
  assert.equal(limiter.check('ip-1', t0 + 1000).allowed, true);
  assert.equal(limiter.check('ip-1', t0 + 2000).allowed, true);

  const blocked = limiter.check('ip-1', t0 + 3000);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSec >= 57);

  // After window expires, requests are permitted again
  assert.equal(limiter.check('ip-1', t0 + 61_000).allowed, true);
});
