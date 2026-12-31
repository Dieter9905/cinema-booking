import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [modal, setModal] = useState(null); // { mode: 'login'|'register', onSuccess }

  useEffect(() => {
    (async () => {
      try {
        setUser(await api.auth.me());
      } catch {
        setUser(null);
      } finally {
        setReady(true);
      }
    })();
  }, []);

  const login = useCallback(async (username, password) => {
    const u = await api.auth.login(username, password);
    setUser(u);
    return u;
  }, []);

  const logout = useCallback(async () => {
    try { await api.auth.logout(); } catch { /* best-effort */ }
    setUser(null);
  }, []);

  const requireLogin = useCallback((onSuccess) => {
    setModal({ mode: 'login', onSuccess });
  }, []);

  const closeModal = useCallback(() => setModal(null), []);
  const openRegister = useCallback((onSuccess) => setModal({ mode: 'register', onSuccess }), []);

  return (
    <AuthContext.Provider value={{ user, ready, login, logout, requireLogin, openRegister, modal, closeModal, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

export function hasRole(user, ...roles) {
  return !!user && roles.includes(user.role);
}
