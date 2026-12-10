import { asc, desc, eq, or } from 'drizzle-orm';
import { Hono } from 'hono';
import * as schema from '../../db/schema/index';
import {
  aboutContentInputSchema,
  caseStudyInputSchema,
  certificationInputSchema,
  educationInputSchema,
  experienceInputSchema,
  faqInputSchema,
  homepageContentInputSchema,
  mediaAssetUpdateSchema,
  normalizeSlug,
  pricingPackageInputSchema,
  projectInputSchema,
  seoMetadataInputSchema,
  serviceInputSchema,
  siteSettingsInputSchema,
  skillCategoryInputSchema,
  skillInputSchema,
  socialLinkInputSchema,
  testimonialInputSchema,
} from '../../shared/validation';
import { getDb } from '../lib/db';
import { createStorageDownloadUrl, deleteStorageObject, uploadStorageObject } from '../lib/storage';
import { requireAdminAuth } from '../middleware/auth';
import { getAdminDashboardStats, logAdminActivity } from '../services/portfolio-service';
import type { AppVariables, WorkerEnv } from '../types';

export const adminRoutes = new Hono<{
  Bindings: WorkerEnv;
  Variables: AppVariables;
}>();

adminRoutes.use('*', requireAdminAuth);

function actorEmail(c: { get: (k: 'admin') => { email: string } | undefined }) {
  return c.get('admin')?.email || 'admin';
}

function parseJsonError(err: unknown) {
  const msg = err instanceof Error ? err.message : 'Request failed.';
  if (msg.toLowerCase().includes('unique')) {
    return { status: 409 as const, error: 'A record with that unique identifier or slug already exists.' };
  }
  return { status: 500 as const, error: msg };
}

adminRoutes.get('/session', (c) => {
  return c.json({
    authenticated: true,
    admin: c.get('admin'),
  });
});

adminRoutes.get('/dashboard', async (c) => {
  const db = getDb(c.env);
  const stats = await getAdminDashboardStats(db);
  return c.json(stats);
});

/* ---------------- PROJECTS ---------------- */
adminRoutes.get('/projects', async (c) => {
  const db = getDb(c.env);
  const [rows, techs, imgs, media] = await Promise.all([
    db.select().from(schema.projects).orderBy(asc(schema.projects.displayOrder), desc(schema.projects.createdAt)),
    db.select().from(schema.projectTechnologies).orderBy(asc(schema.projectTechnologies.displayOrder)),
    db.select().from(schema.projectImages).orderBy(asc(schema.projectImages.displayOrder)),
    db.select().from(schema.mediaAssets),
  ]);
  const mediaMap = new Map(media.map((m) => [m.id, m]));

  const items = rows.map((p) => ({
    ...p,
    technologies: techs.filter((t) => t.projectId === p.id),
    images: imgs
      .filter((i) => i.projectId === p.id)
      .map((i) => ({ ...i, asset: mediaMap.get(i.mediaAssetId) ?? null })),
    coverAsset: p.coverImageId ? mediaMap.get(p.coverImageId) ?? null : null,
  }));

  return c.json({ items });
});

adminRoutes.post('/projects', async (c) => {
  const parsed = projectInputSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) {
    return c.json({ error: parsed.error.issues[0]?.message || 'Invalid project data.' }, 400);
  }
  const db = getDb(c.env);
  const slug = normalizeSlug(parsed.data.slug || parsed.data.title);

  try {
    const [created] = await db
      .insert(schema.projects)
      .values({
        title: parsed.data.title,
        slug,
        shortDescription: parsed.data.shortDescription,
        fullDescription: parsed.data.fullDescription,
        category: parsed.data.category,
        projectStatus: parsed.data.projectStatus,
        coverImageId: parsed.data.coverImageId ?? null,
        liveUrl: parsed.data.liveUrl,
        sourceUrl: parsed.data.sourceUrl,
        demoVideoUrl: parsed.data.demoVideoUrl,
        projectDate: parsed.data.projectDate,
        featured: parsed.data.featured,
        displayOrder: parsed.data.displayOrder,
        publicationStatus: parsed.data.publicationStatus,
        publishedAt: parsed.data.publicationStatus === 'published' ? new Date() : null,
        seoTitle: parsed.data.seoTitle,
        seoDescription: parsed.data.seoDescription,
      })
      .returning();

    for (let i = 0; i < parsed.data.technologies.length; i++) {
      await db.insert(schema.projectTechnologies).values({
        projectId: created.id,
        name: parsed.data.technologies[i].name,
        category: parsed.data.technologies[i].category,
        displayOrder: i + 1,
      });
    }

    if (parsed.data.images) {
      for (let i = 0; i < parsed.data.images.length; i++) {
        const img = parsed.data.images[i];
        await db.insert(schema.projectImages).values({
          projectId: created.id,
          mediaAssetId: img.mediaAssetId,
          altText: img.altText,
          caption: img.caption,
          isCover: img.isCover,
          displayOrder: img.displayOrder ?? i + 1,
        });
      }
    }

    await logAdminActivity(db, actorEmail(c), 'create', 'project', created.id, `Created project "${created.title}"`);
    return c.json({ item: created }, 201);
  } catch (err) {
    const info = parseJsonError(err);
    return c.json({ error: info.error }, info.status);
  }
});

adminRoutes.put('/projects/:id', async (c) => {
  const id = c.req.param('id');
  const parsed = projectInputSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) {
    return c.json({ error: parsed.error.issues[0]?.message || 'Invalid project data.' }, 400);
  }
  const db = getDb(c.env);
  const slug = normalizeSlug(parsed.data.slug || parsed.data.title);

  try {
    const [updated] = await db
      .update(schema.projects)
      .set({
        title: parsed.data.title,
        slug,
        shortDescription: parsed.data.shortDescription,
        fullDescription: parsed.data.fullDescription,
        category: parsed.data.category,
        projectStatus: parsed.data.projectStatus,
        coverImageId: parsed.data.coverImageId ?? null,
        liveUrl: parsed.data.liveUrl,
        sourceUrl: parsed.data.sourceUrl,
        demoVideoUrl: parsed.data.demoVideoUrl,
        projectDate: parsed.data.projectDate,
        featured: parsed.data.featured,
        displayOrder: parsed.data.displayOrder,
        publicationStatus: parsed.data.publicationStatus,
        publishedAt: parsed.data.publicationStatus === 'published' ? new Date() : null,
        seoTitle: parsed.data.seoTitle,
        seoDescription: parsed.data.seoDescription,
        updatedAt: new Date(),
      })
      .where(eq(schema.projects.id, id))
      .returning();

    if (!updated) return c.json({ error: 'Project not found.' }, 404);

    await db.delete(schema.projectTechnologies).where(eq(schema.projectTechnologies.projectId, id));
    for (let i = 0; i < parsed.data.technologies.length; i++) {
      await db.insert(schema.projectTechnologies).values({
        projectId: id,
        name: parsed.data.technologies[i].name,
        category: parsed.data.technologies[i].category,
        displayOrder: i + 1,
      });
    }

    if (parsed.data.images) {
      await db.delete(schema.projectImages).where(eq(schema.projectImages.projectId, id));
      for (let i = 0; i < parsed.data.images.length; i++) {
        const img = parsed.data.images[i];
        await db.insert(schema.projectImages).values({
          projectId: id,
          mediaAssetId: img.mediaAssetId,
          altText: img.altText,
          caption: img.caption,
          isCover: img.isCover,
          displayOrder: img.displayOrder ?? i + 1,
        });
      }
    }

    await logAdminActivity(db, actorEmail(c), 'update', 'project', id, `Updated project "${updated.title}"`);
    return c.json({ item: updated });
  } catch (err) {
    const info = parseJsonError(err);
    return c.json({ error: info.error }, info.status);
  }
});

adminRoutes.delete('/projects/:id', async (c) => {
  const id = c.req.param('id');
  const db = getDb(c.env);
  const [deleted] = await db.delete(schema.projects).where(eq(schema.projects.id, id)).returning();
  if (!deleted) return c.json({ error: 'Project not found.' }, 404);
  await logAdminActivity(db, actorEmail(c), 'delete', 'project', id, `Deleted project "${deleted.title}"`);
  return c.json({ ok: true });
});

/* ---------------- CASE STUDIES ---------------- */
adminRoutes.get('/case-studies', async (c) => {
  const db = getDb(c.env);
  const items = await db.select().from(schema.caseStudies).orderBy(desc(schema.caseStudies.updatedAt));
  return c.json({ items });
});

adminRoutes.post('/case-studies', async (c) => {
  const parsed = caseStudyInputSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) {
    return c.json({ error: parsed.error.issues[0]?.message || 'Invalid case study data.' }, 400);
  }
  const db = getDb(c.env);
  try {
    const [created] = await db
      .insert(schema.caseStudies)
      .values({
        ...parsed.data,
        slug: normalizeSlug(parsed.data.slug || parsed.data.title),
        publishedAt: parsed.data.publicationStatus === 'published' ? new Date() : null,
      })
      .returning();
    await logAdminActivity(db, actorEmail(c), 'create', 'case_study', created.id, `Created case study "${created.title}"`);
    return c.json({ item: created }, 201);
  } catch (err) {
    const info = parseJsonError(err);
    return c.json({ error: info.error }, info.status);
  }
});

adminRoutes.put('/case-studies/:id', async (c) => {
  const id = c.req.param('id');
  const parsed = caseStudyInputSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) {
    return c.json({ error: parsed.error.issues[0]?.message || 'Invalid case study data.' }, 400);
  }
  const db = getDb(c.env);
  try {
    const [updated] = await db
      .update(schema.caseStudies)
      .set({
        ...parsed.data,
        slug: normalizeSlug(parsed.data.slug || parsed.data.title),
        publishedAt: parsed.data.publicationStatus === 'published' ? new Date() : null,
        updatedAt: new Date(),
      })
      .where(eq(schema.caseStudies.id, id))
      .returning();
    if (!updated) return c.json({ error: 'Case study not found.' }, 404);
    await logAdminActivity(db, actorEmail(c), 'update', 'case_study', id, `Updated case study "${updated.title}"`);
    return c.json({ item: updated });
  } catch (err) {
    const info = parseJsonError(err);
    return c.json({ error: info.error }, info.status);
  }
});

adminRoutes.delete('/case-studies/:id', async (c) => {
  const id = c.req.param('id');
  const db = getDb(c.env);
  const [deleted] = await db.delete(schema.caseStudies).where(eq(schema.caseStudies.id, id)).returning();
  if (!deleted) return c.json({ error: 'Case study not found.' }, 404);
  await logAdminActivity(db, actorEmail(c), 'delete', 'case_study', id, `Deleted case study "${deleted.title}"`);
  return c.json({ ok: true });
});

/* ---------------- SKILL CATEGORIES & SKILLS ---------------- */
adminRoutes.get('/skill-categories', async (c) => {
  const db = getDb(c.env);
  const items = await db.select().from(schema.skillCategories).orderBy(asc(schema.skillCategories.displayOrder));
  return c.json({ items });
});

adminRoutes.post('/skill-categories', async (c) => {
  const parsed = skillCategoryInputSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return c.json({ error: parsed.error.issues[0]?.message || 'Invalid category.' }, 400);
  const db = getDb(c.env);
  try {
    const [created] = await db
      .insert(schema.skillCategories)
      .values({ ...parsed.data, slug: normalizeSlug(parsed.data.slug || parsed.data.name) })
      .returning();
    return c.json({ item: created }, 201);
  } catch (err) {
    const info = parseJsonError(err);
    return c.json({ error: info.error }, info.status);
  }
});

adminRoutes.put('/skill-categories/:id', async (c) => {
  const id = c.req.param('id');
  const parsed = skillCategoryInputSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return c.json({ error: parsed.error.issues[0]?.message || 'Invalid category.' }, 400);
  const db = getDb(c.env);
  const [updated] = await db
    .update(schema.skillCategories)
    .set({ ...parsed.data, slug: normalizeSlug(parsed.data.slug || parsed.data.name), updatedAt: new Date() })
    .where(eq(schema.skillCategories.id, id))
    .returning();
  if (!updated) return c.json({ error: 'Category not found.' }, 404);
  return c.json({ item: updated });
});

adminRoutes.delete('/skill-categories/:id', async (c) => {
  const id = c.req.param('id');
  const db = getDb(c.env);
  const [deleted] = await db.delete(schema.skillCategories).where(eq(schema.skillCategories.id, id)).returning();
  if (!deleted) return c.json({ error: 'Category not found.' }, 404);
  return c.json({ ok: true });
});

adminRoutes.get('/skills', async (c) => {
  const db = getDb(c.env);
  const [categories, items] = await Promise.all([
    db.select().from(schema.skillCategories).orderBy(asc(schema.skillCategories.displayOrder)),
    db.select().from(schema.skills).orderBy(asc(schema.skills.displayOrder)),
  ]);
  return c.json({ categories, items });
});

adminRoutes.post('/skills', async (c) => {
  const parsed = skillInputSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return c.json({ error: parsed.error.issues[0]?.message || 'Invalid skill.' }, 400);
  const db = getDb(c.env);
  const [created] = await db.insert(schema.skills).values({ ...parsed.data, categoryId: parsed.data.categoryId ?? null }).returning();
  await logAdminActivity(db, actorEmail(c), 'create', 'skill', created.id, `Added skill "${created.name}"`);
  return c.json({ item: created }, 201);
});

adminRoutes.put('/skills/:id', async (c) => {
  const id = c.req.param('id');
  const parsed = skillInputSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return c.json({ error: parsed.error.issues[0]?.message || 'Invalid skill.' }, 400);
  const db = getDb(c.env);
  const [updated] = await db
    .update(schema.skills)
    .set({ ...parsed.data, categoryId: parsed.data.categoryId ?? null, updatedAt: new Date() })
    .where(eq(schema.skills.id, id))
    .returning();
  if (!updated) return c.json({ error: 'Skill not found.' }, 404);
  await logAdminActivity(db, actorEmail(c), 'update', 'skill', id, `Updated skill "${updated.name}"`);
  return c.json({ item: updated });
});

adminRoutes.delete('/skills/:id', async (c) => {
  const id = c.req.param('id');
  const db = getDb(c.env);
  const [deleted] = await db.delete(schema.skills).where(eq(schema.skills.id, id)).returning();
  if (!deleted) return c.json({ error: 'Skill not found.' }, 404);
  await logAdminActivity(db, actorEmail(c), 'delete', 'skill', id, `Deleted skill "${deleted.name}"`);
  return c.json({ ok: true });
});

/* ---------------- SERVICES ---------------- */
adminRoutes.get('/services', async (c) => {
  const db = getDb(c.env);
  const [rows, features] = await Promise.all([
    db.select().from(schema.services).orderBy(asc(schema.services.displayOrder)),
    db.select().from(schema.serviceFeatures).orderBy(asc(schema.serviceFeatures.displayOrder)),
  ]);
  const items = rows.map((s) => ({
    ...s,
    deliverables: features.filter((f) => f.serviceId === s.id).map((f) => f.label),
  }));
  return c.json({ items });
});

adminRoutes.post('/services', async (c) => {
  const parsed = serviceInputSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return c.json({ error: parsed.error.issues[0]?.message || 'Invalid service.' }, 400);
  const db = getDb(c.env);
  const { deliverables, ...rest } = parsed.data;
  try {
    const [created] = await db
      .insert(schema.services)
      .values({ ...rest, slug: normalizeSlug(rest.slug || rest.title) })
      .returning();
    for (let i = 0; i < deliverables.length; i++) {
      await db.insert(schema.serviceFeatures).values({
        serviceId: created.id,
        label: deliverables[i],
        displayOrder: i + 1,
      });
    }
    await logAdminActivity(db, actorEmail(c), 'create', 'service', created.id, `Created service "${created.title}"`);
    return c.json({ item: { ...created, deliverables } }, 201);
  } catch (err) {
    const info = parseJsonError(err);
    return c.json({ error: info.error }, info.status);
  }
});

adminRoutes.put('/services/:id', async (c) => {
  const id = c.req.param('id');
  const parsed = serviceInputSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return c.json({ error: parsed.error.issues[0]?.message || 'Invalid service.' }, 400);
  const db = getDb(c.env);
  const { deliverables, ...rest } = parsed.data;
  const [updated] = await db
    .update(schema.services)
    .set({ ...rest, slug: normalizeSlug(rest.slug || rest.title), updatedAt: new Date() })
    .where(eq(schema.services.id, id))
    .returning();
  if (!updated) return c.json({ error: 'Service not found.' }, 404);
  await db.delete(schema.serviceFeatures).where(eq(schema.serviceFeatures.serviceId, id));
  for (let i = 0; i < deliverables.length; i++) {
    await db.insert(schema.serviceFeatures).values({
      serviceId: id,
      label: deliverables[i],
      displayOrder: i + 1,
    });
  }
  await logAdminActivity(db, actorEmail(c), 'update', 'service', id, `Updated service "${updated.title}"`);
  return c.json({ item: { ...updated, deliverables } });
});

adminRoutes.delete('/services/:id', async (c) => {
  const id = c.req.param('id');
  const db = getDb(c.env);
  const [deleted] = await db.delete(schema.services).where(eq(schema.services.id, id)).returning();
  if (!deleted) return c.json({ error: 'Service not found.' }, 404);
  await logAdminActivity(db, actorEmail(c), 'delete', 'service', id, `Deleted service "${deleted.title}"`);
  return c.json({ ok: true });
});

/* ---------------- EXPERIENCE ---------------- */
adminRoutes.get('/experience', async (c) => {
  const db = getDb(c.env);
  const items = await db.select().from(schema.experience).orderBy(asc(schema.experience.displayOrder));
  return c.json({ items });
});

adminRoutes.post('/experience', async (c) => {
  const parsed = experienceInputSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return c.json({ error: parsed.error.issues[0]?.message || 'Invalid experience entry.' }, 400);
  const db = getDb(c.env);
  const [created] = await db.insert(schema.experience).values(parsed.data).returning();
  await logAdminActivity(db, actorEmail(c), 'create', 'experience', created.id, `Added experience "${created.role}"`);
  return c.json({ item: created }, 201);
});

adminRoutes.put('/experience/:id', async (c) => {
  const id = c.req.param('id');
  const parsed = experienceInputSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return c.json({ error: parsed.error.issues[0]?.message || 'Invalid experience entry.' }, 400);
  const db = getDb(c.env);
  const [updated] = await db.update(schema.experience).set({ ...parsed.data, updatedAt: new Date() }).where(eq(schema.experience.id, id)).returning();
  if (!updated) return c.json({ error: 'Entry not found.' }, 404);
  await logAdminActivity(db, actorEmail(c), 'update', 'experience', id, `Updated experience "${updated.role}"`);
  return c.json({ item: updated });
});

adminRoutes.delete('/experience/:id', async (c) => {
  const id = c.req.param('id');
  const db = getDb(c.env);
  const [deleted] = await db.delete(schema.experience).where(eq(schema.experience.id, id)).returning();
  if (!deleted) return c.json({ error: 'Entry not found.' }, 404);
  return c.json({ ok: true });
});

/* ---------------- EDUCATION ---------------- */
adminRoutes.get('/education', async (c) => {
  const db = getDb(c.env);
  const items = await db.select().from(schema.education).orderBy(asc(schema.education.displayOrder));
  return c.json({ items });
});

adminRoutes.post('/education', async (c) => {
  const parsed = educationInputSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return c.json({ error: parsed.error.issues[0]?.message || 'Invalid education entry.' }, 400);
  const db = getDb(c.env);
  const [created] = await db.insert(schema.education).values({ ...parsed.data, certificateMediaId: parsed.data.certificateMediaId ?? null }).returning();
  await logAdminActivity(db, actorEmail(c), 'create', 'education', created.id, `Added education "${created.qualification}"`);
  return c.json({ item: created }, 201);
});

adminRoutes.put('/education/:id', async (c) => {
  const id = c.req.param('id');
  const parsed = educationInputSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return c.json({ error: parsed.error.issues[0]?.message || 'Invalid education entry.' }, 400);
  const db = getDb(c.env);
  const [updated] = await db.update(schema.education).set({ ...parsed.data, certificateMediaId: parsed.data.certificateMediaId ?? null, updatedAt: new Date() }).where(eq(schema.education.id, id)).returning();
  if (!updated) return c.json({ error: 'Entry not found.' }, 404);
  return c.json({ item: updated });
});

adminRoutes.delete('/education/:id', async (c) => {
  const id = c.req.param('id');
  const db = getDb(c.env);
  const [deleted] = await db.delete(schema.education).where(eq(schema.education.id, id)).returning();
  if (!deleted) return c.json({ error: 'Entry not found.' }, 404);
  return c.json({ ok: true });
});

/* ---------------- CERTIFICATIONS ---------------- */
adminRoutes.get('/certifications', async (c) => {
  const db = getDb(c.env);
  const items = await db.select().from(schema.certifications).orderBy(asc(schema.certifications.displayOrder));
  return c.json({ items });
});

adminRoutes.post('/certifications', async (c) => {
  const parsed = certificationInputSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return c.json({ error: parsed.error.issues[0]?.message || 'Invalid certification.' }, 400);
  const db = getDb(c.env);
  const [created] = await db.insert(schema.certifications).values({ ...parsed.data, certificateMediaId: parsed.data.certificateMediaId ?? null }).returning();
  await logAdminActivity(db, actorEmail(c), 'create', 'certification', created.id, `Added certification "${created.name}"`);
  return c.json({ item: created }, 201);
});

adminRoutes.put('/certifications/:id', async (c) => {
  const id = c.req.param('id');
  const parsed = certificationInputSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return c.json({ error: parsed.error.issues[0]?.message || 'Invalid certification.' }, 400);
  const db = getDb(c.env);
  const [updated] = await db.update(schema.certifications).set({ ...parsed.data, certificateMediaId: parsed.data.certificateMediaId ?? null, updatedAt: new Date() }).where(eq(schema.certifications.id, id)).returning();
  if (!updated) return c.json({ error: 'Certification not found.' }, 404);
  return c.json({ item: updated });
});

adminRoutes.delete('/certifications/:id', async (c) => {
  const id = c.req.param('id');
  const db = getDb(c.env);
  const [deleted] = await db.delete(schema.certifications).where(eq(schema.certifications.id, id)).returning();
  if (!deleted) return c.json({ error: 'Certification not found.' }, 404);
  return c.json({ ok: true });
});

/* ---------------- TESTIMONIALS ---------------- */
adminRoutes.get('/testimonials', async (c) => {
  const db = getDb(c.env);
  const items = await db.select().from(schema.testimonials).orderBy(asc(schema.testimonials.displayOrder));
  return c.json({ items });
});

adminRoutes.post('/testimonials', async (c) => {
  const parsed = testimonialInputSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return c.json({ error: parsed.error.issues[0]?.message || 'Invalid testimonial.' }, 400);
  const db = getDb(c.env);
  const [created] = await db.insert(schema.testimonials).values({ ...parsed.data, avatarMediaId: parsed.data.avatarMediaId ?? null }).returning();
  await logAdminActivity(db, actorEmail(c), 'create', 'testimonial', created.id, `Added testimonial from "${created.personName}"`);
  return c.json({ item: created }, 201);
});

adminRoutes.put('/testimonials/:id', async (c) => {
  const id = c.req.param('id');
  const parsed = testimonialInputSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return c.json({ error: parsed.error.issues[0]?.message || 'Invalid testimonial.' }, 400);
  const db = getDb(c.env);
  const [updated] = await db.update(schema.testimonials).set({ ...parsed.data, avatarMediaId: parsed.data.avatarMediaId ?? null, updatedAt: new Date() }).where(eq(schema.testimonials.id, id)).returning();
  if (!updated) return c.json({ error: 'Testimonial not found.' }, 404);
  return c.json({ item: updated });
});

adminRoutes.delete('/testimonials/:id', async (c) => {
  const id = c.req.param('id');
  const db = getDb(c.env);
  const [deleted] = await db.delete(schema.testimonials).where(eq(schema.testimonials.id, id)).returning();
  if (!deleted) return c.json({ error: 'Testimonial not found.' }, 404);
  return c.json({ ok: true });
});

/* ---------------- PRICING PACKAGES ---------------- */
adminRoutes.get('/pricing', async (c) => {
  const db = getDb(c.env);
  const [rows, features] = await Promise.all([
    db.select().from(schema.pricingPackages).orderBy(asc(schema.pricingPackages.displayOrder)),
    db.select().from(schema.pricingFeatures).orderBy(asc(schema.pricingFeatures.displayOrder)),
  ]);
  const items = rows.map((p) => ({
    ...p,
    features: features.filter((f) => f.packageId === p.id).map((f) => f.label),
  }));
  return c.json({ items });
});

adminRoutes.post('/pricing', async (c) => {
  const parsed = pricingPackageInputSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return c.json({ error: parsed.error.issues[0]?.message || 'Invalid pricing package.' }, 400);
  const db = getDb(c.env);
  const { features, ...rest } = parsed.data;
  const [created] = await db.insert(schema.pricingPackages).values(rest).returning();
  for (let i = 0; i < features.length; i++) {
    await db.insert(schema.pricingFeatures).values({ packageId: created.id, label: features[i], displayOrder: i + 1 });
  }
  await logAdminActivity(db, actorEmail(c), 'create', 'pricing', created.id, `Added pricing package "${created.name}"`);
  return c.json({ item: { ...created, features } }, 201);
});

adminRoutes.put('/pricing/:id', async (c) => {
  const id = c.req.param('id');
  const parsed = pricingPackageInputSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return c.json({ error: parsed.error.issues[0]?.message || 'Invalid pricing package.' }, 400);
  const db = getDb(c.env);
  const { features, ...rest } = parsed.data;
  const [updated] = await db.update(schema.pricingPackages).set({ ...rest, updatedAt: new Date() }).where(eq(schema.pricingPackages.id, id)).returning();
  if (!updated) return c.json({ error: 'Package not found.' }, 404);
  await db.delete(schema.pricingFeatures).where(eq(schema.pricingFeatures.packageId, id));
  for (let i = 0; i < features.length; i++) {
    await db.insert(schema.pricingFeatures).values({ packageId: id, label: features[i], displayOrder: i + 1 });
  }
  return c.json({ item: { ...updated, features } });
});

adminRoutes.delete('/pricing/:id', async (c) => {
  const id = c.req.param('id');
  const db = getDb(c.env);
  const [deleted] = await db.delete(schema.pricingPackages).where(eq(schema.pricingPackages.id, id)).returning();
  if (!deleted) return c.json({ error: 'Package not found.' }, 404);
  return c.json({ ok: true });
});

/* ---------------- FAQS ---------------- */
adminRoutes.get('/faqs', async (c) => {
  const db = getDb(c.env);
  const items = await db.select().from(schema.faqs).orderBy(asc(schema.faqs.displayOrder));
  return c.json({ items });
});

adminRoutes.post('/faqs', async (c) => {
  const parsed = faqInputSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return c.json({ error: parsed.error.issues[0]?.message || 'Invalid FAQ.' }, 400);
  const db = getDb(c.env);
  const [created] = await db.insert(schema.faqs).values(parsed.data).returning();
  return c.json({ item: created }, 201);
});

adminRoutes.put('/faqs/:id', async (c) => {
  const id = c.req.param('id');
  const parsed = faqInputSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return c.json({ error: parsed.error.issues[0]?.message || 'Invalid FAQ.' }, 400);
  const db = getDb(c.env);
  const [updated] = await db.update(schema.faqs).set({ ...parsed.data, updatedAt: new Date() }).where(eq(schema.faqs.id, id)).returning();
  if (!updated) return c.json({ error: 'FAQ not found.' }, 404);
  return c.json({ item: updated });
});

adminRoutes.delete('/faqs/:id', async (c) => {
  const id = c.req.param('id');
  const db = getDb(c.env);
  const [deleted] = await db.delete(schema.faqs).where(eq(schema.faqs.id, id)).returning();
  if (!deleted) return c.json({ error: 'FAQ not found.' }, 404);
  return c.json({ ok: true });
});

/* ---------------- CONTACT MESSAGES ---------------- */
adminRoutes.get('/messages', async (c) => {
  const db = getDb(c.env);
  const status = c.req.query('status');
  const rows = status && ['unread', 'read', 'archived'].includes(status)
    ? await db
        .select()
        .from(schema.contactMessages)
        .where(eq(schema.contactMessages.status, status as 'unread' | 'read' | 'archived'))
        .orderBy(desc(schema.contactMessages.createdAt))
    : await db.select().from(schema.contactMessages).orderBy(desc(schema.contactMessages.createdAt));

  return c.json({ items: rows });
});

adminRoutes.patch('/messages/:id', async (c) => {
  const id = c.req.param('id');
  const body = (await c.req.json().catch(() => null)) as { status?: string } | null;
  if (!body?.status || !['unread', 'read', 'archived'].includes(body.status)) {
    return c.json({ error: 'Invalid status.' }, 400);
  }
  const db = getDb(c.env);
  const [updated] = await db
    .update(schema.contactMessages)
    .set({ status: body.status as 'unread' | 'read' | 'archived', updatedAt: new Date() })
    .where(eq(schema.contactMessages.id, id))
    .returning();
  if (!updated) return c.json({ error: 'Message not found.' }, 404);
  return c.json({ item: updated });
});

adminRoutes.delete('/messages/:id', async (c) => {
  const id = c.req.param('id');
  const db = getDb(c.env);
  const [deleted] = await db.delete(schema.contactMessages).where(eq(schema.contactMessages.id, id)).returning();
  if (!deleted) return c.json({ error: 'Message not found.' }, 404);
  await logAdminActivity(db, actorEmail(c), 'delete', 'contact_message', id, `Deleted inquiry from "${deleted.senderEmail}"`);
  return c.json({ ok: true });
});

function isValidMediaPayload(bytes: Uint8Array, mimeType: string): boolean {
  const ascii = (start: number, end: number) =>
    new TextDecoder().decode(bytes.subarray(start, end));

  switch (mimeType) {
    case 'image/jpeg':
      return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    case 'image/png':
      return bytes.length >= 8 &&
        bytes[0] === 0x89 && ascii(1, 4) === 'PNG' &&
        bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a;
    case 'image/webp':
      return ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP';
    case 'image/avif':
      return ascii(4, 8) === 'ftyp' && ['avif', 'avis'].includes(ascii(8, 12));
    case 'image/svg+xml': {
      const head = ascii(0, Math.min(bytes.length, 8192));
      return /^\\s*(?:<\\?xml[^>]*>\\s*)?<svg[\\s>]/i.test(head) &&
        !/<script|<foreignObject|on[a-z]+\\s*=|javascript:/i.test(head);
    }
    case 'application/pdf':
      return ascii(0, 5) === '%PDF-';
    default:
      return false;
  }
}

/* ---------------- MEDIA LIBRARY ---------------- */
adminRoutes.get('/media', async (c) => {
  const db = getDb(c.env);
  const rows = await db.select().from(schema.mediaAssets).orderBy(desc(schema.mediaAssets.createdAt));
  const items = await Promise.all(
    rows.map(async (item) => ({
      ...item,
      downloadUrl:
        item.visibility === 'public'
          ? new URL(`/api/public/media/${item.id}`, c.req.url).toString()
          : await createStorageDownloadUrl(c.env, item.storagePath, 3600),
    }))
  );
  return c.json({ items });
});

adminRoutes.post('/media/upload', async (c) => {
  const form = await c.req.formData().catch(() => null);
  if (!form) return c.json({ error: 'Expected a multipart file upload.' }, 400);

  const file = form.get('file');
  if (!(file instanceof File)) return c.json({ error: 'Select a file to upload.' }, 400);
  if (file.size < 1 || file.size > 25 * 1024 * 1024) {
    return c.json({ error: 'Files must be between 1 byte and 25 MB.' }, 400);
  }

  const allowedMimeTypes = new Set([
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/avif',
    'image/svg+xml',
    'application/pdf',
  ]);
  if (!allowedMimeTypes.has(file.type)) {
    return c.json({ error: 'Only JPEG, PNG, WebP, AVIF, SVG, and PDF files are accepted.' }, 400);
  }

  const visibilityValue = form.get('visibility');
  if (visibilityValue !== 'public' && visibilityValue !== 'private') {
    return c.json({ error: 'Choose public or private media visibility.' }, 400);
  }

  const safeFileName =
    file.name
      .normalize('NFKC')
      .replace(/[^a-zA-Z0-9._-]+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^\.+/, '')
      .slice(0, 180) || 'portfolio-upload';
  const id = crypto.randomUUID();
  const storagePath = `portfolio/${visibilityValue}/${id}-${safeFileName}`;
  const downloadUrl = `/api/public/media/${id}`;
  const altText = String(form.get('altText') || '').trim().slice(0, 300);
  const caption = String(form.get('caption') || '').trim().slice(0, 500);
  const widthValue = Number(form.get('width'));
  const heightValue = Number(form.get('height'));
  const width = Number.isInteger(widthValue) && widthValue > 0 ? widthValue : null;
  const height = Number.isInteger(heightValue) && heightValue > 0 ? heightValue : null;

  try {
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (!isValidMediaPayload(bytes, file.type)) {
      return c.json({ error: 'The file contents do not match the selected media type.' }, 400);
    }
    await uploadStorageObject(c.env, storagePath, bytes, file.type);

    const responseDownloadUrl =
      visibilityValue === 'public'
        ? downloadUrl
        : await createStorageDownloadUrl(c.env, storagePath, 3600);
    const db = getDb(c.env);
    const [created] = await db
      .insert(schema.mediaAssets)
      .values({
        id,
        storagePath,
        downloadUrl,
        thumbnailUrl: null,
        fileName: safeFileName,
        originalFileName: file.name.slice(0, 255),
        mimeType: file.type,
        fileSize: file.size,
        width,
        height,
        altText,
        caption,
        visibility: visibilityValue,
      })
      .returning();

    await logAdminActivity(
      db,
      actorEmail(c),
      'create',
      'media',
      created.id,
      `Uploaded original media "${created.originalFileName}" to Neon Object Storage`
    );

    const item = {
      ...created,
      downloadUrl: responseDownloadUrl,
    };
    return c.json({ item }, 201);
  } catch (error) {
    await deleteStorageObject(c.env, storagePath).catch(() => undefined);
    console.error('Neon media upload failed:', error instanceof Error ? error.message : 'Unknown error');
    return c.json(
      { error: error instanceof Error ? error.message : 'Unable to upload media to Neon Object Storage.' },
      502
    );
  }
});

adminRoutes.patch('/media/:id', async (c) => {
  const id = c.req.param('id');
  const parsed = mediaAssetUpdateSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return c.json({ error: parsed.error.issues[0]?.message || 'Invalid media update.' }, 400);

  const db = getDb(c.env);
  const [updated] = await db
    .update(schema.mediaAssets)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(eq(schema.mediaAssets.id, id))
    .returning();
  if (!updated) return c.json({ error: 'Media asset not found.' }, 404);

  await logAdminActivity(db, actorEmail(c), 'update', 'media', id, `Updated media metadata for "${updated.originalFileName}"`);
  return c.json({
    item: {
      ...updated,
      downloadUrl:
        updated.visibility === 'public'
          ? new URL(`/api/public/media/${updated.id}`, c.req.url).toString()
          : await createStorageDownloadUrl(c.env, updated.storagePath, 3600),
    },
  });
});

adminRoutes.delete('/media/:id', async (c) => {
  const id = c.req.param('id');
  const db = getDb(c.env);

  // Safe reference check before deleting media metadata.
  const [projRefs, imgRefs, siteRefs, eduRefs, certRefs, testRefs] = await Promise.all([
    db.select({ id: schema.projects.id }).from(schema.projects).where(eq(schema.projects.coverImageId, id)).limit(1),
    db.select({ id: schema.projectImages.id }).from(schema.projectImages).where(eq(schema.projectImages.mediaAssetId, id)).limit(1),
    db.select({ id: schema.siteSettings.id }).from(schema.siteSettings).where(eq(schema.siteSettings.profileImageId, id)).limit(1),
    db.select({ id: schema.education.id }).from(schema.education).where(eq(schema.education.certificateMediaId, id)).limit(1),
    db.select({ id: schema.certifications.id }).from(schema.certifications).where(eq(schema.certifications.certificateMediaId, id)).limit(1),
    db.select({ id: schema.testimonials.id }).from(schema.testimonials).where(eq(schema.testimonials.avatarMediaId, id)).limit(1),
  ]);

  if (
    projRefs.length > 0 ||
    imgRefs.length > 0 ||
    siteRefs.length > 0 ||
    eduRefs.length > 0 ||
    certRefs.length > 0 ||
    testRefs.length > 0
  ) {
    return c.json(
      {
        error:
          'This media asset is currently referenced by a project, profile, certificate, or testimonial. Detach it before deleting.',
      },
      409
    );
  }

  const [deleted] = await db.delete(schema.mediaAssets).where(eq(schema.mediaAssets.id, id)).returning();
  if (!deleted) return c.json({ error: 'Media asset not found.' }, 404);

  let storageCleanupPending = false;
  try {
    await deleteStorageObject(c.env, deleted.storagePath);
  } catch (error) {
    storageCleanupPending = true;
    console.error('Neon media object cleanup failed:', error instanceof Error ? error.message : 'Unknown error');
  }

  await logAdminActivity(db, actorEmail(c), 'delete', 'media', id, `Removed media record "${deleted.originalFileName}"`);
  return c.json({ ok: true, storageCleanupPending });
});

/* ---------------- SITE SETTINGS, HOMEPAGE, ABOUT ---------------- */
adminRoutes.get('/settings', async (c) => {
  const db = getDb(c.env);
  const [settings, homepage, about] = await Promise.all([
    db.select().from(schema.siteSettings).limit(1),
    db.select().from(schema.homepageContent).limit(1),
    db.select().from(schema.aboutContent).limit(1),
  ]);
  return c.json({
    siteSettings: settings[0] ?? null,
    homepageContent: homepage[0] ?? null,
    aboutContent: about[0] ?? null,
  });
});

adminRoutes.put('/settings/site', async (c) => {
  const parsed = siteSettingsInputSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return c.json({ error: parsed.error.issues[0]?.message || 'Invalid site settings.' }, 400);
  const db = getDb(c.env);
  const payload = { id: 'default', ...parsed.data, profileImageId: parsed.data.profileImageId ?? null, updatedAt: new Date() };
  const [saved] = await db
    .insert(schema.siteSettings)
    .values(payload)
    .onConflictDoUpdate({ target: schema.siteSettings.id, set: payload })
    .returning();
  await logAdminActivity(db, actorEmail(c), 'update', 'site_settings', 'default', 'Updated general website settings');
  return c.json({ item: saved });
});

adminRoutes.put('/settings/homepage', async (c) => {
  const parsed = homepageContentInputSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return c.json({ error: parsed.error.issues[0]?.message || 'Invalid homepage content.' }, 400);
  const db = getDb(c.env);
  const payload = { id: 'default', ...parsed.data, updatedAt: new Date() };
  const [saved] = await db
    .insert(schema.homepageContent)
    .values(payload)
    .onConflictDoUpdate({ target: schema.homepageContent.id, set: payload })
    .returning();
  await logAdminActivity(db, actorEmail(c), 'update', 'homepage_content', 'default', 'Updated homepage content');
  return c.json({ item: saved });
});

adminRoutes.put('/settings/about', async (c) => {
  const parsed = aboutContentInputSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return c.json({ error: parsed.error.issues[0]?.message || 'Invalid about content.' }, 400);
  const db = getDb(c.env);
  const payload = { id: 'default', ...parsed.data, updatedAt: new Date() };
  const [saved] = await db
    .insert(schema.aboutContent)
    .values(payload)
    .onConflictDoUpdate({ target: schema.aboutContent.id, set: payload })
    .returning();
  await logAdminActivity(db, actorEmail(c), 'update', 'about_content', 'default', 'Updated about page content');
  return c.json({ item: saved });
});

/* ---------------- SOCIAL LINKS ---------------- */
adminRoutes.get('/social-links', async (c) => {
  const db = getDb(c.env);
  const items = await db.select().from(schema.socialLinks).orderBy(asc(schema.socialLinks.displayOrder));
  return c.json({ items });
});

adminRoutes.post('/social-links', async (c) => {
  const parsed = socialLinkInputSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return c.json({ error: parsed.error.issues[0]?.message || 'Invalid social link.' }, 400);
  const db = getDb(c.env);
  const [created] = await db.insert(schema.socialLinks).values(parsed.data).returning();
  return c.json({ item: created }, 201);
});

adminRoutes.put('/social-links/:id', async (c) => {
  const id = c.req.param('id');
  const parsed = socialLinkInputSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return c.json({ error: parsed.error.issues[0]?.message || 'Invalid social link.' }, 400);
  const db = getDb(c.env);
  const [updated] = await db.update(schema.socialLinks).set({ ...parsed.data, updatedAt: new Date() }).where(eq(schema.socialLinks.id, id)).returning();
  if (!updated) return c.json({ error: 'Social link not found.' }, 404);
  return c.json({ item: updated });
});

adminRoutes.delete('/social-links/:id', async (c) => {
  const id = c.req.param('id');
  const db = getDb(c.env);
  const [deleted] = await db.delete(schema.socialLinks).where(eq(schema.socialLinks.id, id)).returning();
  if (!deleted) return c.json({ error: 'Social link not found.' }, 404);
  return c.json({ ok: true });
});

/* ---------------- SEO METADATA ---------------- */
adminRoutes.get('/seo', async (c) => {
  const db = getDb(c.env);
  const items = await db.select().from(schema.seoMetadata).orderBy(asc(schema.seoMetadata.pageKey));
  return c.json({ items });
});

adminRoutes.put('/seo', async (c) => {
  const parsed = seoMetadataInputSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return c.json({ error: parsed.error.issues[0]?.message || 'Invalid SEO metadata.' }, 400);
  const db = getDb(c.env);
  const payload = { ...parsed.data, updatedAt: new Date() };
  const [saved] = await db
    .insert(schema.seoMetadata)
    .values(payload)
    .onConflictDoUpdate({
      target: schema.seoMetadata.pageKey,
      set: payload,
    })
    .returning();
  await logAdminActivity(db, actorEmail(c), 'update', 'seo', saved.pageKey, `Updated SEO for "${saved.pageKey}"`);
  return c.json({ item: saved });
});

/* Keep unused import clean if needed */
void or;
