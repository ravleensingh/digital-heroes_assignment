import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi } from '@/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    const token = localStorage.getItem('accessToken') || sessionStorage.getItem('accessToken');
    if (!token) { setLoading(false); return; }
    try {
      const { user } = await authApi.getProfile();
      setUser(user);
    } catch {
      clearTokens();
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadUser(); }, [loadUser]);

  const clearTokens = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    sessionStorage.removeItem('accessToken');
    sessionStorage.removeItem('refreshToken');
  };

  const login = (userData, accessToken, refreshToken, remember = true) => {
    const storage = remember ? localStorage : sessionStorage;
    storage.setItem('accessToken', accessToken);
    storage.setItem('refreshToken', refreshToken);
    setUser(userData);
  };

  const logout = () => {
    clearTokens();
    setUser(null);
  };

  const updateUser = (updates) => setUser(prev => ({ ...prev, ...updates }));

  const isAdmin = user?.role === 'admin';
  const isSubscribed = user?.subscription?.status === 'active' &&
    user?.subscription?.currentPeriodEnd &&
    new Date(user.subscription.currentPeriodEnd) > new Date();

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, updateUser, isAdmin, isSubscribed, loadUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
