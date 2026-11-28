import { createContext, useCallback, useContext, useEffect, useState } from 'react';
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

  const refreshSession = useCallback(async () => {
    try {
      const current = await getCurrentUser();
      setUser(current);
      return current;
    } catch {
      setUser(null);
      return null;
    } finally {
      setInitializing(false);
    }
  }, []);

  useEffect(() => {
    refreshSession();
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
    } catch {
      // Clear local session view even if server session already expired
    } finally {
      setUser(null);
    }
  }, []);

  const handleSessionExpired = useCallback(() => {
    setUser(null);
    setSessionExpiredMessage('Tu sesión expiró. Inicia sesión nuevamente para continuar.');
  }, []);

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
        handleSessionExpired,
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
