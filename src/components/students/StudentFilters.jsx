import React from "react";
import StudentAutocomplete from "../common/StudentAutocomplete.jsx";

/**
 * Filter bar for search query, faculty, status, and page size
 */
export default function StudentFilters({
  searchQuery,
  onSearchChange,
  onSelectStudent,
  faculty,
  onFacultyChange,
  status,
  onStatusChange,
  pageSize,
  onPageSizeChange,
  onResetPage,
}) {
  return (
    <div className="glass-panel p-4 rounded-2xl border border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
      {/* Search Input with Paginated Autocomplete */}
      <div className="sm:col-span-2">
        <StudentAutocomplete
          value={searchQuery}
          placeholder="Search student by Name or Student ID..."
          onChange={(val) => {
            onSearchChange(val);
            onResetPage();
          }}
          onSelect={(student) => {
            if (onSelectStudent) {
              onSelectStudent(student);
            } else {
              onSearchChange(student ? (student.studentId || student.fullName) : "");
              onResetPage();
            }
          }}
        />
      </div>

      {/* Page Size Selector */}
      <div className="flex items-center gap-2 sm:col-start-3 lg:col-start-4">
        <span className="text-xs text-slate-500 dark:text-slate-400 shrink-0">
          Rows:
        </span>
        <select
          value={pageSize}
          onChange={(e) => {
            onPageSizeChange(Number(e.target.value));
            onResetPage();
          }}
          className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-slate-200 focus:outline-none focus:border-indigo-500 transition"
        >
          <option value={5}>5 per page</option>
          <option value={10}>10 per page</option>
          <option value={20}>20 per page</option>
          <option value={50}>50 per page</option>
        </select>
      </div>
    </div>
  );
}
