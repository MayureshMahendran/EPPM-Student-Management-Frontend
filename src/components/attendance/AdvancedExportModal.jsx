import React from "react";
import { Download, X, FileText, FileSpreadsheet, Loader2 } from "lucide-react";
import StudentAutocomplete from "../common/StudentAutocomplete.jsx";

export default function AdvancedExportModal({
  isOpen = false,
  onClose,
  courseTree = [],
  students = [],
  exportReportType = "session",
  setExportReportType,
  exportFormats = { pdf: true, excel: false },
  setExportFormats,
  exportIsAllTime = true,
  setExportIsAllTime,
  exportStartDate = "",
  setExportStartDate,
  exportEndDate = "",
  setExportEndDate,
  exportSelectedSessionIds = [],
  onToggleExportSession,
  onToggleExportClass,
  onToggleExportCourse,
  onToggleExportAll,
  allSessionIdsCount = 0,
  exportTargetStudentId = "",
  setExportTargetStudentId,
  onExecuteExport,
  isExporting = false,
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
      <div className="w-full max-w-xl rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-900/50 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-xs">
              <Download className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Export Attendance Reports
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Configure nested scope, formats, and export to PDF and Excel
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1.5 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5 overflow-y-auto flex-1 pr-2 text-xs">
          {/* Report Mode Selection */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              1. Choose Report Type:
            </label>
            <div className="grid grid-cols-2 gap-3">
              <div
                onClick={() => setExportReportType("session")}
                className={`p-3 rounded-xl border cursor-pointer transition ${
                  exportReportType === "session"
                    ? "border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/30 text-indigo-900 dark:text-indigo-200 font-semibold"
                    : "border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400"
                }`}
              >
                <p className="font-bold">A. Session Attendance Report</p>
                <p className="text-[10px] text-slate-500 mt-0.5">
                  Nested Course &gt; Class &gt; Session hierarchy
                </p>
              </div>

              <div
                onClick={() => setExportReportType("student")}
                className={`p-3 rounded-xl border cursor-pointer transition ${
                  exportReportType === "student"
                    ? "border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/30 text-indigo-900 dark:text-indigo-200 font-semibold"
                    : "border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400"
                }`}
              >
                <p className="font-bold">B. Student-wise Report</p>
                <p className="text-[10px] text-slate-500 mt-0.5">
                  Individual dossier with date range selectors
                </p>
              </div>
            </div>
          </div>

          {/* Format Selection */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              2. Select Format(s):
            </label>
            <div className="grid grid-cols-2 gap-3">
              <div
                onClick={() =>
                  setExportFormats((prev) => ({ ...prev, pdf: !prev.pdf }))
                }
                className={`p-3 rounded-xl border flex items-center gap-3 cursor-pointer transition ${
                  exportFormats.pdf
                    ? "border-indigo-600 bg-indigo-50/40 dark:bg-indigo-950/20 text-indigo-900 dark:text-indigo-200 font-medium"
                    : "border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400"
                }`}
              >
                <input
                  type="checkbox"
                  checked={exportFormats.pdf}
                  onChange={() => {}}
                  className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-4 h-4 pointer-events-none"
                />
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-rose-500" />
                  <span>PDF Document (.pdf)</span>
                </div>
              </div>

              <div
                onClick={() =>
                  setExportFormats((prev) => ({
                    ...prev,
                    excel: !prev.excel,
                  }))
                }
                className={`p-3 rounded-xl border flex items-center gap-3 cursor-pointer transition ${
                  exportFormats.excel
                    ? "border-indigo-600 bg-indigo-50/40 dark:bg-indigo-950/20 text-indigo-900 dark:text-indigo-200 font-medium"
                    : "border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400"
                }`}
              >
                <input
                  type="checkbox"
                  checked={exportFormats.excel}
                  onChange={() => {}}
                  className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-4 h-4 pointer-events-none"
                />
                <div className="flex items-center gap-2">
                  <FileSpreadsheet className="w-4 h-4 text-emerald-500" />
                  <span>Excel Sheet (.xlsx)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Date Period */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Date Period:
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={exportIsAllTime}
                  onChange={(e) => setExportIsAllTime(e.target.checked)}
                  className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-3.5 h-3.5"
                />
                <span className="text-xs font-medium">All Time</span>
              </label>
            </div>

            {!exportIsAllTime && (
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-[10px] text-slate-500 mb-1">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={exportStartDate}
                    onChange={(e) => setExportStartDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-500 mb-1">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={exportEndDate}
                    onChange={(e) => setExportEndDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Nested Scope or Student Selector */}
          {exportReportType === "session" ? (
            <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  3. Select Session
                </label>
                <button
                  type="button"
                  onClick={onToggleExportAll}
                  className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  {exportSelectedSessionIds.length === allSessionIdsCount
                    ? "Deselect All Sessions"
                    : "Select All Sessions"}
                </button>
              </div>

              <div className="space-y-3 max-h-56 overflow-y-auto pr-1 border border-slate-200 dark:border-slate-800 rounded-xl p-3 bg-slate-50/50 dark:bg-slate-900/30">
                {courseTree.map((course) => {
                  const cId = course.courseId || course.CourseId;
                  const classes = course.classes || course.Classes || [];

                  const courseSessionIds = [];
                  classes.forEach((cl) => {
                    (cl.sessions || cl.Sessions || []).forEach((s) => {
                      const id = s.sessionId || s.SessionId;
                      if (id) courseSessionIds.push(id);
                    });
                  });

                  const isCourseSelected =
                    courseSessionIds.length > 0 &&
                    courseSessionIds.every((id) =>
                      exportSelectedSessionIds.includes(id),
                    );

                  return (
                    <div
                      key={cId}
                      className="space-y-2 border-b border-slate-200 dark:border-slate-800 pb-3 last:border-0 last:pb-0"
                    >
                      <div className="flex items-center justify-between bg-indigo-50/60 dark:bg-indigo-950/40 p-2 rounded-lg font-bold text-indigo-900 dark:text-indigo-200">
                        <label className="flex items-center gap-2 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={isCourseSelected}
                            onChange={() => onToggleExportCourse(course)}
                            className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-4 h-4 cursor-pointer"
                          />
                          <span>
                            Course: {course.courseName || course.CourseName}
                          </span>
                        </label>
                        <span className="text-[10px] font-mono text-slate-500">
                          {courseSessionIds.length} sessions
                        </span>
                      </div>

                      <div className="pl-4 space-y-2">
                        {classes.map((cls) => {
                          const clId = cls.classId || cls.ClassId;
                          const sessions = cls.sessions || cls.Sessions || [];
                          const classSessionIds = sessions.map(
                            (s) => s.sessionId || s.SessionId,
                          );
                          const isClassSelected =
                            classSessionIds.length > 0 &&
                            classSessionIds.every((id) =>
                              exportSelectedSessionIds.includes(id),
                            );

                          return (
                            <div
                              key={clId}
                              className="space-y-1.5 border-l-2 border-slate-200 dark:border-slate-700 pl-3"
                            >
                              <div className="flex items-center justify-between font-semibold text-slate-800 dark:text-slate-300">
                                <label className="flex items-center gap-2 cursor-pointer select-none">
                                  <input
                                    type="checkbox"
                                    checked={isClassSelected}
                                    onChange={() => onToggleExportClass(cls)}
                                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-3.5 h-3.5 cursor-pointer"
                                  />
                                  <span>
                                    Class: {cls.className || cls.ClassName}
                                  </span>
                                </label>
                              </div>

                              <div className="pl-5 space-y-1">
                                {sessions.map((ses) => {
                                  const sId = ses.sessionId || ses.SessionId;
                                  const isSessionSelected =
                                    exportSelectedSessionIds.includes(sId);

                                  return (
                                    <div
                                      key={sId}
                                      onClick={() => onToggleExportSession(sId)}
                                      className={`flex items-center justify-between p-1.5 rounded-lg cursor-pointer transition ${
                                        isSessionSelected
                                          ? "bg-indigo-100/60 dark:bg-indigo-900/40 text-indigo-900 dark:text-indigo-200 font-medium"
                                          : "hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400"
                                      }`}
                                    >
                                      <div className="flex items-center gap-2">
                                        <input
                                          type="checkbox"
                                          checked={isSessionSelected}
                                          onChange={() => {}}
                                          className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-3 h-3 pointer-events-none"
                                        />
                                        <span>
                                          {ses.sessionName || ses.SessionName}
                                        </span>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="space-y-4 pt-2 border-t border-slate-200 dark:border-slate-800">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  3. Search &amp; Select Student:
                </label>
                <StudentAutocomplete
                  placeholder="Search student by Name or ID to export..."
                  onSelect={(student) => {
                    if (student) {
                      setExportTargetStudentId(student.userId || student.id);
                    } else {
                      setExportTargetStudentId("");
                    }
                  }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex items-center justify-end gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 text-slate-700 dark:text-slate-300 text-xs font-semibold transition"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onExecuteExport}
            disabled={
              isExporting || (!exportFormats.pdf && !exportFormats.excel)
            }
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-semibold shadow-lg shadow-indigo-600/30 transition flex items-center gap-1.5"
          >
            {isExporting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Download className="w-3.5 h-3.5" />
            )}
            Generate &amp; Download
          </button>
        </div>
      </div>
    </div>
  );
}
