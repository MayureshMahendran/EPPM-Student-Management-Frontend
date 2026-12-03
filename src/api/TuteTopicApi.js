import apiClient from "./apiClient.js";

/**
 * Tute Topic API Service
 * Wraps backend ASP.NET Core TuteTopicsController endpoints:
 * - GET /api/TuteTopics
 * - POST /api/TuteTopics/create (Create tute topic)
 * - PUT /api/TuteTopics?id={id} (Update tute topic)
 * - DELETE /api/TuteTopics?id={id} (Hard delete)
 */

export const tuteTopicsApi = {
  /**
   * Get tute topics
   * @param {Object} params
   * @param {string} [params.TuteTopicId]
   * @param {string} [params.Name]
   * @returns {Promise<import('./apiClient.js').ApiResponse>}
   */
  async getTuteTopics(params = {}) {
    const query = new URLSearchParams();

    if (params.TuteTopicId) query.append("TuteTopicId", params.TuteTopicId);
    if (params.Name) query.append("Name", params.Name);

    const queryString = query.toString();
    const endpoint = `/api/TuteTopics${queryString ? `?${queryString}` : ""}`;
    return await apiClient.get(endpoint);
  },

  /**
   * Get a single tute topic by ID
   * @param {string} id - GUID
   * @returns {Promise<import('./apiClient.js').ApiResponse>}
   */
  async getTuteTopicById(id) {
    return await this.getTuteTopics({ TuteTopicId: id });
  },

  /**
   * Create / Register a new tute topic
   * @param {Object} data - { name }
   * @returns {Promise<import('./apiClient.js').ApiResponse>}
   */
  async createTuteTopic(data) {
    return await apiClient.post("/api/TuteTopics", {
      name: data.name?.trim(),
    });
  },

  /**
   * Update tute topic details
   * @param {string} id - GUID
   * @param {Object} data - { name }
   * @returns {Promise<import('./apiClient.js').ApiResponse>}
   */
  async updateTuteTopic(id, data) {
    return await apiClient.put(`/api/TuteTopics?id=${encodeURIComponent(id)}`, {
      name: data.name?.trim(),
    });
  },

  /**
   * Delete tute topic (Hard Delete)
   * @param {string} id - GUID
   * @returns {Promise<import('./apiClient.js').ApiResponse>}
   */
  async deleteTuteTopic(id) {
    return await apiClient.delete(
      `/api/TuteTopics?id=${encodeURIComponent(id)}`,
    );
  },
};

export default tuteTopicsApi;
