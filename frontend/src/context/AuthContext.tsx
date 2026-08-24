import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, AuthTokens } from '../types';
import { request, setAccessToken } from '../lib/api';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isSetupCompleted: boolean;
  login: (tokens: AuthTokens) => void;
  logout: () => Promise<void>;
  checkAuthStatus: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSetupCompleted, setIsSetupCompleted] = useState<boolean>(true);

  const checkAuthStatus = async () => {
    try {
      setIsLoading(true);
      const statusRes = await request<{ is_setup_completed: boolean }>('/api/v1/auth/status');
      setIsSetupCompleted(statusRes.is_setup_completed);

      if (statusRes.is_setup_completed) {
        // Try refreshing token via HttpOnly cookie
        try {
          const refreshRes = await request<AuthTokens>('/api/v1/auth/refresh', { method: 'POST' });
          setAccessToken(refreshRes.access_token);
          setUser(refreshRes.user);
        } catch {
          // No active session cookie, stay logged out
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
  }, []);

  const login = (tokens: AuthTokens) => {
    setAccessToken(tokens.access_token);
    setUser(tokens.user);
    setIsSetupCompleted(true);
  };

  const logout = async () => {
    try {
      await request('/api/v1/auth/logout', { method: 'POST' });
    } catch {
      // Ignore logout network errors
    } finally {
      setAccessToken(null);
      setUser(null);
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
