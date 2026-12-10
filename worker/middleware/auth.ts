import type { MiddlewareHandler } from 'hono';
import { isDatabaseConfigured, isNeonAuthConfigured } from '../lib/db';
import { verifyNeonAuthToken } from '../lib/security';
import type { AppVariables, WorkerEnv } from '../types';

export const requireAdminAuth: MiddlewareHandler<{
  Bindings: WorkerEnv;
  Variables: AppVariables;
}> = async (c, next) => {
  if (!isNeonAuthConfigured(c.env)) {
    return c.json(
      {
        error: 'Neon Better Auth is not configured on the server (NEON_AUTH_BASE_URL, NEON_AUTH_JWKS_URL, or ADMIN_EMAIL is missing).',
        code: 'NEON_AUTH_NOT_CONFIGURED',
      },
      503
    );
  }

  const authHeader = c.req.header('authorization') || '';
  if (!authHeader.startsWith('Bearer ')) {
    return c.json({ error: 'Authentication required.', code: 'UNAUTHORIZED' }, 401);
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return c.json({ error: 'Empty bearer token.', code: 'UNAUTHORIZED' }, 401);
  }

  try {
    const identity = await verifyNeonAuthToken(
      token,
      c.env.NEON_AUTH_JWKS_URL!.trim(),
      c.env.NEON_AUTH_BASE_URL!.trim(),
      c.env.ADMIN_EMAIL!.trim()
    );
    c.set('admin', identity);
  } catch (err) {
    return c.json(
      {
        error: err instanceof Error ? err.message : 'Invalid administrator session.',
        code: 'FORBIDDEN',
      },
      403
    );
  }

  if (!isDatabaseConfigured(c.env)) {
    return c.json(
      { error: 'Neon PostgreSQL database is not configured (missing DATABASE_URL).', code: 'DATABASE_NOT_CONFIGURED' },
      503
    );
  }

  await next();
};
