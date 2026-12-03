import React from "react";
import { Link } from "react-router-dom";
import {
  Users,
  BookOpen,
  ClipboardCheck,
  FileText,
  TrendingUp,
  Clock,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Stethoscope,
  ArrowRight,
  Sparkles,
  Award,
  ChevronRight,
  Building2,
} from "lucide-react";

import { useAuth } from "../context/AuthContext.jsx";

export default function Dashboard() {
  const { user } = useAuth();

  const displayName = user
    ? `${user.firstName || ""} ${user.lastName || ""}`.trim() ||
      user.email ||
      "Faculty Member"
    : "Faculty Member";

  const userEmail = user?.email || "faculty@erpm-med.edu";

  const userInitials = user
    ? (user.firstName && user.lastName
        ? `${user.firstName[0]}${user.lastName[0]}`
        : user.email?.slice(0, 2) || "MD"
      ).toUpperCase()
    : "MD";

  const statCards = [
    {
      title: "Total Students",
      value: "482",
      subtext: "+14 registered this month",
      trend: "+3.2%",
      icon: Users,
      gradient: "from-blue-500/20 to-indigo-500/10",
      border: "border-blue-500/20 dark:border-blue-500/30",
      iconColor: "text-blue-600 dark:text-blue-400",
      link: "/students",
    },
    {
      title: "Active Courses",
      value: "18",
      subtext: "6 Pre-Clinical • 12 Clinical Rotations",
      trend: "All on track",
      icon: BookOpen,
      gradient: "from-purple-500/20 to-pink-500/10",
      border: "border-purple-500/20 dark:border-purple-500/30",
      iconColor: "text-purple-600 dark:text-purple-400",
      link: "/course",
    },
    {
      title: "Student Tutes & Resources",
      value: "156",
      subtext: "24 Topics • 42 Clinical Case Studies",
      trend: "+8 new this week",
      icon: FileText,
      gradient: "from-amber-500/20 to-orange-500/10",
      border: "border-amber-500/20 dark:border-amber-500/30",
      iconColor: "text-amber-600 dark:text-amber-400",
      link: "/student-tutes",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl glass-panel border border-slate-200 dark:border-slate-800 p-6 sm:p-8 bg-gradient-to-r from-indigo-50/80 via-purple-50/40 to-slate-50 dark:from-slate-900 dark:via-indigo-950/40 dark:to-slate-900">
        <div className="absolute right-0 top-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Welcome,{" "}
              <span className="text-indigo-600 dark:text-indigo-400">
                {displayName}
              </span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/attendance"
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs sm:text-sm font-semibold shadow-lg shadow-indigo-600/30 flex items-center gap-2 transition"
            >
              <ClipboardCheck className="w-4 h-4" />
              Mark Attendance
            </Link>
            <Link
              to="/students"
              className="px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-semibold flex items-center gap-2 transition shadow-sm"
            >
              <Users className="w-4 h-4" />
              Enroll Student
            </Link>
          </div>
        </div>
      </div>

      {/* Top 4 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <Link
              key={idx}
              to={card.link}
              className={`p-5 rounded-2xl glass-card border ${card.border} transition-all duration-300 hover:-translate-y-1 hover:shadow-xl flex flex-col justify-between group`}
            >
              <div className="flex items-start justify-between">
                <div
                  className={`p-3 rounded-xl bg-gradient-to-tr ${card.gradient} border border-slate-200 dark:border-slate-800 flex items-center justify-center`}
                >
                  <Icon className={`w-6 h-6 ${card.iconColor}`} />
                </div>
              </div>

              <div className="mt-4">
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                  {card.title}
                </div>
                <div className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                  {card.value}
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
