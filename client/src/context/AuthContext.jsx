// React hooks for context, state management, and side effects
import { createContext, useContext, useState, useEffect } from 'react';
// API service for making HTTP requests to the backend
import api from '../services/api';

/**
 * AuthContext — React context that provides authentication state and
 * functions (login, register, logout, updateUser) to the entire app.
 * Wraps the component tree via AuthProvider so any child can use useAuth().
 */
const AuthContext = createContext(null);

/**
 * AuthProvider — context provider component that manages authentication state.
 * On mount, checks localStorage for an existing JWT token and fetches the
 * current user profile. Provides login, register, logout, and updateUser
 * functions to child components via context.
 */
export function AuthProvider({ children }) {
  // Currently authenticated user object (null if not logged in)
  const [user, setUser] = useState(null);
  // Loading state — true while checking for existing auth on mount
  const [loading, setLoading] = useState(true);

  /**
   * useEffect — runs on initial mount to check if the user is already
   * authenticated. If a JWT token exists in localStorage, fetches the
   * user profile from /users/me. Clears stale tokens on failure.
   */
  // On mount, check if we have a stored token and fetch user
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      api.get('/users/me')
        .then((res) => setUser(res.data))
        .catch(() => {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  /**
   * register — creates a new user account, stores the JWT token,
   * and sets the user state. Automatically logs the user in.
   */
  const register = async (userData) => {
    const res = await api.post('/auth/register', userData);
    localStorage.setItem('token', res.data.token);
    setUser(res.data.user);
    return res.data;
  };

  /**
   * login — authenticates with email/password, stores the JWT token,
   * and sets the user state.
   */
  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    localStorage.setItem('token', res.data.token);
    setUser(res.data.user);
    return res.data;
  };

  /**
   * logout — clears all auth data from localStorage and resets user state.
   */
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  /**
   * updateUser — updates the user state with new profile data
   * (e.g., after editing the profile).
   */
  const updateUser = (updatedUser) => {
    setUser(updatedUser);
  };

  return (
    <AuthContext.Provider value={{ user, loading, register, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
