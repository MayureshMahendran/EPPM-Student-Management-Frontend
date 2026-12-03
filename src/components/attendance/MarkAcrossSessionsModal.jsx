import React from "react";
import { ClipboardCheck, X, Layers, Loader2 } from "lucide-react";

export default function MarkAcrossSessionsModal({
  isOpen = false,
  onClose,
  student = null,
  courseTree = [],
  studentSessionMarks = {},
  onToggleStudentSessionMark,
  onMarkAllPresent,
  onClearAll,
  onSave,
  isSaving = false,
  loading = false,
}) {
  if (!isOpen || !student) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
      <div className="w-full max-w-xl rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-900/50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-xs">
              <ClipboardCheck className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Mark Student Attendance Across Sessions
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
        <div className="p-6 space-y-4 overflow-y-auto flex-1 text-xs">
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/60 flex items-center justify-between">
            <div>
              <p className="text-[10px] text-slate-400 uppercase font-semibold">
                Medical Reg
              </p>
              <p className="font-mono font-bold text-indigo-600 dark:text-indigo-400">
                {student.medRegNo || "—"}
              </p>
            </div>
            <div>
              <p className="text-[10px] text-slate-400 uppercase font-semibold">
                Faculty
              </p>
              <p className="font-semibold text-slate-800 dark:text-slate-200">
                {student.faculty || "Medical Sciences"}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onMarkAllPresent}
                className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold hover:underline"
              >
                Mark All Present
              </button>
              <span className="text-slate-300">|</span>
              <button
                type="button"
                onClick={onClearAll}
                className="text-[11px] text-slate-500 hover:underline"
              >
                Clear All
              </button>
            </div>
          </div>

          <div className="space-y-3">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Select Sessions to Mark Present:
            </label>

            {loading ? (
              <div className="py-12 text-center text-slate-500">
                <Loader2 className="w-6 h-6 animate-spin mx-auto text-indigo-600 mb-2" />
                <span>Loading student session records...</span>
              </div>
            ) : (
              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {courseTree.map((course) => {
                  const cId = course.courseId || course.CourseId;
                  const classes = course.classes || course.Classes || [];

                  return (
                    <div
                      key={cId}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 bg-slate-50/50 dark:bg-slate-900/30 space-y-2.5"
                    >
                      <div className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 text-xs">
                        <Layers className="w-3.5 h-3.5 text-indigo-500" />
                        <span>{course.courseName || course.CourseName}</span>
                      </div>

                      <div className="pl-4 space-y-2 border-l-2 border-slate-200 dark:border-slate-700">
                        {classes.map((cls) => {
                          const clId = cls.classId || cls.ClassId;
                          const sessions = cls.sessions || cls.Sessions || [];

                          return (
                            <div key={clId} className="space-y-1.5">
                              <p className="font-semibold text-slate-700 dark:text-slate-300 text-[11px]">
                                Class: {cls.className || cls.ClassName}
                              </p>

                              <div className="pl-3 space-y-1">
                                {sessions.map((ses) => {
                                  const sId = ses.sessionId || ses.SessionId;
                                  const isPresent =
                                    studentSessionMarks[sId] === "Present";

                                  return (
                                    <div
                                      key={sId}
                                      onClick={() => onToggleStudentSessionMark(sId)}
                                      className={`p-2 rounded-lg border flex items-center justify-between cursor-pointer transition text-xs ${
                                        isPresent
                                          ? "border-emerald-500/40 bg-emerald-50/60 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200 font-semibold"
                                          : "border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400"
                                      }`}
                                    >
                                      <div className="flex items-center gap-2">
                                        <input
                                          type="checkbox"
                                          checked={isPresent}
                                          onChange={() => {}}
                                          className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 w-3.5 h-3.5 pointer-events-none"
                                        />
                                        <span>
                                          {ses.sessionName || ses.SessionName}
                                        </span>
                                      </div>
                                      <span
                                        className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                                          isPresent
                                            ? "bg-emerald-500/20 text-emerald-700 dark:text-emerald-300"
                                            : "bg-slate-200 dark:bg-slate-800 text-slate-500"
                                        }`}
                                      >
                                        {isPresent ? "Present" : "Not Marked"}
                                      </span>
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
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold hover:bg-slate-100 transition"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onSave}
            disabled={isSaving || loading}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-semibold shadow-lg shadow-indigo-600/30 transition flex items-center gap-1.5"
          >
            {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Save Attendance
          </button>
        </div>
      </div>
    </div>
  );
}
