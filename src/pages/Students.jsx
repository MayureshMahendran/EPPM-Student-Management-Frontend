import React, { useState, useEffect, useCallback } from "react";
import { useToast } from "../context/ToastContext.jsx";
import { useConfirm } from "../context/ConfirmContext.jsx";
import studentsApi from "../api/studentsApi.js";
import {
  StudentHeader,
  StudentMetrics,
  StudentFilters,
  StudentTable,
  StudentPagination,
  StudentFormModal,
  StudentViewModal,
} from "../components/students";

export default function Students() {
  const { toast } = useToast();
  const confirm = useConfirm();

  // Query & Pagination states
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedFaculty, setSelectedFaculty] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sortBy, setSortBy] = useState(null);
  const [sortDirection, setSortDirection] = useState("asc");

  // Debounce search query to prevent excessive full-table queries while typing
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setPageNumber(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Data states
  const [students, setStudents] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modal states
  const [viewStudent, setViewStudent] = useState(null);
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [formModalMode, setFormModalMode] = useState("add"); // 'add' | 'edit'
  const [formInitialData, setFormInitialData] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  /**
   * Fetch student records from backend API using server-side pagination
   */
  const fetchStudents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await studentsApi.getStudents({
        pageNumber,
        pageSize,
        search: debouncedSearch || undefined,
        sortBy: sortBy || undefined,
        sortDirection: sortBy ? sortDirection : undefined,
        status: selectedStatus !== "all" ? selectedStatus : undefined,
        faculty: selectedFaculty !== "all" ? selectedFaculty : undefined,
      });

      if (res.success && res.data) {
        setStudents(res.data.items || []);
        setTotalCount(res.data.totalCount || 0);
      } else {
        const errMsg =
          res.errors?.join(", ") || res.message || "Failed to load students";
        setError(errMsg);
        toast.error(errMsg);
      }
    } catch (err) {
      const errMsg = err.message || "Failed to connect to the server";
      setError(errMsg);
      toast.error(errMsg);
    } finally {
      setLoading(false);
    }
  }, [
    pageNumber,
    pageSize,
    debouncedSearch,
    sortBy,
    sortDirection,
    selectedFaculty,
    selectedStatus,
    toast,
  ]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  // Sort handler
  const handleSort = (column) => {
    if (sortBy === column) {
      if (sortDirection === "asc") {
        setSortDirection("desc");
      } else {
        setSortBy(null);
        setSortDirection("asc");
      }
    } else {
      setSortBy(column);
      setSortDirection("asc");
    }
    setPageNumber(1);
  };

  // Open Add/Edit Modal
  const openFormModal = (mode, student = null) => {
    setFormModalMode(mode);
    setFormInitialData(student);
    setFormModalOpen(true);
  };

  // Handle Form Submission (Add or Edit)
  const handleFormSubmit = async (formData, setFormErrors) => {
    setIsSubmitting(true);
    try {
      if (formModalMode === "add") {
        const res = await studentsApi.createStudent(formData);
        if (res.success) {
          setFormModalOpen(false);
          toast.success(
            res.message ||
              "Medical student enrolled successfully! Student ID and credentials generated.",
          );
          fetchStudents();
        } else {
          const errMsg =
            res.errors?.join(", ") || res.message || "Registration failed";
          setFormErrors({ general: errMsg });
          toast.error(errMsg);
        }
      } else {
        const res = await studentsApi.updateStudent(
          formInitialData.userId,
          formData,
        );
        if (res.success) {
          setFormModalOpen(false);
          toast.success(res.message || "Student details updated successfully!");
          fetchStudents();
        } else {
          const errMsg =
            res.errors?.join(", ") || res.message || "Update failed";
          setFormErrors({ general: errMsg });
          toast.error(errMsg);
        }
      }
    } catch (err) {
      const errMsg = err.message || "Operation failed";
      setFormErrors({ general: errMsg });
      toast.error(errMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Delete with Global Confirmation Dialog
  const handleDeleteStudent = async (student) => {
    const action = await confirm({
      title: "Remove Student Record",
      message: (
        <div>
          <p className="font-semibold text-slate-800 dark:text-slate-200 mb-1">
            {student.firstName} {student.lastName} (
            {student.studentId || "No ID"})
          </p>
          <p className="text-slate-600 dark:text-slate-300">
            Are you sure you want to delete?
            {/* <span className="font-semibold text-amber-600 dark:text-amber-400">
              Inactive (Soft Delete)
            </span>{" "}
            or permanently erase their profile{" "}
            <span className="font-semibold text-rose-600 dark:text-rose-400">
              (Permanent Delete)
            </span> */}
          </p>
        </div>
      ),
      cancelText: "Cancel",
      actions: [
        // { label: "Mark Inactive", value: "soft", variant: "warning" },
        { label: "Permanently Delete", value: "hard", variant: "danger" },
      ],
    });

    if (!action) return;

    try {
      const res =
        action === "soft"
          ? await studentsApi.softDeleteStudent(student.userId)
          : await studentsApi.deleteStudent(student.userId);

      if (res.success) {
        toast.success(
          res.message ||
            (action === "soft"
              ? "Student marked as inactive"
              : "Student permanently deleted"),
        );
        fetchStudents();
      } else {
        toast.error(
          res.errors?.join(", ") || res.message || "Delete operation failed",
        );
      }
    } catch (err) {
      toast.error(err.message || "Failed to delete student");
    }
  };

  // Handle selection from autocomplete dropdown - immediately shows user on table
  const handleSelectStudent = (student) => {
    if (student) {
      const idToSearch = student.studentId || student.fullName;
      setSearchQuery(idToSearch);
      setDebouncedSearch(idToSearch);
      setPageNumber(1);
    } else {
      setSearchQuery("");
      setDebouncedSearch("");
      setPageNumber(1);
    }
  };

  // Handle manual search input typing or clear
  const handleSearchChange = (val) => {
    const text = typeof val === "string" ? val : val?.target?.value || "";
    setSearchQuery(text);
    if (!text) {
      setDebouncedSearch("");
      setPageNumber(1);
    }
  };

  // Computed metrics
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const activeCount = students.filter(
    (s) => s.status?.toLowerCase() === "active",
  ).length;

  return (
    <div className="space-y-6 pb-12">
      {/* Header & Main Controls */}
      <StudentHeader
        onRefresh={fetchStudents}
        onAddClick={() => openFormModal("add")}
        loading={loading}
      />

      {/* Summary Metrics */}
      {/* <StudentMetrics
        totalCount={totalCount}
        currentPageCount={students.length}
        activeCount={activeCount}
        totalPages={totalPages}
        pageSize={pageSize}
        pageNumber={pageNumber}
      /> */}

      {/* Filter and Search Bar */}
      <StudentFilters
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        onSelectStudent={handleSelectStudent}
        faculty={selectedFaculty}
        onFacultyChange={setSelectedFaculty}
        status={selectedStatus}
        onStatusChange={setSelectedStatus}
        pageSize={pageSize}
        onPageSizeChange={setPageSize}
        onResetPage={() => setPageNumber(1)}
      />

      {/* Student Registry Table */}
      <StudentTable
        students={students}
        loading={loading}
        error={error}
        sortBy={sortBy}
        sortDirection={sortDirection}
        onSort={handleSort}
        onView={setViewStudent}
        onEdit={(s) => openFormModal("edit", s)}
        onDelete={handleDeleteStudent}
        onRetry={fetchStudents}
      />

      {/* Pagination Bar */}
      <StudentPagination
        totalCount={totalCount}
        pageNumber={pageNumber}
        totalPages={totalPages}
        pageSize={pageSize}
        onPageChange={setPageNumber}
        loading={loading}
      />

      {/* Add / Edit Student Modal */}
      <StudentFormModal
        mode={formModalMode}
        initialData={formInitialData}
        isOpen={formModalOpen}
        onClose={() => setFormModalOpen(false)}
        onSubmit={handleFormSubmit}
        isSubmitting={isSubmitting}
      />

      {/* View Student Dossier Modal */}
      <StudentViewModal
        student={viewStudent}
        isOpen={Boolean(viewStudent)}
        onClose={() => setViewStudent(null)}
        onEdit={(s) => openFormModal("edit", s)}
      />
    </div>
  );
}
