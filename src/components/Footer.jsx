import React from "react";
import { ShieldCheck, Server, Database } from "lucide-react";

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 dark:border-slate-900/90 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md py-6 px-4 sm:px-8 text-xs text-slate-500 transition-colors">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Left: Branding & System Info */}
        <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4 text-center sm:text-left">
          <div className="flex items-center gap-2 text-slate-800 dark:text-slate-300 font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 dark:bg-emerald-400"></span>
            <span>ERPM Medicine</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400">
              v1.0.0
            </span>
          </div>
        </div>

        {/* Right: Copyright and Navigation Links */}
        <div className="flex items-center gap-4 text-slate-500 dark:text-slate-400">
          <span>&copy; {CURRENT_YEAR} ERPM Medicine</span>
        </div>
      </div>
    </footer>
  );
}
