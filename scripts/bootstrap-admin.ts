import 'dotenv/config';

const authBaseUrl = process.env.NEON_AUTH_BASE_URL?.trim();
const adminEmail = process.env.ADMIN_EMAIL?.trim();
const adminPassword = process.env.ADMIN_PASSWORD;
const adminName = process.env.ADMIN_NAME?.trim() || 'Portfolio Administrator';
const appUrl = process.env.APP_URL?.trim() || 'http://localhost:3000';

async function main() {
  if (!authBaseUrl || !adminEmail || !adminPassword) {
    throw new Error('Set NEON_AUTH_BASE_URL, ADMIN_EMAIL, and ADMIN_PASSWORD before running this script.');
  }
  if (adminPassword.length < 12) {
    throw new Error('Use an administrator password with at least 12 characters.');
  }

  const response = await fetch(`${authBaseUrl.replace(/\/+$/, '')}/sign-up/email`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Origin: appUrl,
    },
    body: JSON.stringify({
      name: adminName,
      email: adminEmail,
      password: adminPassword,
    }),
  });

  const result = (await response.json().catch(() => ({}))) as {
    message?: string;
    error?: { message?: string; code?: string } | string;
    user?: { id?: string; email?: string };
  };

  if (!response.ok) {
    const message =
      typeof result.error === 'string'
        ? result.error
        : result.error?.message || result.message || 'Neon Auth rejected the administrator bootstrap request.';
    throw new Error(message);
  }

  console.log(`Administrator account created for ${result.user?.email || adminEmail}.`);
  console.log('Verify the email address using the message sent by Neon Auth.');
  console.log('After verification, disable email/password sign-up in Neon Auth settings.');
  console.log('Remove ADMIN_PASSWORD from your local environment file.');
}

main().catch((error) => {
  console.error('Administrator bootstrap failed:', error instanceof Error ? error.message : 'Unknown error');
  process.exitCode = 1;
});
