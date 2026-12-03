import React from "react";

/**
 * Metric summary cards for Student Registry
 */
export default function StudentMetrics({
  totalCount = 0,
  currentPageCount = 0,
  activeCount = 0,
  totalPages = 1,
  pageSize = 10,
  pageNumber = 1,
}) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
      <div className="p-4 rounded-xl glass-card border border-slate-200 dark:border-slate-800">
        <div className="text-xs text-slate-500 dark:text-slate-400">
          Total Enrolled
        </div>
        <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
          {totalCount}
        </div>
        <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
          Registered candidates
        </div>
      </div>
    </div>
  );
}
