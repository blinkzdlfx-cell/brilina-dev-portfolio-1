# Database Architecture & Migrations

## Target Neon Project

- **Project Name:** Brilina Dev Portfolio
- **Neon Project ID:** `hidden-star-30650233`
- **Database:** `portfolio`
- **Branch:** `main`
- **Region:** `aws-eu-central-1`
- **PostgreSQL Version:** 18

## Schema Summary (`db/schema/index.ts`)

- **Site & Pages:** `site_settings`, `homepage_content`, `about_content`, `seo_metadata`, `social_links`
- **Portfolio & Media:** `projects`, `project_images`, `project_technologies`, `case_studies`, `media_assets`
- **Capabilities & Credentials:** `skill_categories`, `skills`, `services`, `service_features`, `experience`, `education`, `certifications`
- **Engagement & Audit:** `testimonials`, `pricing_packages`, `pricing_features`, `faqs`, `contact_messages`, `admin_activity_logs`

## Migration & Seed Workflow

1. Set `DATABASE_URL` in `.env` (pointing to Neon project `hidden-star-30650233`, database `portfolio`).
2. Generate migrations after schema edits:
   ```bash
   npm run db:generate
   ```
3. Apply SQL migrations in `db/migrations/`:
   ```bash
   npm run db:migrate
   ```
4. Seed initial configuration and the three editable reference projects (`Beulah Foods`, `Your Portion`, `NELPRITAD CLIENTS`):
   ```bash
   npx tsx db/seed/run-seed.ts
   ```
