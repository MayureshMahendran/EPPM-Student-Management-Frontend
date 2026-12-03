import apiClient from "./apiClient.js";

/**
 * Sessions API Service
 * Wraps backend ASP.NET Core SessionsController endpoints:
 * - GET /api/Sessions
 * - POST /api/Sessions
 * - PUT /api/Sessions?id={id}
 * - DELETE /api/Sessions?id={id}
 */

export const sessionsApi = {
  /**
   * Get sessions
   * @param {Object} params
   * @param {string} [params.SessionId]
   * @param {string} [params.SessionName]
   * @param {string} [params.ClassId]
   * @returns {Promise<import('./apiClient.js').ApiResponse>}
   */
  async getSessions(params = {}) {
    const query = new URLSearchParams();

    if (params.SessionId) query.append("SessionId", params.SessionId);
    if (params.SessionName) query.append("SessionName", params.SessionName);
    if (params.ClassId) query.append("ClassId", params.ClassId);

    const queryString = query.toString();
    const endpoint = `/api/Sessions${queryString ? `?${queryString}` : ""}`;
    return await apiClient.get(endpoint);
  },

  /**
   * Get session by ID
   * @param {string} id
   * @returns {Promise<import('./apiClient.js').ApiResponse>}
   */
  async getSessionById(id) {
    return await this.getSessions({ SessionId: id });
  },

  /**
   * Create a new session
   * @param {Object} data { SessionName, ClassId }
   * @returns {Promise<import('./apiClient.js').ApiResponse>}
   */
  async createSession(data) {
    return await apiClient.post("/api/Sessions", {
      sessionName: (data.sessionName ?? data.SessionName)?.trim(),
      classId: data.classId ?? data.ClassId,
    });
  },

  /**
   * Update session details
   * @param {string} id
   * @param {Object} data { SessionName, ClassId }
   * @returns {Promise<import('./apiClient.js').ApiResponse>}
   */
  async updateSession(id, data) {
    const payload = {
      sessionName: (data.sessionName ?? data.SessionName)?.trim(),
    };
    const classId = data.classId ?? data.ClassId;
    if (classId) {
      payload.classId = classId;
    }
    return await apiClient.put(`/api/Sessions?id=${encodeURIComponent(id)}`, payload);
  },

  /**
   * Delete Session
   * @param {string} id
   * @returns {Promise<import('./apiClient.js').ApiResponse>}
   */
  async deleteSession(id) {
    return await apiClient.delete(`/api/Sessions?id=${encodeURIComponent(id)}`);
  },
};

export default sessionsApi;
