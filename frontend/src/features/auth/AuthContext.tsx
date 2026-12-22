import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AUTH_UNAUTHORIZED_EVENT,
  clearAccessToken,
  getAccessToken,
  setAccessToken,
} from '../../lib/api';
import { fetchCurrentUser } from './authApi';
import type { AuthResponse, User } from './types';

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  applySession: (response: AuthResponse) => void;
  logout: () => void;
}

export const AUTH_ME_KEY = ['auth', 'me'] as const;

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [token, setToken] = useState<string | null>(() => getAccessToken());

  const meQuery = useQuery({
    queryKey: AUTH_ME_KEY,
    queryFn: fetchCurrentUser,
    enabled: Boolean(token),
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  const logout = useCallback(() => {
    clearAccessToken();
    setToken(null);
    queryClient.clear();
  }, [queryClient]);

  useEffect(() => {
    if (token && meQuery.isError) {
      logout();
    }
  }, [token, meQuery.isError, logout]);

  useEffect(() => {
    const handleUnauthorized = () => {
      setToken(null);
      queryClient.clear();
    };
    window.addEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);
    return () => window.removeEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);
  }, [queryClient]);

  const applySession = useCallback(
    (response: AuthResponse) => {
      setAccessToken(response.accessToken);
      queryClient.setQueryData(AUTH_ME_KEY, response.user);
      setToken(response.accessToken);
    },
    [queryClient],
  );

  const user = token ? (meQuery.data ?? null) : null;
  const isLoading = Boolean(token) && meQuery.isPending;

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(token && user),
        isLoading,
        applySession,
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
