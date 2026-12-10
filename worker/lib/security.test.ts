import test from 'node:test';
import assert from 'node:assert/strict';
import { SlidingWindowRateLimiter, validateNeonAuthClaims } from './security';

test('validateNeonAuthClaims accepts a verified administrator from the configured Neon Auth issuer', () => {
  const now = 1_800_000_000;
  const identity = validateNeonAuthClaims(
    {
      aud: 'https://auth.example.neon.tech',
      iss: 'https://auth.example.neon.tech',
      sub: 'admin-uid-123',
      exp: now + 900,
      iat: now - 30,
      email: 'owner@example.com',
      emailVerified: true,
      role: 'authenticated',
    },
    'https://auth.example.neon.tech/portfolio/auth',
    'owner@example.com',
    now
  );

  assert.equal(identity.uid, 'admin-uid-123');
  assert.equal(identity.email, 'owner@example.com');
  assert.equal(identity.emailVerified, true);
  assert.equal(identity.isAdmin, true);
});

test('validateNeonAuthClaims rejects unverified email, wrong administrator, and wrong issuer', () => {
  const now = 1_800_000_000;
  const baseClaims = {
    aud: 'https://auth.example.neon.tech',
    iss: 'https://auth.example.neon.tech',
    sub: 'user-1',
    exp: now + 900,
    iat: now - 30,
    email: 'owner@example.com',
    emailVerified: true,
  };

  assert.throws(() =>
    validateNeonAuthClaims(
      { ...baseClaims, emailVerified: false },
      'https://auth.example.neon.tech/portfolio/auth',
      'owner@example.com',
      now
    )
  );

  assert.throws(() =>
    validateNeonAuthClaims(
      baseClaims,
      'https://auth.example.neon.tech/portfolio/auth',
      'different@example.com',
      now
    )
  );

  assert.throws(() =>
    validateNeonAuthClaims(
      { ...baseClaims, iss: 'https://attacker.example' },
      'https://auth.example.neon.tech/portfolio/auth',
      'owner@example.com',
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

  assert.equal(limiter.check('ip-1', t0 + 61_000).allowed, true);
});
