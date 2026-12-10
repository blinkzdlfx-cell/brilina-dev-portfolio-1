import { eq } from 'drizzle-orm';
import { Hono } from 'hono';
import * as schema from '../../db/schema/index';
import { getDb, isDatabaseConfigured } from '../lib/db';
import { getStorageObject } from '../lib/storage';
import type { WorkerEnv } from '../types';

export const publicMediaRoutes = new Hono<{ Bindings: WorkerEnv }>();

publicMediaRoutes.get('/:id', async (c) => {
  if (!isDatabaseConfigured(c.env)) {
    return c.json({ error: 'Neon PostgreSQL is not configured.' }, 503);
  }

  const db = getDb(c.env);
  const [asset] = await db
    .select()
    .from(schema.mediaAssets)
    .where(eq(schema.mediaAssets.id, c.req.param('id')))
    .limit(1);

  if (!asset || asset.visibility !== 'public') {
    return c.json({ error: 'Media asset not found.' }, 404);
  }

  try {
    const stored = await getStorageObject(c.env, asset.storagePath);
    if (!stored.Body) return c.json({ error: 'Media object not found.' }, 404);

    const bytes = await stored.Body.transformToByteArray();
    const responseBody = new ArrayBuffer(bytes.byteLength);
    new Uint8Array(responseBody).set(bytes);
    const headers = new Headers({
      'Content-Type': asset.mimeType,
      'Content-Length': String(bytes.byteLength),
      'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox",
      'Content-Disposition': 'inline',
    });
    if (stored.ETag) headers.set('ETag', stored.ETag);
    if (stored.LastModified) headers.set('Last-Modified', stored.LastModified.toUTCString());

    return new Response(responseBody, { status: 200, headers });
  } catch (error) {
    console.error('Neon Object Storage public read failed:', error instanceof Error ? error.message : 'Unknown error');
    return c.json({ error: 'Unable to retrieve this media asset.' }, 502);
  }
});
