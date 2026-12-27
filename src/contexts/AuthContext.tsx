import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { ADMIN_TOKEN_KEY, getAdminToken } from '@/services/api';
import type { Profile } from '@/types/database';

interface AuthContextValue {
  profile: Profile | null;
  isAdmin: boolean;
  loading: boolean;
  signInAsAdmin: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  profile: null,
  isAdmin: false,
  loading: true,
  signInAsAdmin: async () => {},
  signOut: async () => {},
});

const API_BASE = (import.meta.env.VITE_API_URL as string | undefined) || '';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = getAdminToken();
    if (!token) {
      setLoading(false);
      return;
    }

    fetch(`${API_BASE}/api/admin/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        if (!res.ok) throw new Error('Session expired');
        return (await res.json()) as Profile;
      })
      .then((user) => setProfile(user))
      .catch(() => {
        localStorage.removeItem(ADMIN_TOKEN_KEY);
        setProfile(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const signInAsAdmin = useCallback(async (email: string, password: string) => {
    let res: Response;
    try {
      res = await fetch(`${API_BASE}/api/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });
    } catch {
      throw new Error('Backend server is not running. Configure .env and start npm run server.');
    }
    const contentType = res.headers.get('content-type') || '';
    const data = contentType.includes('application/json') ? await res.json().catch(() => null) : null;
    if (!res.ok) {
      if (!data) {
        throw new Error(
          'Backend API is not connected on this deployment. Deploy the Express server (e.g. Render) and set VITE_API_URL in Vercel.'
        );
      }
      throw new Error((data as { error?: string }).error || 'Invalid administrator credentials.');
    }
    if (!data || !(data as { token?: string }).token) {
      throw new Error(
        'Backend API is not connected on this deployment. Deploy the Express server (e.g. Render) and set VITE_API_URL in Vercel.'
      );
    }
    localStorage.setItem(ADMIN_TOKEN_KEY, (data as { token: string }).token);
    setProfile((data as { user: Profile }).user);
  }, []);

  const signOut = useCallback(async () => {
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    setProfile(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        profile,
        isAdmin: Boolean(profile && profile.role === 'admin'),
        loading,
        signInAsAdmin,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
