import apiClient from "./apiClient.js";

/**
 * Classes API Service
 * Wraps backend ASP.NET Core ClassesController endpoints:
 * - GET /api/Classes
 * - POST /api/Classes
 * - PUT /api/Classes?id={id}
 * - DELETE /api/Classes?id={id}
 */

export const classesApi = {
  /**
   * Get classes (returns classes with nested sessions)
   * @param {Object} params
   * @param {string} [params.ClassId]
   * @param {string} [params.ClassName]
   * @param {string} [params.CourseId]
   * @returns {Promise<import('./apiClient.js').ApiResponse>}
   */
  async getClasses(params = {}) {
    const query = new URLSearchParams();

    if (params.ClassId) query.append("ClassId", params.ClassId);
    if (params.ClassName) query.append("ClassName", params.ClassName);
    if (params.CourseId) query.append("CourseId", params.CourseId);

    const queryString = query.toString();
    const endpoint = `/api/Classes${queryString ? `?${queryString}` : ""}`;
    return await apiClient.get(endpoint);
  },

  /**
   * Get class by ID
   * @param {string} id
   * @returns {Promise<import('./apiClient.js').ApiResponse>}
   */
  async getClassById(id) {
    return await this.getClasses({ ClassId: id });
  },

  /**
   * Create a new class
   * @param {Object} data { ClassName, CourseId }
   * @returns {Promise<import('./apiClient.js').ApiResponse>}
   */
  async createClass(data) {
    return await apiClient.post("/api/Classes", {
      className: (data.className ?? data.ClassName)?.trim(),
      courseId: data.courseId ?? data.CourseId,
    });
  },

  /**
   * Update class details
   * @param {string} id
   * @param {Object} data { ClassName, CourseId }
   * @returns {Promise<import('./apiClient.js').ApiResponse>}
   */
  async updateClass(id, data) {
    const payload = {
      className: (data.className ?? data.ClassName)?.trim(),
    };
    const courseId = data.courseId ?? data.CourseId;
    if (courseId) {
      payload.courseId = courseId;
    }
    return await apiClient.put(`/api/Classes?id=${encodeURIComponent(id)}`, payload);
  },

  /**
   * Delete Class
   * @param {string} id
   * @returns {Promise<import('./apiClient.js').ApiResponse>}
   */
  async deleteClass(id) {
    return await apiClient.delete(`/api/Classes?id=${encodeURIComponent(id)}`);
  },
};

export default classesApi;
