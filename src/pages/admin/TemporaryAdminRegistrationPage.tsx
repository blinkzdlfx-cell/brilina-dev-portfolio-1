import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { ThemeToggle } from '../../components/shared/ThemeToggle';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { useAuth } from '../../hooks/useAuth';
import { authClient } from '../../lib/auth';

type SetupStep = 'register' | 'verify' | 'complete';

export function TemporaryAdminRegistrationPage() {
  const { user, isAdmin, loading, signIn } = useAuth();
  const [step, setStep] = useState<SetupStep>('register');
  const [name, setName] = useState('Portfolio Administrator');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!loading && user && isAdmin) return <Navigate to="/admin" replace />;
  if (step === 'complete') return <Navigate to="/admin" replace />;

  const handleRegister = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    if (!name.trim() || !email.trim() || password.length < 12) {
      setError('Enter your name and email, and use a password with at least 12 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
      });
      if (result.error) throw new Error(result.error.message || 'Unable to create the account.');
      setStep('verify');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Account registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerify = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    if (!/^\d{6}$/.test(verificationCode.trim())) {
      setError('Enter the six-digit verification code sent to your email.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/auth/email-otp/verify-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          otp: verificationCode.trim(),
        }),
      });
      const result = (await response.json().catch(() => ({}))) as {
        message?: string;
        error?: { message?: string } | string;
      };
      if (!response.ok) {
        const message = typeof result.error === 'string'
          ? result.error
          : result.error?.message || result.message || 'Email verification failed.';
        throw new Error(message);
      }

      await signIn(email.trim().toLowerCase(), password);
      setStep('complete');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification or administrator sign-in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-between bg-[var(--bg-canvas)] px-4 py-8 sm:px-6">
      <div className="mx-auto flex w-full max-w-md items-center justify-between">
        <Link to="/admin/login" className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to sign in</span>
        </Link>
        <ThemeToggle compact />
      </div>

      <div className="mx-auto my-10 w-full max-w-md">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8">
          <div className="flex items-center gap-2.5 text-[var(--accent)]">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            <span className="text-xs font-semibold">Temporary Administrator Setup</span>
          </div>
          <h1 className="mt-3 font-display text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            {step === 'register' ? 'Create administrator account' : 'Verify your email'}
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-muted)]">
            {step === 'register'
              ? 'Create the initial portfolio administrator account. Use the exact email configured in the Worker ADMIN_EMAIL setting.'
              : `Enter the six-digit verification code sent to ${email}.`}
          </p>

          {step === 'register' ? (
            <form onSubmit={handleRegister} className="mt-6 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="setup-name">Administrator name</Label>
                <Input id="setup-name" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="setup-email">Administrator email</Label>
                <Input id="setup-email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="setup-password">Password</Label>
                <Input id="setup-password" type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} minLength={12} required />
                <p className="text-xs text-[var(--text-muted)]">Use at least 12 characters.</p>
              </div>
              {error && <div role="alert" className="rounded-lg border border-[var(--destructive)]/40 bg-[var(--destructive)]/10 p-3 text-xs text-[var(--destructive)] leading-relaxed">{error}</div>}
              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? 'Creating account...' : 'Create account'}
              </Button>
            </form>
          ) : (
            <form onSubmit={handleVerify} className="mt-6 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="verification-code">Email verification code</Label>
                <Input id="verification-code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={verificationCode} onChange={(event) => setVerificationCode(event.target.value.replace(/\D/g, '').slice(0, 6))} required />
              </div>
              {error && <div role="alert" className="rounded-lg border border-[var(--destructive)]/40 bg-[var(--destructive)]/10 p-3 text-xs text-[var(--destructive)] leading-relaxed">{error}</div>}
              <Button type="submit" className="w-full" disabled={submitting || verificationCode.length !== 6}>
                {submitting ? 'Verifying account...' : 'Verify email and sign in'}
              </Button>
              <button type="button" onClick={() => { setStep('register'); setError(null); }} className="w-full text-xs font-medium text-[var(--accent)] hover:underline">
                Back to account details
              </button>
            </form>
          )}
        </div>
      </div>

      <p className="mx-auto max-w-md text-center text-xs text-[var(--text-muted)]">
        Temporary setup page. Remove this route after administrator registration and verification are complete.
      </p>
    </div>
  );
}
