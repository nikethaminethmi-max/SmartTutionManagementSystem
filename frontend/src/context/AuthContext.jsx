import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/api';

const AuthContext = createContext(null);

const STORAGE_KEY = 'classcore_session';

/**
 * Provides authentication state and actions to the component tree.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSessionExpired, setIsSessionExpired] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const session = JSON.parse(saved);
        if (session && session.user && session.token) {
          setUser(session.user);
          setToken(session.token);
        }
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Log in with email/studentId and password.
   * @param {string} identifier - Email or student ID
   * @param {string} password - User password
   * @returns {Promise<object>} The authenticated user object
   */
  const login = useCallback(async (identifierOrResult, password) => {
    setLoading(true);
    try {
      let result;
      if (identifierOrResult && typeof identifierOrResult === 'object' && identifierOrResult.user) {
        result = identifierOrResult;
      } else if (identifierOrResult && typeof identifierOrResult === 'object' && identifierOrResult.data?.user) {
        result = identifierOrResult.data;
      } else {
        result = await authService.login(identifierOrResult, password);
      }
      setUser(result.user);
      setToken(result.token);
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ user: result.user, token: result.token })
      );
      return result.user;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Log out the current user, clear state and storage, redirect to login.
   */
  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    localStorage.removeItem(STORAGE_KEY);
    navigate('/login');
  }, [navigate]);

  const isAuthenticated = !!user;

  const triggerSessionExpired = useCallback(() => {
    setIsSessionExpired(true);
  }, []);

  const closeSessionExpired = useCallback(() => {
    setIsSessionExpired(false);
  }, []);

  const value = {
    user,
    token,
    loading,
    isAuthenticated,
    isSessionExpired,
    triggerSessionExpired,
    closeSessionExpired,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/**
 * Hook to access the authentication context.
 * Must be used within an AuthProvider.
 * @returns {{ user: object|null, token: string|null, loading: boolean, isAuthenticated: boolean, login: Function, logout: Function }}
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;
