/**
 * ERPM-Med API Client
 * Centralized fetch wrapper handling:
 * - Base URL configuration from .env
 * - Standard ApiResponse<T> parsing { success, message, data, errors }
 * - Automatic JWT Bearer token injection
 * - Automatic HttpOnly cookie refresh-token handling (credentials: 'include')
 * - Automatic 401 token refresh queue
 */

const API_HOST = import.meta.env.VITE_API_BASE_URL || "https://localhost:7207";
// Normalise base URL without trailing slash
const BASE_URL = API_HOST.replace(/\/+$/, "");

/**
 * In-Memory Auth Storage (SPA Best Practice)
 * Short-lived access tokens and user details are kept exclusively in memory (closure/variables)
 * and are NEVER persisted in localStorage or sessionStorage.
 * Browser refreshes re-hydrate the in-memory session via the server-managed HttpOnly refresh-token cookie.
 */
let inMemoryAccessToken = null;
let inMemoryUser = null;
const authListeners = new Set();

/**
 * Clean up any legacy auth keys from browser storage to ensure
 * no sensitive tokens or user profiles persist in localStorage/sessionStorage.
 */
function purgeBrowserStorage() {
  try {
    localStorage.removeItem("erpm_access_token");
    localStorage.removeItem("erpm_user");
    sessionStorage.removeItem("erpm_access_token");
    sessionStorage.removeItem("erpm_user");
  } catch {
    // ignore
  }
}

// Purge any stored remnants on module load
purgeBrowserStorage();

function notifyAuthChange() {
  authListeners.forEach((listener) => {
    try {
      listener({ token: inMemoryAccessToken, user: inMemoryUser });
    } catch {
      // ignore
    }
  });
}

export const inMemoryAuth = {
  getToken: () => inMemoryAccessToken,
  setToken: (token) => {
    inMemoryAccessToken = token || null;
    notifyAuthChange();
  },
  getUser: () => inMemoryUser,
  setUser: (user) => {
    inMemoryUser = user || null;
    notifyAuthChange();
  },
  setAuth: (token, user) => {
    inMemoryAccessToken = token || null;
    inMemoryUser = user || null;
    notifyAuthChange();
  },
  clear: () => {
    inMemoryAccessToken = null;
    inMemoryUser = null;
    purgeBrowserStorage();
    notifyAuthChange();
  },
  subscribe: (listener) => {
    authListeners.add(listener);
    return () => authListeners.delete(listener);
  },
};

// Compatibility wrappers strictly operating in memory (zero persistence)
export const tokenStorage = {
  get: () => inMemoryAuth.getToken(),
  set: (token) => inMemoryAuth.setToken(token),
  remove: () => inMemoryAuth.clear(),
};

export const userStorage = {
  get: () => inMemoryAuth.getUser(),
  set: (user) => inMemoryAuth.setUser(user),
};

// Queue handling for concurrent 401 refresh calls
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

/**
 * Normalizes backend ApiResponse<T> format:
 * { success: boolean, message?: string, data?: T, errors?: string[] }
 */
export function normalizeApiResponse(raw) {
  if (!raw || typeof raw !== "object") {
    return {
      success: false,
      message: "Invalid response received from server",
      data: null,
      errors: ["Invalid response format"],
    };
  }

  const success = raw.success ?? raw.Success ?? false;
  const message = raw.message ?? raw.Message ?? null;
  const data = raw.data ?? raw.Data ?? null;
  const errors =
    raw.errors ?? raw.Errors ?? (message && !success ? [message] : []);

  return {
    success: Boolean(success),
    message,
    data,
    errors: Array.isArray(errors) ? errors : [String(errors)],
  };
}

/**
 * Core request dispatcher
 */
export async function request(endpoint, options = {}) {
  const {
    method = "GET",
    body,
    headers = {},
    requiresAuth = true,
    skipRefresh = false,
    ...rest
  } = options;

  // Build full URL
  const url = endpoint.startsWith("http")
    ? endpoint
    : `${BASE_URL}${endpoint.startsWith("/") ? "" : "/"}${endpoint}`;

  const requestHeaders = {
    "Content-Type": "application/json",
    ...headers,
  };

  // Inject token if authenticated request
  if (requiresAuth) {
    const token = inMemoryAuth.getToken();
    if (token) {
      requestHeaders["Authorization"] = `Bearer ${token}`;
    }
  }

  const fetchConfig = {
    method,
    headers: requestHeaders,
    credentials: "include", // Essential for HttpOnly refreshToken cookie
    ...rest,
  };

  if (body !== undefined) {
    fetchConfig.body = typeof body === "string" ? body : JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(url, fetchConfig);
  } catch (err) {
    return {
      success: false,
      message: err.message || "Network connection failed",
      data: null,
      errors: [
        err.message ||
          "Failed to reach server. Please check your internet connection or server status.",
      ],
    };
  }

  // Handle 401 Unauthorized for token refresh
  if (response.status === 401 && requiresAuth && !skipRefresh) {
    if (isRefreshing) {
      // Queue this request until refresh completes
      return new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      })
        .then((newToken) => {
          return request(endpoint, {
            ...options,
            headers: {
              ...headers,
              Authorization: `Bearer ${newToken}`,
            },
            skipRefresh: true,
          });
        })
        .catch((err) => {
          return {
            success: false,
            message: "Session expired. Please log in again.",
            data: null,
            errors: [err?.message || "Unauthorized"],
          };
        });
    }

    isRefreshing = true;

    try {
      const refreshRes = await fetch(`${BASE_URL}/api/Auth/refresh-token`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include", // Sends HttpOnly cookie
      });

      const refreshJson = await refreshRes.json();
      const normalizedRefresh = normalizeApiResponse(refreshJson);

      if (normalizedRefresh.success && normalizedRefresh.data) {
        const newAccessToken =
          normalizedRefresh.data.accessToken ||
          normalizedRefresh.data.AccessToken;
        const newUser =
          normalizedRefresh.data.user || normalizedRefresh.data.User;

        inMemoryAuth.setAuth(newAccessToken, newUser);

        processQueue(null, newAccessToken);
        isRefreshing = false;

        // Retry original request
        return request(endpoint, {
          ...options,
          headers: {
            ...headers,
            Authorization: `Bearer ${newAccessToken}`,
          },
          skipRefresh: true,
        });
      } else {
        inMemoryAuth.clear();
        processQueue(new Error("Refresh token expired"), null);
        isRefreshing = false;
        return normalizedRefresh;
      }
    } catch (refreshErr) {
      inMemoryAuth.clear();
      processQueue(refreshErr, null);
      isRefreshing = false;
      return {
        success: false,
        message: "Session expired. Please log in again.",
        data: null,
        errors: ["Refresh token failed"],
      };
    }
  }

  // Parse JSON response
  let json;
  try {
    json = await response.json();
  } catch {
    json = {
      success: response.ok,
      message: response.statusText,
      data: null,
      errors: response.ok ? [] : [`HTTP Error ${response.status}`],
    };
  }

  return normalizeApiResponse(json);
}

export const apiClient = {
  get: (endpoint, options = {}) =>
    request(endpoint, { ...options, method: "GET" }),
  post: (endpoint, body, options = {}) =>
    request(endpoint, { ...options, method: "POST", body }),
  put: (endpoint, body, options = {}) =>
    request(endpoint, { ...options, method: "PUT", body }),
  delete: (endpoint, options = {}) =>
    request(endpoint, { ...options, method: "DELETE" }),
  BASE_URL,
};

export default apiClient;
