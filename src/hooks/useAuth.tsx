import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  getFirebaseAuth,
  isFirebaseClientConfigured,
  sendFirebasePasswordReset,
  signInFirebaseAdmin,
  signOutFirebaseAdmin,
} from '../lib/firebase';

interface AuthContextValue {
  user: User | null;
  isAdmin: boolean;
  emailVerified: boolean;
  loading: boolean;
  firebaseConfigured: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  getFreshToken: () => Promise<string>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const firebaseConfigured = isFirebaseClientConfigured();
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);
  const [loading, setLoading] = useState(firebaseConfigured);

  useEffect(() => {
    if (!firebaseConfigured) {
      setLoading(false);
      return;
    }

    const auth = getFirebaseAuth();
    if (!auth) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      if (!nextUser) {
        setUser(null);
        setIsAdmin(false);
        setEmailVerified(false);
        setLoading(false);
        return;
      }

      try {
        const tokenResult = await nextUser.getIdTokenResult();
        setUser(nextUser);
        setEmailVerified(nextUser.emailVerified);
        setIsAdmin(tokenResult.claims.admin === true && nextUser.emailVerified);
      } catch {
        setUser(null);
        setIsAdmin(false);
        setEmailVerified(false);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [firebaseConfigured]);

  const signIn = async (email: string, password: string) => {
    const loggedInUser = await signInFirebaseAdmin(email, password);
    const tokenResult = await loggedInUser.getIdTokenResult(true);
    setUser(loggedInUser);
    setEmailVerified(loggedInUser.emailVerified);
    setIsAdmin(tokenResult.claims.admin === true && loggedInUser.emailVerified);
  };

  const signOut = async () => {
    await signOutFirebaseAdmin();
    setUser(null);
    setIsAdmin(false);
    setEmailVerified(false);
  };

  const sendPasswordReset = async (email: string) => {
    await sendFirebasePasswordReset(email);
  };

  const getFreshToken = async (): Promise<string> => {
    if (!user) throw new Error('Not authenticated.');
    return user.getIdToken();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAdmin,
        emailVerified,
        loading,
        firebaseConfigured,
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
