import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';
import { AuthUser } from '../types';

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  setUserData: (nextUser: AuthUser) => void;
  hasPermission: (perm: string) => boolean;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = async () => {
    const res = await api.get('/auth/me');
    setUser(res.data.user);
  };

  useEffect(() => {
    const token = localStorage.getItem('northway_token');
    if (!token) {
      setLoading(false);
      return;
    }
    refreshUser()
      .catch(() => {
        localStorage.removeItem('northway_token');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (email: string, password: string) => {
    const res = await api.post('/auth/login', { email, password });
    localStorage.setItem('northway_token', res.data.token);
    setUser(res.data.user);
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Ignore logout network failures
    }
    localStorage.removeItem('northway_token');
    setUser(null);
  };

  const setUserData = (nextUser: AuthUser) => {
    setUser(nextUser);
  };

  const hasPermission = (perm: string) => {
    if (!user) return false;
    if (user.permissions?.includes('*')) return true;
    if (user.permissions?.includes(perm)) return true;
    const [res, act] = perm.split(':');
    if (act === 'read' && user.permissions?.includes(`${res}:write`)) return true;
    return false;
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, logout, refreshUser, setUserData, hasPermission }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
