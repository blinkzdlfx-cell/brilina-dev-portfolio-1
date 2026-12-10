import 'dotenv/config';
import crypto from 'node:crypto';

/**
 * Trusted server-side bootstrap script to grant the `admin: true` custom claim
 * to the explicitly authorized administrator account in Firebase Authentication.
 *
 * Usage:
 *   npx tsx scripts/bootstrap-admin.ts
 *
 * Requires environment variables:
 *   FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY, ADMIN_EMAIL
 */

function base64Url(input: Buffer | string): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

async function getGoogleAccessToken(clientEmail: string, privateKeyPem: string): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const header = base64Url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const payload = base64Url(
    JSON.stringify({
      iss: clientEmail,
      scope: 'https://www.googleapis.com/auth/identitytoolkit https://www.googleapis.com/auth/cloud-platform',
      aud: 'https://oauth2.googleapis.com/token',
      iat: now,
      exp: now + 3600,
    })
  );
  const signingInput = `${header}.${payload}`;
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(signingInput);
  const signature = base64Url(signer.sign(privateKeyPem));

  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: `${signingInput}.${signature}`,
    }),
  });

  const data = (await res.json()) as { access_token?: string; error_description?: string };
  if (!res.ok || !data.access_token) {
    throw new Error(data.error_description || 'Failed to obtain Google OAuth access token.');
  }
  return data.access_token;
}

async function main() {
  const projectId = process.env.FIREBASE_PROJECT_ID?.trim();
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL?.trim();
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n').trim();
  const adminEmail = process.env.ADMIN_EMAIL?.trim();

  if (!projectId || !clientEmail || !privateKey || !adminEmail) {
    console.error(
      'Missing required environment variables: FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY, ADMIN_EMAIL'
    );
    process.exit(1);
  }

  const accessToken = await getGoogleAccessToken(clientEmail, privateKey);
  const baseUrl = `https://identitytoolkit.googleapis.com/v1/projects/${projectId}`;

  const lookupRes = await fetch(`${baseUrl}/accounts:lookup`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email: [adminEmail] }),
  });

  const lookupData = (await lookupRes.json()) as {
    users?: Array<{ localId: string; email: string; emailVerified?: boolean }>;
    error?: { message?: string };
  };

  if (!lookupRes.ok || !lookupData.users?.length) {
    throw new Error(
      lookupData.error?.message || `No Firebase Auth user found for email ${adminEmail}. Create the user in Firebase Console first.`
    );
  }

  const targetUser = lookupData.users[0];
  const updateRes = await fetch(`${baseUrl}/accounts:update`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      localId: targetUser.localId,
      customAttributes: JSON.stringify({ admin: true }),
    }),
  });

  const updateData = (await updateRes.json()) as { error?: { message?: string } };
  if (!updateRes.ok) {
    throw new Error(updateData.error?.message || 'Failed to set admin custom claim.');
  }

  console.log(`Granted admin custom claim to ${targetUser.email} (uid: ${targetUser.localId}).`);
  if (!targetUser.emailVerified) {
    console.log('Note: The admin account email is not yet verified. Complete email verification before signing in.');
  }
}

main().catch((err) => {
  console.error('Bootstrap failed:', err instanceof Error ? err.message : 'Unknown error');
  process.exit(1);
});
