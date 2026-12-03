import apiClient, { inMemoryAuth } from "./apiClient.js";

/**
 * Authentication API Service
 * Wraps backend ASP.NET Core AuthController endpoints:
 * - POST /api/Auth/login
 * - POST /api/Auth/logout
 * - POST /api/Auth/refresh-token
 *
 * NOTE: All tokens and user profiles are kept exclusively in-memory (inMemoryAuth)
 * and never stored in localStorage/sessionStorage.
 */
export const authApi = {
  /**
   * Log in user with email and password
   * @param {Object} credentials - { email, password }
   * @returns {Promise<import('./apiClient.js').ApiResponse>}
   */
  async login({ email, password }) {
    const response = await apiClient.post(
      "/api/Auth/login",
      {
        email: email.trim(),
        password,
      },
      {
        requiresAuth: false,
        skipRefresh: true,
      },
    );

    if (response.success && response.data) {
      const accessToken =
        response.data.accessToken || response.data.AccessToken;
      const user = response.data.user || response.data.User;

      inMemoryAuth.setAuth(accessToken, user);
    }

    return response;
  },

  /**
   * Log out user, revoking server refresh token and deleting HttpOnly cookie
   * @returns {Promise<import('./apiClient.js').ApiResponse>}
   */
  async logout() {
    try {
      const response = await apiClient.post(
        "/api/Auth/logout",
        {},
        {
          requiresAuth: true,
          skipRefresh: true,
        },
      );
      return response;
    } finally {
      inMemoryAuth.clear();
    }
  },

  /**
   * Refresh access token via HttpOnly refreshToken cookie
   * @returns {Promise<import('./apiClient.js').ApiResponse>}
   */
  async refreshToken() {
    const response = await apiClient.post(
      "/api/Auth/refresh-token",
      {},
      {
        requiresAuth: false,
        skipRefresh: true,
      },
    );

    if (response.success && response.data) {
      const accessToken =
        response.data.accessToken || response.data.AccessToken;
      const user = response.data.user || response.data.User;

      inMemoryAuth.setAuth(accessToken, user);
    } else {
      inMemoryAuth.clear();
    }

    return response;
  },

  /**
   * Reset user password
   * @param {string} email
   * @param {Object} credentials - { currentPassword, newPassword, confirmPassword }
   * @returns {Promise<import('./apiClient.js').ApiResponse>}
   */
  async resetPassword(email, { currentPassword, newPassword, confirmPassword }) {
    return await apiClient.post(
      `/api/Auth/reset-password?email=${encodeURIComponent(email)}`,
      {
        currentPassword,
        newPassword,
        confirmPassword,
      },
    );
  },
};

export default authApi;
