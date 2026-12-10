# Database and Object Storage

## Neon Project

- **Project:** Brilina Dev Portfolio
- **Project ID:** `hidden-star-30650233`
- **Database:** `portfolio`
- **Primary branch:** `main`
- **Region:** `aws-eu-central-1`
- **PostgreSQL:** 18

## Application Schema

The Drizzle schema in `db/schema/index.ts` owns the portfolio application tables:

- **Site and pages:** `site_settings`, `homepage_content`, `about_content`, `seo_metadata`, `social_links`
- **Portfolio and media metadata:** `projects`, `project_images`, `project_technologies`, `case_studies`, `media_assets`
- **Capabilities and credentials:** `skill_categories`, `skills`, `services`, `service_features`, `experience`, `education`, `certifications`
- **Engagement and audit:** `testimonials`, `pricing_packages`, `pricing_features`, `faqs`, `contact_messages`, `admin_activity_logs`

Neon Managed Better Auth owns its authentication tables separately. Do not add Better Auth managed tables to the Drizzle application schema or apply application migrations to the managed auth schema.

## Migration Workflow

1. Set the Neon connection string in `DATABASE_URL`.
2. Generate migrations after editing `db/schema/index.ts`:
   ```bash
   bun run db:generate
   ```
3. Review the generated SQL, then apply it:
   ```bash
   bun run db:migrate
   ```
4. Optional starter data:
   ```bash
   bun run db:seed
   ```

## Neon Object Storage

- Bucket: `brilina-portfolio-media`
- Access level: private
- S3 endpoint, region, and credentials are branch-specific; retrieve them from Neon Storage settings.
- The Worker uses `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_ENDPOINT_URL_S3`, `AWS_REGION`, and `NEON_STORAGE_BUCKET`.
- The browser never receives storage credentials. Public media access is mediated by the Worker; private administrator previews use one-hour presigned GET URLs.
