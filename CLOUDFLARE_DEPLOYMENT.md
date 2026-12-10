# Cloudflare Workers Deployment Guide

This project uses a single Cloudflare Worker (`wrangler.jsonc` -> `worker/index.ts`) to serve both the compiled Vite React SPA (`dist/`) via the `ASSETS` binding and all Hono API routes (`/api/*`).

## 1. Configure Public Build Variables

Vite embeds `VITE_*` variables during `npm run build`. Provide them in `.env.production` or your CI/CD build environment:
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_APP_ID`

## 2. Configure Cloudflare Worker Secrets

Set sensitive server-side credentials via Wrangler (never commit secrets or put them in `wrangler.jsonc`):

```bash
npx wrangler secret put DATABASE_URL
npx wrangler secret put FIREBASE_PROJECT_ID
npx wrangler secret put ADMIN_EMAIL
npx wrangler secret put APP_URL
```

*(Note: `FIREBASE_CLIENT_EMAIL` and `FIREBASE_PRIVATE_KEY` are only needed when running `scripts/bootstrap-admin.ts` locally or in CI; runtime Worker verification uses Google's public JWKs and `FIREBASE_PROJECT_ID`.)*

## 3. Local Worker Testing

Create a `.dev.vars` file (gitignored) with your secrets, build the frontend, and start Wrangler locally:

```bash
npm run build
npm run worker:dev
```

## 4. Production Deployment

```bash
npm run worker:deploy
```

This runs `vite build` followed by `npx wrangler deploy`. To attach a custom domain, configure a Custom Domain under your Worker's **Settings -> Domains & Routes** in the Cloudflare Dashboard and set `APP_URL` to match `https://your-domain.com`.
