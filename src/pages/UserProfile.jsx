import React, { useState, useEffect, useCallback } from "react";
import {
  User,
  Mail,
  Phone,
  FileText,
  Calendar,
  Key,
  Lock,
  Edit3,
  X,
  GraduationCap,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RefreshCw,
  Hash,
  Activity,
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import studentsApi from "../api/studentsApi.js";
import authApi from "../api/authApi.js";

export default function UserProfile() {
  const { user, updateUser } = useAuth();

  // Profile data state
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);

  // Edit Modal & Form State
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editFormData, setEditFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phoneNumber: "",
    faculty: "",
    medRegNo: "",
    gradYear: "",
    status: "Active",
  });
  const [editLoading, setEditLoading] = useState(false);
  const [formErrors, setFormErrors] = useState({});

  // Password Reset State
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordErrors, setPasswordErrors] = useState({});

  // Global Toast Notification
  const { toast } = useToast();

  /**
   * Fetch current user profile from GET /api/Students
   */
  const loadProfile = useCallback(async () => {
    setLoading(true);
    setFetchError(null);

    const userId = user?.userId || user?.id;
    const userEmail = user?.email;

    try {
      let res;
      if (userId) {
        res = await studentsApi.getStudents({ id: userId });
      } else if (userEmail) {
        res = await studentsApi.getStudents({ email: userEmail });
      }

      if (res && res.success && res.data?.items?.length > 0) {
        const profile = res.data.items[0];
        setUserData({
          userId: profile.userId,
          firstName: profile.firstName || "",
          lastName: profile.lastName || "",
          email: profile.email || "",
          phoneNumber: profile.phoneNumber || "",
          studentId: profile.studentId || "—",
          medRegNo: profile.medRegNo || "—",
          gradYear: profile.gradYear || "",
          faculty: profile.faculty || "General",
          status: profile.status || "Active",
        });
      } else {
        // Fallback to in-memory Auth user details if not found in student table
        setUserData({
          userId: userId || "",
          firstName: user?.firstName || "Faculty",
          lastName: user?.lastName || "Member",
          email: user?.email || "user@example.com",
          phoneNumber: "",
          studentId: "—",
          medRegNo: "—",
          gradYear: "",
          faculty: "Medical Sciences",
          status: "Active",
        });
      }
    } catch (err) {
      setFetchError(err.message || "Failed to load user profile");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const openEditModal = () => {
    if (!userData) return;
    setEditFormData({
      firstName: userData.firstName || "",
      lastName: userData.lastName || "",
      email: userData.email || "",
      phoneNumber:
        userData.phoneNumber === "—" ? "" : userData.phoneNumber || "",
      faculty: userData.faculty === "—" ? "" : userData.faculty || "",
      medRegNo: userData.medRegNo === "—" ? "" : userData.medRegNo || "",
      gradYear: userData.gradYear || "",
      status: userData.status || "Active",
    });
    setFormErrors({});
    setIsEditOpen(true);
  };

  const calculatePasswordStrength = (password) => {
    let score = 0;
    if (!password)
      return {
        score: 0,
        label: "Very Weak",
        color: "bg-slate-300 dark:bg-slate-700",
      };
    if (password.length >= 8) score += 1;
    if (/[A-Z]/.test(password)) score += 1;
    if (/[0-9]/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;

    switch (score) {
      case 1:
        return { score: 25, label: "Weak", color: "bg-rose-500" };
      case 2:
        return { score: 50, label: "Fair", color: "bg-amber-500" };
      case 3:
        return { score: 75, label: "Good", color: "bg-emerald-500" };
      case 4:
        return { score: 100, label: "Strong", color: "bg-indigo-500" };
      default:
        return { score: 10, label: "Very Weak", color: "bg-rose-600" };
    }
  };

  const validateProfileForm = () => {
    const errors = {};
    if (!editFormData.firstName.trim())
      errors.firstName = "First name is required";
    if (!editFormData.lastName.trim())
      errors.lastName = "Last name is required";
    if (!editFormData.email.trim()) {
      errors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(editFormData.email)) {
      errors.email = "Invalid email format";
    }
    if (editFormData.gradYear && isNaN(Number(editFormData.gradYear))) {
      errors.gradYear = "Valid graduation year required";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  /**
   * Handle Profile Update via PUT /api/Students?id={id}
   */
  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (!validateProfileForm()) return;
    if (!userData?.userId) {
      toast.error("User ID is missing. Cannot update profile.");
      return;
    }

    setEditLoading(true);
    try {
      const payload = {
        firstName: editFormData.firstName.trim(),
        lastName: editFormData.lastName.trim(),
        email: editFormData.email.trim(),
        phoneNumber: editFormData.phoneNumber.trim() || null,
        faculty: editFormData.faculty.trim() || null,
        medRegNo: editFormData.medRegNo.trim() || null,
        gradYear: editFormData.gradYear ? Number(editFormData.gradYear) : null,
        status: editFormData.status || "Active",
      };

      const res = await studentsApi.updateStudent(userData.userId, payload);

      if (res.success) {
        const updatedDto = res.data;
        const updatedProfile = {
          ...userData,
          firstName: updatedDto?.firstName || payload.firstName,
          lastName: updatedDto?.lastName || payload.lastName,
          email: updatedDto?.email || payload.email,
          phoneNumber: updatedDto?.phoneNumber || payload.phoneNumber || "—",
          faculty: updatedDto?.faculty || payload.faculty || "—",
          medRegNo: updatedDto?.medRegNo || payload.medRegNo || "—",
          gradYear: updatedDto?.gradYear || payload.gradYear || "",
          status: updatedDto?.status || payload.status || "Active",
        };

        setUserData(updatedProfile);

        // Update in-memory auth context so header avatar and names update reactively
        if (updateUser) {
          updateUser({
            firstName: updatedProfile.firstName,
            lastName: updatedProfile.lastName,
            email: updatedProfile.email,
          });
        }

        setIsEditOpen(false);
        toast.success(res.message || "Profile details updated successfully!");
      } else {
        const errMsg =
          res.errors?.join(", ") || res.message || "Failed to update profile";
        setFormErrors({ general: errMsg });
        toast.error(errMsg);
      }
    } catch (err) {
      const errMsg =
        err.message || "An unexpected error occurred while saving profile";
      setFormErrors({ general: errMsg });
      toast.error(errMsg);
    } finally {
      setEditLoading(false);
    }
  };

  const validatePasswordForm = () => {
    const errors = {};
    if (!passwordForm.currentPassword)
      errors.currentPassword = "Current password is required";
    if (!passwordForm.newPassword) {
      errors.newPassword = "New password is required";
    } else if (passwordForm.newPassword.length < 8) {
      errors.newPassword = "Password must be at least 8 characters";
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      errors.confirmPassword = "Passwords do not match";
    }

    setPasswordErrors(errors);
    return Object.keys(errors).length === 0;
  };

  /**
   * Handle Reset Password via POST /api/Auth/reset-password?email={email}
   */
  const handlePasswordResetSubmit = async (e) => {
    e.preventDefault();
    if (!validatePasswordForm()) return;

    const emailToUse = userData?.email || user?.email;
    if (!emailToUse) {
      toast.error("User email not found.");
      return;
    }

    setPasswordLoading(true);
    try {
      const res = await authApi.resetPassword(emailToUse, {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
        confirmPassword: passwordForm.confirmPassword,
      });

      if (res.success) {
        setPasswordForm({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
        setPasswordErrors({});
        setIsPasswordModalOpen(false);
        toast.success(res.message || "Password changed successfully!");
      } else {
        const errMsg =
          res.errors?.join(", ") || res.message || "Password reset failed";
        setPasswordErrors({ general: errMsg });
        toast.error(errMsg);
      }
    } catch (err) {
      const errMsg =
        err.message || "Failed to reset password. Please try again.";
      setPasswordErrors({ general: errMsg });
      toast.error(errMsg);
    } finally {
      setPasswordLoading(false);
    }
  };

  const passStrength = calculatePasswordStrength(passwordForm.newPassword);

  const initials = userData
    ? `${userData.firstName?.[0] || ""}${userData.lastName?.[0] || ""}`.toUpperCase() ||
      "MD"
    : "MD";

  return (
    <div className="min-h-full text-slate-800 dark:text-slate-100 transition-colors duration-200 font-sans pb-16">
      {/* Main Banner matching dashboard component styling */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6">
        <div className="relative mb-6">
          <div className="relative overflow-hidden rounded-2xl glass-panel border border-slate-200 dark:border-slate-800 p-6 sm:p-8 bg-gradient-to-r from-indigo-50/80 via-purple-50/40 to-slate-50 dark:from-slate-900 dark:via-indigo-950/40 dark:to-slate-900 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 relative z-10">
              {/* Initials Avatar */}
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white flex items-center justify-center font-bold text-2xl sm:text-3xl shadow-md border-2 border-white/20 shrink-0">
                {loading ? (
                  <Loader2 className="w-8 h-8 animate-spin" />
                ) : (
                  initials
                )}
              </div>

              {/* User Info */}
              <div className="space-y-1.5">
                <div className="flex items-center gap-3 flex-wrap">
                  <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                    {loading
                      ? "Loading..."
                      : `${userData?.firstName} ${userData?.lastName}`}
                  </h1>
                </div>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 flex items-center gap-2 flex-wrap">
                  <span>Student ID: {userData?.studentId || "—"}</span>
                  <span>•</span>
                  <span>SLMC Reg No: {userData?.medRegNo || "—"}</span>
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-3 relative z-10 pt-2 md:pt-0">
              <button
                onClick={openEditModal}
                disabled={loading || !userData}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs sm:text-sm font-semibold shadow-lg shadow-indigo-600/30 transition-all duration-150 disabled:opacity-50"
              >
                <Edit3 className="w-4 h-4" /> Edit Profile
              </button>
              <button
                onClick={() => {
                  setPasswordForm({
                    currentPassword: "",
                    newPassword: "",
                    confirmPassword: "",
                  });
                  setPasswordErrors({});
                  setIsPasswordModalOpen(true);
                }}
                disabled={loading || !userData}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-semibold transition-all duration-150 shadow-sm disabled:opacity-50"
              >
                <Key className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />{" "}
                Reset Password
              </button>
              <button
                onClick={loadProfile}
                disabled={loading}
                title="Reload Profile"
                className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition shadow-sm disabled:opacity-50"
              >
                <RefreshCw
                  className={`w-4 h-4 ${loading ? "animate-spin" : ""}`}
                />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Details View */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {loading ? (
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-12 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-indigo-600 dark:text-indigo-400" />
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Loading user profile details...
            </p>
          </div>
        ) : fetchError ? (
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-8 border border-rose-200 dark:border-rose-900 shadow-sm text-center space-y-3">
            <AlertCircle className="w-8 h-8 text-rose-500 mx-auto" />
            <p className="text-sm font-semibold text-rose-600 dark:text-rose-400">
              {fetchError}
            </p>
            <button
              onClick={loadProfile}
              className="px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-xl hover:bg-indigo-500 transition"
            >
              Retry
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-6">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    Personal & Academic Profile
                  </h2>
                </div>
                <button
                  onClick={openEditModal}
                  className="p-2 text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  title="Edit Information"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
              </div>

              {/* Details Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* First Name */}
                <div className="flex items-start gap-3.5 p-4 rounded-xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/80">
                  <div className="p-2 rounded-lg bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm border border-slate-100 dark:border-slate-700">
                    <User className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-medium text-slate-400 dark:text-slate-500 block uppercase tracking-wider">
                      First Name
                    </span>
                    <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                      {userData?.firstName || "—"}
                    </span>
                  </div>
                </div>

                {/* Last Name */}
                <div className="flex items-start gap-3.5 p-4 rounded-xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/80">
                  <div className="p-2 rounded-lg bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm border border-slate-100 dark:border-slate-700">
                    <User className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-medium text-slate-400 dark:text-slate-500 block uppercase tracking-wider">
                      Last Name
                    </span>
                    <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                      {userData?.lastName || "—"}
                    </span>
                  </div>
                </div>

                {/* Email */}
                <div className="flex items-start gap-3.5 p-4 rounded-xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/80">
                  <div className="p-2 rounded-lg bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm border border-slate-100 dark:border-slate-700">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-xs font-medium text-slate-400 dark:text-slate-500 block uppercase tracking-wider">
                      Email Address
                    </span>
                    <span className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate block">
                      {userData?.email || "—"}
                    </span>
                  </div>
                </div>

                {/* Phone */}
                <div className="flex items-start gap-3.5 p-4 rounded-xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/80">
                  <div className="p-2 rounded-lg bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm border border-slate-100 dark:border-slate-700">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-medium text-slate-400 dark:text-slate-500 block uppercase tracking-wider">
                      Phone Number
                    </span>
                    <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                      {userData?.phoneNumber || "—"}
                    </span>
                  </div>
                </div>

                {/* Student ID */}
                <div className="flex items-start gap-3.5 p-4 rounded-xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/80">
                  <div className="p-2 rounded-lg bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm border border-slate-100 dark:border-slate-700">
                    <Hash className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-medium text-slate-400 dark:text-slate-500 block uppercase tracking-wider">
                      Student ID
                    </span>
                    <span className="text-sm font-semibold font-mono text-slate-800 dark:text-slate-200">
                      {userData?.studentId || "—"}
                    </span>
                  </div>
                </div>

                {/* Med Reg No */}
                <div className="flex items-start gap-3.5 p-4 rounded-xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/80">
                  <div className="p-2 rounded-lg bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm border border-slate-100 dark:border-slate-700">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-medium text-slate-400 dark:text-slate-500 block uppercase tracking-wider">
                      Medical Reg No
                    </span>
                    <span className="text-sm font-semibold font-mono text-slate-800 dark:text-slate-200">
                      {userData?.medRegNo || "—"}
                    </span>
                  </div>
                </div>

                {/* Faculty */}
                <div className="flex items-start gap-3.5 p-4 rounded-xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/80">
                  <div className="p-2 rounded-lg bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm border border-slate-100 dark:border-slate-700">
                    <GraduationCap className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-medium text-slate-400 dark:text-slate-500 block uppercase tracking-wider">
                      Faculty / Specialty
                    </span>
                    <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                      {userData?.faculty || "—"}
                    </span>
                  </div>
                </div>

                {/* Graduation Year */}
                <div className="flex items-start gap-3.5 p-4 rounded-xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/80">
                  <div className="p-2 rounded-lg bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm border border-slate-100 dark:border-slate-700">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-medium text-slate-400 dark:text-slate-500 block uppercase tracking-wider">
                      Graduation Year
                    </span>
                    <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                      {userData?.gradYear ? `${userData.gradYear}` : "—"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Edit Profile Modal */}
      {isEditOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-xl w-full shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
                  <Edit3 className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-slate-900 dark:text-white text-base">
                  Edit Profile Details
                </h3>
              </div>
              <button
                onClick={() => setIsEditOpen(false)}
                disabled={editLoading}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={handleProfileSave}
              className="p-6 space-y-4 max-h-[80vh] overflow-y-auto"
            >
              {formErrors.general && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs text-rose-600 dark:text-rose-400">
                  {formErrors.general}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    First Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={editFormData.firstName}
                    onChange={(e) =>
                      setEditFormData({
                        ...editFormData,
                        firstName: e.target.value,
                      })
                    }
                    className={`w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-slate-800 border ${
                      formErrors.firstName
                        ? "border-rose-500"
                        : "border-slate-200 dark:border-slate-700"
                    } focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-slate-100`}
                  />
                  {formErrors.firstName && (
                    <p className="text-xs text-rose-500 mt-1">
                      {formErrors.firstName}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Last Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={editFormData.lastName}
                    onChange={(e) =>
                      setEditFormData({
                        ...editFormData,
                        lastName: e.target.value,
                      })
                    }
                    className={`w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-slate-800 border ${
                      formErrors.lastName
                        ? "border-rose-500"
                        : "border-slate-200 dark:border-slate-700"
                    } focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-slate-100`}
                  />
                  {formErrors.lastName && (
                    <p className="text-xs text-rose-500 mt-1">
                      {formErrors.lastName}
                    </p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Email Address <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={editFormData.email}
                    onChange={(e) =>
                      setEditFormData({
                        ...editFormData,
                        email: e.target.value,
                      })
                    }
                    className={`w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-slate-800 border ${
                      formErrors.email
                        ? "border-rose-500"
                        : "border-slate-200 dark:border-slate-700"
                    } focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-slate-100`}
                  />
                  {formErrors.email && (
                    <p className="text-xs text-rose-500 mt-1">
                      {formErrors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    value={editFormData.phoneNumber}
                    onChange={(e) =>
                      setEditFormData({
                        ...editFormData,
                        phoneNumber: e.target.value,
                      })
                    }
                    placeholder="e.g. +94 77 123 4567"
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Faculty / Specialty
                  </label>
                  <input
                    type="text"
                    value={editFormData.faculty}
                    onChange={(e) =>
                      setEditFormData({
                        ...editFormData,
                        faculty: e.target.value,
                      })
                    }
                    placeholder="e.g. Internal Medicine"
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Medical Reg No
                  </label>
                  <input
                    type="text"
                    value={editFormData.medRegNo}
                    onChange={(e) =>
                      setEditFormData({
                        ...editFormData,
                        medRegNo: e.target.value,
                      })
                    }
                    placeholder="e.g. SLMC-12345"
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Graduation Year
                  </label>
                  <input
                    type="number"
                    value={editFormData.gradYear}
                    onChange={(e) =>
                      setEditFormData({
                        ...editFormData,
                        gradYear: e.target.value
                          ? parseInt(e.target.value)
                          : "",
                      })
                    }
                    placeholder="e.g. 2026"
                    className={`w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-slate-800 border ${
                      formErrors.gradYear
                        ? "border-rose-500"
                        : "border-slate-200 dark:border-slate-700"
                    } focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-slate-100`}
                  />
                  {formErrors.gradYear && (
                    <p className="text-xs text-rose-500 mt-1">
                      {formErrors.gradYear}
                    </p>
                  )}
                </div>
              </div>

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100 dark:border-slate-800 mt-6">
                <button
                  type="button"
                  disabled={editLoading}
                  onClick={() => setIsEditOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={editLoading}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/25 transition-all disabled:opacity-50"
                >
                  {editLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reset Password Modal */}
      {isPasswordModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
                  <Key className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-slate-900 dark:text-white text-base">
                  Reset Password
                </h3>
              </div>
              <button
                onClick={() => setIsPasswordModalOpen(false)}
                disabled={passwordLoading}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={handlePasswordResetSubmit}
              className="p-6 space-y-4"
            >
              {passwordErrors.general && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs text-rose-600 dark:text-rose-400">
                  {passwordErrors.general}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Current Password <span className="text-rose-500">*</span>
                </label>
                <input
                  type="password"
                  required
                  value={passwordForm.currentPassword}
                  onChange={(e) =>
                    setPasswordForm({
                      ...passwordForm,
                      currentPassword: e.target.value,
                    })
                  }
                  placeholder="••••••••"
                  className={`w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-slate-800 border ${
                    passwordErrors.currentPassword
                      ? "border-rose-500"
                      : "border-slate-200 dark:border-slate-700"
                  } focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-slate-100`}
                />
                {passwordErrors.currentPassword && (
                  <p className="text-xs text-rose-500 mt-1">
                    {passwordErrors.currentPassword}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  New Password <span className="text-rose-500">*</span>
                </label>
                <input
                  type="password"
                  required
                  value={passwordForm.newPassword}
                  onChange={(e) =>
                    setPasswordForm({
                      ...passwordForm,
                      newPassword: e.target.value,
                    })
                  }
                  placeholder="At least 8 characters"
                  className={`w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-slate-800 border ${
                    passwordErrors.newPassword
                      ? "border-rose-500"
                      : "border-slate-200 dark:border-slate-700"
                  } focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-slate-100`}
                />
                {passwordForm.newPassword && (
                  <div className="mt-2 space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500">Strength:</span>
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        {passStrength.label}
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${passStrength.color}`}
                        style={{ width: `${passStrength.score}%` }}
                      />
                    </div>
                  </div>
                )}
                {passwordErrors.newPassword && (
                  <p className="text-xs text-rose-500 mt-1">
                    {passwordErrors.newPassword}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Confirm New Password <span className="text-rose-500">*</span>
                </label>
                <input
                  type="password"
                  required
                  value={passwordForm.confirmPassword}
                  onChange={(e) =>
                    setPasswordForm({
                      ...passwordForm,
                      confirmPassword: e.target.value,
                    })
                  }
                  placeholder="••••••••"
                  className={`w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-slate-800 border ${
                    passwordErrors.confirmPassword
                      ? "border-rose-500"
                      : "border-slate-200 dark:border-slate-700"
                  } focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-slate-100`}
                />
                {passwordErrors.confirmPassword && (
                  <p className="text-xs text-rose-500 mt-1">
                    {passwordErrors.confirmPassword}
                  </p>
                )}
              </div>

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100 dark:border-slate-800 mt-6">
                <button
                  type="button"
                  disabled={passwordLoading}
                  onClick={() => setIsPasswordModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={passwordLoading}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/25 transition-all disabled:opacity-50"
                >
                  {passwordLoading && (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  )}
                  Update Password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
