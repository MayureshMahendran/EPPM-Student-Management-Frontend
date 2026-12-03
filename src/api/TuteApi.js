import apiClient from "./apiClient.js";

/**
 * Tute API Service
 * Wraps backend ASP.NET Core TutesController endpoints:
 * - GET /api/Tutes
 * - POST /api/Tutes (Create tute)
 * - PUT /api/Tutes?id={id} (Update tute)
 * - DELETE /api/Tutes?id={id} (Hard delete)
 */

export const tutesApi = {
  /**
   * Get tutes
   * @param {Object} params
   * @param {string} [params.TuteId]
   * @param {string} [params.TuteTopicId]
   * @param {string} [params.Name]
   * @param {string} [params.Type]
   * @param {string} [params.Source]
   * @param {string} [params.TopicName]
   * @returns {Promise<import('./apiClient.js').ApiResponse>}
   */

  async getTutes(params = {}) {
    const query = new URLSearchParams();

    if (params.TuteId) query.append("TuteId", params.TuteId);
    if (params.TuteTopicId) query.append("TuteTopicId", params.TuteTopicId);
    if (params.Name) query.append("Name", params.Name);
    if (params.Type) query.append("Type", params.Type);
    if (params.Source) query.append("Source", params.Source);
    if (params.TopicName) query.append("TopicName", params.TopicName);

    const queryString = query.toString();
    const endpoint = `/api/Tutes${queryString ? `?${queryString}` : ""}`;
    return await apiClient.get(endpoint);
  },

  /**
   * Get a single tute by ID
   * @param {string} id - GUID
   * @returns {Promise<import('./apiClient.js').ApiResponse>}
   */
  async getTuteById(id) {
    return await this.getTutes({ TuteId: id });
  },

  /**
   * Create / Register a new tute
   * @param {Object} data - { name, type, source, tuteTopicId }
   * @returns {Promise<import('./apiClient.js').ApiResponse>}
   */

  async createTute(data) {
    return await apiClient.post("/api/Tutes", {
      name: data.name?.trim(),
      type: data.type?.trim(),
      source: data.source?.trim(),
      tuteTopicId: data.tuteTopicId,
    });
  },

  /**
   * Update tute details
   * @param {string} id - GUID
   * @param {Object} data - { name, type, source, tuteTopicId }
   * @returns {Promise<import('./apiClient.js').ApiResponse>}
   */

  async updateTute(id, data) {
    return await apiClient.put(`/api/Tutes?id=${encodeURIComponent(id)}`, {
      name: data.name?.trim(),
      type: data.type?.trim(),
      source: data.source?.trim(),
      tuteTopicId: data.tuteTopicId,
    });
  },

  /**
   * Delete tute (Hard Delete)
   * @param {string} id - GUID
   * @returns {Promise<import('./apiClient.js').ApiResponse>}
   */
  async deleteTute(id) {
    return await apiClient.delete(`/api/Tutes?id=${encodeURIComponent(id)}`);
  },
};

export default tutesApi;
