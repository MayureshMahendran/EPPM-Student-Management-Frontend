import apiClient from "./apiClient.js";

/**
 * Course API Service
 * Wraps backend ASP.NET Core CoursesController endpoints:
 * - GET /api/Courses (Returns hierarchical data: Courses -> Classes -> Sessions)
 * - POST /api/Courses
 * - PUT /api/Courses?id={id}
 * - DELETE /api/Courses?id={id}
 */

export const coursesApi = {
  /**
   * Get all courses including their nested classes and sessions
   * @param {Object} [params]
   * @param {string} [params.CourseId]
   * @param {string} [params.CourseName]
   * @returns {Promise<import('./apiClient.js').ApiResponse>}
   */
  async getCourses(params = {}) {
    const query = new URLSearchParams();

    if (params.CourseId) query.append("CourseId", params.CourseId);
    if (params.CourseName) query.append("CourseName", params.CourseName);

    const queryString = query.toString();
    const endpoint = `/api/Courses${queryString ? `?${queryString}` : ""}`;
    return await apiClient.get(endpoint);
  },

  /**
   * Explicit helper method to get all courses with full nested tree data
   * @returns {Promise<import('./apiClient.js').ApiResponse>}
   */
  async getAllCourseData() {
    return await this.getCourses();
  },

  /**
   * Get course by ID with its nested classes and sessions
   * @param {string} id
   * @returns {Promise<import('./apiClient.js').ApiResponse>}
   */
  async getCourseById(id) {
    return await this.getCourses({ CourseId: id });
  },

  /**
   * Create a new course
   * @param {Object} data { CourseName }
   * @returns {Promise<import('./apiClient.js').ApiResponse>}
   */
  async createCourse(data) {
    return await apiClient.post("/api/Courses", {
      courseName: (data.courseName ?? data.CourseName)?.trim(),
    });
  },

  /**
   * Update course details
   * @param {string} id
   * @param {Object} data { CourseName }
   * @returns {Promise<import('./apiClient.js').ApiResponse>}
   */
  async updateCourse(id, data) {
    return await apiClient.put(`/api/Courses?id=${encodeURIComponent(id)}`, {
      courseName: (data.courseName ?? data.CourseName)?.trim(),
    });
  },

  /**
   * Delete Course
   * @param {string} id
   * @returns {Promise<import('./apiClient.js').ApiResponse>}
   */
  async deleteCourse(id) {
    return await apiClient.delete(`/api/Courses?id=${encodeURIComponent(id)}`);
  },
};

export default coursesApi;
