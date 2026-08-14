'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { getToken, setToken, getUser, setUser, clearToken, UserSession } from '@/lib/auth';
import { api } from '@/lib/api';

interface AuthResponse {
  token: string;
  user: { id: string; email: string };
}

interface AuthContextType {
  user: UserSession | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [tokenState, setTokenState] = useState<string | null>(null);
  const [userState, setUserState] = useState<UserSession | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const existingToken = getToken();
    const existingUser = getUser();
    if (existingToken) {
      setTokenState(existingToken);
      if (existingUser) {
        setUserState(existingUser);
      }
    }
    setLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    const res = await api.post<AuthResponse>('/auth/login', { email, password });
    setToken(res.token);
    setUser(res.user);
    setTokenState(res.token);
    setUserState(res.user);
  };

  const signup = async (name: string, email: string, password: string) => {
    const res = await api.post<AuthResponse>('/auth/signup', { name, email, password });
    setToken(res.token);
    setUser(res.user);
    setTokenState(res.token);
    setUserState(res.user);
  };

  const logout = () => {
    clearToken();
    setTokenState(null);
    setUserState(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user: userState,
        token: tokenState,
        isAuthenticated: !!tokenState,
        loading,
        login,
        signup,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
