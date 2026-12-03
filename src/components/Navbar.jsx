import React, { useState } from "react";
import {
  Search,
  Bell,
  Menu,
  User,
  ChevronDown,
  Clock,
  Sun,
  Moon,
  LogOut,
} from "lucide-react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { useTheme } from "../context/ThemeContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export default function Navbar({ onToggleSidebar, isCollapsed }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { resolvedTheme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const handleSignOut = async () => {
    setShowProfileMenu(false);
    await logout();
    navigate("/login");
  };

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

  const userRole =
    Array.isArray(user?.roles) && user.roles.length > 0
      ? user.roles.join(", ")
      : typeof user?.roles === "string"
        ? user.roles
        : "Faculty / Consultant";

  // Derive readable title from pathname
  const getPageTitle = (path) => {
    switch (path) {
      case "/":
      case "/dashboard":
        return {
          title: "Dashboard",
        };
      case "/attendance":
        return {
          title: "Attendance",
        };
      case "/students":
        return {
          title: "Students",
        };
      case "/course":
        return {
          title: "Courses",
        };
      case "/student-tutes":
        return {
          title: "Student Tutes",
        };
      case "/profile":
        return {
          title: "Profile",
        };
      default:
        return { title: "" };
    }
  };

  const { title } = getPageTitle(location.pathname);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 bg-white/85 dark:bg-slate-950/80 backdrop-blur-md border-b border-slate-200/90 dark:border-slate-800/80 px-4 sm:px-6 py-3 transition-all duration-300 ${
        isCollapsed ? "lg:left-20" : "lg:left-64"
      }`}
    >
      <div className="flex items-center justify-between gap-4">
        {/* Left: Mobile hamburger & Page Heading */}
        <div className="flex items-center gap-3">
          <button
            onClick={onToggleSidebar}
            className="lg:hidden p-2 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/80 dark:hover:bg-slate-800/80 transition focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
            title="Toggle Sidebar"
            aria-label="Toggle Navigation"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight">
                {title}
              </h1>
            </div>
          </div>
        </div>

        {/* Center: Global Search Bar */}
        {/* <div className="hidden lg:flex items-center flex-1 max-w-md mx-4">
          <div className="relative w-full">
            <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search students, courses, tute topics, or sessions..."
              className="w-full pl-9 pr-12 py-2 rounded-xl bg-slate-100/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
            />
          </div>
        </div> */}

        {/* Right: Actions, Theme Toggle, Notifications & Profile */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Theme Toggle Button */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/80 dark:hover:bg-slate-800 transition focus:outline-none focus:ring-2 focus:ring-indigo-500/50 group"
            title={
              resolvedTheme === "dark"
                ? "Switch to Light Mode"
                : "Switch to Dark Mode"
            }
            aria-label="Toggle Dark / Light Mode"
          >
            {resolvedTheme === "dark" ? (
              <Sun className="w-5 h-5 text-amber-400 group-hover:rotate-45 transition-transform duration-300" />
            ) : (
              <Moon className="w-5 h-5 text-indigo-600 group-hover:-rotate-12 transition-transform duration-300" />
            )}
          </button>

          {/* Profile User Dropdown */}
          <div className="relative">
            <button
              onClick={() => {
                setShowProfileMenu(!showProfileMenu);
                setShowNotifications(false);
              }}
              className="flex items-center gap-2.5 p-1.5 sm:px-3 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-800/80 transition"
            >
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold text-xs sm:text-sm shadow-md shadow-indigo-500/20">
                {userInitials}
              </div>
              <div className="text-left hidden sm:block">
                <p className="text-xs font-semibold text-slate-900 dark:text-white leading-tight">
                  {displayName}
                </p>
                <p className="text-[10px] text-indigo-600 dark:text-indigo-400 leading-tight">
                  {userRole}
                </p>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 dark:text-slate-400 hidden sm:block" />
            </button>

            {showProfileMenu && (
              <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl shadow-slate-300/50 dark:shadow-black/80 z-50 overflow-hidden">
                <div className="p-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60">
                  <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                    {displayName}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {userEmail}
                  </p>
                  <span className="mt-1.5 inline-block px-2 py-0.5 rounded text-[10px] font-semibold bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 border border-indigo-500/20">
                    {userRole}
                  </span>
                </div>

                <div className="p-1.5 text-xs text-slate-700 dark:text-slate-300">
                  <Link
                    to="/profile"
                    className="w-full px-3 py-2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors flex items-center gap-2 text-left"
                  >
                    <User className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>View Profile</span>
                  </Link>
                </div>

                <div className="p-1.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40">
                  <button
                    onClick={handleSignOut}
                    className="w-full text-left px-3 py-2 rounded-lg text-rose-500 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition text-xs font-medium flex items-center gap-2"
                  >
                    <LogOut className="w-4 h-4 text-rose-500" />
                    Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
