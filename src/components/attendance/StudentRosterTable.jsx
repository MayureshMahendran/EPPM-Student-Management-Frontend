import React from "react";
import {
  CheckCircle,
  XCircle,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  BarChart3,
  ArrowUp,
  ArrowDown,
  Loader2,
} from "lucide-react";

export default function StudentRosterTable({
  students = [],
  totalStudents = 0,
  pageNumber = 1,
  pageSize = 10,
  setPageNumber,
  setPageSize,
  sortBy = "firstname",
  sortDir = "asc",
  onSortChange,
  statusFilter = "all",
  setStatusFilter,
  selectedStudentsMap = {},
  selectedCount = 0,
  isAllCurrentPageSelected = false,
  onToggleSelectAllCurrentPage,
  onToggleStudentSelection,
  onToggleStudentStatus,
  getStudentStatus,
  loadingStudents = false,
  loadingSessionAttendances = false,
  onOpenMarkByStudentModal,
  onOpenStudentReportModal,
}) {
  const totalPages = Math.ceil(totalStudents / pageSize) || 1;

  // Filter students on the current page according to status filter if applied
  const visibleStudents = React.useMemo(() => {
    if (statusFilter === "all") return students;
    return students.filter((s) => {
      const uId = s.userId || s.id;
      const st = getStudentStatus(uId).status;
      if (statusFilter === "present") return st === "Present";
      if (statusFilter === "not marked") return st === "Not Marked";
      return true;
    });
  }, [students, statusFilter, getStudentStatus]);

  return (
    <div className="space-y-4">
      {/* Status Filter Tabs & Page Size */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-2">
          {[
            { key: "all", label: "All" },
            { key: "present", label: "Present" },
            { key: "not marked", label: "Not Marked" },
          ].map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setStatusFilter(key)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold capitalize whitespace-nowrap transition ${
                statusFilter === key
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                  : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
              }`}
            >
              {label}
            </button>
          ))}

          {selectedCount > 0 && (
            <span className="text-xs px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-bold border border-indigo-200 dark:border-indigo-800">
              {selectedCount} Selected
            </span>
          )}
        </div>

        {/* Sorting & Page Size Controls */}
        <div className="flex items-center gap-3 text-xs text-slate-500">
          <div className="flex items-center gap-1.5">
            <span className="text-[11px]">Rows:</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPageNumber(1);
              }}
              className="px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
            >
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-[11px]">Sort:</span>
            <button
              onClick={() => onSortChange("firstname")}
              className={`px-2.5 py-1 rounded-lg border text-xs font-medium flex items-center gap-1 transition ${
                sortBy === "firstname"
                  ? "border-indigo-500 text-indigo-600 dark:text-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/30"
                  : "border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              <span>Name</span>
              {sortBy === "firstname" &&
                (sortDir === "asc" ? (
                  <ArrowUp className="w-3 h-3" />
                ) : (
                  <ArrowDown className="w-3 h-3" />
                ))}
            </button>

            <button
              onClick={() => onSortChange("studentid")}
              className={`px-2.5 py-1 rounded-lg border text-xs font-medium flex items-center gap-1 transition ${
                sortBy === "studentid"
                  ? "border-indigo-500 text-indigo-600 dark:text-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/30"
                  : "border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              <span>ID</span>
              {sortBy === "studentid" &&
                (sortDir === "asc" ? (
                  <ArrowUp className="w-3 h-3" />
                ) : (
                  <ArrowDown className="w-3 h-3" />
                ))}
            </button>
          </div>
        </div>
      </div>

      {/* Roster Table */}
      <div className="glass-panel rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100/90 dark:bg-slate-900/90 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 font-semibold uppercase text-[10px] tracking-wider">
              <tr>
                <th className="px-4 py-3.5 w-10">
                  <input
                    type="checkbox"
                    checked={isAllCurrentPageSelected}
                    onChange={onToggleSelectAllCurrentPage}
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-4 h-4 cursor-pointer"
                  />
                </th>
                <th className="px-4 py-3.5">Student Information</th>
                <th className="px-4 py-3.5">Medical Registration</th>
                <th className="px-4 py-3.5">Attendance Status</th>
                <th className="px-4 py-3.5">Time Marked</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800/60">
              {loadingStudents || loadingSessionAttendances ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
                      <span>Loading medical students roster...</span>
                    </div>
                  </td>
                </tr>
              ) : visibleStudents.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500">
                    No students found matching your search criteria.
                  </td>
                </tr>
              ) : (
                visibleStudents.map((student) => {
                  const uId = student.userId || student.id;
                  const isSelected = Boolean(selectedStudentsMap[uId]);
                  const currentStatusInfo = getStudentStatus(uId);
                  const isPresent = currentStatusInfo.status === "Present";

                  return (
                    <tr
                      key={uId}
                      className={`hover:bg-slate-50/80 dark:hover:bg-slate-900/50 transition-colors ${
                        isSelected
                          ? "bg-indigo-50/50 dark:bg-indigo-950/20"
                          : ""
                      }`}
                    >
                      <td className="px-4 py-3.5">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => onToggleStudentSelection(student)}
                          className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-4 h-4 cursor-pointer"
                        />
                      </td>

                      {/* Student Info */}
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-600 to-purple-600 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-sm">
                            {student.firstName?.[0] || "S"}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-900 dark:text-slate-200 truncate">
                              {student.firstName} {student.lastName}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono truncate">
                              {student.studentId} &bull;{" "}
                              {student.faculty || "Medical Sciences"}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Med Reg No */}
                      <td className="px-4 py-3.5">
                        <span className="inline-flex font-mono text-[11px] px-2 py-0.5 rounded bg-indigo-500/10 border border-indigo-500/20 text-indigo-700 dark:text-indigo-300 font-semibold">
                          {student.medRegNo || "—"}
                        </span>
                      </td>

                      {/* Attendance Status Toggle Button */}
                      <td className="px-4 py-3.5">
                        <button
                          onClick={() => onToggleStudentStatus(student)}
                          title="Click to toggle status"
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition shadow-sm ${
                            isPresent
                              ? "bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/25"
                              : "bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
                          }`}
                        >
                          {isPresent ? (
                            <>
                              <CheckCircle className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                              <span>Present</span>
                            </>
                          ) : (
                            <>
                              <XCircle className="w-3.5 h-3.5 opacity-60 shrink-0" />
                              <span>Not Marked</span>
                            </>
                          )}
                        </button>
                      </td>

                      {/* Time Marked */}
                      <td className="px-4 py-3.5 text-slate-500 dark:text-slate-400 font-mono">
                        {currentStatusInfo.markedAt}
                      </td>

                      {/* Row Actions */}
                      <td className="px-4 py-3.5 text-right font-mono">
                        <div className="inline-flex items-center gap-2">
                          <button
                            onClick={() => onOpenMarkByStudentModal(student)}
                            className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm transition"
                            title="Mark Student Attendance Across Sessions"
                          >
                            <ClipboardCheck className="w-3.5 h-3.5" />
                            <span>Mark Sessions</span>
                          </button>
                          <button
                            onClick={() => onOpenStudentReportModal(student)}
                            className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition"
                            title="View & Download Student Report"
                          >
                            <BarChart3 className="w-4 h-4 text-indigo-500" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        <div className="px-6 py-4 bg-slate-50/80 dark:bg-slate-900/50 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <p>
            Showing{" "}
            <span className="font-semibold text-slate-900 dark:text-slate-200">
              {totalStudents === 0 ? 0 : (pageNumber - 1) * pageSize + 1}
            </span>{" "}
            to{" "}
            <span className="font-semibold text-slate-900 dark:text-slate-200">
              {Math.min(pageNumber * pageSize, totalStudents)}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-slate-900 dark:text-slate-200">
              {totalStudents.toLocaleString()}
            </span>{" "}
            students
          </p>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setPageNumber((p) => Math.max(p - 1, 1))}
              disabled={pageNumber === 1 || loadingStudents}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="px-3 py-1 font-semibold text-slate-700 dark:text-slate-300 text-xs">
              Page {pageNumber} of {totalPages}
            </div>

            <button
              onClick={() => setPageNumber((p) => Math.min(p + 1, totalPages))}
              disabled={pageNumber >= totalPages || loadingStudents}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
