import type { AdminIdentity } from '../types';

interface CachedJwks {
  url: string;
  keys: Record<string, JsonWebKey>;
  expiresAt: number;
}

export interface NeonAuthTokenClaims {
  aud?: unknown;
  iss?: unknown;
  sub?: unknown;
  id?: unknown;
  exp?: unknown;
  iat?: unknown;
  email?: unknown;
  emailVerified?: unknown;
  email_verified?: unknown;
}

let cachedJwks: CachedJwks | null = null;

function base64UrlToUint8Array(input: string): Uint8Array {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(input.length / 4) * 4, '=');
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function decodeBase64UrlJson<T>(segment: string): T {
  return JSON.parse(new TextDecoder().decode(base64UrlToUint8Array(segment))) as T;
}

export function validateNeonAuthClaims(
  claims: NeonAuthTokenClaims,
  authBaseUrl: string,
  expectedAdminEmail: string,
  nowSeconds = Math.floor(Date.now() / 1000)
): AdminIdentity {
  const expectedOrigin = new URL(authBaseUrl).origin;
  const audienceMatches =
    claims.aud === expectedOrigin ||
    (Array.isArray(claims.aud) && claims.aud.includes(expectedOrigin));

  if (claims.iss !== expectedOrigin || !audienceMatches) {
    throw new Error('Neon Auth token issuer or audience is invalid.');
  }
  if (typeof claims.exp !== 'number' || claims.exp <= nowSeconds) {
    throw new Error('Authentication token has expired.');
  }
  if (typeof claims.iat !== 'number' || claims.iat > nowSeconds + 60) {
    throw new Error('Invalid authentication token issue time.');
  }

  const subject = typeof claims.sub === 'string' ? claims.sub : claims.id;
  if (typeof subject !== 'string' || !subject.trim()) {
    throw new Error('Neon Auth token is missing its subject.');
  }
  if (typeof claims.email !== 'string' || !claims.email.trim()) {
    throw new Error('Neon Auth token does not include an email address.');
  }
  if (claims.emailVerified !== true && claims.email_verified !== true) {
    throw new Error('Administrator email address must be verified.');
  }
  if (!expectedAdminEmail || claims.email.toLowerCase() !== expectedAdminEmail.toLowerCase()) {
    throw new Error('Authenticated account is not the authorized administrator.');
  }

  return {
    uid: subject,
    email: claims.email,
    emailVerified: true,
    isAdmin: true,
  };
}

async function fetchNeonJwks(jwksUrl: string): Promise<Record<string, JsonWebKey>> {
  const now = Date.now();
  if (cachedJwks && cachedJwks.url === jwksUrl && cachedJwks.expiresAt > now) return cachedJwks.keys;

  const response = await fetch(jwksUrl, { headers: { Accept: 'application/json' } });
  if (!response.ok) throw new Error('Unable to retrieve Neon Auth signing keys.');

  const cacheControl = response.headers.get('cache-control') || '';
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/);
  const maxAgeSeconds = maxAgeMatch ? Number(maxAgeMatch[1]) : 3600;
  const body = (await response.json()) as { keys?: Array<JsonWebKey & { kid?: string }> };
  const keys: Record<string, JsonWebKey> = {};

  for (const key of body.keys || []) {
    if (key.kid) keys[key.kid] = key;
  }

  cachedJwks = { url: jwksUrl, keys, expiresAt: now + maxAgeSeconds * 1000 };
  return keys;
}

export async function verifyNeonAuthToken(
  token: string,
  jwksUrl: string,
  authBaseUrl: string,
  expectedAdminEmail: string
): Promise<AdminIdentity> {
  const parts = token.split('.');
  if (parts.length !== 3) throw new Error('Malformed bearer token.');

  const [headerSegment, payloadSegment, signatureSegment] = parts;
  const header = decodeBase64UrlJson<{ alg?: string; kid?: string }>(headerSegment);
  if (header.alg !== 'EdDSA' || !header.kid) {
    throw new Error('Unsupported Neon Auth token signing algorithm.');
  }

  const jwks = await fetchNeonJwks(jwksUrl);
  let jwk = jwks[header.kid];
  if (!jwk) {
    cachedJwks = null;
    jwk = (await fetchNeonJwks(jwksUrl))[header.kid];
  }
  if (!jwk) throw new Error('Neon Auth token signing key was not recognized.');

  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'Ed25519' }, false, ['verify']);
  const signature = new Uint8Array(base64UrlToUint8Array(signatureSegment));
  const signingInput = new TextEncoder().encode(`${headerSegment}.${payloadSegment}`);
  const verified = await crypto.subtle.verify(
    { name: 'Ed25519' },
    key,
    signature.buffer as ArrayBuffer,
    signingInput.buffer as ArrayBuffer
  );
  if (!verified) throw new Error('Neon Auth token signature verification failed.');

  return validateNeonAuthClaims(
    decodeBase64UrlJson<NeonAuthTokenClaims>(payloadSegment),
    authBaseUrl,
    expectedAdminEmail
  );
}

export async function hashClientIp(ip: string): Promise<string> {
  const data = new TextEncoder().encode(ip || 'unknown');
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .slice(0, 12)
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

export class SlidingWindowRateLimiter {
  private readonly hits = new Map<string, number[]>();

  constructor(
    private readonly maxRequests: number,
    private readonly windowMs: number
  ) {}

  check(key: string, now = Date.now()): { allowed: boolean; retryAfterSec: number } {
    const cutoff = now - this.windowMs;
    const recent = (this.hits.get(key) || []).filter((timestamp) => timestamp > cutoff);

    if (recent.length >= this.maxRequests) {
      const oldest = recent[0] ?? now;
      const retryAfterSec = Math.max(1, Math.ceil((oldest + this.windowMs - now) / 1000));
      this.hits.set(key, recent);
      return { allowed: false, retryAfterSec };
    }

    recent.push(now);
    this.hits.set(key, recent);
    return { allowed: true, retryAfterSec: 0 };
  }
}
