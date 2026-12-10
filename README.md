# Brilina Dev Portfolio

Full-stack developer portfolio and authenticated content management system built with React, TypeScript, Vite, Tailwind CSS, shadcn/ui, Motion, Hono on Cloudflare Workers, Neon PostgreSQL (Drizzle ORM), and Firebase Authentication & Storage.

## Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Radix UI (`shadcn/ui`), Lucide icons, Motion, React Router, React Hook Form, Zod
- **Backend API:** Hono (`worker/index.ts`) running on Cloudflare Workers (with `server.ts` Express + Vite bridge for local development)
- **Database:** Neon PostgreSQL (`hidden-star-30650233` / `portfolio`) with Drizzle ORM & SQL migrations (`db/migrations/`)
- **Auth & Media:** Firebase Authentication (admin-only email/password, email verification, password reset, custom `admin` claim) and Firebase Storage (original-quality uploads)

## Quick Start

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and populate your Neon `DATABASE_URL` and Firebase credentials.
3. Apply database migrations and optional initial starter seed:
   ```bash
   npm run db:migrate
   npx tsx db/seed/run-seed.ts
   ```
4. Start local development server:
   ```bash
   npm run dev
   ```
5. Run unit tests & typecheck:
   ```bash
   npm test
   npm run lint
   ```

## Documentation

- `ARCHITECTURE.md` — System architecture and trust boundaries
- `DATABASE.md` — Neon PostgreSQL schema and migration workflow
- `FIREBASE_SETUP.md` — Auth, Storage rules, and admin claim bootstrap
- `CLOUDFLARE_DEPLOYMENT.md` — Worker build, secrets, and deployment
