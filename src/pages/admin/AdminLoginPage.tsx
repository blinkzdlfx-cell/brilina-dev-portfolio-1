import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Lock } from 'lucide-react';
import { ThemeToggle } from '../../components/shared/ThemeToggle';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { useAuth } from '../../hooks/useAuth';

export function AdminLoginPage() {
  const { user, isAdmin, loading, authConfigured, signIn, sendPasswordReset } = useAuth();
  const [mode, setMode] = useState<'login' | 'reset'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'Admin Sign In — Brilina Dev Portfolio';
  }, []);

  if (!loading && user && isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (!firebaseConfigured) {
      setError(
        'Neon administrator sign-in is not configured yet. Please check the application environment.'
      );
      return;
    }

    if (!email.trim()) {
      setError('Please enter your administrator email address.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'reset') {
        await sendPasswordReset(email);
        setNotice('If an administrator account exists for that email, a reset link has been sent.');
      } else {
        if (!password) {
          setError('Please enter your password.');
          setSubmitting(false);
          return;
        }
        await signIn(email, password);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-between bg-[var(--bg-canvas)] px-4 py-8 sm:px-6">
      <div className="mx-auto flex w-full max-w-md items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to portfolio</span>
        </Link>
        <ThemeToggle compact />
      </div>

      <div className="mx-auto my-10 w-full max-w-md space-y-6">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8">
          <div className="flex items-center gap-2.5 text-[var(--accent)]">
            <Lock className="h-5 w-5" aria-hidden="true" />
            <span className="text-xs font-semibold">Administrator Access Only</span>
          </div>
          <h1 className="mt-3 font-display text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            {mode === 'login' ? 'Sign in to Brilina Dev Admin' : 'Reset administrator password'}
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-muted)]">
            {mode === 'login'
              ? 'Sign in to manage your portfolio, projects, and website content.'
              : 'Enter the email address associated with your administrator account to receive a password reset link.'}
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="admin-email">Administrator Email</Label>
              <Input
                id="admin-email"
                type="email"
                autoComplete="email"
                placeholder="admin@brilina.dev"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            {mode === 'login' && (
              <div className="space-y-2">
                <Label htmlFor="admin-password">Password</Label>
                <Input
                  id="admin-password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="rounded-lg border border-[var(--destructive)]/40 bg-[var(--destructive)]/10 p-3 text-xs text-[var(--destructive)] leading-relaxed"
              >
                {error}
              </div>
            )}

            {notice && (
              <div
                role="status"
                className="flex items-start gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 text-xs text-[var(--success)] leading-relaxed"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{notice}</span>
              </div>
            )}

            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting
                ? 'Processing...'
                : mode === 'login'
                ? 'Sign in'
                : 'Send password reset email'}
            </Button>
          </form>

          <div className="mt-4 border-t border-[var(--border-subtle)] pt-4 text-center">
            <button
              type="button"
              onClick={() => {
                setMode(mode === 'login' ? 'reset' : 'login');
                setError(null);
                setNotice(null);
              }}
              className="text-xs font-medium text-[var(--accent)] hover:underline cursor-pointer"
            >
              {mode === 'login' ? 'Forgot password?' : 'Return to sign in'}
            </button>
          </div>
        </div>


      </div>

      <p className="text-center text-xs text-[var(--text-muted)]">
        Private access for Brilina Dev administrators.
      </p>
    </div>
  );
}
