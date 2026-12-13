'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { auth } from '@/lib/firebase';
import { onAuthStateChanged, User, signOut as firebaseSignOut } from 'firebase/auth';
import { httpsCallable, getFunctions } from 'firebase/functions';

interface AdminUser {
  uid: string;
  email: string | null;
  isAdmin: boolean;
  loading: boolean;
  signOut: () => Promise<void>;
}

const AdminAuthContext = createContext<AdminUser | null>(null);

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AdminUser>({
    uid: '',
    email: null,
    isAdmin: false,
    loading: true,
    signOut: async () => {},
  });

  const handleSignOut = useCallback(async () => {
    await firebaseSignOut(auth);
    setUser({
      uid: '',
      email: null,
      isAdmin: false,
      loading: false,
      signOut: handleSignOut,
    });
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser: User | null) => {
      if (!currentUser) {
        setUser({ uid: '', email: null, isAdmin: false, loading: false, signOut: handleSignOut });
        return;
      }
      try {
        const functions = getFunctions();
        const checkAdmin = httpsCallable<{ uid: string }, { isAdmin: boolean }>(
          functions,
          'checkAdminStatus',
        );
        const result = await checkAdmin({ uid: currentUser.uid });
        setUser({
          uid: currentUser.uid,
          email: currentUser.email,
          isAdmin: result.data.isAdmin,
          loading: false,
          signOut: handleSignOut,
        });
      } catch {
        setUser({
          uid: currentUser.uid,
          email: currentUser.email,
          isAdmin: false,
          loading: false,
          signOut: handleSignOut,
        });
      }
    });
    return unsubscribe;
  }, [handleSignOut]);

  return (
    <AdminAuthContext.Provider value={user}>{children}</AdminAuthContext.Provider>
  );
}

export function useAdminAuth(): AdminUser {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error('useAdminAuth must be used inside AdminAuthProvider');
  return ctx;
}