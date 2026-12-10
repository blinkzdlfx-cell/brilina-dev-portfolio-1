import { createAuthClient } from '@neon/auth';
import { BetterAuthReactAdapter } from '@neon/auth/react/adapters';

const configuredAuthUrl = import.meta.env.VITE_NEON_AUTH_URL?.trim();
const browserOrigin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';
const authUrl = new URL(configuredAuthUrl || '/api/auth', browserOrigin).toString();

export const authClient = createAuthClient(authUrl, { adapter: BetterAuthReactAdapter() });
export const isNeonAuthClientConfigured = Boolean(configuredAuthUrl);
