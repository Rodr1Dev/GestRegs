import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { SESSION_EXPIRED_EVENT } from '../services/api';
import {
  fetchCsrfToken,
  getCurrentUser,
  loginRequest,
  logoutRequest,
} from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);
  const [sessionExpiredMessage, setSessionExpiredMessage] = useState('');

  const expireSession = useCallback(() => {
    setUser(null);
    setSessionExpiredMessage('Tu sesión expiró. Inicia sesión nuevamente para continuar.');
  }, []);

  const refreshSession = useCallback(
    async (initial = false) => {
      try {
        const current = await getCurrentUser();
        setUser(current);
        return current;
      } catch (error) {
        if (!initial) {
          if (error.status !== 401) {
            throw error;
          }
          expireSession();
        }
        return null;
      } finally {
        setInitializing(false);
      }
    },
    [expireSession]
  );

  useEffect(() => {
    refreshSession(true);
  }, [refreshSession]);

  const login = useCallback(async (credentials) => {
    setSessionExpiredMessage('');
    const authenticatedUser = await loginRequest(credentials);
    await fetchCsrfToken();
    setUser(authenticatedUser);
    return authenticatedUser;
  }, []);

  const logout = useCallback(async () => {
    try {
      await fetchCsrfToken();
      await logoutRequest();
    } catch (error) {
      if (error.status !== 401) {
        throw error;
      }
    }
    setUser(null);
  }, []);

  useEffect(() => {
    if (!user) {
      return;
    }
    window.addEventListener(SESSION_EXPIRED_EVENT, expireSession);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, expireSession);
  }, [user, expireSession]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        initializing,
        sessionExpiredMessage,
        login,
        logout,
        refreshSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe utilizarse dentro de AuthProvider');
  }
  return context;
}
