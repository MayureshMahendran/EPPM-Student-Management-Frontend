import React, { useState, useEffect, useCallback, useMemo } from "react";

// Contexts
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { useConfirm } from "../context/ConfirmContext.jsx";

// APIs
import coursesApi from "../api/CourseApi.js";
import studentsApi from "../api/studentsApi.js";
import attendanceApi from "../api/attendanceApi.js";

// Export Service
import {
  exportAttendanceReport,
  exportStudentWiseReport,
  exportHistoryLogReport,
} from "../utils/attendanceExport.js";

// Sub-components
import {
  AttendanceHeader,
  StudentRosterTable,
  SelectedStudentsFloatingBar,
  BatchAttendanceModal,
  MarkAcrossSessionsModal,
  StudentQuickReportModal,
  AdvancedExportModal,
  AttendanceHistoryTab,
} from "../components/attendance";

/**
 * Safely extracts array from API response
 */
const toList = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.items)) return data.items;
  return [];
};

export default function Attendance() {
  const { user } = useAuth();
  const { toast } = useToast();
  const confirm = useConfirm();

  const adminId = user?.userId || user?.id;
  const adminName =
    `${user?.firstName || ""} ${user?.lastName || ""}`.trim() ||
    user?.email ||
    "Administrator";

  // Active Main Tabs: Only 2 tabs ('session' | 'history')
  const [activeTab, setActiveTab] = useState("session");

  // ==========================================
  // 1. Courses, Classes & Sessions Hierarchy
  // ==========================================
  const [courseTree, setCourseTree] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(true);

  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [selectedClassId, setSelectedClassId] = useState("");
  const [selectedSessionId, setSelectedSessionId] = useState("");
  const [attendanceDate, setAttendanceDate] = useState(() =>
    new Date().toISOString().slice(0, 10),
  );

  // ==========================================
  // 2. Server-Side Students & Roster (9,000+ Students)
  // ==========================================
  const [students, setStudents] = useState([]);
  const [totalStudents, setTotalStudents] = useState(0);
  const [loadingStudents, setLoadingStudents] = useState(true);

  // Pagination & Server-side filtering (10 items per page default for optimal performance)
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all"); // 'all' | 'present' | 'not marked'
  const [sortBy, setSortBy] = useState("firstname"); // 'firstname' | 'studentid'
  const [sortDir, setSortDir] = useState("asc");

  // Session attendances map for current session: Map<userId, AttendanceDto>
  const [sessionAttendancesMap, setSessionAttendancesMap] = useState(new Map());
  const [loadingSessionAttendances, setLoadingSessionAttendances] =
    useState(false);

  // Local unsaved modifications: { [userId]: { status: 'Present' | 'Not Marked', markedAt: string } }
  const [localMarks, setLocalMarks] = useState({});
  const [isSavingSession, setIsSavingSession] = useState(false);

  // ==========================================
  // 3. Multi-Selection & Floating Action Bar
  // ==========================================
  const [selectedStudentsMap, setSelectedStudentsMap] = useState({});

  // Modal to view selected students from Floating Action Bar
  const [showSelectedStudentsModal, setShowSelectedStudentsModal] =
    useState(false);
  const [modalCourseId, setModalCourseId] = useState("");
  const [modalClassId, setModalClassId] = useState("");
  const [modalSessionId, setModalSessionId] = useState("");
  const [modalDate, setModalDate] = useState(() =>
    new Date().toISOString().slice(0, 10),
  );
  const [modalStatus, setModalStatus] = useState("Present");
  const [isApplyingBatch, setIsApplyingBatch] = useState(false);

  // ==========================================
  // 4. Mark Across Sessions Modal (Row Action)
  // ==========================================
  const [activeStudentForModal, setActiveStudentForModal] = useState(null);
  const [showMarkByStudentModal, setShowMarkByStudentModal] = useState(false);
  const [studentSessionMarks, setStudentSessionMarks] = useState({});
  const [loadingStudentMarks, setLoadingStudentMarks] = useState(false);
  const [isSavingStudentMarks, setIsSavingStudentMarks] = useState(false);

  // ==========================================
  // 5. Student Individual Quick Report Modal
  // ==========================================
  const [showStudentReportModal, setShowStudentReportModal] = useState(false);
  const [studentReportTarget, setStudentReportTarget] = useState(null);
  const [studentReportRecords, setStudentReportRecords] = useState([]);
  const [loadingStudentReport, setLoadingStudentReport] = useState(false);
  const [quickReportIsAllTime, setQuickReportIsAllTime] = useState(true);
  const [quickReportStartDate, setQuickReportStartDate] = useState("");
  const [quickReportEndDate, setQuickReportEndDate] = useState("");

  // ==========================================
  // 6. Advanced Export Modal
  // ==========================================
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportReportType, setExportReportType] = useState("session");
  const [exportFormats, setExportFormats] = useState({
    pdf: true,
    excel: false,
  });
  const [exportSelectedSessionIds, setExportSelectedSessionIds] = useState([]);
  const [exportIsAllTime, setExportIsAllTime] = useState(true);
  const [exportStartDate, setExportStartDate] = useState("");
  const [exportEndDate, setExportEndDate] = useState("");
  const [exportTargetStudentId, setExportTargetStudentId] = useState("");
  const [isExporting, setIsExporting] = useState(false);

  // ==========================================
  // 7. Attendance History & Records Tab
  // ==========================================
  const [historyRecords, setHistoryRecords] = useState([]);
  const [historyTotal, setHistoryTotal] = useState(0);
  const [historyPage, setHistoryPage] = useState(1);
  const [historyPageSize, setHistoryPageSize] = useState(10);
  const [historySearch, setHistorySearch] = useState("");
  const [historySortBy, setHistorySortBy] = useState("markedat");
  const [historySortDir, setHistorySortDir] = useState("desc");
  const [historyStatus, setHistoryStatus] = useState("all");
  const [historySessionId, setHistorySessionId] = useState("");
  const [historyIsAllTime, setHistoryIsAllTime] = useState(true);
  const [historyStartDate, setHistoryStartDate] = useState("");
  const [historyEndDate, setHistoryEndDate] = useState("");
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [isExportingHistory, setIsExportingHistory] = useState(false);

  // History Tab — student autocomplete + cascade course/class filter
  const [historyUserId, setHistoryUserId] = useState("");
  const [historySelectedCourseId, setHistorySelectedCourseId] = useState("");
  const [historySelectedClassId, setHistorySelectedClassId] = useState("");

  // Debounce search input for 9,000+ students (300ms)
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setPageNumber(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Derived selected student IDs
  const selectedStudentIds = useMemo(() => {
    return Object.keys(selectedStudentsMap);
  }, [selectedStudentsMap]);

  // Derived current course, class & session selections
  const currentCourse = useMemo(() => {
    return (
      courseTree.find((c) => (c.courseId || c.CourseId) === selectedCourseId) ||
      courseTree[0] ||
      null
    );
  }, [courseTree, selectedCourseId]);

  const availableClasses = useMemo(() => {
    return currentCourse?.classes || currentCourse?.Classes || [];
  }, [currentCourse]);

  const currentClass = useMemo(() => {
    return (
      availableClasses.find(
        (cl) => (cl.classId || cl.ClassId) === selectedClassId,
      ) ||
      availableClasses[0] ||
      null
    );
  }, [availableClasses, selectedClassId]);

  const availableSessions = useMemo(() => {
    return currentClass?.sessions || currentClass?.Sessions || [];
  }, [currentClass]);

  const currentSession = useMemo(() => {
    return (
      availableSessions.find(
        (s) => (s.sessionId || s.SessionId) === selectedSessionId,
      ) ||
      availableSessions[0] ||
      null
    );
  }, [availableSessions, selectedSessionId]);

  // Derived modal courses & classes for Batch Attendance Modal
  const modalCurrentCourse = useMemo(() => {
    return (
      courseTree.find((c) => (c.courseId || c.CourseId) === modalCourseId) ||
      courseTree[0] ||
      null
    );
  }, [courseTree, modalCourseId]);

  const modalAvailableClasses = useMemo(() => {
    return modalCurrentCourse?.classes || modalCurrentCourse?.Classes || [];
  }, [modalCurrentCourse]);

  const modalCurrentClass = useMemo(() => {
    return (
      modalAvailableClasses.find(
        (cl) => (cl.classId || cl.ClassId) === modalClassId,
      ) ||
      modalAvailableClasses[0] ||
      null
    );
  }, [modalAvailableClasses, modalClassId]);

  const modalAvailableSessions = useMemo(() => {
    return modalCurrentClass?.sessions || modalCurrentClass?.Sessions || [];
  }, [modalCurrentClass]);

  // Helper to collect all session IDs in the hierarchy
  const getAllSessionIds = useCallback(
    (tree = courseTree) => {
      const ids = [];
      tree.forEach((c) => {
        (c.classes || c.Classes || []).forEach((cl) => {
          (cl.sessions || cl.Sessions || []).forEach((s) => {
            const sId = s.sessionId || s.SessionId;
            if (sId) ids.push(sId);
          });
        });
      });
      return ids;
    },
    [courseTree],
  );

  // ==========================================
  // Fetch initial Courses Hierarchy
  // ==========================================
  useEffect(() => {
    let isMounted = true;

    async function loadCourses() {
      setLoadingCourses(true);
      try {
        const res = await coursesApi.getCourses();
        if (isMounted && res.success && res.data) {
          const list = toList(res.data);
          setCourseTree(list);

          if (list.length > 0) {
            const firstC = list[0];
            const firstCId = firstC.courseId || firstC.CourseId;
            setSelectedCourseId(firstCId);
            setModalCourseId(firstCId);

            const classes = firstC.classes || firstC.Classes || [];
            if (classes.length > 0) {
              const firstCl = classes[0];
              const firstClId = firstCl.classId || firstCl.ClassId;
              setSelectedClassId(firstClId);
              setModalClassId(firstClId);

              const sessions = firstCl.sessions || firstCl.Sessions || [];
              if (sessions.length > 0) {
                const firstSId = sessions[0].sessionId || sessions[0].SessionId;
                setSelectedSessionId(firstSId);
                setModalSessionId(firstSId);
              }
            }
          }
        }
      } catch {
        if (isMounted) {
          toast.error("Failed to load courses hierarchy.");
        }
      } finally {
        if (isMounted) {
          setLoadingCourses(false);
        }
      }
    }

    loadCourses();

    return () => {
      isMounted = false;
    };
  }, [toast]);

  // ==========================================
  // Load Session Attendances for Current Session
  // ==========================================
  const loadSessionAttendances = useCallback(async () => {
    if (!selectedSessionId) {
      setSessionAttendancesMap(new Map());
      return;
    }

    setLoadingSessionAttendances(true);
    try {
      const res = await attendanceApi.getAttendance({
        sessionId: selectedSessionId,
        pageSize: 10,
      });

      if (res.success && res.data) {
        const records = toList(res.data);
        const map = new Map();
        records.forEach((r) => {
          if (r.userId) {
            map.set(r.userId, r);
          }
        });
        setSessionAttendancesMap(map);
      } else {
        setSessionAttendancesMap(new Map());
      }
    } catch {
      setSessionAttendancesMap(new Map());
    } finally {
      setLoadingSessionAttendances(false);
    }
  }, [selectedSessionId]);

  useEffect(() => {
    loadSessionAttendances();
  }, [loadSessionAttendances]);

  // ==========================================
  // Server-Side Fetch Students (9,000+ Scalability)
  // ==========================================
  const fetchStudents = useCallback(async () => {
    setLoadingStudents(true);
    try {
      const res = await studentsApi.getStudents({
        pageNumber,
        pageSize,
        search: debouncedSearch || undefined,
        sortBy,
        sortDirection: sortDir,
      });

      if (res.success && res.data) {
        const studentItems = toList(res.data);
        setStudents(studentItems);
        setTotalStudents(res.data.totalCount || 0);

        if (!exportTargetStudentId && studentItems.length > 0) {
          setExportTargetStudentId(
            studentItems[0].userId || studentItems[0].id,
          );
        }
      } else {
        setStudents([]);
        setTotalStudents(0);
      }
    } catch {
      toast.error("Failed to query medical students.");
      setStudents([]);
      setTotalStudents(0);
    } finally {
      setLoadingStudents(false);
    }
  }, [
    pageNumber,
    pageSize,
    debouncedSearch,
    sortBy,
    sortDir,
    exportTargetStudentId,
    toast,
  ]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  // ==========================================
  // Cascading Selection Handlers (Main View)
  // ==========================================
  const handleCourseChange = (e) => {
    const cId = e.target.value;
    setSelectedCourseId(cId);

    const c = courseTree.find(
      (item) => (item.courseId || item.CourseId) === cId,
    );
    const classes = c?.classes || c?.Classes || [];
    const firstCl = classes[0];
    const firstClId = firstCl ? firstCl.classId || firstCl.ClassId : "";
    setSelectedClassId(firstClId);

    const sessions = firstCl?.sessions || firstCl?.Sessions || [];
    const firstS = sessions[0];
    const firstSId = firstS ? firstS.sessionId || firstS.SessionId : "";
    setSelectedSessionId(firstSId);

    setLocalMarks({});
    setSelectedStudentsMap({});
  };

  const handleClassChange = (e) => {
    const clId = e.target.value;
    setSelectedClassId(clId);

    const cl = availableClasses.find(
      (item) => (item.classId || item.ClassId) === clId,
    );
    const sessions = cl?.sessions || cl?.Sessions || [];
    const firstS = sessions[0];
    const firstSId = firstS ? firstS.sessionId || firstS.SessionId : "";
    setSelectedSessionId(firstSId);

    setLocalMarks({});
    setSelectedStudentsMap({});
  };

  // Helper to determine student attendance status on current session
  const getStudentStatus = useCallback(
    (userId) => {
      if (localMarks[userId]) {
        return localMarks[userId];
      }
      const record = sessionAttendancesMap.get(userId);
      const isPresent =
        record &&
        (record.status === "Present" ||
          record.status === 1 ||
          record.status === "present");

      return {
        status: isPresent ? "Present" : "Not Marked",
        markedAt: isPresent
          ? record.markedAt
            ? new Date(record.markedAt).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })
            : "—"
          : "—",
      };
    },
    [localMarks, sessionAttendancesMap],
  );

  // Status toggle handler for a student
  const toggleStudentStatus = (student) => {
    const userId = student.userId || student.id;
    const current = getStudentStatus(userId);
    const isPresent = current.status === "Present";

    const nextStatus = isPresent ? "Not Marked" : "Present";
    const nextMarkedAt = isPresent
      ? "—"
      : new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        });

    setLocalMarks((prev) => ({
      ...prev,
      [userId]: {
        status: nextStatus,
        markedAt: nextMarkedAt,
      },
    }));

    // Auto-select student so the user can easily save their changes
    setSelectedStudentsMap((prev) => ({
      ...prev,
      [userId]: student,
    }));
  };

  // ==========================================
  // Checkbox Multi-Selection Handlers
  // ==========================================
  const isAllCurrentPageSelected = useMemo(() => {
    if (students.length === 0) return false;
    return students.every((s) => {
      const uId = s.userId || s.id;
      return Boolean(selectedStudentsMap[uId]);
    });
  }, [students, selectedStudentsMap]);

  const toggleSelectAllCurrentPage = (e) => {
    if (e.target.checked) {
      const newMap = { ...selectedStudentsMap };
      students.forEach((s) => {
        const uId = s.userId || s.id;
        newMap[uId] = s;
      });
      setSelectedStudentsMap(newMap);
    } else {
      const newMap = { ...selectedStudentsMap };
      students.forEach((s) => {
        const uId = s.userId || s.id;
        delete newMap[uId];
      });
      setSelectedStudentsMap(newMap);
    }
  };

  const toggleStudentSelection = (student) => {
    const uId = student.userId || student.id;
    setSelectedStudentsMap((prev) => {
      const copy = { ...prev };
      if (copy[uId]) {
        delete copy[uId];
      } else {
        copy[uId] = student;
      }
      return copy;
    });
  };

  const removeStudentFromSelection = (userId) => {
    setSelectedStudentsMap((prev) => {
      const copy = { ...prev };
      delete copy[userId];
      return copy;
    });
  };

  // Handle student selection from autocomplete dropdown - immediately shows user on table
  const handleSelectStudent = (student) => {
    if (student) {
      const idToSearch = student.studentId || student.fullName;
      setSearchTerm(idToSearch);
      setDebouncedSearch(idToSearch);
      setPageNumber(1);

      // Auto-select student so their row is highlighted and ready for action
      const uId = student.userId || student.id;
      if (uId) {
        setSelectedStudentsMap((prev) => ({
          ...prev,
          [uId]: student,
        }));
      }
    } else {
      setSearchTerm("");
      setDebouncedSearch("");
      setPageNumber(1);
    }
  };

  // ==========================================
  // "Mark Selected Present" Action
  // ==========================================
  const handleMarkSelectedPresent = () => {
    if (selectedStudentIds.length === 0) return;

    const time = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    const update = { ...localMarks };
    selectedStudentIds.forEach((id) => {
      update[id] = {
        status: "Present",
        markedAt: time,
      };
    });

    setLocalMarks(update);
    toast.info(
      `Marked ${selectedStudentIds.length} selected student(s) as Present. Click 'Save Attendance' to persist.`,
    );
  };

  // ==========================================
  // Save Attendance with Confirmation
  // ==========================================
  const handleSaveAttendance = async () => {
    if (selectedStudentIds.length === 0) {
      toast.warning("Please select at least one student to save attendance.");
      return;
    }

    if (!selectedSessionId) {
      toast.warning("Please choose a valid course, class and session.");
      return;
    }

    if (!adminId) {
      toast.error("Valid Admin ID is required to mark attendance.");
      return;
    }

    let presentCount = 0;
    let notMarkedCount = 0;

    const marks = selectedStudentIds.map((userId) => {
      const st = getStudentStatus(userId).status;
      if (st === "Present") {
        presentCount++;
        return { userId, status: "Present" };
      } else {
        notMarkedCount++;
        return { userId, status: "Absent" };
      }
    });

    const isConfirmed = await confirm({
      title: "Save Attendance Confirmation",
      message: (
        <div className="space-y-3 text-xs">
          <p className="text-slate-600 dark:text-slate-300">
            Please review the attendance submission details before syncing with
            the backend database:
          </p>
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5 font-mono text-[11px]">
            <div className="flex justify-between">
              <span className="text-slate-500 font-sans">Course:</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {currentCourse?.courseName ||
                  currentCourse?.CourseName ||
                  "Course"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 font-sans">Class:</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {currentClass?.className || currentClass?.ClassName || "Class"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 font-sans">Session:</span>
              <span className="font-bold text-indigo-600 dark:text-indigo-400">
                {currentSession?.sessionName ||
                  currentSession?.SessionName ||
                  "Session"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 font-sans">Date:</span>
              <span>{attendanceDate}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 font-sans">
                Selected Students:
              </span>
              <span className="font-bold text-slate-900 dark:text-slate-100">
                {selectedStudentIds.length} students
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 font-sans">
                Status Breakdown:
              </span>
              <span>
                <strong className="text-emerald-600">
                  ({presentCount}) Present
                </strong>
                ,{" "}
                <strong className="text-slate-500">
                  ({notMarkedCount}) Not Marked
                </strong>
              </span>
            </div>
            <div className="flex justify-between border-t border-slate-200 dark:border-slate-800 pt-1.5">
              <span className="text-slate-500 font-sans">
                Authorized Marker:
              </span>
              <span className="text-slate-600 dark:text-slate-400">
                {adminName}
              </span>
            </div>
          </div>
        </div>
      ),
      confirmText: "Confirm & Save",
      cancelText: "Cancel",
      type: "primary",
    });

    if (!isConfirmed) return;

    setIsSavingSession(true);
    try {
      const res = await attendanceApi.markBySession({
        sessionId: selectedSessionId,
        marks,
        markedBy: adminId,
      });

      if (res.success) {
        toast.success(
          `Attendance successfully saved for ${selectedStudentIds.length} student(s)!`,
        );
        setLocalMarks({});
        setSelectedStudentsMap({});
        await loadSessionAttendances();
      } else {
        const errorMsg =
          res.errors?.join(", ") || res.message || "Failed to save attendance.";
        toast.error(errorMsg);
      }
    } catch (err) {
      toast.error(err.message || "Error saving attendance.");
    } finally {
      setIsSavingSession(false);
    }
  };

  // ==========================================
  // Floating Action Bar Modal: Apply Batch
  // ==========================================
  const handleOpenSelectedStudentsModal = () => {
    setModalCourseId(selectedCourseId);
    setModalClassId(selectedClassId);
    setModalSessionId(selectedSessionId);
    setModalDate(attendanceDate);
    setModalStatus("Present");
    setShowSelectedStudentsModal(true);
  };

  const handleApplyBatchAttendance = async () => {
    if (!modalSessionId) {
      toast.warning("Please choose a target session.");
      return;
    }

    if (selectedStudentIds.length === 0) {
      toast.warning("No students selected.");
      return;
    }

    if (!adminId) {
      toast.error("Valid Admin credentials required.");
      return;
    }

    const targetSessionName =
      modalAvailableSessions.find(
        (s) => (s.sessionId || s.SessionId) === modalSessionId,
      )?.sessionName || "Session";

    const isConfirmed = await confirm({
      title: "Batch Attendance Confirmation",
      message: (
        <div className="space-y-3 text-xs">
          <p className="text-slate-600 dark:text-slate-300">
            Confirm marking batch attendance for the selected students:
          </p>
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5 font-mono text-[11px]">
            <div className="flex justify-between">
              <span className="text-slate-500 font-sans">Target Session:</span>
              <span className="font-bold text-indigo-600 dark:text-indigo-400">
                {targetSessionName}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 font-sans">Date:</span>
              <span>{modalDate}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 font-sans">Target Students:</span>
              <span className="font-bold text-slate-900 dark:text-slate-100">
                {selectedStudentIds.length} students
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 font-sans">Status Applied:</span>
              <span
                className={`font-bold ${
                  modalStatus === "Present"
                    ? "text-emerald-600"
                    : "text-slate-500"
                }`}
              >
                {modalStatus}
              </span>
            </div>
          </div>
        </div>
      ),
      confirmText: "Confirm & Apply",
      cancelText: "Cancel",
      type: "primary",
    });

    if (!isConfirmed) return;

    setIsApplyingBatch(true);
    try {
      const marks = selectedStudentIds.map((userId) => ({
        userId,
        status: modalStatus === "Present" ? "Present" : "Absent",
      }));

      const res = await attendanceApi.markBySession({
        sessionId: modalSessionId,
        marks,
        markedBy: adminId,
      });

      if (res.success) {
        toast.success(
          `Successfully applied attendance to ${selectedStudentIds.length} students for ${targetSessionName}!`,
        );
        setShowSelectedStudentsModal(false);
        setSelectedStudentsMap({});
        setLocalMarks({});
        await loadSessionAttendances();
      } else {
        toast.error(
          res.errors?.join(", ") || res.message || "Failed to mark attendance.",
        );
      }
    } catch (err) {
      toast.error(err.message || "Batch attendance failed.");
    } finally {
      setIsApplyingBatch(false);
    }
  };

  // ==========================================
  // Row Action: Mark Across Sessions Modal
  // ==========================================
  const openMarkByStudentModal = async (student) => {
    const uId = student.userId || student.id;
    setActiveStudentForModal({
      ...student,
      userId: uId,
      name:
        `${student.firstName || ""} ${student.lastName || ""}`.trim() ||
        student.name ||
        "Student",
    });
    setShowMarkByStudentModal(true);
    setLoadingStudentMarks(true);

    try {
      const res = await attendanceApi.getAttendance({
        userId: uId,
        pageSize: 1000,
      });

      const existingRecords = res.success && res.data ? toList(res.data) : [];
      const marksMap = {};

      existingRecords.forEach((r) => {
        if (
          r.sessionId &&
          (r.status === "Present" || r.status === 1 || r.status === "present")
        ) {
          marksMap[r.sessionId] = "Present";
        }
      });

      setStudentSessionMarks(marksMap);
    } catch {
      toast.error("Failed to load student sessions history.");
    } finally {
      setLoadingStudentMarks(false);
    }
  };

  const toggleStudentSessionMark = (sessionId) => {
    setStudentSessionMarks((prev) => {
      const current = prev[sessionId];
      const next = current === "Present" ? "Not Marked" : "Present";
      return {
        ...prev,
        [sessionId]: next,
      };
    });
  };

  const handleSaveStudentAcrossSessions = async () => {
    if (!activeStudentForModal) return;
    if (!adminId) {
      toast.error("Valid Admin ID required.");
      return;
    }

    const allSIds = getAllSessionIds();
    let presentCount = 0;
    const marks = allSIds.map((sId) => {
      const isPresent = studentSessionMarks[sId] === "Present";
      if (isPresent) presentCount++;
      return {
        sessionId: sId,
        status: isPresent ? "Present" : "Absent",
      };
    });

    const isConfirmed = await confirm({
      title: "Update Student Attendance Across Sessions",
      message: (
        <div className="space-y-3 text-xs">
          <p className="text-slate-600 dark:text-slate-300">
            Confirm updating attendance across curriculum sessions for this
            student:
          </p>
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5 font-mono text-[11px]">
            <div className="flex justify-between">
              <span className="text-slate-500 font-sans">Student:</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {activeStudentForModal.name}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 font-sans">Student ID:</span>
              <span>{activeStudentForModal.studentId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 font-sans">Total Sessions:</span>
              <span>{allSIds.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 font-sans">Marked Present:</span>
              <span className="font-bold text-emerald-600">{presentCount}</span>
            </div>
          </div>
        </div>
      ),
      confirmText: "Confirm & Update",
      cancelText: "Cancel",
      type: "primary",
    });

    if (!isConfirmed) return;

    setIsSavingStudentMarks(true);
    try {
      const res = await attendanceApi.markByStudent({
        userId: activeStudentForModal.userId,
        marks,
        markedBy: adminId,
      });

      if (res.success) {
        toast.success(
          `Attendance successfully updated across sessions for ${activeStudentForModal.name}!`,
        );
        setShowMarkByStudentModal(false);
        await loadSessionAttendances();
      } else {
        toast.error(
          res.errors?.join(", ") ||
            res.message ||
            "Failed to update attendance.",
        );
      }
    } catch (err) {
      toast.error(err.message || "Error saving student attendance.");
    } finally {
      setIsSavingStudentMarks(false);
    }
  };

  // ==========================================
  // Student Quick Report Modal
  // ==========================================
  const openStudentReportModal = async (student) => {
    const uId = student.userId || student.id;
    setStudentReportTarget({
      ...student,
      userId: uId,
      name:
        `${student.firstName || ""} ${student.lastName || ""}`.trim() ||
        student.name ||
        "Student",
    });
    setShowStudentReportModal(true);
    setLoadingStudentReport(true);
    setQuickReportIsAllTime(true);
    setQuickReportStartDate("");
    setQuickReportEndDate("");

    try {
      const res = await attendanceApi.getAttendance({
        userId: uId,
        pageSize: 1000,
      });

      if (res.success && res.data) {
        setStudentReportRecords(toList(res.data));
      } else {
        setStudentReportRecords([]);
      }
    } catch {
      toast.error("Failed to load student attendance dossier.");
      setStudentReportRecords([]);
    } finally {
      setLoadingStudentReport(false);
    }
  };

  const handleQuickDownloadStudentReport = async (format) => {
    if (!studentReportTarget) return;

    try {
      await exportStudentWiseReport({
        student: studentReportTarget,
        courseTree,
        attendanceRecords: studentReportRecords,
        isAllTime: quickReportIsAllTime,
        startDate: quickReportStartDate,
        endDate: quickReportEndDate,
        adminName,
        formats: {
          pdf: format === "pdf",
          excel: format === "excel",
        },
      });

      toast.success(
        `Exported ${format.toUpperCase()} report for ${studentReportTarget.name}!`,
      );
    } catch (err) {
      toast.error(`Failed to export ${format.toUpperCase()}: ${err.message}`);
    }
  };

  // ==========================================
  // Advanced Export Modal
  // ==========================================
  const handleOpenExportModal = () => {
    const allIds = getAllSessionIds();
    setExportSelectedSessionIds(
      selectedSessionId ? [selectedSessionId] : allIds,
    );
    setExportFormats({ pdf: true, excel: false });
    setExportReportType("session");
    setExportIsAllTime(true);
    setExportStartDate("");
    setExportEndDate("");
    setShowExportModal(true);
  };

  const toggleExportSession = (sId) => {
    setExportSelectedSessionIds((prev) =>
      prev.includes(sId) ? prev.filter((id) => id !== sId) : [...prev, sId],
    );
  };

  const toggleExportClass = (cls) => {
    const classSessionIds = (cls.sessions || cls.Sessions || []).map(
      (s) => s.sessionId || s.SessionId,
    );
    const allSelected = classSessionIds.every((id) =>
      exportSelectedSessionIds.includes(id),
    );

    if (allSelected) {
      setExportSelectedSessionIds((prev) =>
        prev.filter((id) => !classSessionIds.includes(id)),
      );
    } else {
      setExportSelectedSessionIds((prev) =>
        Array.from(new Set([...prev, ...classSessionIds])),
      );
    }
  };

  const toggleExportCourse = (course) => {
    const courseSessionIds = [];
    (course.classes || course.Classes || []).forEach((cl) => {
      (cl.sessions || cl.Sessions || []).forEach((s) => {
        const id = s.sessionId || s.SessionId;
        if (id) courseSessionIds.push(id);
      });
    });

    const allSelected = courseSessionIds.every((id) =>
      exportSelectedSessionIds.includes(id),
    );

    if (allSelected) {
      setExportSelectedSessionIds((prev) =>
        prev.filter((id) => !courseSessionIds.includes(id)),
      );
    } else {
      setExportSelectedSessionIds((prev) =>
        Array.from(new Set([...prev, ...courseSessionIds])),
      );
    }
  };

  const toggleExportAll = () => {
    const allIds = getAllSessionIds();
    if (exportSelectedSessionIds.length === allIds.length) {
      setExportSelectedSessionIds([]);
    } else {
      setExportSelectedSessionIds(allIds);
    }
  };

  const handleExecuteAdvancedExport = async () => {
    if (!exportFormats.pdf && !exportFormats.excel) {
      toast.warning("Please select at least one format (PDF or Excel).");
      return;
    }

    setIsExporting(true);
    try {
      if (exportReportType === "session") {
        if (exportSelectedSessionIds.length === 0) {
          toast.warning("Please select at least one session to export.");
          setIsExporting(false);
          return;
        }

        const sessionRecordsMap = {};
        for (const sId of exportSelectedSessionIds) {
          const res = await attendanceApi.getAttendance({
            sessionId: sId,
            pageSize: 1000,
            startDate: exportIsAllTime
              ? undefined
              : exportStartDate || undefined,
            endDate: exportIsAllTime ? undefined : exportEndDate || undefined,
          });
          sessionRecordsMap[sId] =
            res.success && res.data ? toList(res.data) : [];
        }

        await exportAttendanceReport({
          title: "Session Attendance Report",
          courseTree,
          selectedSessionIds: exportSelectedSessionIds,
          sessionRecordsMap,
          students: [], // Uses session attendees directly for 9000+ student speed
          isAllTime: exportIsAllTime,
          startDate: exportStartDate,
          endDate: exportEndDate,
          adminName,
          formats: exportFormats,
        });

        toast.success(
          "Attendance Report generated and downloaded successfully!",
        );
        setShowExportModal(false);
      } else {
        let targetStudent = students.find(
          (s) => (s.userId || s.id) === exportTargetStudentId,
        );

        if (!targetStudent && exportTargetStudentId) {
          try {
            const fetched = await studentsApi.getStudentById(
              exportTargetStudentId,
            );
            if (fetched && fetched.success && fetched.data) {
              const raw = fetched.data;
              targetStudent = Array.isArray(raw)
                ? raw[0]
                : raw.items?.[0] || raw;
            }
          } catch {
            // ignore
          }
        }

        if (!targetStudent) {
          toast.warning("Please select a valid student.");
          setIsExporting(false);
          return;
        }

        const res = await attendanceApi.getAttendance({
          userId: targetStudent.userId || targetStudent.id,
          pageSize: 1000,
          startDate: exportIsAllTime ? undefined : exportStartDate || undefined,
          endDate: exportIsAllTime ? undefined : exportEndDate || undefined,
        });

        const records = res.success && res.data ? toList(res.data) : [];

        await exportStudentWiseReport({
          student: targetStudent,
          courseTree,
          attendanceRecords: records,
          isAllTime: exportIsAllTime,
          startDate: exportStartDate,
          endDate: exportEndDate,
          adminName,
          formats: exportFormats,
        });

        toast.success("Student-wise report downloaded successfully!");
        setShowExportModal(false);
      }
    } catch (err) {
      toast.error(`Export failed: ${err.message}`);
    } finally {
      setIsExporting(false);
    }
  };

  // ==========================================
  // History Tab — Student Autocomplete Handler
  // ==========================================
  const handleHistoryUserSelect = (student) => {
    if (student) {
      setHistoryUserId(student.userId || "");
      // Clear the text search when a specific student is selected via autocomplete
      // because userId filter is more precise (indexed DB lookup)
      setHistorySearch("");
    } else {
      setHistoryUserId("");
    }
    setHistoryPage(1);
  };

  // ==========================================
  // History Tab — Cascade Course / Class / Session Handlers
  // ==========================================
  const handleHistoryCourseChange = (courseId) => {
    setHistorySelectedCourseId(courseId);
    setHistorySelectedClassId("");  // reset child selections when parent changes
    setHistorySessionId("");
    setHistoryPage(1);
  };

  const handleHistoryClassChange = (classId) => {
    setHistorySelectedClassId(classId);
    setHistorySessionId("");        // reset session when class changes
    setHistoryPage(1);
  };

  // ==========================================
  // Export Historical Log (PDF & Excel)
  // ==========================================
  const handleExportHistoryLog = async (format) => {
    setIsExportingHistory(true);
    try {
      const res = await attendanceApi.getAttendance({
        pageNumber: 1,
        pageSize: 1000,
        userId: historyUserId || undefined,
        search: historySearch || undefined,
        sortBy: historySortBy,
        sortDir: historySortDir,
        status: historyStatus !== "all" ? historyStatus : undefined,
        sessionId: historySessionId || undefined,
        startDate: historyIsAllTime ? undefined : historyStartDate || undefined,
        endDate: historyIsAllTime ? undefined : historyEndDate || undefined,
      });

      const recordsToExport =
        res.success && res.data ? toList(res.data) : historyRecords;

      let sessionFilterName = "All Sessions";
      if (historySessionId) {
        courseTree.forEach((c) => {
          (c.classes || c.Classes || []).forEach((cl) => {
            (cl.sessions || cl.Sessions || []).forEach((s) => {
              if ((s.sessionId || s.SessionId) === historySessionId) {
                sessionFilterName = `${cl.className || cl.ClassName} - ${s.sessionName || s.SessionName}`;
              }
            });
          });
        });
      }

      const dateRangeLabel = historyIsAllTime
        ? "All Time"
        : `${historyStartDate || "Earliest"} to ${historyEndDate || "Latest"}`;

      await exportHistoryLogReport({
        records: recordsToExport,
        dateRangeLabel,
        sessionFilterName,
        adminName,
        formats: {
          pdf: format === "pdf",
          excel: format === "excel",
        },
      });

      toast.success(`Exported ${format.toUpperCase()} attendance log!`);
    } catch (err) {
      toast.error(`Failed to export history log: ${err.message}`);
    } finally {
      setIsExportingHistory(false);
    }
  };

  // ==========================================
  // Live Attendance Records / History Tab Query
  // ==========================================
  const fetchLiveHistory = useCallback(async () => {
    setLoadingHistory(true);
    try {
      const res = await attendanceApi.getAttendance({
        pageNumber: historyPage,
        pageSize: historyPageSize,
        // userId filter: when a student is selected via autocomplete, use their GUID
        // for an indexed WHERE userId = ? query instead of a slow text CONTAINS scan
        userId: historyUserId || undefined,
        search: historySearch || undefined,
        sortBy: historySortBy,
        sortDir: historySortDir,
        status: historyStatus !== "all" ? historyStatus : undefined,
        sessionId: historySessionId || undefined,
        startDate: historyIsAllTime ? undefined : historyStartDate || undefined,
        endDate: historyIsAllTime ? undefined : historyEndDate || undefined,
      });

      if (res.success && res.data) {
        setHistoryRecords(toList(res.data));
        setHistoryTotal(res.data.totalCount || 0);
      } else {
        setHistoryRecords([]);
        setHistoryTotal(0);
      }
    } catch {
      toast.error("Failed to load attendance history records.");
    } finally {
      setLoadingHistory(false);
    }
  }, [
    historyPage,
    historyPageSize,
    historyUserId,
    historySearch,
    historySortBy,
    historySortDir,
    historyStatus,
    historySessionId,
    historyIsAllTime,
    historyStartDate,
    historyEndDate,
    toast,
  ]);

  useEffect(() => {
    if (activeTab === "history") {
      fetchLiveHistory();
    }
  }, [activeTab, fetchLiveHistory]);

  // Determine if Save & Mark All Present should be disabled
  const isActionDisabled = selectedStudentIds.length === 0 || isSavingSession;

  return (
    <div className="space-y-6 relative pb-24 text-slate-800 dark:text-slate-100 font-sans">
      {/* Top Banner, Action Toolbar, Tabs & Cascading Filter Bar */}
      <AttendanceHeader
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        selectedCount={selectedStudentIds.length}
        isActionDisabled={isActionDisabled}
        isSavingSession={isSavingSession}
        onMarkSelectedPresent={handleMarkSelectedPresent}
        onSaveAttendance={handleSaveAttendance}
        onOpenExportModal={handleOpenExportModal}
        searchTerm={searchTerm}
        onSearchChange={(val) => {
          const text = typeof val === "string" ? val : val?.target?.value || "";
          setSearchTerm(text);
          if (!text) {
            setDebouncedSearch("");
            setPageNumber(1);
          }
        }}
        totalStudents={totalStudents}
        courseTree={courseTree}
        loadingCourses={loadingCourses}
        selectedCourseId={selectedCourseId}
        onCourseChange={handleCourseChange}
        availableClasses={availableClasses}
        selectedClassId={selectedClassId}
        onClassChange={handleClassChange}
        availableSessions={availableSessions}
        selectedSessionId={selectedSessionId}
        onSessionChange={(e) => {
          setSelectedSessionId(e.target.value);
          setLocalMarks({});
          setSelectedStudentsMap({});
        }}
        attendanceDate={attendanceDate}
        onDateChange={(e) => setAttendanceDate(e.target.value)}
      />

      {/* Tab 1: Session Attendance (9,000+ Server-Paginated Roster) */}
      {activeTab === "session" && (
        <StudentRosterTable
          students={students}
          totalStudents={totalStudents}
          pageNumber={pageNumber}
          pageSize={pageSize}
          setPageNumber={setPageNumber}
          setPageSize={setPageSize}
          sortBy={sortBy}
          sortDir={sortDir}
          onSortChange={(col) => {
            if (sortBy === col) {
              setSortDir((d) => (d === "asc" ? "desc" : "asc"));
            } else {
              setSortBy(col);
              setSortDir("asc");
            }
          }}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          selectedStudentsMap={selectedStudentsMap}
          selectedCount={selectedStudentIds.length}
          isAllCurrentPageSelected={isAllCurrentPageSelected}
          onToggleSelectAllCurrentPage={toggleSelectAllCurrentPage}
          onToggleStudentSelection={toggleStudentSelection}
          onToggleStudentStatus={toggleStudentStatus}
          getStudentStatus={getStudentStatus}
          loadingStudents={loadingStudents}
          loadingSessionAttendances={loadingSessionAttendances}
          onOpenMarkByStudentModal={openMarkByStudentModal}
          onOpenStudentReportModal={openStudentReportModal}
        />
      )}

      {/* Tab 2: Live Attendance History & Records */}
      {activeTab === "history" && (
        <AttendanceHistoryTab
          records={historyRecords}
          total={historyTotal}
          page={historyPage}
          pageSize={historyPageSize}
          setPage={setHistoryPage}
          setPageSize={setHistoryPageSize}
          search={historySearch}
          setSearch={setHistorySearch}
          userId={historyUserId}
          onUserSelect={handleHistoryUserSelect}
          sessionId={historySessionId}
          setSessionId={setHistorySessionId}
          status={historyStatus}
          setStatus={setHistoryStatus}
          sortBy={historySortBy}
          sortDir={historySortDir}
          setSortBy={setHistorySortBy}
          setSortDir={setHistorySortDir}
          isAllTime={historyIsAllTime}
          setIsAllTime={setHistoryIsAllTime}
          startDate={historyStartDate}
          setStartDate={setHistoryStartDate}
          endDate={historyEndDate}
          setEndDate={setHistoryEndDate}
          loading={loadingHistory}
          isExporting={isExportingHistory}
          courseTree={courseTree}
          historySelectedCourseId={historySelectedCourseId}
          onHistoryCourseChange={handleHistoryCourseChange}
          historySelectedClassId={historySelectedClassId}
          onHistoryClassChange={handleHistoryClassChange}
          onRefresh={fetchLiveHistory}
          onExport={handleExportHistoryLog}
          onClearDates={() => {
            setHistoryStartDate("");
            setHistoryEndDate("");
            setHistoryPage(1);
          }}
        />
      )}

      {/* Floating Action Bar for Selected Students */}
      <SelectedStudentsFloatingBar
        selectedCount={selectedStudentIds.length}
        activeTab={activeTab}
        onOpenModal={handleOpenSelectedStudentsModal}
        onMarkSelectedPresent={handleMarkSelectedPresent}
        onClearSelection={() => setSelectedStudentsMap({})}
      />

      {/* Modal 1: View Selected Students Popup Modal */}
      <BatchAttendanceModal
        isOpen={showSelectedStudentsModal}
        onClose={() => setShowSelectedStudentsModal(false)}
        selectedStudentIds={selectedStudentIds}
        selectedStudentsMap={selectedStudentsMap}
        onRemoveStudent={(id) => {
          removeStudentFromSelection(id);
          if (selectedStudentIds.length <= 1) {
            setShowSelectedStudentsModal(false);
          }
        }}
        onClearAll={() => {
          setSelectedStudentsMap({});
          setShowSelectedStudentsModal(false);
        }}
        courseTree={courseTree}
        modalCourseId={modalCourseId}
        onCourseChange={(e) => {
          const newCId = e.target.value;
          setModalCourseId(newCId);
          const c = courseTree.find(
            (item) => (item.courseId || item.CourseId) === newCId,
          );
          const classes = c?.classes || c?.Classes || [];
          const firstClId = classes[0]?.classId || classes[0]?.ClassId || "";
          setModalClassId(firstClId);
          const sessions = classes[0]?.sessions || classes[0]?.Sessions || [];
          setModalSessionId(
            sessions[0]?.sessionId || sessions[0]?.SessionId || "",
          );
        }}
        modalAvailableClasses={modalAvailableClasses}
        modalClassId={modalClassId}
        onClassChange={(e) => {
          const newClId = e.target.value;
          setModalClassId(newClId);
          const cls = modalAvailableClasses.find(
            (item) => (item.classId || item.ClassId) === newClId,
          );
          const sessions = cls?.sessions || cls?.Sessions || [];
          setModalSessionId(
            sessions[0]?.sessionId || sessions[0]?.SessionId || "",
          );
        }}
        modalAvailableSessions={modalAvailableSessions}
        modalSessionId={modalSessionId}
        onSessionChange={(e) => setModalSessionId(e.target.value)}
        modalDate={modalDate}
        onDateChange={(e) => setModalDate(e.target.value)}
        modalStatus={modalStatus}
        onStatusChange={setModalStatus}
        onApplyBatch={handleApplyBatchAttendance}
        isApplyingBatch={isApplyingBatch}
      />

      {/* Modal 2: Mark Student Across Sessions Modal */}
      <MarkAcrossSessionsModal
        isOpen={showMarkByStudentModal}
        onClose={() => setShowMarkByStudentModal(false)}
        student={activeStudentForModal}
        courseTree={courseTree}
        studentSessionMarks={studentSessionMarks}
        onToggleStudentSessionMark={toggleStudentSessionMark}
        onMarkAllPresent={() => {
          const allIds = getAllSessionIds();
          const update = {};
          allIds.forEach((id) => (update[id] = "Present"));
          setStudentSessionMarks(update);
        }}
        onClearAll={() => setStudentSessionMarks({})}
        onSave={handleSaveStudentAcrossSessions}
        isSaving={isSavingStudentMarks}
        loading={loadingStudentMarks}
      />

      {/* Modal 3: Student Individual Quick Report Modal */}
      <StudentQuickReportModal
        isOpen={showStudentReportModal}
        onClose={() => setShowStudentReportModal(false)}
        student={studentReportTarget}
        records={studentReportRecords}
        loading={loadingStudentReport}
        isAllTime={quickReportIsAllTime}
        setIsAllTime={setQuickReportIsAllTime}
        startDate={quickReportStartDate}
        setStartDate={setQuickReportStartDate}
        endDate={quickReportEndDate}
        setEndDate={setQuickReportEndDate}
        onDownload={handleQuickDownloadStudentReport}
      />

      {/* Modal 4: Advanced Export Configuration Modal */}
      <AdvancedExportModal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        courseTree={courseTree}
        students={students}
        exportReportType={exportReportType}
        setExportReportType={setExportReportType}
        exportFormats={exportFormats}
        setExportFormats={setExportFormats}
        exportIsAllTime={exportIsAllTime}
        setExportIsAllTime={setExportIsAllTime}
        exportStartDate={exportStartDate}
        setExportStartDate={setExportStartDate}
        exportEndDate={exportEndDate}
        setExportEndDate={setExportEndDate}
        exportSelectedSessionIds={exportSelectedSessionIds}
        onToggleExportSession={toggleExportSession}
        onToggleExportClass={toggleExportClass}
        onToggleExportCourse={toggleExportCourse}
        onToggleExportAll={toggleExportAll}
        allSessionIdsCount={getAllSessionIds().length}
        exportTargetStudentId={exportTargetStudentId}
        setExportTargetStudentId={setExportTargetStudentId}
        onExecuteExport={handleExecuteAdvancedExport}
        isExporting={isExporting}
      />
    </div>
  );
}
