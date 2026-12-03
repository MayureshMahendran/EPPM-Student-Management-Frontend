import React from "react";
import { BarChart3, X, FileSpreadsheet, FileText } from "lucide-react";

export default function StudentQuickReportModal({
  isOpen = false,
  onClose,
  student = null,
  records = [],
  loading = false,
  isAllTime = true,
  setIsAllTime,
  startDate = "",
  setStartDate,
  endDate = "",
  setEndDate,
  onDownload,
}) {
  if (!isOpen || !student) return null;

  const presentCount = records.filter(
    (r) =>
      r.status === "Present" || r.status === 1 || r.status === "present",
  ).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
      <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-900/50">
          <div className="flex items-center gap-2.5">
            <BarChart3 className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Student-wise Attendance Report
              </h3>
              <p className="text-[11px] text-slate-500">
                {student.name} ({student.studentId})
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-4 text-xs">
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60 space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-500 uppercase text-[10px] font-semibold">
                Medical Reg No
              </span>
              <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">
                {student.medRegNo || "—"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 uppercase text-[10px] font-semibold">
                Faculty
              </span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {student.faculty || "Medical Sciences"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 uppercase text-[10px] font-semibold">
                Total Recorded Sessions
              </span>
              <span className="font-semibold">{records.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 uppercase text-[10px] font-semibold">
                Present Count
              </span>
              <span className="font-bold text-emerald-600">{presentCount}</span>
            </div>
          </div>

          {/* Date Filter: All Time vs Custom */}
          <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Reporting Date Range:
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isAllTime}
                  onChange={(e) => setIsAllTime(e.target.checked)}
                  className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-3.5 h-3.5"
                />
                <span className="text-xs font-medium">All Time</span>
              </label>
            </div>

            {!isAllTime && (
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-[10px] text-slate-400 mb-1">
                    From Date
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 mb-1">
                    To Date
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => onDownload("excel")}
            disabled={loading}
            className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm transition disabled:opacity-50"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            Export Excel
          </button>
          <button
            type="button"
            onClick={() => onDownload("pdf")}
            disabled={loading}
            className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm transition disabled:opacity-50"
          >
            <FileText className="w-3.5 h-3.5" />
            Export PDF
          </button>
        </div>
      </div>
    </div>
  );
}
