import React, { createContext, useContext, useEffect, useState } from "react";
import authApi from "../api/authApi.js";
import { inMemoryAuth } from "../api/apiClient.js";

export const AuthContext = createContext({
  user: null,
  token: null,
  isAuthenticated: false,
  loading: true,
  login: async () => ({ success: false }),
  logout: async () => {},
  refreshAuth: async () => {},
});

export function AuthProvider({ children }) {
  // In-memory authentication state only (zero persistence in browser localStorage)
  const [token, setToken] = useState(() => inMemoryAuth.getToken());
  const [user, setUser] = useState(() => inMemoryAuth.getUser());
  const [loading, setLoading] = useState(true);

  // Initialize session on mount via HttpOnly refresh-token cookie
  useEffect(() => {
    let isMounted = true;

    // Synchronize React state whenever in-memory auth changes (e.g., from 401 background refresh)
    const unsubscribe = inMemoryAuth.subscribe(({ token: latestToken, user: latestUser }) => {
      if (isMounted) {
        setToken(latestToken);
        setUser(latestUser);
      }
    });

    async function initAuth() {
      // Re-hydrate in-memory session using the server's HttpOnly refresh-token cookie
      try {
        const refreshResult = await authApi.refreshToken();
        if (isMounted && refreshResult.success && refreshResult.data) {
          const newAccessToken =
            refreshResult.data.accessToken || refreshResult.data.AccessToken;
          const newUser = refreshResult.data.user || refreshResult.data.User;

          inMemoryAuth.setAuth(newAccessToken, newUser);
          setToken(newAccessToken);
          setUser(newUser);
        } else if (isMounted) {
          inMemoryAuth.clear();
          setToken(null);
          setUser(null);
        }
      } catch {
        if (isMounted) {
          inMemoryAuth.clear();
          setToken(null);
          setUser(null);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    initAuth();

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  /**
   * Log in user
   * @param {string} email
   * @param {string} password
   * @returns {Promise<{success: boolean, message?: string, errors?: string[]}>}
   */
  const login = async (email, password) => {
    const result = await authApi.login({ email, password });

    if (result.success && result.data) {
      const accessToken = result.data.accessToken || result.data.AccessToken;
      const userData = result.data.user || result.data.User;

      setToken(accessToken);
      setUser(userData);
      return {
        success: true,
        message: result.message || "Logged in successfully",
        data: result.data,
      };
    }

    return {
      success: false,
      message: result.message || "Invalid email or password",
      errors: result.errors || ["Authentication failed. Please verify your credentials."],
    };
  };

  /**
   * Log out user
   */
  const logout = async () => {
    try {
      await authApi.logout();
    } catch {
      // ignore
    } finally {
      inMemoryAuth.clear();
      setToken(null);
      setUser(null);
    }
  };

  /**
   * Manually trigger session refresh
   */
  const refreshAuth = async () => {
    const result = await authApi.refreshToken();
    if (result.success && result.data) {
      const accessToken = result.data.accessToken || result.data.AccessToken;
      const userData = result.data.user || result.data.User;
      inMemoryAuth.setAuth(accessToken, userData);
      setToken(accessToken);
      setUser(userData);
    } else {
      logout();
    }
  };

  /**
   * Manually update the current in-memory user data (e.g. after profile edit)
   */
  const updateUser = (updatedUser) => {
    const merged = { ...user, ...updatedUser };
    inMemoryAuth.setUser(merged);
    setUser(merged);
  };

  const isAuthenticated = Boolean(token && user);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated,
        loading,
        login,
        logout,
        refreshAuth,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export default AuthContext;
