# Architecture Overview

## Runtime Topology

```
Browser (React SPA)
  ├── Public pages
  │     └── /api/public/* -> Hono -> Neon PostgreSQL
  │
  └── Administrator CMS
        ├── /api/auth/* -> same-origin Worker proxy -> Neon Managed Better Auth
        ├── /api/admin/* -> Bearer token -> EdDSA/JWKS verification
        │                 -> ADMIN_EMAIL allowlist -> Drizzle -> Neon PostgreSQL
        └── Multipart media upload -> Hono -> Neon Object Storage (S3 API)

Cloudflare Worker
  ├── ASSETS binding -> Vite production build
  ├── /api/auth/* -> Neon Auth upstream, with session cookies scoped to the app origin
  ├── /api/public/* -> published portfolio data
  ├── /api/public/media/:id -> public-visibility check -> private S3 bucket read
  └── /api/admin/* -> verified administrator session -> protected CMS operations
```

## Authentication and Authorization

- Neon Managed Better Auth owns email/password accounts, sessions, password resets, and email verification.
- The frontend uses the `@neon/auth` client through the Worker’s same-origin `/api/auth` proxy. This avoids depending on third-party cookies between the app domain and Neon Auth.
- The Worker verifies JWT signatures using Neon Auth’s EdDSA JWKS, validates issuer, audience, expiry, issue time, and verified email, then compares the email against the server-side `ADMIN_EMAIL` allowlist.
- A signed-in user is not automatically an administrator. All CMS routes still pass through `requireAdminAuth`.
- Public sign-up should be disabled after the initial administrator account is created.

## Media and Privacy

- The `brilina-portfolio-media` Neon Object Storage bucket remains private.
- Uploads are sent to the Worker as multipart form data. The Worker validates file type and size, writes the original bytes to the S3-compatible bucket, and stores metadata in `media_assets`.
- Public media is delivered by `/api/public/media/:id`. The Worker checks that the database row is marked `public` before reading the object.
- Private media is returned to authenticated administrators as a presigned download URL with a one-hour expiry.
- The Worker never exposes S3 credentials to the browser.

## Data Boundaries

- Public APIs return published/visible portfolio data only.
- Draft content, private media metadata, contact inbox messages, and administrative mutations remain protected by `requireAdminAuth`.
- Neon Auth manages its own authentication schema; portfolio content remains in the Drizzle-managed application schema.
- Database URLs, Neon Auth upstream/JWKS URLs, administrator allowlist, and S3 credentials are server-side configuration only.
