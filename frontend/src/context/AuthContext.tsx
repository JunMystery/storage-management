import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, AuthTokens } from '../types';
import { request, setAccessToken } from '../lib/api';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isSetupCompleted: boolean;
  login: (tokens: AuthTokens, rememberMe?: boolean) => void;
  logout: () => Promise<void>;
  checkAuthStatus: () => Promise<void>;
  updateCurrentUser: (u: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_KEY = 'storage_mgmt_auth_session';

interface StoredSession {
  access_token: string;
  refresh_token: string;
  user: User;
  remember: boolean;
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSetupCompleted, setIsSetupCompleted] = useState<boolean>(true);

  const getStoredSession = (): StoredSession | null => {
    try {
      const local = localStorage.getItem(STORAGE_KEY);
      if (local) return JSON.parse(local);
      const session = sessionStorage.getItem(STORAGE_KEY);
      if (session) return JSON.parse(session);
    } catch {
      // Ignore parse errors
    }
    return null;
  };

  const saveStoredSession = (tokens: AuthTokens, remember: boolean) => {
    const data: StoredSession = {
      access_token: tokens.access_token,
      refresh_token: tokens.refresh_token,
      user: tokens.user,
      remember,
    };
    const json = JSON.stringify(data);
    if (remember) {
      localStorage.setItem(STORAGE_KEY, json);
      sessionStorage.removeItem(STORAGE_KEY);
    } else {
      sessionStorage.setItem(STORAGE_KEY, json);
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  const clearStoredSession = () => {
    localStorage.removeItem(STORAGE_KEY);
    sessionStorage.removeItem(STORAGE_KEY);
  };

  const checkAuthStatus = async () => {
    try {
      setIsLoading(true);
      const statusRes = await request<{ is_setup_completed: boolean }>('/api/v1/auth/status');
      setIsSetupCompleted(statusRes.is_setup_completed);

      if (statusRes.is_setup_completed) {
        const stored = getStoredSession();
        const refreshTokenToSend = stored?.refresh_token;

        if (stored?.access_token && stored?.user) {
          setAccessToken(stored.access_token);
          setUser(stored.user);
        }

        // Only attempt refresh if we have a valid stored session
        if (refreshTokenToSend) {
          try {
            const refreshRes = await request<AuthTokens>('/api/v1/auth/refresh', {
              method: 'POST',
              body: JSON.stringify({ refresh_token: refreshTokenToSend }),
            });
            setAccessToken(refreshRes.access_token);
            setUser(refreshRes.user);
            saveStoredSession(refreshRes, stored?.remember ?? true);
          } catch {
            // Session expired, revoked, or invalidated on server
            clearStoredSession();
            setAccessToken(null);
            setUser(null);
          }
        } else if (!stored?.access_token) {
          clearStoredSession();
          setAccessToken(null);
          setUser(null);
        }
      }
    } catch (err) {
      console.error('Failed to verify auth status:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    checkAuthStatus();

    const handleUnauthorized = () => {
      clearStoredSession();
      setAccessToken(null);
      setUser(null);
    };

    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => {
      window.removeEventListener('auth:unauthorized', handleUnauthorized);
    };
  }, []);

  const login = (tokens: AuthTokens, rememberMe = true) => {
    setAccessToken(tokens.access_token);
    setUser(tokens.user);
    setIsSetupCompleted(true);
    saveStoredSession(tokens, rememberMe);
  };

  const logout = async () => {
    const stored = getStoredSession();
    try {
      await request('/api/v1/auth/logout', {
        method: 'POST',
        body: stored?.refresh_token ? JSON.stringify({ refresh_token: stored.refresh_token }) : undefined,
      });
    } catch {
      // Ignore network errors
    } finally {
      clearStoredSession();
      setAccessToken(null);
      setUser(null);
    }
  };

  const updateCurrentUser = (u: User) => {
    setUser(u);
    const sess = getStoredSession();
    if (sess) {
      sess.user = u;
      const json = JSON.stringify(sess);
      if (sess.remember) {
        localStorage.setItem(STORAGE_KEY, json);
      } else {
        sessionStorage.setItem(STORAGE_KEY, json);
      }
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        isSetupCompleted,
        login,
        logout,
        checkAuthStatus,
        updateCurrentUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
