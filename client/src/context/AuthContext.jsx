import {
  createContext, useCallback, useContext, useEffect, useMemo, useRef, useState,
} from 'react';
import api, { setAccessTokenGetter, setOnUnauthorized } from '../api/axios.js';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const tokenRef = useRef(null);

  const setToken = useCallback((t) => {
    tokenRef.current = t;
    setAccessToken(t);
  }, []);

  useEffect(() => {
    setAccessTokenGetter(() => tokenRef.current);
    setOnUnauthorized(() => { setToken(null); setUser(null); });
  }, [setToken]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const { data } = await api.post('/auth/refresh');
        if (!mounted) return;
        setToken(data.data.accessToken);
        setUser(data.data.user);
      } catch { /* no session */ }
      finally { if (mounted) setLoading(false); }
    })();
    return () => { mounted = false; };
  }, [setToken]);

  useEffect(() => {
    const handler = (e) => setToken(e.detail);
    window.addEventListener('auth:token', handler);
    return () => window.removeEventListener('auth:token', handler);
  }, [setToken]);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    setToken(data.data.accessToken);
    setUser(data.data.user);
    return data.data.user;
  };

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    setToken(data.data.accessToken);
    setUser(data.data.user);
    return data.data.user;
  };

  const logout = async () => {
    try { await api.post('/auth/logout'); } catch { /* ignore */ }
    setToken(null);
    setUser(null);
  };

  const value = useMemo(() => ({
    user, accessToken, loading,
    isAuthenticated: !!user,
    login, register, logout, setUser,
  }), [user, accessToken, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};