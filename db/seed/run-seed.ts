import 'dotenv/config';
import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import * as schema from '../schema/index';
import {
  STARTER_ABOUT_CONTENT,
  STARTER_HOMEPAGE_CONTENT,
  STARTER_PROJECTS,
  STARTER_SEO_METADATA,
  STARTER_SERVICES,
  STARTER_SITE_SETTINGS,
  STARTER_SKILL_CATEGORIES,
  STARTER_SKILLS,
  STARTER_SOCIAL_LINKS,
} from './starter';

async function main() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    console.error('DATABASE_URL is not set. Configure .env before running db:seed.');
    process.exit(1);
  }

  const sql = neon(databaseUrl);
  const db = drizzle(sql, { schema });

  await db
    .insert(schema.siteSettings)
    .values(STARTER_SITE_SETTINGS)
    .onConflictDoNothing();

  await db
    .insert(schema.homepageContent)
    .values(STARTER_HOMEPAGE_CONTENT)
    .onConflictDoNothing();

  await db
    .insert(schema.aboutContent)
    .values(STARTER_ABOUT_CONTENT)
    .onConflictDoNothing();

  for (const seo of STARTER_SEO_METADATA) {
    await db.insert(schema.seoMetadata).values(seo).onConflictDoNothing();
  }

  for (const cat of STARTER_SKILL_CATEGORIES) {
    await db.insert(schema.skillCategories).values(cat).onConflictDoNothing();
  }

  for (const skill of STARTER_SKILLS) {
    await db.insert(schema.skills).values(skill).onConflictDoNothing();
  }

  for (const service of STARTER_SERVICES) {
    const { deliverables, ...serviceRow } = service;
    await db.insert(schema.services).values(serviceRow).onConflictDoNothing();
    for (let i = 0; i < deliverables.length; i++) {
      await db.insert(schema.serviceFeatures).values({
        serviceId: serviceRow.id,
        label: deliverables[i],
        displayOrder: i + 1,
      });
    }
  }

  for (const project of STARTER_PROJECTS) {
    const { technologies, ...projectRow } = project;
    await db
      .insert(schema.projects)
      .values({
        ...projectRow,
        publishedAt: new Date(),
      })
      .onConflictDoNothing();

    for (let i = 0; i < technologies.length; i++) {
      await db.insert(schema.projectTechnologies).values({
        projectId: projectRow.id,
        name: technologies[i].name,
        category: technologies[i].category,
        displayOrder: i + 1,
      });
    }
  }

  for (const social of STARTER_SOCIAL_LINKS) {
    await db.insert(schema.socialLinks).values(social).onConflictDoNothing();
  }

  console.log('Starter configuration and reference projects seeded.');
}

main().catch((err) => {
  console.error('Seed failed:', err instanceof Error ? err.message : 'Unknown error');
  process.exit(1);
});
