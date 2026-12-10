import test from 'node:test';
import assert from 'node:assert/strict';
import { SlidingWindowRateLimiter, validateNeonAuthClaims, verifyNeonAuthToken } from './security';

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

test('verifyNeonAuthToken validates an EdDSA signature against the Neon JWKS', async () => {
  const originalFetch = globalThis.fetch;
  const keyPair = await crypto.subtle.generateKey({ name: 'Ed25519' }, true, ['sign', 'verify']);
  const jwk = await crypto.subtle.exportKey('jwk', keyPair.publicKey);
  const signingKey = { ...jwk, kid: 'test-neon-key' };
  const now = Math.floor(Date.now() / 1000);
  const encode = (value: unknown) => Buffer.from(JSON.stringify(value)).toString('base64url');
  const header = encode({ alg: 'EdDSA', typ: 'JWT', kid: 'test-neon-key' });
  const payload = encode({
    iss: 'https://auth.example.neon.tech',
    aud: 'https://auth.example.neon.tech',
    sub: 'verified-admin-1',
    email: 'owner@example.com',
    emailVerified: true,
    iat: now,
    exp: now + 900,
  });
  const signingInput = `${header}.${payload}`;
  const signature = await crypto.subtle.sign(
    { name: 'Ed25519' },
    keyPair.privateKey,
    new TextEncoder().encode(signingInput)
  );
  const token = `${signingInput}.${Buffer.from(signature).toString('base64url')}`;

  globalThis.fetch = async () =>
    new Response(JSON.stringify({ keys: [signingKey] }), {
      status: 200,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'max-age=0' },
    });

  try {
    const identity = await verifyNeonAuthToken(
      token,
      'https://auth.example.neon.tech/.well-known/jwks.json',
      'https://auth.example.neon.tech/portfolio/auth',
      'owner@example.com'
    );
    assert.equal(identity.uid, 'verified-admin-1');
    assert.equal(identity.isAdmin, true);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
