// apps/web/contexts/AuthContext.tsx
'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { getCloudAuth, CloudAuthResult, CloudUser } from '@/lib/cloud';
import { syncToCloud } from '@/lib/db/sync';

interface AuthContextType {
  user: CloudUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  /** False when no cloud provider is configured: the app runs local-only. */
  isCloudEnabled: boolean;
  login: (email: string, password: string) => Promise<CloudAuthResult>;
  signup: (email: string, password: string, name?: string) => Promise<CloudAuthResult>;
  logout: () => Promise<void>;
  loginWithGoogle: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const cloud = getCloudAuth();
  const [user, setUser] = useState<CloudUser | null>(null);
  // Nothing to wait for when there is no provider: start settled.
  const [isLoading, setIsLoading] = useState(() => cloud.enabled);

  useEffect(() => {
    if (!cloud.enabled) {
      return;
    }

    let initialLoad = true;

    return cloud.onAuthStateChange((session) => {
      setUser(session.user);
      if (initialLoad) {
        setIsLoading(false);
        initialLoad = false;
      }
    });
  }, [cloud]);

  const login = async (email: string, password: string): Promise<CloudAuthResult> => {
    return cloud.signIn(email, password);
  };

  const signup = async (
    email: string,
    password: string,
    name?: string
  ): Promise<CloudAuthResult> => {
    return cloud.signUp(email, password, name);
  };

  const logout = async () => {
    // Sync to cloud before logging out
    if (user) {
      try {
        await syncToCloud();
      } catch (error) {
        console.error('[Auth] Failed to sync before logout:', error);
      }
    }
    await cloud.signOut();
  };

  const loginWithGoogle = async () => {
    await cloud.signInWithGoogle();
  };

  const value: AuthContextType = {
    user,
    isLoading,
    isAuthenticated: !!user,
    isCloudEnabled: cloud.enabled,
    login,
    signup,
    logout,
    loginWithGoogle,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
