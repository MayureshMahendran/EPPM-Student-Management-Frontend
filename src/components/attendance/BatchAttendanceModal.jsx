import React from "react";
import { Users, X, Trash2, Loader2, Save } from "lucide-react";

export default function BatchAttendanceModal({
  isOpen = false,
  onClose,
  selectedStudentIds = [],
  selectedStudentsMap = {},
  onRemoveStudent,
  onClearAll,
  courseTree = [],
  modalCourseId,
  onCourseChange,
  modalAvailableClasses = [],
  modalClassId,
  onClassChange,
  modalAvailableSessions = [],
  modalSessionId,
  onSessionChange,
  modalDate,
  onDateChange,
  modalStatus,
  onStatusChange,
  onApplyBatch,
  isApplyingBatch = false,
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
      <div className="w-full max-w-xl rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-900/50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-xs">
              <Users className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Selected Students Attendance
              </h3>
              <p className="text-[11px] text-slate-500">
                Assign and mark attendance for {selectedStudentIds.length}{" "}
                selected student(s)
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
        <div className="p-6 space-y-5 overflow-y-auto flex-1 text-xs">
          {/* Selected Students Scroll List with Removal */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Selected Students ({selectedStudentIds.length}):
              </label>
              <button
                type="button"
                onClick={onClearAll}
                className="text-[11px] text-rose-500 hover:underline"
              >
                Clear All
              </button>
            </div>

            <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 bg-slate-50/50 dark:bg-slate-900/30">
              {selectedStudentIds.map((id) => {
                const stu = selectedStudentsMap[id];
                if (!stu) return null;
                return (
                  <div
                    key={id}
                    className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 flex items-center justify-between text-xs"
                  >
                    <div className="min-w-0 flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-indigo-600/10 text-indigo-600 font-bold flex items-center justify-center text-xs shrink-0">
                        {stu.firstName?.[0] || "S"}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900 dark:text-slate-200 truncate">
                          {stu.firstName} {stu.lastName}
                        </p>
                        <p className="text-[10px] text-slate-500 font-mono truncate">
                          {stu.studentId} &bull; {stu.medRegNo || "No Reg"}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemoveStudent(id)}
                      className="p-1 text-slate-400 hover:text-rose-500 rounded-lg transition"
                      title="Remove student from batch"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Course, Class & Session Selection with Date */}
          <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Target Course, Class &amp; Session:
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-semibold text-slate-500 mb-1">
                  Course
                </label>
                <select
                  value={modalCourseId}
                  onChange={onCourseChange}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                >
                  {courseTree.map((c) => {
                    const id = c.courseId || c.CourseId;
                    return (
                      <option key={id} value={id}>
                        {c.courseName || c.CourseName}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-500 mb-1">
                  Class
                </label>
                <select
                  value={modalClassId}
                  onChange={onClassChange}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                >
                  {modalAvailableClasses.map((cls) => {
                    const id = cls.classId || cls.ClassId;
                    return (
                      <option key={id} value={id}>
                        {cls.className || cls.ClassName}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-500 mb-1">
                  Session
                </label>
                <select
                  value={modalSessionId}
                  onChange={onSessionChange}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                >
                  {modalAvailableSessions.map((ses) => {
                    const id = ses.sessionId || ses.SessionId;
                    return (
                      <option key={id} value={id}>
                        {ses.sessionName || ses.SessionName}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-500 mb-1">
                  Attendance Date
                </label>
                <input
                  type="date"
                  value={modalDate}
                  onChange={onDateChange}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                />
              </div>
            </div>
          </div>

          {/* Status to apply */}
          <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Select Status to Apply:
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => onStatusChange("Present")}
                className={`py-2 px-3 rounded-xl border font-bold text-xs transition ${
                  modalStatus === "Present"
                    ? "bg-emerald-600 text-white border-emerald-600 shadow-sm"
                    : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400"
                }`}
              >
                Present
              </button>

              <button
                type="button"
                onClick={() => onStatusChange("Not Marked")}
                className={`py-2 px-3 rounded-xl border font-bold text-xs transition ${
                  modalStatus === "Not Marked"
                    ? "bg-slate-700 text-white border-slate-700 shadow-sm"
                    : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400"
                }`}
              >
                Not Marked
              </button>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 text-slate-700 dark:text-slate-300 text-xs font-semibold"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onApplyBatch}
            disabled={isApplyingBatch || selectedStudentIds.length === 0}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-semibold shadow-lg shadow-indigo-600/30 transition flex items-center gap-1.5"
          >
            {isApplyingBatch ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Save className="w-3.5 h-3.5" />
            )}
            <span>Apply Attendance</span>
          </button>
        </div>
      </div>
    </div>
  );
}
