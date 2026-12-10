# Architecture Overview

## High-Level Topology

```
Browser (React SPA + Firebase Web SDK)
   ├── Public Routes (/, /projects, /about, /services, /contact)
   │      └── GET /api/public/* , POST /api/public/contact
   └── Protected CMS (/admin/*)
          ├── Direct original media uploads -> Firebase Storage (/portfolio/public|private/*)
          └── Authenticated API calls (Authorization: Bearer <Firebase ID Token>) -> /api/admin/*

Cloudflare Worker (worker/index.ts)
   ├── ASSETS binding -> Built Vite React SPA (dist/) with SPA fallback
   └── Hono Router
          ├── /api/public/* -> Neon PostgreSQL read queries (published only) & rate-limited contact inserts
          └── /api/admin/*  -> Web Crypto RS256 Firebase JWT verification -> Drizzle ORM -> Neon PostgreSQL
```

## Key Design Decisions

1. **Zero Node-only dependencies in `worker/`:** Firebase ID tokens are verified via `crypto.subtle` against Google's public JWKs, and Neon connects via `@neondatabase/serverless` HTTP driver (`drizzle-orm/neon-http`), ensuring compatibility with Cloudflare Workers.
2. **Strict Separation of Secrets:** `DATABASE_URL`, `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`, and `ADMIN_EMAIL` remain server-side only. Only public Firebase web SDK config (`VITE_FIREBASE_*`) is exposed to Vite.
3. **Publishing & Privacy Boundary:** Public endpoints query only `publication_status = 'published'` and `is_visible = true` rows. Drafts, unpublished items, contact inbox messages, and private media remain strictly behind `requireAdminAuth`.
4. **Original Media Preservation:** Images uploaded through `/admin/media` go directly to Firebase Storage without resizing or recompression. Neon stores file metadata, natural dimensions, alt text, and captions.
