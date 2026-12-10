# Brilina Dev Portfolio

A full-stack developer portfolio and administrator CMS built with React, TypeScript, Vite, Tailwind CSS, Hono on Cloudflare Workers, Neon PostgreSQL, Neon Managed Better Auth, and Neon Object Storage.

## Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Radix UI, Lucide, Motion, React Router, React Hook Form, and Zod.
- **API/runtime:** Hono on Cloudflare Workers. `server.ts` provides the Express + Vite local development bridge.
- **Database:** Neon PostgreSQL with Drizzle ORM and SQL migrations.
- **Authentication:** Neon Managed Better Auth with email/password, verified-email enforcement, a server-side `ADMIN_EMAIL` allowlist, and a first-party `/api/auth/*` Worker proxy.
- **Media:** Private Neon Object Storage bucket accessed through its S3-compatible API. Public media is streamed through the Worker after a database visibility check; private media uses expiring signed download URLs.

## Quick Start

1. Install Bun 1.4.5 and dependencies:
   ```bash
   bun install --frozen-lockfile
   ```
2. Copy `.env.example` to `.env`. Configure the Neon database, Neon Auth URLs, administrator email, and Neon Object Storage S3 credentials.
3. Apply the portfolio database migrations:
   ```bash
   bun run db:migrate
   ```
4. If the administrator account does not exist, temporarily enable email/password sign-up in Neon Auth, set `ADMIN_PASSWORD` locally, and run:
   ```bash
   bun run admin:bootstrap
   ```
   Verify the administrator email, remove `ADMIN_PASSWORD` from `.env`, then disable public sign-up in Neon Auth.
5. Start local development:
   ```bash
   bun run dev
   ```
6. Validate:
   ```bash
   bun run lint
   bun run test
   bun run build
   ```

## Documentation

- `ARCHITECTURE.md` — Runtime topology, auth boundary, and media delivery.
- `DATABASE.md` — Neon PostgreSQL schema and migration workflow.
- `NEON_AUTH_SETUP.md` — Managed Better Auth and initial administrator setup.
- `CLOUDFLARE_DEPLOYMENT.md` — Worker variables, secrets, and deployment.

## Continuous Integration

GitHub Actions runs on pushes to `main` and pull requests targeting `main`. The workflow installs the frozen Bun lockfile, runs TypeScript validation and the test suite, creates the production build, and performs a Wrangler Cloudflare Worker dry run.
