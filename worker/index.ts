import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { adminRoutes } from './routes/admin';
import { publicRoutes } from './routes/public';
import { publicMediaRoutes } from './routes/media';
import type { AppVariables, WorkerEnv } from './types';

const app = new Hono<{
  Bindings: WorkerEnv;
  Variables: AppVariables;
}>();

// Security headers across all API responses.
app.use('/api/*', async (c, next) => {
  await next();
  c.header('X-Content-Type-Options', 'nosniff');
  c.header('Referrer-Policy', 'strict-origin-when-cross-origin');
  c.header('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
});

// Safe CORS: never use wildcard '*' on authenticated endpoints.
app.use(
  '/api/*',
  cors({
    origin: (origin, c) => {
      if (!origin) return '';
      const configured = c.env.APP_URL?.trim();
      if (configured && origin === configured) return origin;
      if (origin.startsWith('http://localhost:') || origin.startsWith('http://127.0.0.1:')) {
        return origin;
      }
      return '';
    },
    allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  })
);

// Keep Neon Auth first-party to the app origin. This also avoids third-party-cookie
// restrictions when the frontend and Managed Better Auth use different domains.
app.all('/api/auth/*', async (c) => {
  const baseUrl = c.env.NEON_AUTH_BASE_URL?.trim();
  if (!baseUrl) {
    return c.json({ error: 'Neon Better Auth is not configured.', code: 'NEON_AUTH_NOT_CONFIGURED' }, 503);
  }

  const incomingUrl = new URL(c.req.url);
  const authPath = incomingUrl.pathname.replace(/^\/api\/auth(?=\/|$)/, '') || '/';
  const targetUrl = `${baseUrl.replace(/\/+$/, '')}${authPath}${incomingUrl.search}`;
  // During the temporary bootstrap window, only the configured administrator
  // email may use the public email sign-up endpoint.
  if (c.req.method === 'POST' && authPath === '/sign-up/email') {
    const allowedEmail = c.env.ADMIN_EMAIL?.trim().toLowerCase();
    const signupBody = await c.req.raw.clone().json().catch(() => null) as { email?: unknown } | null;
    const requestedEmail = typeof signupBody?.email === 'string'
      ? signupBody.email.trim().toLowerCase()
      : '';
    if (!allowedEmail || requestedEmail !== allowedEmail) {
      return c.json(
        { error: 'This registration endpoint is reserved for the configured administrator.', code: 'SIGNUP_NOT_ALLOWED' },
        403
      );
    }
  }

  const headers = new Headers(c.req.raw.headers);
  headers.delete('host');
  headers.set('origin', c.req.header('origin') || incomingUrl.origin);
  headers.set('x-forwarded-host', incomingUrl.host);
  headers.set('x-forwarded-proto', incomingUrl.protocol.replace(':', ''));

  const upstreamRequest = new Request(targetUrl, {
    method: c.req.method,
    headers,
    body: ['GET', 'HEAD'].includes(c.req.method) ? undefined : c.req.raw.body,
    redirect: 'manual',
  });
  const upstream = await fetch(upstreamRequest);
  const responseHeaders = new Headers(upstream.headers);
  responseHeaders.delete('set-cookie');

  const cookieHeaders = upstream.headers as Headers & { getSetCookie?: () => string[] };
  const cookies = cookieHeaders.getSetCookie?.() ?? (
    upstream.headers.get('set-cookie') ? [upstream.headers.get('set-cookie')!] : []
  );
  for (const cookie of cookies) {
    const appCookie = cookie
      .replace(/;\s*Domain=[^;]+/gi, '')
      .replace(/;\s*Path=[^;]+/gi, '; Path=/');
    responseHeaders.append('set-cookie', /;\s*Path=/i.test(appCookie) ? appCookie : `${appCookie}; Path=/`);
  }

  responseHeaders.delete('content-length');
  responseHeaders.delete('content-encoding');
  return new Response(upstream.body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers: responseHeaders,
  });
});

app.route('/api/public/media', publicMediaRoutes);
app.route('/api/public', publicRoutes);
app.route('/api/admin', adminRoutes);

app.all('/api/*', (c) => c.json({ error: 'API endpoint not found.' }, 404));

app.onError((err, c) => {
  console.error('Unhandled API error:', err instanceof Error ? err.message : 'Unknown error');
  return c.json({ error: 'Internal server error.' }, 500);
});

// Fallback to Cloudflare static assets (with SPA fallback configured in wrangler.jsonc).
app.all('*', async (c) => {
  if (c.env.ASSETS) return c.env.ASSETS.fetch(c.req.raw);
  return c.json({ error: 'Static assets binding not available in this runtime.' }, 404);
});

export default app;
