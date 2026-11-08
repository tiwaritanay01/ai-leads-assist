'use client';

import React, { createContext, useContext, useState } from 'react';
import { User } from './api';

export const DEFAULT_IN_HOUSE_OPERATOR: User = {
  id: 1,
  email: 'tanay@studio-tiwari.dev',
  fullName: 'Tanay Tiwari',
  role: 'STUDIO_LEAD'
};

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (credentials: { email: string; password: string }) => Promise<void>;
  register: (data: { email: string; password: string; fullName: string }) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: DEFAULT_IN_HOUSE_OPERATOR,
  token: 'in-house-session',
  loading: false,
  login: async () => {},
  register: async () => {},
  logout: () => {},
  refreshUser: async () => {}
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user] = useState<User | null>(DEFAULT_IN_HOUSE_OPERATOR);
  const [token] = useState<string | null>('in-house-session');

  const login = async () => {};
  const register = async () => {};
  const logout = () => {};
  const refreshUser = async () => {};

  return (
    <AuthContext.Provider value={{ user, token, loading: false, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
