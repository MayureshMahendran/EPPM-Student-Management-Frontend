import React from "react";
import {
  ClipboardCheck,
  Download,
  Save,
  CheckCheck,
  Layers,
  Loader2,
} from "lucide-react";

import StudentAutocomplete from "../common/StudentAutocomplete.jsx";

export default function AttendanceHeader({
  activeTab,
  setActiveTab,
  selectedCount = 0,
  isActionDisabled = true,
  isSavingSession = false,
  onMarkSelectedPresent,
  onSaveAttendance,
  onOpenExportModal,
  searchTerm,
  onSearchChange,
  onSelectStudent,
  totalStudents = 0,
  courseTree = [],
  loadingCourses = false,
  selectedCourseId,
  onCourseChange,
  availableClasses = [],
  selectedClassId,
  onClassChange,
  availableSessions = [],
  selectedSessionId,
  onSessionChange,
  attendanceDate,
  onDateChange,
}) {
  return (
    <div className="glass-panel p-6 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col gap-5">
      {/* Top Title & Action Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">
            <ClipboardCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Attendance Management
            </h1>
          </div>
        </div>

        {/* Action Toolbar */}
        <div className="flex flex-wrap items-center gap-2.5">
          {activeTab === "session" && (
            <>
              {/* Mark All Present - Disabled until anything selected */}
              <button
                onClick={onMarkSelectedPresent}
                disabled={isActionDisabled}
                title={
                  selectedCount === 0
                    ? "Select students using checkboxes to enable marking"
                    : "Mark all selected students as Present"
                }
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${
                  isActionDisabled
                    ? "bg-slate-100 dark:bg-slate-800/60 text-slate-400 dark:text-slate-600 border border-slate-200/60 dark:border-slate-800 cursor-not-allowed opacity-50"
                    : "bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 shadow-sm"
                }`}
              >
                <CheckCheck className="w-4 h-4" />
                Mark Selected Present{" "}
                {selectedCount > 0 && `(${selectedCount})`}
              </button>

              {/* Save Attendance - Disabled until anything selected */}
              <button
                onClick={onSaveAttendance}
                disabled={isActionDisabled}
                title={
                  selectedCount === 0
                    ? "Select students using checkboxes to enable saving"
                    : "Save attendance with confirmation"
                }
                className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-md transition ${
                  isActionDisabled
                    ? "bg-slate-100 dark:bg-slate-800/60 text-slate-400 dark:text-slate-600 border border-slate-200/60 dark:border-slate-800 cursor-not-allowed opacity-50"
                    : "bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/30"
                }`}
              >
                {isSavingSession ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                Save Attendance {selectedCount > 0 && `(${selectedCount})`}
              </button>
            </>
          )}

          <button
            onClick={onOpenExportModal}
            className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold flex items-center gap-1.5 transition shadow-sm"
          >
            <Download className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            Export Reports
          </button>
        </div>
      </div>

      {/* Tab Navigation: 2 tabs ('session' | 'history') */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pt-1">
        <button
          onClick={() => setActiveTab("session")}
          className={`pb-3 px-3 text-xs font-semibold flex items-center gap-2 border-b-2 transition ${
            activeTab === "session"
              ? "border-indigo-600 text-indigo-600 dark:text-indigo-400"
              : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
          }`}
        >
          <ClipboardCheck className="w-4 h-4" />
          Session Attendance
        </button>

        <button
          onClick={() => setActiveTab("history")}
          className={`pb-3 px-3 text-xs font-semibold flex items-center gap-2 border-b-2 transition ${
            activeTab === "history"
              ? "border-indigo-600 text-indigo-600 dark:text-indigo-400"
              : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
          }`}
        >
          <Layers className="w-4 h-4" />
          Attendance History & Records
        </button>
      </div>

      {/* Cascading Filter Bar for Session Attendance */}
      {activeTab === "session" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3.5 pt-2">
          {/* Search & Date */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-2">
            {/* Search Student with Autocomplete (Takes 2 columns) */}
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                Search Students (
                {totalStudents ? totalStudents.toLocaleString() : 0})
              </label>
              <StudentAutocomplete
                value={searchTerm}
                placeholder="Search by ID or Name..."
                onChange={(val) => {
                  onSearchChange(val);
                }}
                onSelect={(student) => {
                  if (onSelectStudent) {
                    onSelectStudent(student);
                  } else {
                    onSearchChange(
                      student ? student.studentId || student.fullName : "",
                    );
                  }
                }}
              />
            </div>

            {/* Date Picker (Takes 1 column) */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                Date
              </label>
              <input
                type="date"
                value={attendanceDate}
                onChange={onDateChange}
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-slate-200 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Course, Class & Session */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 pt-2">
            {/* Course Selector */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                Course
              </label>
              <select
                value={selectedCourseId}
                onChange={onCourseChange}
                disabled={loadingCourses || courseTree.length === 0}
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-slate-200 focus:outline-none focus:border-indigo-500 disabled:opacity-50"
              >
                {loadingCourses ? (
                  <option>Loading courses...</option>
                ) : courseTree.length === 0 ? (
                  <option>No courses available</option>
                ) : (
                  courseTree.map((c) => {
                    const cId = c.courseId || c.CourseId;
                    return (
                      <option key={cId} value={cId}>
                        {c.courseName || c.CourseName}
                      </option>
                    );
                  })
                )}
              </select>
            </div>

            {/* Class Selector */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                Class
              </label>
              <select
                value={selectedClassId}
                onChange={onClassChange}
                disabled={availableClasses.length === 0}
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-slate-200 focus:outline-none focus:border-indigo-500 disabled:opacity-50"
              >
                {availableClasses.length === 0 ? (
                  <option value="">No classes available</option>
                ) : (
                  availableClasses.map((cls) => {
                    const clId = cls.classId || cls.ClassId;
                    return (
                      <option key={clId} value={clId}>
                        {cls.className || cls.ClassName}
                      </option>
                    );
                  })
                )}
              </select>
            </div>

            {/* Session Selector */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                Session
              </label>
              <select
                value={selectedSessionId}
                onChange={onSessionChange}
                disabled={availableSessions.length === 0}
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-slate-200 focus:outline-none focus:border-indigo-500 disabled:opacity-50"
              >
                {availableSessions.length === 0 ? (
                  <option value="">No sessions available</option>
                ) : (
                  availableSessions.map((ses) => {
                    const sId = ses.sessionId || ses.SessionId;
                    return (
                      <option key={sId} value={sId}>
                        {ses.sessionName || ses.SessionName}
                      </option>
                    );
                  })
                )}
              </select>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
