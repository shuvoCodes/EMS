import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, getStoredTokens, loginOAuth2, setStoredTokens } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadCurrentUser = useCallback(async () => {
    const tokens = getStoredTokens();
    if (!tokens?.access_token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const { data } = await api.get('/api/v1/auth/me');
      setUser(data);
    } catch {
      setStoredTokens(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCurrentUser();
    const handleExpired = () => {
      setStoredTokens(null);
      setUser(null);
    };
    window.addEventListener('edu-auth-expired', handleExpired);
    return () => window.removeEventListener('edu-auth-expired', handleExpired);
  }, [loadCurrentUser]);

  const login = async (username, password, scope = '') => {
    const data = await loginOAuth2({ username, password, scope });
    setStoredTokens({
      access_token: data.access_token,
      refresh_token: data.refresh_token,
    });
    setUser(data.user);
    return data.user;
  };

  const logout = async () => {
    const tokens = getStoredTokens();
    try {
      if (tokens?.refresh_token) {
        await api.post('/api/v1/auth/logout', {
          refresh_token: tokens.refresh_token,
        });
      }
    } finally {
      setStoredTokens(null);
      setUser(null);
    }
  };

  const hasRole = (...roles) => {
    if (!user) return false;
    return roles.includes(user.role);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        login,
        logout,
        hasRole,
        refreshUser: loadCurrentUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
