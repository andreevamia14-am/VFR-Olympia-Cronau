import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { api } from '../../lib/api.js';
import { storage } from '../../lib/storage.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(undefined); // undefined = loading, null = signed out

  useEffect(() => {
    if (!storage.get('adminToken')) return setUser(null);
    api
      .get('/auth/me')
      .then(setUser)
      .catch(() => setUser(null));
  }, []);

  const login = useCallback(async (email, password, remember) => {
    const res = await api.post('/auth/login', { email, password, remember });
    storage.set('adminToken', res.token);
    setUser(res.user);
  }, []);

  const logout = useCallback(() => {
    storage.set('adminToken', null);
    setUser(null);
  }, []);

  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);

export function RequireAuth({ children }) {
  const { user } = useAuth();
  const location = useLocation();
  if (user === undefined) return <div className="loading">…</div>;
  if (!user) return <Navigate to="/admin/login" state={{ from: location.pathname }} replace />;
  return children;
}

export const canManage = (user) => user && ['owner', 'admin'].includes(user.role);

// Small helpers shared by admin pages
export function useLoad(url, deps = []) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const reload = useCallback(() => {
    if (!url) return Promise.resolve();
    return api
      .get(url)
      .then((d) => {
        setData(d);
        setError('');
      })
      .catch((e) => setError(e.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url, ...deps]);
  useEffect(() => {
    reload();
  }, [reload]);
  return { data, setData, error, reload };
}

export const fmtDate = (iso, opts = { weekday: 'long', day: 'numeric', month: 'long' }) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString('en-GB', opts);

export const euro = (n) => new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(n || 0);

// When the list and the editor are stacked (phones, tablets), jumps down to the editor after picking an item.
export function revealEditor(id) {
  if (window.innerWidth > 1100) return;
  setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
}
