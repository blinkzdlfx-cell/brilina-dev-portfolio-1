# Cloudflare Workers Deployment

The project deploys as one Cloudflare Worker. Wrangler serves the Vite SPA through the `ASSETS` binding and routes `/api/*` requests through Hono.

## Build-Time Frontend Variable

Set this when building the frontend:

- `VITE_NEON_AUTH_URL=/api/auth`

This must remain a same-origin path. Do not set it to the Neon upstream hostname; the Worker proxies auth requests so Better Auth session cookies are first-party to the portfolio domain.

## Worker Variables and Secrets

Set the following in Cloudflare Worker settings or with Wrangler.

Server-side secrets:

```bash
npx wrangler secret put DATABASE_URL
npx wrangler secret put NEON_AUTH_BASE_URL
npx wrangler secret put NEON_AUTH_JWKS_URL
npx wrangler secret put ADMIN_EMAIL
npx wrangler secret put AWS_ACCESS_KEY_ID
npx wrangler secret put AWS_SECRET_ACCESS_KEY
```

Non-secret Worker variables:

- `APP_URL` — exact deployed origin, e.g. `https://portfolio.example.com`.
- `AWS_ENDPOINT_URL_S3` — `https://br-little-block-bgxfww32.storage.c-9.eu-central-1.aws.neon.tech` for the provisioned production main branch.
- `AWS_REGION` — region shown by Neon Storage (the current project uses `eu-central-1`).
- `NEON_STORAGE_BUCKET` — `brilina-portfolio-media`.

The production Neon Auth base URL and JWKS URL are already populated in `.env.example` and documented in `NEON_AUTH_SETUP.md`.
- `ENVIRONMENT` — `production`.

Add the deployed `APP_URL` to Neon Auth trusted origins. Keep `http://localhost:3000` trusted only for local development.

## Local Development

Copy `.env.example` to `.env`, fill in the same server-side values for the development branch, and set `APP_URL=http://localhost:3000`.

```bash
bun install --frozen-lockfile
bun run dev
```

The Express + Vite bridge forwards `/api/*` requests to the same Hono Worker app used in production.

## Deploy

```bash
bun run build
npx wrangler deploy
```

After configuring the production Neon Auth branch and S3 credentials, verify the full browser flow: sign in, password reset, administrator session, media upload, public media delivery, private media preview, and media deletion. A Wrangler dry run alone does not prove those integrations work.
