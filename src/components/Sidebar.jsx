import React, { useMemo } from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import {
  LayoutDashboard,
  ClipboardCheck,
  Users,
  BookOpen,
  FileText,
  HeartPulse,
  X,
  Layers,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";

export default function Sidebar({
  isOpen,
  onClose,
  isCollapsed,
  onToggleCollapse,
}) {
  const { user } = useAuth();

  // Check if current user has Admin role
  const isAdmin = useMemo(() => {
    const roles = user?.roles || user?.Roles || [];
    return roles.some(
      (r) => typeof r === "string" && r.toLowerCase() === "admin",
    );
  }, [user]);

  const navItems = useMemo(
    () =>
      [
        isAdmin && {
          name: "Dashboard",
          path: "/dashboard",
          icon: LayoutDashboard,
          badge: "",
          badgeColor:
            "bg-indigo-500/10 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300",
        },
        isAdmin && {
          name: "Attendance",
          path: "/attendance",
          icon: ClipboardCheck,
          badge: "",
          badgeColor:
            "bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-300",
        },
        isAdmin && {
          name: "Students",
          path: "/students",
          icon: Users,
          badge: "",
          badgeColor:
            "bg-blue-500/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-300",
        },
        isAdmin && {
          name: "Course",
          path: "/course",
          icon: BookOpen,
          badge: "",
          badgeColor:
            "bg-purple-500/10 dark:bg-purple-500/20 text-purple-600 dark:text-purple-300",
        },
        {
          name: "Student Tutes",
          path: "/student-tutes",
          icon: FileText,
          badge: "",
          badgeColor:
            "bg-amber-500/10 dark:bg-amber-500/20 text-amber-600 dark:text-amber-300",
        },
      ].filter(Boolean),
    [isAdmin],
  );

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-slate-950/60 dark:bg-slate-950/80 backdrop-blur-sm z-40 lg:hidden transition-opacity"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed lg:fixed top-0 left-0 z-50 h-screen overflow-y-auto flex flex-col bg-white/95 dark:bg-slate-950/95 lg:bg-white/85 dark:lg:bg-slate-950/70 backdrop-blur-xl border-r border-slate-200 dark:border-slate-800/80 transition-all duration-300 ease-in-out ${
          isCollapsed ? "lg:w-20" : "lg:w-64"
        } ${
          isOpen ? "translate-x-0 w-72" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 px-4 flex items-center justify-between border-b border-slate-200 dark:border-slate-800/80">
          <NavLink
            to="/dashboard"
            onClick={onClose}
            className="flex items-center gap-3 overflow-hidden"
          >
            <div className="h-10 w-10 min-w-10 rounded-xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 p-0.5 shadow-lg shadow-indigo-500/20 flex-shrink-0">
              <div className="h-full w-full bg-white dark:bg-slate-950 rounded-[10px] flex items-center justify-center">
                <HeartPulse className="w-5 h-5 text-indigo-500 dark:text-indigo-400 animate-pulse" />
              </div>
            </div>

            {(!isCollapsed || isOpen) && (
              <div className="flex flex-col">
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-base tracking-tight text-slate-900 dark:text-white">
                    ERPM Medicine
                  </span>
                </div>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                  Tution Portal
                </span>
              </div>
            )}
          </NavLink>

          {/* Mobile close button */}
          <button
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Items */}
        <div className="flex-1 py-4 px-3 space-y-1.5 overflow-y-auto overflow-x-hidden">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group ${
                    isActive
                      ? "bg-gradient-to-r from-indigo-600/90 to-purple-600/90 text-white shadow-lg shadow-indigo-600/25 font-semibold"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-900/80 border border-transparent hover:border-slate-200 dark:hover:border-slate-800"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={`w-5 h-5 flex-shrink-0 transition-transform group-hover:scale-110 ${
                        isActive
                          ? "text-white"
                          : "text-slate-500 dark:text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400"
                      }`}
                    />

                    {(!isCollapsed || isOpen) && (
                      <span className="flex-1 truncate">{item.name}</span>
                    )}

                    {(!isCollapsed || isOpen) && item.badge && (
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-bold ml-auto ${
                          isActive ? "bg-white/20 text-white" : item.badgeColor
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </div>

        {/* Collapse toggle button for Desktop */}
        <div className="hidden lg:flex items-center justify-between p-3 border-t border-slate-200 dark:border-slate-800/80">
          <button
            onClick={onToggleCollapse}
            className="w-full py-2 px-3 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 text-xs font-medium flex items-center justify-center gap-2 transition"
          >
            {isCollapsed ? (
              <>
                <PanelLeftOpen className="w-4 h-4" />
              </>
            ) : (
              <>
                <PanelLeftClose className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </aside>
    </>
  );
}
