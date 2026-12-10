import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { adminRoutes } from './routes/admin';
import { publicRoutes } from './routes/public';
import type { AppVariables, WorkerEnv } from './types';

const app = new Hono<{
  Bindings: WorkerEnv;
  Variables: AppVariables;
}>();

// Security headers across all API responses
app.use('/api/*', async (c, next) => {
  await next();
  c.header('X-Content-Type-Options', 'nosniff');
  c.header('Referrer-Policy', 'strict-origin-when-cross-origin');
  c.header('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
});

// Safe CORS: never use wildcard '*' on authenticated endpoints; allow configured APP_URL or same-origin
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
  })
);

app.route('/api/public', publicRoutes);
app.route('/api/admin', adminRoutes);

app.all('/api/*', (c) => {
  return c.json({ error: 'API endpoint not found.' }, 404);
});

app.onError((err, c) => {
  console.error('Unhandled API error:', err instanceof Error ? err.message : 'Unknown error');
  return c.json({ error: 'Internal server error.' }, 500);
});

// Fallback to Cloudflare static assets (with SPA fallback configured in wrangler.jsonc)
app.all('*', async (c) => {
  if (c.env.ASSETS) {
    return c.env.ASSETS.fetch(c.req.raw);
  }
  return c.json({ error: 'Static assets binding not available in this runtime.' }, 404);
});

export default app;
