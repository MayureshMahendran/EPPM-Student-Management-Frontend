import apiClient from "./apiClient.js";

/**
 * Attendance API Service
 * Wraps backend ASP.NET Core AttendanceController endpoints:
 * - GET /api/Attendance (with pagination, search, sorting, filtering by user/session/status)
 * - POST /api/Attendance/mark-by-session (batch mark attendance for a session)
 * - POST /api/Attendance/mark-by-student (batch mark attendance for a student across sessions)
 */
export const attendanceApi = {
  /**
   * Fetch attendance records with optional filters
   * @param {Object} [params]
   * @param {string} [params.id] - Attendance ID
   * @param {string} [params.userId] - User GUID
   * @param {string} [params.sessionId] - Session GUID
   * @param {number} [params.pageNumber=1]
   * @param {number} [params.pageSize=10]
   * @param {string} [params.search]
   * @param {string} [params.sortBy] - 'markedat', 'user'
   * @param {string} [params.sortDir] - 'asc', 'desc'
   * @param {string} [params.status] - 'Present', 'Absent'
   * @returns {Promise<import('./apiClient.js').ApiResponse>}
   */
  async getAttendance(params = {}) {
    const query = new URLSearchParams();

    if (params.id) query.append("id", params.id);
    if (params.userId) query.append("userId", params.userId);
    if (params.sessionId) query.append("sessionId", params.sessionId);
    if (params.pageNumber) query.append("pageNumber", params.pageNumber);
    if (params.pageSize) query.append("pageSize", params.pageSize);
    if (params.search && params.search.trim())
      query.append("search", params.search.trim());
    if (params.sortBy) query.append("sortBy", params.sortBy);
    if (params.sortDir) query.append("sortDir", params.sortDir);
    if (params.status && params.status !== "all")
      query.append("status", params.status);
    if (params.startDate) query.append("startDate", params.startDate);
    if (params.endDate) query.append("endDate", params.endDate);

    const queryString = query.toString();
    const endpoint = `/api/Attendance${queryString ? `?${queryString}` : ""}`;
    return await apiClient.get(endpoint);
  },

  /**
   * Mark attendance for multiple students within a specific session
   * @param {Object} data
   * @param {string} data.sessionId - GUID
   * @param {Array<{userId: string, status: 'Present'|'Absent'}>} data.marks
   * @param {string} [data.markedBy] - Admin User GUID
   * @returns {Promise<import('./apiClient.js').ApiResponse>}
   */
  async markBySession(data) {
    return await apiClient.post("/api/Attendance/mark-by-session", {
      sessionId: data.sessionId,
      marks: data.marks.map((m) => ({
        userId: m.userId,
        status: m.status,
      })),
      markedBy: data.markedBy || null,
    });
  },

  /**
   * Mark attendance for a single student across multiple sessions
   * @param {Object} data
   * @param {string} data.userId - GUID
   * @param {Array<{sessionId: string, status: 'Present'|'Absent'}>} data.marks
   * @param {string} [data.markedBy] - Admin User GUID
   * @returns {Promise<import('./apiClient.js').ApiResponse>}
   */
  async markByStudent(data) {
    return await apiClient.post("/api/Attendance/mark-by-student", {
      userId: data.userId,
      marks: data.marks.map((m) => ({
        sessionId: m.sessionId,
        status: m.status,
      })),
      markedBy: data.markedBy || null,
    });
  },
};

export default attendanceApi;
