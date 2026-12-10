import type { AdminIdentity } from '../types';

const GOOGLE_JWK_URL =
  'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';

interface CachedJwks {
  keys: Record<string, JsonWebKey>;
  expiresAt: number;
}

let cachedJwks: CachedJwks | null = null;

function base64UrlToUint8Array(input: string): Uint8Array {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(input.length / 4) * 4, '=');
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function decodeBase64UrlJson<T>(segment: string): T {
  const bytes = base64UrlToUint8Array(segment);
  const json = new TextDecoder().decode(bytes);
  return JSON.parse(json) as T;
}

export interface FirebaseTokenClaims {
  aud?: unknown;
  iss?: unknown;
  sub?: unknown;
  exp?: unknown;
  iat?: unknown;
  auth_time?: unknown;
  email?: unknown;
  email_verified?: unknown;
  admin?: unknown;
}

export function validateFirebaseClaims(
  claims: FirebaseTokenClaims,
  projectId: string,
  expectedAdminEmail?: string,
  nowSeconds = Math.floor(Date.now() / 1000)
): AdminIdentity {
  if (!projectId) {
    throw new Error('Firebase project ID is not configured.');
  }
  if (claims.aud !== projectId) {
    throw new Error('Invalid token audience.');
  }
  if (claims.iss !== `https://securetoken.google.com/${projectId}`) {
    throw new Error('Invalid token issuer.');
  }
  if (typeof claims.sub !== 'string' || !claims.sub.trim()) {
    throw new Error('Missing token subject.');
  }
  if (typeof claims.exp !== 'number' || claims.exp <= nowSeconds) {
    throw new Error('Authentication token has expired.');
  }
  if (typeof claims.iat !== 'number' || claims.iat > nowSeconds + 60) {
    throw new Error('Invalid token issued-at timestamp.');
  }
  if (typeof claims.email !== 'string' || !claims.email.trim()) {
    throw new Error('Token does not include an email address.');
  }
  if (claims.email_verified !== true) {
    throw new Error('Administrator email address must be verified.');
  }
  if (claims.admin !== true) {
    throw new Error('Account does not hold administrator privileges.');
  }
  if (
    expectedAdminEmail &&
    expectedAdminEmail.trim().length > 0 &&
    claims.email.toLowerCase() !== expectedAdminEmail.trim().toLowerCase()
  ) {
    throw new Error('Authenticated account is not the authorized administrator.');
  }

  return {
    uid: claims.sub,
    email: claims.email,
    emailVerified: true,
    isAdmin: true,
  };
}

async function fetchGoogleJwks(): Promise<Record<string, JsonWebKey>> {
  const now = Date.now();
  if (cachedJwks && cachedJwks.expiresAt > now) {
    return cachedJwks.keys;
  }

  const res = await fetch(GOOGLE_JWK_URL);
  if (!res.ok) {
    throw new Error('Unable to fetch Firebase public signing keys.');
  }

  const cacheControl = res.headers.get('cache-control') || '';
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/);
  const maxAgeSec = maxAgeMatch ? Number(maxAgeMatch[1]) : 3600;

  const body = (await res.json()) as { keys?: Array<JsonWebKey & { kid?: string }> };
  const map: Record<string, JsonWebKey> = {};
  for (const key of body.keys || []) {
    if (key.kid) {
      map[key.kid] = key;
    }
  }

  cachedJwks = {
    keys: map,
    expiresAt: now + maxAgeSec * 1000,
  };

  return map;
}

export async function verifyFirebaseIdToken(
  token: string,
  projectId: string,
  expectedAdminEmail?: string
): Promise<AdminIdentity> {
  const parts = token.split('.');
  if (parts.length !== 3) {
    throw new Error('Malformed bearer token.');
  }

  const [headerSeg, payloadSeg, sigSeg] = parts;
  const header = decodeBase64UrlJson<{ alg?: string; kid?: string }>(headerSeg);

  if (header.alg !== 'RS256' || !header.kid) {
    throw new Error('Unsupported token signing algorithm.');
  }

  const jwks = await fetchGoogleJwks();
  const jwk = jwks[header.kid];
  if (!jwk) {
    throw new Error('Token signing key not recognized.');
  }

  const cryptoKey = await crypto.subtle.importKey(
    'jwk',
    jwk,
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['verify']
  );

  const signingInput = new TextEncoder().encode(`${headerSeg}.${payloadSeg}`);
  const signature = base64UrlToUint8Array(sigSeg);

  const verified = await crypto.subtle.verify(
    'RSASSA-PKCS1-v1_5',
    cryptoKey,
    signature as unknown as BufferSource,
    signingInput as unknown as BufferSource
  );

  if (!verified) {
    throw new Error('Token signature verification failed.');
  }

  const claims = decodeBase64UrlJson<FirebaseTokenClaims>(payloadSeg);
  return validateFirebaseClaims(claims, projectId, expectedAdminEmail);
}

export async function hashClientIp(ip: string): Promise<string> {
  const data = new TextEncoder().encode(ip || 'unknown');
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .slice(0, 12)
    .map((b) => b.toString(16).padStart(2, '0'))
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
    const recent = (this.hits.get(key) || []).filter((ts) => ts > cutoff);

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
