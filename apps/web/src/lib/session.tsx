'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { activeRestaurant, api, tokens } from './api';
import type { Restaurant, Role, SessionUser } from './types';

interface LoginResponse {
  tokens: { accessToken: string; refreshToken: string };
  user: SessionUser;
}

interface SessionValue {
  user: SessionUser | null;
  restaurant: Restaurant | null;
  role: Role | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
  logout: () => Promise<void>;
  switchRestaurant: (id: string) => void;
  refreshUser: () => Promise<void>;
}

export interface RegisterInput {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone?: string;
  organizationName: string;
  restaurantName: string;
  serviceModel: string;
}

const SessionContext = createContext<SessionValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [restaurantId, setRestaurantId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const adopt = useCallback((next: SessionUser) => {
    setUser(next);
    const stored = activeRestaurant.get();
    const valid = next.restaurants.find((r) => r.id === stored) ?? next.restaurants[0];
    if (valid) {
      activeRestaurant.set(valid.id);
      setRestaurantId(valid.id);
    }
  }, []);

  // Restore the session on first paint when a token is already stored.
  useEffect(() => {
    let cancelled = false;

    (async () => {
      if (!tokens.access && !tokens.refresh) {
        setLoading(false);
        return;
      }
      try {
        const me = await api.get<SessionUser>('/auth/me');
        if (!cancelled) adopt(me);
      } catch {
        tokens.clear();
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [adopt]);

  const login = useCallback(
    async (email: string, password: string) => {
      const result = await api.post<LoginResponse>('/auth/login', { email, password }, { anonymous: true });
      tokens.set(result.tokens.accessToken, result.tokens.refreshToken);
      adopt(result.user);
    },
    [adopt],
  );

  const register = useCallback(
    async (input: RegisterInput) => {
      const result = await api.post<LoginResponse>('/auth/register', input, { anonymous: true });
      tokens.set(result.tokens.accessToken, result.tokens.refreshToken);
      adopt(result.user);
    },
    [adopt],
  );

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout', { refreshToken: tokens.refresh });
    } catch {
      // Signing out locally matters more than the server acknowledging it.
    }
    tokens.clear();
    setUser(null);
    setRestaurantId(null);
    router.push('/login');
  }, [router]);

  const switchRestaurant = useCallback((id: string) => {
    activeRestaurant.set(id);
    setRestaurantId(id);
    // Remount data-fetching subtrees so every hook re-requests under the new location.
    window.location.reload();
  }, []);

  const refreshUser = useCallback(async () => {
    const me = await api.get<SessionUser>('/auth/me');
    adopt(me);
  }, [adopt]);

  const value = useMemo<SessionValue>(() => {
    const restaurant = user?.restaurants.find((r) => r.id === restaurantId) ?? user?.restaurants[0] ?? null;
    return {
      user,
      restaurant,
      role: restaurant?.role ?? null,
      loading,
      login,
      register,
      logout,
      switchRestaurant,
      refreshUser,
    };
  }, [user, restaurantId, loading, login, register, logout, switchRestaurant, refreshUser]);

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const context = useContext(SessionContext);
  if (!context) throw new Error('useSession must be used inside <SessionProvider>');
  return context;
}

const RANK: Record<Role, number> = {
  OWNER: 0,
  ADMIN: 1,
  MANAGER: 2,
  SERVER: 3,
  BARTENDER: 3,
  CASHIER: 3,
  KITCHEN: 4,
  READ_ONLY: 5,
};

/** Mirrors the server's role ranking so the UI hides what the API would reject. */
export function useCan(minimum: Role) {
  const { role } = useSession();
  return role ? RANK[role] <= RANK[minimum] : false;
}
