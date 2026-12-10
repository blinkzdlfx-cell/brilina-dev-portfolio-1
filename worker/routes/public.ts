import { Hono } from 'hono';
import * as schema from '../../db/schema/index';
import { contactSubmissionSchema } from '../../shared/validation';
import { getDb, isDatabaseConfigured, isFirebaseServerConfigured } from '../lib/db';
import { hashClientIp, SlidingWindowRateLimiter } from '../lib/security';
import {
  getPublicCredentialsData,
  getPublicFaqsData,
  getPublicPricingData,
  getPublicProjectBySlug,
  getPublicProjectsList,
  getPublicServicesData,
  getPublicSiteBundle,
  getPublicSkillsData,
  getPublicTestimonialsData,
} from '../services/portfolio-service';
import type { AppVariables, WorkerEnv } from '../types';

const contactLimiter = new SlidingWindowRateLimiter(5, 10 * 60 * 1000);

export const publicRoutes = new Hono<{
  Bindings: WorkerEnv;
  Variables: AppVariables;
}>();

publicRoutes.get('/health', (c) => {
  return c.json({
    ok: true,
    neonConnected: isDatabaseConfigured(c.env),
    firebaseServerConfigured: isFirebaseServerConfigured(c.env),
    environment: c.env.ENVIRONMENT || 'preview',
  });
});

publicRoutes.get('/site', async (c) => {
  const db = isDatabaseConfigured(c.env) ? getDb(c.env) : null;
  const bundle = await getPublicSiteBundle(db);
  return c.json(bundle);
});

publicRoutes.get('/projects', async (c) => {
  const db = isDatabaseConfigured(c.env) ? getDb(c.env) : null;
  const category = c.req.query('category') || undefined;
  const technology = c.req.query('technology') || undefined;
  const featuredOnly = c.req.query('featured') === 'true';
  const page = Math.max(1, Number(c.req.query('page') || 1));
  const limit = Math.min(50, Math.max(1, Number(c.req.query('limit') || 24)));

  const items = await getPublicProjectsList(db, {
    category,
    technology,
    featuredOnly,
  });

  const start = (page - 1) * limit;
  const paginated = items.slice(start, start + limit);

  return c.json({
    items: paginated,
    total: items.length,
    page,
    limit,
  });
});

publicRoutes.get('/projects/:slug', async (c) => {
  const db = isDatabaseConfigured(c.env) ? getDb(c.env) : null;
  const slug = c.req.param('slug');
  const result = await getPublicProjectBySlug(db, slug);

  if (!result) {
    return c.json({ error: 'Project not found.' }, 404);
  }

  return c.json(result);
});

publicRoutes.get('/skills', async (c) => {
  const db = isDatabaseConfigured(c.env) ? getDb(c.env) : null;
  const data = await getPublicSkillsData(db);
  return c.json(data);
});

publicRoutes.get('/services', async (c) => {
  const db = isDatabaseConfigured(c.env) ? getDb(c.env) : null;
  const items = await getPublicServicesData(db);
  return c.json({ items });
});

publicRoutes.get('/experience', async (c) => {
  const db = isDatabaseConfigured(c.env) ? getDb(c.env) : null;
  const data = await getPublicCredentialsData(db);
  return c.json({ items: data.experience });
});

publicRoutes.get('/education', async (c) => {
  const db = isDatabaseConfigured(c.env) ? getDb(c.env) : null;
  const data = await getPublicCredentialsData(db);
  return c.json({
    education: data.education,
    certifications: data.certifications,
  });
});

publicRoutes.get('/testimonials', async (c) => {
  const db = isDatabaseConfigured(c.env) ? getDb(c.env) : null;
  const items = await getPublicTestimonialsData(db);
  return c.json({ items });
});

publicRoutes.get('/pricing', async (c) => {
  const db = isDatabaseConfigured(c.env) ? getDb(c.env) : null;
  const items = await getPublicPricingData(db);
  return c.json({ items });
});

publicRoutes.get('/faqs', async (c) => {
  const db = isDatabaseConfigured(c.env) ? getDb(c.env) : null;
  const items = await getPublicFaqsData(db);
  return c.json({ items });
});

publicRoutes.post('/contact', async (c) => {
  let rawBody: unknown;
  try {
    rawBody = await c.req.json();
  } catch {
    return c.json({ error: 'Invalid JSON request body.' }, 400);
  }

  const parsed = contactSubmissionSchema.safeParse(rawBody);
  if (!parsed.success) {
    return c.json(
      {
        error: parsed.error.issues[0]?.message || 'Validation failed.',
        issues: parsed.error.issues,
      },
      400
    );
  }

  // Honeypot spam trap — silently acknowledge without persisting
  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    return c.json({ ok: true, message: 'Message received.' }, 202);
  }

  const clientIp =
    c.req.header('cf-connecting-ip') ||
    c.req.header('x-forwarded-for')?.split(',')[0]?.trim() ||
    'local';
  const ipHash = await hashClientIp(clientIp);
  const rateCheck = contactLimiter.check(ipHash);

  if (!rateCheck.allowed) {
    c.header('Retry-After', String(rateCheck.retryAfterSec));
    return c.json(
      {
        error: `Too many submissions. Please try again in ${rateCheck.retryAfterSec} seconds.`,
      },
      429
    );
  }

  if (!isDatabaseConfigured(c.env)) {
    return c.json(
      {
        error:
          'Neon PostgreSQL database is not configured yet (DATABASE_URL is missing). Inquiries cannot be stored until Neon is connected.',
        code: 'DATABASE_NOT_CONFIGURED',
      },
      503
    );
  }

  const db = getDb(c.env);
  const [inserted] = await db
    .insert(schema.contactMessages)
    .values({
      senderName: parsed.data.senderName,
      senderEmail: parsed.data.senderEmail,
      subject: parsed.data.subject,
      message: parsed.data.message,
      status: 'unread',
      ipHash,
    })
    .returning({ id: schema.contactMessages.id, createdAt: schema.contactMessages.createdAt });

  return c.json(
    {
      ok: true,
      id: inserted.id,
      message: 'Your message has been saved. Thank you for reaching out.',
    },
    201
  );
});
