import type { MiddlewareHandler } from 'hono';
import { isDatabaseConfigured, isFirebaseServerConfigured } from '../lib/db';
import { verifyFirebaseIdToken } from '../lib/security';
import type { AppVariables, WorkerEnv } from '../types';

export const requireAdminAuth: MiddlewareHandler<{
  Bindings: WorkerEnv;
  Variables: AppVariables;
}> = async (c, next) => {
  if (!isFirebaseServerConfigured(c.env)) {
    return c.json(
      {
        error:
          'Firebase Authentication verification is not configured on the server yet (missing FIREBASE_PROJECT_ID).',
        code: 'FIREBASE_NOT_CONFIGURED',
      },
      503
    );
  }

  const authHeader = c.req.header('authorization') || '';
  if (!authHeader.startsWith('Bearer ')) {
    return c.json(
      {
        error: 'Authentication required.',
        code: 'UNAUTHORIZED',
      },
      401
    );
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return c.json(
      {
        error: 'Empty bearer token.',
        code: 'UNAUTHORIZED',
      },
      401
    );
  }

  try {
    const identity = await verifyFirebaseIdToken(
      token,
      c.env.FIREBASE_PROJECT_ID!.trim(),
      c.env.ADMIN_EMAIL
    );
    c.set('admin', identity);
  } catch (err) {
    return c.json(
      {
        error: err instanceof Error ? err.message : 'Invalid administrator token.',
        code: 'FORBIDDEN',
      },
      403
    );
  }

  if (!isDatabaseConfigured(c.env)) {
    return c.json(
      {
        error:
          'Neon PostgreSQL database is not configured yet (missing DATABASE_URL).',
        code: 'DATABASE_NOT_CONFIGURED',
      },
      503
    );
  }

  await next();
};
