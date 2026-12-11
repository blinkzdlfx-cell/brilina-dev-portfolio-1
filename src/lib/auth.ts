import { createAuthClient } from '@neon/auth';

// Keep authentication same-origin so the browser always uses the Cloudflare
// Worker proxy, which forwards requests and scopes session cookies to this site.
// A VITE_NEON_AUTH_URL override can bypass that proxy and break production auth
// when the Neon Auth hostname differs from the portfolio's custom domain.
const authUrl = '/api/auth';

export const authClient = createAuthClient(authUrl);
export const isNeonAuthClientConfigured = true;
