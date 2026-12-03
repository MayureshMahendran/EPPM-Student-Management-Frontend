import React, {
  useState,
  useEffect,
  useRef,
  useMemo,
  useCallback,
} from "react";
import {
  Search,
  RotateCcw,
  Calendar,
  FileSpreadsheet,
  FileText,
  Loader2,
  X,
  User,
  ChevronDown,
} from "lucide-react";
import { formatDate } from "../../utils/attendanceExport.js";
import studentsApi from "../../api/studentsApi.js";

/**
 * AttendanceHistoryTab
 *
 * Architecture note (Smart Parent / Dumb Child):
 * ─────────────────────────────────────────────
 * This component is PURELY VISUAL. It receives all state and callbacks
 * as props from Attendance.jsx (the smart parent). It never fetches
 * attendance records itself — it only calls the callbacks the parent
 * provided when the user interacts with controls.
 *
 * New features added:
 * 1. Student autocomplete search  → onUserSelect(student | null)
 *    Uses studentsApi.getAutocomplete() with AbortController so fast
 *    typing cancels stale in-flight requests (prevents race conditions).
 *    When a student is selected, their userId (GUID) is sent to the API
 *    as a WHERE userId = ? filter — much faster than a CONTAINS text scan.
 *
 * 2. Cascade Course → Class → Session filters
 *    Uses the courseTree prop that Attendance.jsx already loads.
 *    Derived lists (availableClasses, availableSessions) are memoized.
 *
 * 3. Export PDF / Excel buttons already existed and work unchanged.
 */
export default function AttendanceHistoryTab({
  // ── Table data ──────────────────────────────────────────────────
  records = [],
  total = 0,
  page = 1,
  pageSize = 10,
  setPage,
  setPageSize,

  // ── Text search (used when no student is autocomplete-selected) ──
  search = "",
  setSearch,

  // ── Student autocomplete filter ──────────────────────────────────
  userId = "", // GUID of the selected student (or "" for none)
  onUserSelect, // (student | null) => void

  // ── Session / status / sort filters ─────────────────────────────
  sessionId = "",
  setSessionId,
  status = "all",
  setStatus,
  sortBy = "markedat",
  sortDir = "desc",
  setSortBy,
  setSortDir,

  // ── Date range ───────────────────────────────────────────────────
  isAllTime = true,
  setIsAllTime,
  startDate = "",
  setStartDate,
  endDate = "",
  setEndDate,

  // ── Loading / export state ───────────────────────────────────────
  loading = false,
  isExporting = false,

  // ── Course hierarchy (already loaded by Attendance.jsx) ──────────
  courseTree = [],
  historySelectedCourseId = "",
  onHistoryCourseChange, // (courseId: string) => void
  historySelectedClassId = "",
  onHistoryClassChange, // (classId: string) => void

  // ── Callbacks to parent ─────────────────────────────────────────
  onRefresh,
  onExport,
  onClearDates,
}) {
  const totalPages = Math.ceil(total / pageSize) || 1;

  // ─────────────────────────────────────────────────────────────────
  // Autocomplete local state (UI-only, not lifted to parent)
  // ─────────────────────────────────────────────────────────────────
  const [autocompleteQuery, setAutocompleteQuery] = useState("");
  const [autocompleteResults, setAutocompleteResults] = useState([]);
  const [autocompleteLoading, setAutocompleteLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedStudentLabel, setSelectedStudentLabel] = useState("");
  const abortRef = useRef(null); // holds the current AbortController
  const inputRef = useRef(null);
  const dropdownRef = useRef(null);

  // ─────────────────────────────────────────────────────────────────
  // Derived: cascade dropdowns from courseTree
  // useMemo prevents recalculating on every render — only recalculates
  // when the relevant IDs or courseTree change.
  // ─────────────────────────────────────────────────────────────────
  const availableClasses = useMemo(() => {
    if (!historySelectedCourseId) return [];
    const course = courseTree.find(
      (c) => (c.courseId || c.CourseId) === historySelectedCourseId,
    );
    return course?.classes || course?.Classes || [];
  }, [courseTree, historySelectedCourseId]);

  const availableSessions = useMemo(() => {
    if (!historySelectedClassId) return [];
    const cls = availableClasses.find(
      (c) => (c.classId || c.ClassId) === historySelectedClassId,
    );
    return cls?.sessions || cls?.Sessions || [];
  }, [availableClasses, historySelectedClassId]);

  // ─────────────────────────────────────────────────────────────────
  // Autocomplete fetch with debounce + AbortController
  //
  // HOW IT WORKS:
  // 1. User types → we wait 300ms (debounce) before firing a request.
  // 2. If the user types again within 300ms, we cancel the previous
  //    pending fetch via AbortController.abort() and start fresh.
  // 3. This prevents "race conditions" where an old slow request
  //    overwrites the results of a newer fast request.
  // ─────────────────────────────────────────────────────────────────
  const fetchAutocomplete = useCallback(async (query) => {
    // Need at least 2 characters to avoid querying with too little input
    if (!query || query.trim().length < 2) {
      setAutocompleteResults([]);
      setShowDropdown(false);
      return;
    }

    // Cancel any previous in-flight request
    if (abortRef.current) {
      abortRef.current.abort();
    }
    abortRef.current = new AbortController();

    setAutocompleteLoading(true);
    try {
      const res = await studentsApi.getAutocomplete({
        query: query.trim(),
        pageSize: 8,
        signal: abortRef.current.signal,
      });

      if (res?.success && res.data?.items) {
        setAutocompleteResults(res.data.items);
        setShowDropdown(res.data.items.length > 0);
      } else {
        setAutocompleteResults([]);
        setShowDropdown(false);
      }
    } catch (err) {
      // AbortError is expected when we cancel — ignore it
      if (err?.name !== "AbortError") {
        setAutocompleteResults([]);
        setShowDropdown(false);
      }
    } finally {
      setAutocompleteLoading(false);
    }
  }, []);

  // Debounce: wait 300ms after the user stops typing before fetching
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchAutocomplete(autocompleteQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [autocompleteQuery, fetchAutocomplete]);

  // Close dropdown when clicking outside the autocomplete widget
  useEffect(() => {
    function handleClickOutside(e) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target) &&
        inputRef.current &&
        !inputRef.current.contains(e.target)
      ) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // ─────────────────────────────────────────────────────────────────
  // Handler: user selects a student from the dropdown
  // ─────────────────────────────────────────────────────────────────
  const handleSelectStudent = (student) => {
    const label =
      student.fullName ||
      `${student.firstName || ""} ${student.lastName || ""}`.trim() ||
      student.studentId ||
      "Student";

    setSelectedStudentLabel(label);
    setAutocompleteQuery(label); // fill input with the selected name
    setShowDropdown(false);
    onUserSelect?.(student);
    setPage(1);
  };

  // Handler: user clears the selected student
  const handleClearStudent = () => {
    setSelectedStudentLabel("");
    setAutocompleteQuery("");
    setAutocompleteResults([]);
    setShowDropdown(false);
    onUserSelect?.(null);
    setPage(1);
  };

  // ─────────────────────────────────────────────────────────────────
  // Handler: course dropdown change
  // When course changes → reset class and session (child selections)
  // ─────────────────────────────────────────────────────────────────
  const handleCourseChange = (e) => {
    const newCourseId = e.target.value;
    onHistoryCourseChange?.(newCourseId);
    // Also reset the session filter since it no longer belongs to this course
    setSessionId("");
  };

  // Handler: class dropdown change → reset session
  const handleClassChange = (e) => {
    const newClassId = e.target.value;
    onHistoryClassChange?.(newClassId);
    setSessionId("");
  };

  return (
    <div className="glass-panel p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-5">
      {/* ── Header: Title + Export / Refresh Buttons ── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Historical Attendance Log
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Search by student, filter by course / class / session, then export.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => onExport("excel")}
            disabled={isExporting || loading}
            className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold flex items-center gap-1.5 transition text-emerald-600 dark:text-emerald-400 shadow-sm disabled:opacity-50"
          >
            {isExporting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <FileSpreadsheet className="w-3.5 h-3.5" />
            )}
            Export Excel
          </button>
          <button
            onClick={() => onExport("pdf")}
            disabled={isExporting || loading}
            className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold flex items-center gap-1.5 transition text-rose-600 dark:text-rose-400 shadow-sm disabled:opacity-50"
          >
            {isExporting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <FileText className="w-3.5 h-3.5" />
            )}
            Export PDF
          </button>
          <button
            onClick={onRefresh}
            disabled={loading}
            className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold flex items-center gap-1.5 transition shadow-sm"
          >
            <RotateCcw
              className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`}
            />
            Refresh
          </button>
        </div>
      </div>

      {/* ── Feature 1: Student Autocomplete Search ── */}
      {/*
        Architecture: This is LOCAL component state.
        The input/dropdown/results are UI-only concerns.
        Only the final selected userId is lifted to the parent via onUserSelect().
      */}
      <div className="space-y-1">
        <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide flex items-center gap-1">
          <User className="w-3 h-3" />
          Search by Student
        </label>
        <div className="relative" ref={dropdownRef}>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={inputRef}
              type="text"
              value={autocompleteQuery}
              onChange={(e) => {
                setAutocompleteQuery(e.target.value);
                // If user edits the field after selecting → clear the selection
                if (userId) {
                  setSelectedStudentLabel("");
                  onUserSelect?.(null);
                }
              }}
              onFocus={() => {
                if (autocompleteResults.length > 0) setShowDropdown(true);
              }}
              placeholder="Type student name to search…"
              className="w-full pl-8 pr-8 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20"
            />

            {/* Loading spinner inside input */}
            {autocompleteLoading && (
              <Loader2 className="w-3.5 h-3.5 text-indigo-500 animate-spin absolute right-3 top-1/2 -translate-y-1/2" />
            )}

            {/* Clear button — appears when a student is selected */}
            {userId && !autocompleteLoading && (
              <button
                onClick={handleClearStudent}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                title="Clear student filter"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Active filter badge — shown when a student is selected */}
          {userId && selectedStudentLabel && (
            <div className="mt-1.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-900/30 border border-indigo-200 dark:border-indigo-700 text-xs text-indigo-700 dark:text-indigo-300">
              <User className="w-3 h-3" />
              <span className="font-semibold">{selectedStudentLabel}</span>
              <button
                onClick={handleClearStudent}
                className="ml-1 text-indigo-400 hover:text-indigo-600"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          )}

          {/* Autocomplete Dropdown */}
          {showDropdown && autocompleteResults.length > 0 && (
            <div className="absolute z-50 top-full left-0 right-0 mt-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg overflow-hidden">
              {autocompleteResults.map((student) => {
                const label =
                  student.fullName ||
                  `${student.firstName || ""} ${student.lastName || ""}`.trim() ||
                  student.studentId;
                return (
                  <button
                    key={student.userId || student.id}
                    onMouseDown={(e) => {
                      // Use onMouseDown (not onClick) so it fires before onBlur
                      e.preventDefault();
                      handleSelectStudent(student);
                    }}
                    className="w-full px-4 py-2.5 text-left hover:bg-indigo-50 dark:hover:bg-indigo-900/30 flex items-center gap-3 transition text-xs"
                  >
                    <div className="w-6 h-6 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center flex-shrink-0">
                      <User className="w-3 h-3 text-indigo-600 dark:text-indigo-400" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-800 dark:text-slate-100 truncate">
                        {label}
                      </div>
                      <div className="text-slate-400 text-[10px]">
                        {student.studentId && `ID: ${student.studentId}`}
                        {student.faculty && ` · ${student.faculty}`}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ── Feature 2: Cascade Course → Class → Session Filter ── */}
      {/*
        Architecture: courseTree comes from the parent (already loaded on mount).
        availableClasses and availableSessions are derived via useMemo — they
        automatically update whenever the selected IDs or courseTree change.
        No additional API calls needed here.
      */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* Course Dropdown */}
        <div className="space-y-1">
          <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
            Course
          </label>
          <div className="relative">
            <select
              value={historySelectedCourseId}
              onChange={handleCourseChange}
              className="w-full px-3 py-2 pr-8 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium appearance-none cursor-pointer focus:outline-none focus:border-indigo-500"
            >
              <option value="">All Courses</option>
              {courseTree.map((course) => {
                const cId = course.courseId || course.CourseId;
                const cName = course.courseName || course.CourseName;
                return (
                  <option key={cId} value={cId}>
                    {cName}
                  </option>
                );
              })}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        {/* Class Dropdown — only enabled after a course is selected */}
        <div className="space-y-1">
          <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
            Class
          </label>
          <div className="relative">
            <select
              value={historySelectedClassId}
              onChange={handleClassChange}
              disabled={
                !historySelectedCourseId || availableClasses.length === 0
              }
              className="w-full px-3 py-2 pr-8 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium appearance-none cursor-pointer focus:outline-none focus:border-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <option value="">All Classes</option>
              {availableClasses.map((cls) => {
                const clId = cls.classId || cls.ClassId;
                const clName = cls.className || cls.ClassName;
                return (
                  <option key={clId} value={clId}>
                    {clName}
                  </option>
                );
              })}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        {/* Session Dropdown — only enabled after a class is selected */}
        <div className="space-y-1">
          <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
            Session
          </label>
          <div className="relative">
            <select
              value={sessionId}
              onChange={(e) => {
                setSessionId(e.target.value);
                setPage(1);
              }}
              disabled={
                !historySelectedClassId || availableSessions.length === 0
              }
              className="w-full px-3 py-2 pr-8 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium appearance-none cursor-pointer focus:outline-none focus:border-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <option value="">All Sessions</option>
              {availableSessions.map((ses) => {
                const sId = ses.sessionId || ses.SessionId;
                const sName = ses.sessionName || ses.SessionName;
                return (
                  <option key={sId} value={sId}>
                    {sName}
                  </option>
                );
              })}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* ── Secondary Filters: Status & Sort ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1">
          <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
            Status
          </label>
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
          >
            <option value="all">All Statuses</option>
            <option value="Present">Present Only</option>
            <option value="Absent">Absent Only</option>
          </select>
        </div>

        <div className="space-y-1">
          <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
            Sort By
          </label>
          <select
            value={`${sortBy}:${sortDir}`}
            onChange={(e) => {
              const [by, dir] = e.target.value.split(":");
              setSortBy(by);
              setSortDir(dir);
            }}
            className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
          >
            <option value="markedat:desc">Marked Time (Newest)</option>
            <option value="markedat:asc">Marked Time (Oldest)</option>
            <option value="user:asc">Student Name (A – Z)</option>
            <option value="user:desc">Student Name (Z – A)</option>
          </select>
        </div>
      </div>

      {/* ── Date Range Filter ── */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 text-xs">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-indigo-500" />
          <span className="font-semibold text-slate-700 dark:text-slate-300">
            Date Range Filter:
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={isAllTime}
              onChange={(e) => {
                setIsAllTime(e.target.checked);
                setPage(1);
              }}
              className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-3.5 h-3.5 cursor-pointer"
            />
            <span className="font-medium text-slate-600 dark:text-slate-400">
              All Time
            </span>
          </label>

          {!isAllTime && (
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] text-slate-500">From:</span>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => {
                    setStartDate(e.target.value);
                    setPage(1);
                  }}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] text-slate-500">To:</span>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => {
                    setEndDate(e.target.value);
                    setPage(1);
                  }}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>
              {(startDate || endDate) && (
                <button
                  type="button"
                  onClick={onClearDates}
                  className="text-[11px] text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 underline"
                >
                  Clear Dates
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ── Results Table ── */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-100/90 dark:bg-slate-900/90 text-slate-500 font-semibold uppercase text-[10px] tracking-wider border-b border-slate-200 dark:border-slate-800">
            <tr>
              <th className="px-4 py-3">Student</th>
              <th className="px-4 py-3">Session</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Marked At</th>
              <th className="px-4 py-3">Marked By</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {loading ? (
              <tr>
                <td colSpan={5} className="py-12 text-center text-slate-500">
                  <Loader2 className="w-5 h-5 animate-spin mx-auto text-indigo-600 mb-1" />
                  Loading history records…
                </td>
              </tr>
            ) : records.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-slate-500">
                  No attendance records found matching the current filters.
                </td>
              </tr>
            ) : (
              records.map((item) => (
                <tr
                  key={item.attendanceId}
                  className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition"
                >
                  <td className="px-4 py-3 font-semibold text-slate-900 dark:text-slate-100">
                    {item.firstName} {item.lastName}
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                    {item.sessionName || "Session"}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                        item.status === "Present"
                          ? "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20"
                          : "bg-slate-100 dark:bg-slate-800 text-slate-500 border border-slate-200 dark:border-slate-700"
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-slate-500">
                    {formatDate(item.markedAt)}
                  </td>
                  <td className="px-4 py-3 text-slate-500">
                    {item.markedByName || "System Admin"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* ── Pagination ── */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 pt-2">
        <div className="flex items-center gap-3">
          <p>
            Total records:{" "}
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              {total.toLocaleString()}
            </span>
          </p>
          <div className="flex items-center gap-1.5">
            <span>Per page:</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              className="px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>
          </div>
        </div>

        {total > pageSize && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(p - 1, 1))}
              disabled={page === 1}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              Previous
            </button>
            <span>
              Page {page} of {totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
              disabled={page >= totalPages}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
