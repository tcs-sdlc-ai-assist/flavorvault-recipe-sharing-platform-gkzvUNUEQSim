import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import PropTypes from 'prop-types';
import * as SessionManager from '../data/SessionManager.js';
import * as UserManager from '../data/UserManager.js';
import { LoadingSpinner } from '../components/ui/LoadingSpinner.jsx';

/**
 * AuthContext — provides authentication state and actions to the component tree.
 * @type {React.Context<Object|null>}
 */
const AuthContext = createContext(null);

/**
 * AuthProvider — wraps children with authentication context.
 *
 * @param {{ children: React.ReactNode }} props
 * @returns {React.ReactElement}
 */
export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Hydrate session on mount
  useEffect(() => {
    try {
      const session = SessionManager.getSession();

      if (session && session.expiresAt) {
        const isExpired = new Date(session.expiresAt).getTime() < Date.now();

        if (!isExpired) {
          const result = UserManager.getUserById(session.userId);
          if (result.success && result.user) {
            setCurrentUser(result.user);
          } else {
            // User not found — clear stale session
            SessionManager.clearSession();
            setCurrentUser(null);
          }
        } else {
          // Session expired — clear it
          SessionManager.clearSession();
          setCurrentUser(null);
        }
      } else {
        setCurrentUser(null);
      }
    } catch {
      // Defensive: if anything throws, start logged-out
      setCurrentUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Log in a user by username and password.
   *
   * @param {string} username
   * @param {string} password
   * @returns {{ success: boolean, errors?: string[] }}
   */
  const login = useCallback((username, password) => {
    try {
      const result = UserManager.loginUser({ username, password });

      if (result.success && result.user) {
        SessionManager.setSession(result.user.id);
        setCurrentUser(result.user);
        return { success: true };
      }

      return { success: false, errors: result.errors || ['Login failed.'] };
    } catch {
      return { success: false, errors: ['An unexpected error occurred during login.'] };
    }
  }, []);

  /**
   * Register a new user. Does NOT auto-login.
   *
   * @param {Object} userObj - Registration fields (displayName, email, username, password, confirmPassword).
   * @returns {{ success: boolean, errors?: string[] }}
   */
  const register = useCallback((userObj) => {
    try {
      const result = UserManager.registerUser(userObj);

      if (result.success) {
        return { success: true };
      }

      return { success: false, errors: result.errors || ['Registration failed.'] };
    } catch {
      return { success: false, errors: ['An unexpected error occurred during registration.'] };
    }
  }, []);

  /**
   * Log out the current user — clears session and resets state.
   */
  const logout = useCallback(() => {
    SessionManager.clearSession();
    setCurrentUser(null);
  }, []);

  /**
   * Update the current user's profile.
   *
   * @param {Object} updates - Fields to update (displayName, email).
   * @returns {{ success: boolean, errors?: string[] }}
   */
  const updateProfile = useCallback(
    (updates) => {
      if (!currentUser) {
        return { success: false, errors: ['No user is logged in.'] };
      }

      try {
        const result = UserManager.editProfile(currentUser.id, updates);

        if (result.success && result.user) {
          setCurrentUser(result.user);
          return { success: true };
        }

        return { success: false, errors: result.errors || ['Profile update failed.'] };
      } catch {
        return { success: false, errors: ['An unexpected error occurred while updating profile.'] };
      }
    },
    [currentUser],
  );

  const isLoggedIn = currentUser !== null;
  const isAdmin = currentUser?.role === 'admin';

  const value = useMemo(
    () => ({
      currentUser,
      isLoggedIn,
      isAdmin,
      loading,
      login,
      register,
      logout,
      updateProfile,
    }),
    [currentUser, isLoggedIn, isAdmin, loading, login, register, logout, updateProfile],
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

AuthProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

/**
 * useAuth — custom hook to consume the AuthContext.
 * Throws if used outside of an AuthProvider.
 *
 * @returns {{
 *   currentUser: Object|null,
 *   isLoggedIn: boolean,
 *   isAdmin: boolean,
 *   loading: boolean,
 *   login: (username: string, password: string) => { success: boolean, errors?: string[] },
 *   register: (userObj: Object) => { success: boolean, errors?: string[] },
 *   logout: () => void,
 *   updateProfile: (updates: Object) => { success: boolean, errors?: string[] },
 * }}
 */
export function useAuth() {
  const context = useContext(AuthContext);

  if (context === null) {
    throw new Error('useAuth must be used within an AuthProvider.');
  }

  return context;
}

export default AuthContext;
