import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { useConfirm } from "../context/ConfirmContext.jsx";

// APIs
import { coursesApi } from "../api/CourseApi.js";
import { classesApi } from "../api/classApi.js";
import { sessionsApi } from "../api/sessionApi.js";

import {
  BookOpen,
  Plus,
  Search,
  ChevronRight,
  ChevronDown,
  Layers,
  X,
  Clock,
  Edit2,
  Trash2,
  Loader2,
  RefreshCw,
} from "lucide-react";

/** Accepts either a plain array or a paged { items: [] } payload */
const toList = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.items)) return data.items;
  return [];
};

const getErrorMessage = (res, fallback) =>
  res?.errors?.join(", ") || res?.message || fallback;

export default function Course() {
  const { toast } = useToast();
  const confirm = useConfirm();
  const { user } = useAuth();

  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Modals state
  const [showAddCourseModal, setShowAddCourseModal] = useState(false);
  const [showEditCourseModal, setShowEditCourseModal] = useState(false);
  const [showAddClassModal, setShowAddClassModal] = useState(false);
  const [showEditClassModal, setShowEditClassModal] = useState(false);
  const [showAddSessionModal, setShowAddSessionModal] = useState(false);
  const [showEditSessionModal, setShowEditSessionModal] = useState(false);

  // Context objects for CRUD operations
  const [activeCourseForEdit, setActiveCourseForEdit] = useState(null);
  const [targetCourseForAddClass, setTargetCourseForAddClass] = useState(null);

  const [activeClassForEdit, setActiveClassForEdit] = useState(null);
  const [targetClassForAddSession, setTargetClassForAddSession] =
    useState(null);

  const [activeSessionForEdit, setActiveSessionForEdit] = useState(null);

  // Dropdown expanded state
  const [expandedCourses, setExpandedCourses] = useState({});
  const [expandedClasses, setExpandedClasses] = useState({});

  // Hierarchical state from API
  const [courses, setCourses] = useState([]);

  // Form Inputs
  const [courseNameInput, setCourseNameInput] = useState("");
  const [classNameInput, setClassNameInput] = useState("");
  const [sessionNameInput, setSessionNameInput] = useState("");

  // Fetch hierarchical course data
  const fetchCourses = useCallback(
    async (showLoading = true) => {
      try {
        if (showLoading) setIsLoading(true);
        const res = await coursesApi.getCourses();
        if (res?.success) {
          setCourses(toList(res.data));
        } else {
          toast.error(getErrorMessage(res, "Failed to load courses"));
        }
      } catch (err) {
        toast.error("An error occurred while fetching courses.");
      } finally {
        if (showLoading) setIsLoading(false);
      }
    },
    [toast],
  );

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  // Expansion toggles
  const toggleCourseExpand = (courseId) => {
    setExpandedCourses((prev) => ({ ...prev, [courseId]: !prev[courseId] }));
  };

  const toggleClassExpand = (classId) => {
    setExpandedClasses((prev) => ({ ...prev, [classId]: !prev[classId] }));
  };

  // --- COURSE HANDLERS ---
  const handleOpenAddCourse = () => {
    setCourseNameInput("");
    setShowAddCourseModal(true);
  };

  const handleAddCourse = async (e) => {
    e.preventDefault();
    const trimmed = courseNameInput.trim();
    if (!trimmed) {
      toast.error("Please enter a course name");
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await coursesApi.createCourse({
        CourseName: trimmed,
      });
      if (res?.success) {
        toast.success(res.message || "Course created successfully");
        setShowAddCourseModal(false);
        setCourseNameInput("");
        await fetchCourses(false);
      } else {
        toast.error(getErrorMessage(res, "Failed to create course"));
      }
    } catch (err) {
      toast.error("Error creating course.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenEditCourse = (course) => {
    setActiveCourseForEdit(course);
    setCourseNameInput(course.courseName || "");
    setShowEditCourseModal(true);
  };

  const handleUpdateCourse = async (e) => {
    e.preventDefault();
    const courseId =
      activeCourseForEdit?.courseId || activeCourseForEdit?.CourseId;
    const trimmed = courseNameInput.trim();
    if (!courseId) {
      toast.error("Course ID is missing");
      return;
    }
    if (!trimmed) {
      toast.error("Please enter a course name");
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await coursesApi.updateCourse(courseId, {
        CourseName: trimmed,
      });
      if (res?.success) {
        toast.success(res.message || "Course updated successfully");
        setShowEditCourseModal(false);
        setActiveCourseForEdit(null);
        setCourseNameInput("");
        await fetchCourses(false);
      } else {
        toast.error(getErrorMessage(res, "Failed to update course"));
      }
    } catch (err) {
      toast.error("Error updating course.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteCourse = async (courseId) => {
    if (!courseId) {
      toast.error("Course ID is missing");
      return;
    }
    const isConfirmed = await confirm({
      title: "Delete Course",
      message:
        "Are you sure you want to delete this course? All associated classes and sessions will be deleted.",
      confirmText: "Delete",
      type: "danger",
    });

    if (isConfirmed) {
      try {
        setIsLoading(true);
        const res = await coursesApi.deleteCourse(courseId);
        if (res?.success) {
          toast.success(res.message || "Course deleted successfully");
          await fetchCourses(false);
        } else {
          toast.error(getErrorMessage(res, "Failed to delete course"));
        }
      } catch (err) {
        toast.error("Error deleting course.");
      } finally {
        setIsLoading(false);
      }
    }
  };

  // --- CLASS HANDLERS ---
  const handleOpenAddClass = (course) => {
    setTargetCourseForAddClass(course);
    setClassNameInput("");
    setShowAddClassModal(true);
  };

  const handleAddClass = async (e) => {
    e.preventDefault();
    const courseId =
      targetCourseForAddClass?.courseId || targetCourseForAddClass?.CourseId;
    const trimmed = classNameInput.trim();
    if (!courseId) {
      toast.error("Target course ID is missing");
      return;
    }
    if (!trimmed) {
      toast.error("Please enter a class name");
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await classesApi.createClass({
        ClassName: trimmed,
        CourseId: courseId,
      });
      if (res?.success) {
        toast.success(res.message || "Class created successfully");
        setShowAddClassModal(false);
        setClassNameInput("");
        setTargetCourseForAddClass(null);
        setExpandedCourses((prev) => ({ ...prev, [courseId]: true }));
        await fetchCourses(false);
      } else {
        toast.error(getErrorMessage(res, "Failed to create class"));
      }
    } catch (err) {
      toast.error("Error creating class.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenEditClass = (cls) => {
    setActiveClassForEdit(cls);
    setClassNameInput(cls.className || "");
    setShowEditClassModal(true);
  };

  const handleUpdateClass = async (e) => {
    e.preventDefault();
    const classId = activeClassForEdit?.classId || activeClassForEdit?.ClassId;
    const trimmed = classNameInput.trim();
    if (!classId) {
      toast.error("Class ID is missing");
      return;
    }
    if (!trimmed) {
      toast.error("Please enter a class name");
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await classesApi.updateClass(classId, {
        ClassName: trimmed,
      });
      if (res?.success) {
        toast.success(res.message || "Class updated successfully");
        setShowEditClassModal(false);
        setActiveClassForEdit(null);
        setClassNameInput("");
        await fetchCourses(false);
      } else {
        toast.error(getErrorMessage(res, "Failed to update class"));
      }
    } catch (err) {
      toast.error("Error updating class.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteClass = async (classId) => {
    if (!classId) {
      toast.error("Class ID is missing");
      return;
    }
    const isConfirmed = await confirm({
      title: "Delete Class",
      message:
        "Are you sure you want to delete this class? All associated sessions will be affected.",
      confirmText: "Delete",
      type: "danger",
    });

    if (isConfirmed) {
      try {
        setIsLoading(true);
        const res = await classesApi.deleteClass(classId);
        if (res?.success) {
          toast.success(res.message || "Class deleted successfully");
          await fetchCourses(false);
        } else {
          toast.error(getErrorMessage(res, "Failed to delete class"));
        }
      } catch (err) {
        toast.error("Error deleting class.");
      } finally {
        setIsLoading(false);
      }
    }
  };

  // --- SESSION HANDLERS ---
  const handleOpenAddSession = (cls) => {
    setTargetClassForAddSession(cls);
    setSessionNameInput("");
    setShowAddSessionModal(true);
  };

  // Create session
  const handleAddSession = async (e) => {
    e.preventDefault();
    const classId =
      targetClassForAddSession?.classId || targetClassForAddSession?.ClassId;
    const trimmed = sessionNameInput.trim();
    if (!classId) {
      toast.error("Target class ID is missing");
      return;
    }
    if (!trimmed) {
      toast.error("Please enter a session name");
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await sessionsApi.createSession({
        SessionName: trimmed,
        ClassId: classId,
      });
      if (res?.success) {
        toast.success(res.message || "Session created successfully");
        setShowAddSessionModal(false);
        setSessionNameInput("");
        setTargetClassForAddSession(null);
        setExpandedClasses((prev) => ({ ...prev, [classId]: true }));
        await fetchCourses(false);
      } else {
        toast.error(getErrorMessage(res, "Failed to create session"));
      }
    } catch (err) {
      toast.error("Error creating session.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenEditSession = (ses) => {
    setActiveSessionForEdit(ses);
    setSessionNameInput(ses.sessionName || "");
    setShowEditSessionModal(true);
  };

  // Update session
  const handleUpdateSession = async (e) => {
    e.preventDefault();
    const sessionId =
      activeSessionForEdit?.sessionId || activeSessionForEdit?.SessionId;
    const trimmed = sessionNameInput.trim();
    if (!sessionId) {
      toast.error("Session ID is missing");
      return;
    }
    if (!trimmed) {
      toast.error("Please enter a session name");
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await sessionsApi.updateSession(sessionId, {
        SessionName: trimmed,
      });
      if (res?.success) {
        toast.success(res.message || "Session updated successfully");
        setShowEditSessionModal(false);
        setActiveSessionForEdit(null);
        setSessionNameInput("");
        await fetchCourses(false);
      } else {
        toast.error(getErrorMessage(res, "Failed to update session"));
      }
    } catch (err) {
      toast.error("Error updating session.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete session
  const handleDeleteSession = async (sessionId) => {
    if (!sessionId) {
      toast.error("Session ID is missing");
      return;
    }
    const isConfirmed = await confirm({
      title: "Delete Session",
      message: "Are you sure you want to delete this session?",
      confirmText: "Delete",
      type: "danger",
    });

    if (isConfirmed) {
      try {
        setIsLoading(true);
        const res = await sessionsApi.deleteSession(sessionId);
        if (res?.success) {
          toast.success(res.message || "Session deleted successfully");
          await fetchCourses(false);
        } else {
          toast.error(getErrorMessage(res, "Failed to delete session"));
        }
      } catch (err) {
        toast.error("Error deleting session.");
      } finally {
        setIsLoading(false);
      }
    }
  };

  // Totals for summary badges
  const totalCourses = courses.length;
  const totalClasses = courses.reduce(
    (acc, c) => acc + (c.classes?.length || 0),
    0,
  );
  const totalSessions = courses.reduce(
    (acc, c) =>
      acc +
      (c.classes || []).reduce(
        (sAcc, cls) => sAcc + (cls.sessions?.length || 0),
        0,
      ),
    0,
  );

  const filteredCourses = useMemo(() => {
    return courses.filter((c) =>
      (c.courseName || "").toLowerCase().includes(searchQuery.toLowerCase()),
    );
  }, [courses, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
              Courses
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={() => fetchCourses(true)}
            disabled={isLoading}
            title="Refresh Courses"
            className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition shadow-sm disabled:opacity-50"
          >
            <RefreshCw
              className={`w-4 h-4 ${isLoading ? "animate-spin text-purple-600" : ""}`}
            />
          </button>
          <button
            onClick={handleOpenAddCourse}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs sm:text-sm font-semibold shadow-lg shadow-purple-600/30 flex items-center gap-2 transition"
          >
            <Plus className="w-4 h-4" />
            Add Course
          </button>
        </div>
      </div>

      {/* Stats Summary */}
      {/* <div className="grid grid-cols-3 gap-4">
        <div className="p-4 rounded-xl glass-card border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Total Courses
          </div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
            {totalCourses}
          </div>
        </div>
        <div className="p-4 rounded-xl glass-card border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Total Classes
          </div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
            {totalClasses}
          </div>
        </div>
        <div className="p-4 rounded-xl glass-card border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Total Sessions
          </div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
            {totalSessions}
          </div>
        </div>
      </div> */}

      {/* Search Bar */}
      <div className="glass-panel p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search courses by name..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:border-purple-500"
          />
        </div>
      </div>

      {/* Dropdown Table View */}
      <div className="glass-panel rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-semibold">
                <th className="py-3 px-4 w-10"></th>
                <th className="py-3 px-4">Course Name</th>
                <th className="py-3 px-4 text-right">
                  <button
                    onClick={handleOpenAddCourse}
                    className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold text-[11px] inline-flex items-center gap-1 shadow-md shadow-purple-600/20 transition"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Course
                  </button>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800/60">
              {isLoading && courses.length === 0 ? (
                <tr>
                  <td colSpan={3} className="py-12 text-center">
                    <div className="flex flex-col items-center justify-center gap-2 text-slate-500 dark:text-slate-400">
                      <Loader2 className="w-6 h-6 animate-spin text-purple-600 dark:text-purple-400" />
                      <span className="text-xs font-medium">
                        Loading courses and schedule...
                      </span>
                    </div>
                  </td>
                </tr>
              ) : filteredCourses.length === 0 ? (
                <tr>
                  <td
                    colSpan={3}
                    className="p-12 text-center text-slate-500 dark:text-slate-400 text-xs"
                  >
                    {searchQuery
                      ? `No courses matching "${searchQuery}".`
                      : "No courses found. Click 'Add Course' to create one."}
                  </td>
                </tr>
              ) : (
                filteredCourses.map((course) => {
                  const courseId = course.courseId || course.CourseId;
                  const isCourseExpanded = !!expandedCourses[courseId];
                  const courseClasses = course.classes || [];

                  return (
                    <React.Fragment key={courseId}>
                      {/* Course Row */}
                      <tr className="hover:bg-purple-50/30 dark:hover:bg-purple-950/10 transition-colors">
                        <td className="py-3 px-4">
                          <button
                            onClick={() => toggleCourseExpand(courseId)}
                            className="p-1 rounded-lg text-slate-400 hover:text-purple-600 dark:hover:text-purple-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                          >
                            {isCourseExpanded ? (
                              <ChevronDown className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                            ) : (
                              <ChevronRight className="w-4 h-4" />
                            )}
                          </button>
                        </td>
                        <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">
                          <div className="flex items-center gap-2">
                            <span>{course.courseName}</span>
                            <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-300 border border-purple-200 dark:border-purple-800/40">
                              {courseClasses.length}{" "}
                              {courseClasses.length === 1 ? "class" : "classes"}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => handleOpenAddClass(course)}
                              className="px-2.5 py-1 rounded-lg bg-purple-50 dark:bg-purple-600/15 hover:bg-purple-100 dark:hover:bg-purple-600/30 text-purple-700 dark:text-purple-300 font-semibold text-[11px] inline-flex items-center gap-1 transition"
                            >
                              <Plus className="w-3 h-3" /> Add Class
                            </button>
                            <button
                              onClick={() => handleOpenEditCourse(course)}
                              title="Edit Course"
                              className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteCourse(courseId)}
                              title="Delete Course"
                              className="p-1.5 rounded-lg bg-red-50 dark:bg-red-950/30 hover:bg-red-100 dark:hover:bg-red-900/40 text-red-600 dark:text-red-400 transition"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>

                      {/* Expanded Classes Dropdown Level */}
                      {isCourseExpanded && (
                        <tr>
                          <td
                            colSpan={3}
                            className="bg-slate-50/70 dark:bg-slate-900/40 p-4 pl-12 border-b border-slate-200 dark:border-slate-800"
                          >
                            <div className="space-y-3">
                              <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                                <Layers className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                                Classes under {course.courseName} (
                                {courseClasses.length})
                              </div>

                              {courseClasses.length === 0 ? (
                                <div className="text-xs text-slate-400 italic py-1">
                                  No classes added yet. Click &quot;Add
                                  Class&quot; to create one.
                                </div>
                              ) : (
                                <div className="space-y-2">
                                  {courseClasses.map((cls) => {
                                    const classId = cls.classId || cls.ClassId;
                                    const isClassExpanded =
                                      !!expandedClasses[classId];
                                    const classSessions = cls.sessions || [];

                                    return (
                                      <div
                                        key={classId}
                                        className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-3 shadow-sm"
                                      >
                                        <div className="flex items-center justify-between">
                                          <div className="flex items-center gap-2">
                                            <button
                                              onClick={() =>
                                                toggleClassExpand(classId)
                                              }
                                              className="p-1 rounded text-slate-400 hover:text-purple-600 dark:hover:text-purple-400"
                                            >
                                              {isClassExpanded ? (
                                                <ChevronDown className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                                              ) : (
                                                <ChevronRight className="w-3.5 h-3.5" />
                                              )}
                                            </button>
                                            <span className="font-semibold text-slate-800 dark:text-slate-200 text-xs">
                                              {cls.className}
                                            </span>
                                            <span className="text-[10px] text-slate-400">
                                              ({classSessions.length}{" "}
                                              {classSessions.length === 1
                                                ? "session"
                                                : "sessions"}
                                              )
                                            </span>
                                          </div>

                                          <div className="flex items-center gap-1.5">
                                            <button
                                              onClick={() =>
                                                handleOpenAddSession(cls)
                                              }
                                              className="px-2 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-600/15 hover:bg-indigo-100 dark:hover:bg-indigo-600/30 text-indigo-700 dark:text-indigo-300 font-semibold text-[10px] inline-flex items-center gap-1 transition"
                                            >
                                              <Plus className="w-3 h-3" /> Add
                                              Session
                                            </button>
                                            <button
                                              onClick={() =>
                                                handleOpenEditClass(cls)
                                              }
                                              title="Edit Class"
                                              className="p-1 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300"
                                            >
                                              <Edit2 className="w-3 h-3" />
                                            </button>
                                            <button
                                              onClick={() =>
                                                handleDeleteClass(classId)
                                              }
                                              title="Delete Class"
                                              className="p-1 rounded-md bg-red-50 dark:bg-red-950/30 hover:bg-red-100 dark:hover:bg-red-900/40 text-red-600 dark:text-red-400"
                                            >
                                              <Trash2 className="w-3 h-3" />
                                            </button>
                                          </div>
                                        </div>

                                        {/* Expanded Sessions Dropdown Level */}
                                        {isClassExpanded && (
                                          <div className="mt-3 pl-7 pt-3 border-t border-slate-100 dark:border-slate-800/80 space-y-2">
                                            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                              Sessions
                                            </div>
                                            {classSessions.length === 0 ? (
                                              <div className="text-[11px] text-slate-400 italic">
                                                No sessions added yet. Click
                                                &quot;Add Session&quot; to
                                                create one.
                                              </div>
                                            ) : (
                                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                                {classSessions.map((ses) => {
                                                  const sessionId =
                                                    ses.sessionId ||
                                                    ses.SessionId;

                                                  return (
                                                    <div
                                                      key={sessionId}
                                                      className="flex items-center justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800 text-[11px]"
                                                    >
                                                      <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300 font-medium truncate mr-2">
                                                        <Clock className="w-3 h-3 text-purple-500 flex-shrink-0" />
                                                        <span className="truncate">
                                                          {ses.sessionName}
                                                        </span>
                                                      </div>
                                                      <div className="flex items-center gap-1 flex-shrink-0">
                                                        <button
                                                          onClick={() =>
                                                            handleOpenEditSession(
                                                              ses,
                                                            )
                                                          }
                                                          title="Edit Session"
                                                          className="p-1 rounded text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800"
                                                        >
                                                          <Edit2 className="w-3 h-3" />
                                                        </button>
                                                        <button
                                                          onClick={() =>
                                                            handleDeleteSession(
                                                              sessionId,
                                                            )
                                                          }
                                                          title="Delete Session"
                                                          className="p-1 rounded text-red-500 hover:bg-red-100 dark:hover:bg-red-900/40"
                                                        >
                                                          <Trash2 className="w-3 h-3" />
                                                        </button>
                                                      </div>
                                                    </div>
                                                  );
                                                })}
                                              </div>
                                            )}
                                          </div>
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Course Modal */}
      {showAddCourseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md">
          <div className="w-full max-w-md rounded-2xl glass-panel border border-slate-200 dark:border-slate-800 p-6 shadow-2xl relative bg-white dark:bg-slate-950">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Add Course
                </h3>
              </div>
              <button
                onClick={() => {
                  setCourseNameInput("");
                  setShowAddCourseModal(false);
                }}
                disabled={isSubmitting}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddCourse} className="space-y-4 mt-4 text-xs">
              <div>
                <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
                  Course Name
                </label>
                <input
                  type="text"
                  required
                  disabled={isSubmitting}
                  value={courseNameInput}
                  onChange={(e) => setCourseNameInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-200 focus:outline-none focus:border-purple-500 disabled:opacity-60"
                  placeholder="Enter Course Name"
                />
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-3">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => {
                    setCourseNameInput("");
                    setShowAddCourseModal(false);
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold shadow-lg shadow-purple-600/30 inline-flex items-center gap-2 transition"
                >
                  {isSubmitting && (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  )}
                  Save Course
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Course Modal */}
      {showEditCourseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md">
          <div className="w-full max-w-md rounded-2xl glass-panel border border-slate-200 dark:border-slate-800 p-6 shadow-2xl relative bg-white dark:bg-slate-950">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Edit Course
                </h3>
              </div>
              <button
                onClick={() => {
                  setActiveCourseForEdit(null);
                  setCourseNameInput("");
                  setShowEditCourseModal(false);
                }}
                disabled={isSubmitting}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={handleUpdateCourse}
              className="space-y-4 mt-4 text-xs"
            >
              <div>
                <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
                  Course Name
                </label>
                <input
                  type="text"
                  required
                  disabled={isSubmitting}
                  value={courseNameInput}
                  onChange={(e) => setCourseNameInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-200 focus:outline-none focus:border-purple-500 disabled:opacity-60"
                  placeholder="Enter Course Name"
                />
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-3">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => {
                    setActiveCourseForEdit(null);
                    setCourseNameInput("");
                    setShowEditCourseModal(false);
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold shadow-lg shadow-purple-600/30 inline-flex items-center gap-2 transition"
                >
                  {isSubmitting && (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  )}
                  Update Course
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Class Modal */}
      {showAddClassModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md">
          <div className="w-full max-w-md rounded-2xl glass-panel border border-slate-200 dark:border-slate-800 p-6 shadow-2xl relative bg-white dark:bg-slate-950">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Layers className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Add Class to &quot;{targetCourseForAddClass?.courseName}&quot;
                </h3>
              </div>
              <button
                onClick={() => {
                  setTargetCourseForAddClass(null);
                  setClassNameInput("");
                  setShowAddClassModal(false);
                }}
                disabled={isSubmitting}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddClass} className="space-y-4 mt-4 text-xs">
              <div>
                <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
                  Class Name
                </label>
                <input
                  type="text"
                  required
                  disabled={isSubmitting}
                  value={classNameInput}
                  onChange={(e) => setClassNameInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-200 focus:outline-none focus:border-purple-500 disabled:opacity-60"
                  placeholder="Enter Class Name"
                />
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-3">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => {
                    setTargetCourseForAddClass(null);
                    setClassNameInput("");
                    setShowAddClassModal(false);
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold shadow-lg shadow-purple-600/30 inline-flex items-center gap-2 transition"
                >
                  {isSubmitting && (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  )}
                  Add Class
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Class Modal */}
      {showEditClassModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md">
          <div className="w-full max-w-md rounded-2xl glass-panel border border-slate-200 dark:border-slate-800 p-6 shadow-2xl relative bg-white dark:bg-slate-950">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Layers className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Edit Class
                </h3>
              </div>
              <button
                onClick={() => {
                  setActiveClassForEdit(null);
                  setClassNameInput("");
                  setShowEditClassModal(false);
                }}
                disabled={isSubmitting}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={handleUpdateClass}
              className="space-y-4 mt-4 text-xs"
            >
              <div>
                <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
                  Class Name
                </label>
                <input
                  type="text"
                  required
                  disabled={isSubmitting}
                  value={classNameInput}
                  onChange={(e) => setClassNameInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-200 focus:outline-none focus:border-purple-500 disabled:opacity-60"
                  placeholder="Enter Class Name"
                />
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-3">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => {
                    setActiveClassForEdit(null);
                    setClassNameInput("");
                    setShowEditClassModal(false);
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold shadow-lg shadow-purple-600/30 inline-flex items-center gap-2 transition"
                >
                  {isSubmitting && (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  )}
                  Update Class
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Session Modal */}
      {showAddSessionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md">
          <div className="w-full max-w-md rounded-2xl glass-panel border border-slate-200 dark:border-slate-800 p-6 shadow-2xl relative bg-white dark:bg-slate-950">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Add Session to &quot;{targetClassForAddSession?.className}
                  &quot;
                </h3>
              </div>
              <button
                onClick={() => {
                  setTargetClassForAddSession(null);
                  setSessionNameInput("");
                  setShowAddSessionModal(false);
                }}
                disabled={isSubmitting}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={handleAddSession}
              className="space-y-4 mt-4 text-xs"
            >
              <div>
                <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
                  Session Name
                </label>
                <input
                  type="text"
                  required
                  disabled={isSubmitting}
                  value={sessionNameInput}
                  onChange={(e) => setSessionNameInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-200 focus:outline-none focus:border-purple-500 disabled:opacity-60"
                  placeholder="Enter Session Name"
                />
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-3">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => {
                    setTargetClassForAddSession(null);
                    setSessionNameInput("");
                    setShowAddSessionModal(false);
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold shadow-lg shadow-indigo-600/30 inline-flex items-center gap-2 transition"
                >
                  {isSubmitting && (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  )}
                  Add Session
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Session Modal */}
      {showEditSessionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md">
          <div className="w-full max-w-md rounded-2xl glass-panel border border-slate-200 dark:border-slate-800 p-6 shadow-2xl relative bg-white dark:bg-slate-950">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Edit Session
                </h3>
              </div>
              <button
                onClick={() => {
                  setActiveSessionForEdit(null);
                  setSessionNameInput("");
                  setShowEditSessionModal(false);
                }}
                disabled={isSubmitting}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={handleUpdateSession}
              className="space-y-4 mt-4 text-xs"
            >
              <div>
                <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
                  Session Name
                </label>
                <input
                  type="text"
                  required
                  disabled={isSubmitting}
                  value={sessionNameInput}
                  onChange={(e) => setSessionNameInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-200 focus:outline-none focus:border-purple-500 disabled:opacity-60"
                  placeholder="Enter Session Name"
                />
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-3">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => {
                    setActiveSessionForEdit(null);
                    setSessionNameInput("");
                    setShowEditSessionModal(false);
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold shadow-lg shadow-indigo-600/30 inline-flex items-center gap-2 transition"
                >
                  {isSubmitting && (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  )}
                  Update Session
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
