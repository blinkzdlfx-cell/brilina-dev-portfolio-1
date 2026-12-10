# Neon Managed Better Auth Setup

## Configuration

The production `main` branch has already been provisioned with Neon Managed Better Auth. Its server-side endpoints are:

- Auth base URL: `https://ep-orange-shadow-bg0gq0lp.neonauth.c-9.eu-central-1.aws.neon.tech/portfolio/auth`
- JWKS URL: `https://ep-orange-shadow-bg0gq0lp.neonauth.c-9.eu-central-1.aws.neon.tech/portfolio/auth/.well-known/jwks.json`

The main branch is configured for email/password sign-in, required email verification, and disabled public sign-up. Local trusted origins `http://localhost:3000` and `http://localhost:5173` are enabled. Add the deployed portfolio origin before production sign-in.

The application uses Neon Managed Better Auth for administrator email/password authentication.

1. Enable Neon Auth for the target Neon branch with the Better Auth provider.
2. Enable email/password authentication.
3. Require email verification.
4. Add the local origin (`http://localhost:3000`) and the deployed portfolio origin to trusted origins.
5. Copy the branch-specific Auth base URL and JWKS URL into the Worker configuration:
   - `NEON_AUTH_BASE_URL`
   - `NEON_AUTH_JWKS_URL`
6. Set `ADMIN_EMAIL` to the exact administrator email address. The Worker only authorizes a token when its email is verified and matches this allowlist.

The browser client uses `VITE_NEON_AUTH_URL=/api/auth`. Do not point the browser directly at the Neon Auth hostname. The Worker proxies the auth endpoints and scopes the Better Auth session cookie to the portfolio origin.

## Create the Initial Administrator

Neon Auth sign-up should not remain publicly enabled.

1. Temporarily enable email/password sign-up in Neon Auth.
2. Set `NEON_AUTH_BASE_URL`, `ADMIN_EMAIL`, and a temporary `ADMIN_PASSWORD` in your local `.env`.
3. Run:
   ```bash
   bun run admin:bootstrap
   ```
4. Verify the administrator email using the verification message sent by Neon Auth.
5. Remove `ADMIN_PASSWORD` from `.env`.
6. Disable email/password sign-up in Neon Auth.
7. Confirm that the same email is configured as the server-side `ADMIN_EMAIL`.

The app does not expose a public registration screen. The bootstrap script creates the first account through the Managed Better Auth sign-up endpoint.

Existing Firebase passwords and Firebase sessions cannot be transferred to Neon Auth. Create a new administrator account and sign in with the new credentials.

## Session and Authorization Model

- The client obtains a Neon Auth JWT using the `@neon/auth` client.
- Requests to `/api/admin/*` send that token as a Bearer token.
- The Worker validates the JWT with Neon Auth's EdDSA JWKS and checks issuer, audience, expiration, issue time, verified email, and `ADMIN_EMAIL`.
- A valid user account that does not match `ADMIN_EMAIL` is not an administrator.

## Neon Object Storage

The production main-branch S3 endpoint is `https://br-little-block-bgxfww32.storage.c-9.eu-central-1.aws.neon.tech` in region `eu-central-1`.

The application uses the private `brilina-portfolio-media` bucket.

1. Confirm the bucket exists on the target Neon branch.
2. Create an S3-compatible credential scoped to storage read/write for the branch.
3. Configure the Worker with `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_ENDPOINT_URL_S3`, `AWS_REGION`, and `NEON_STORAGE_BUCKET`.
4. Keep all S3 credentials server-side. Never add them to a `VITE_*` variable.

Uploads are validated and written by the Worker. Public assets are served through the Worker only when their database visibility is `public`; private media download URLs expire after one hour.
