# Firebase Authentication & Storage Setup

1. **Create or Select Project:** Open the Firebase Console and create or select your project.
2. **Enable Email/Password Auth:**
   - Go to **Authentication -> Sign-in method** and enable **Email/Password**.
   - Do **not** expose public sign-up in the app; create your administrator user directly in **Authentication -> Users**.
   - Verify the administrator email address.
3. **Authorized Domains:**
   - Under **Authentication -> Settings -> Authorized domains**, add your Cloudflare Workers domain, custom domain, and `localhost`.
4. **Create Firebase Storage & Apply Security Rules:**
   - Enable **Storage** in the Firebase Console.
   - Deploy `firebase/storage.rules` via Firebase CLI (`firebase deploy --only storage`) or paste its contents into the Storage Rules tab.
   - Rules allow public reads only under `/portfolio/public/**` and require `request.auth.token.admin == true && request.auth.token.email_verified == true` for all uploads and deletes.
5. **Configure Environment Variables:**
   - Set public web config (`VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_APP_ID`).
   - Set server secrets (`FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`, `ADMIN_EMAIL`) from a Firebase Service Account JSON (never commit the JSON file).
6. **Grant Administrator Custom Claim:**
   - Run the trusted server-side bootstrap script once the user exists:
     ```bash
     npx tsx scripts/bootstrap-admin.ts
     ```
   - Sign out and sign back in on `/admin/login` to refresh the ID token claims.
