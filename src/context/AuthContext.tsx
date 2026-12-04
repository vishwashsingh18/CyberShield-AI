import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth, isFirebaseConfigured, testFirestoreConnection } from '../firebase/config';
import { extractFriendlyErrorMessage } from '../firebase/errors';
import { checkIsAdmin, ensureUserProfile, updateUserDisplayName } from '../services/firestoreService';
import { logoutUser, resendVerification } from '../services/authService';
import { UserProfile } from '../types';

interface AuthContextValue {
  firebaseUser: User | null;
  profile: UserProfile | null;
  isAdmin: boolean;
  loading: boolean;
  firestoreOffline: boolean;
  authSyncError: string | null;
  refreshSession: () => Promise<void>;
  updateDisplayName: (name: string) => Promise<void>;
  sendVerificationEmail: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [firestoreOffline, setFirestoreOffline] = useState(false);
  const [authSyncError, setAuthSyncError] = useState<string | null>(null);

  const syncUserState = useCallback(async (user: User | null) => {
    if (!user) {
      setProfile(null);
      setIsAdmin(false);
      setAuthSyncError(null);
      setLoading(false);
      return;
    }

    try {
      setAuthSyncError(null);
      const [userProfile, adminStatus] = await Promise.all([
        ensureUserProfile(user),
        checkIsAdmin(user),
      ]);
      setProfile(userProfile);
      setIsAdmin(adminStatus);
    } catch (error) {
      setAuthSyncError(extractFriendlyErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setLoading(false);
      return;
    }

    testFirestoreConnection().then((res) => {
      if (res.offline) setFirestoreOffline(true);
    });

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setLoading(true);
      void syncUserState(user);
    });

    return () => unsubscribe();
  }, [syncUserState]);

  const refreshSession = useCallback(async () => {
    if (!auth.currentUser) return;
    await auth.currentUser.reload();
    const refreshed = auth.currentUser;
    setFirebaseUser(refreshed);
    await syncUserState(refreshed);
  }, [syncUserState]);

  const updateDisplayName = useCallback(
    async (name: string) => {
      if (!firebaseUser) throw new Error('You must be signed in.');
      await updateUserDisplayName(firebaseUser.uid, name);
      setProfile((prev) => (prev ? { ...prev, displayName: name.trim(), updatedAt: new Date() } : prev));
    },
    [firebaseUser]
  );

  const sendVerificationEmail = useCallback(async () => {
    if (!firebaseUser) throw new Error('No signed-in user.');
    await resendVerification(firebaseUser);
  }, [firebaseUser]);

  const logout = useCallback(async () => {
    await logoutUser();
    setFirebaseUser(null);
    setProfile(null);
    setIsAdmin(false);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        profile,
        isAdmin,
        loading,
        firestoreOffline,
        authSyncError,
        refreshSession,
        updateDisplayName,
        sendVerificationEmail,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
