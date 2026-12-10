import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authClient, isNeonAuthClientConfigured } from '../lib/auth';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  emailVerified: boolean;
  image?: string | null;
}

interface AuthContextValue {
  user: AuthUser | null;
  isAdmin: boolean;
  emailVerified: boolean;
  loading: boolean;
  authConfigured: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  getFreshToken: () => Promise<string>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);
  const [loading, setLoading] = useState(true);

  const getFreshToken = useCallback(async (): Promise<string> => {
    const result = await authClient.getSession();
    if (result.error) {
      throw new Error(result.error.message || 'Unable to refresh the administrator session.');
    }
    const token = result.data?.session?.token;
    if (!token) throw new Error('Not authenticated.');
    return token;
  }, []);

  const refreshSession = useCallback(async () => {
    if (!isNeonAuthClientConfigured) {
      setUser(null);
      setIsAdmin(false);
      setEmailVerified(false);
      setLoading(false);
      return;
    }

    try {
      const result = await authClient.getSession();
      if (result.error) throw new Error(result.error.message || 'Unable to load the session.');

      const nextUser = result.data?.user as AuthUser | undefined;
      if (!nextUser) {
        setUser(null);
        setIsAdmin(false);
        setEmailVerified(false);
        return;
      }

      setUser(nextUser);
      setEmailVerified(nextUser.emailVerified === true);

      if (nextUser.emailVerified !== true) {
        setIsAdmin(false);
        return;
      }

      const token = await getFreshToken();
      const response = await fetch('/api/admin/session', {
        headers: { Authorization: `Bearer ${token}` },
        credentials: 'same-origin',
      });
      setIsAdmin(response.ok);
    } catch {
      setUser(null);
      setIsAdmin(false);
      setEmailVerified(false);
    } finally {
      setLoading(false);
    }
  }, [getFreshToken]);

  useEffect(() => {
    void refreshSession();
    const handleFocus = () => void refreshSession();
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [refreshSession]);

  const signIn = async (email: string, password: string) => {
    const result = await authClient.signIn.email({ email, password, rememberMe: true });
    if (result.error) throw new Error(result.error.message || 'Unable to sign in.');

    const token = await getFreshToken();
    const adminCheck = await fetch('/api/admin/session', {
      headers: { Authorization: `Bearer ${token}` },
      credentials: 'same-origin',
    });
    if (!adminCheck.ok) {
      await authClient.signOut();
      throw new Error('This account is not the configured, verified portfolio administrator.');
    }

    await refreshSession();
  };

  const signOut = async () => {
    const result = await authClient.signOut();
    if (result.error) throw new Error(result.error.message || 'Unable to sign out.');
    setUser(null);
    setIsAdmin(false);
    setEmailVerified(false);
  };

  const sendPasswordReset = async (email: string) => {
    const result = await authClient.requestPasswordReset({
      email,
      redirectTo: new URL('/admin/reset-password', window.location.origin).toString(),
    });
    if (result.error) throw new Error(result.error.message || 'Unable to request a password reset.');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAdmin,
        emailVerified,
        loading,
        authConfigured: isNeonAuthClientConfigured,
        signIn,
        signOut,
        sendPasswordReset,
        getFreshToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
