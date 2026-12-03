import React from "react";
import { Users, CheckCircle } from "lucide-react";

export default function SelectedStudentsFloatingBar({
  selectedCount = 0,
  activeTab = "session",
  onOpenModal,
  onMarkSelectedPresent,
  onClearSelection,
}) {
  if (selectedCount === 0 || activeTab !== "session") {
    return null;
  }

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-slate-900/95 dark:bg-slate-800/95 border border-slate-700 text-white px-6 py-3.5 rounded-2xl shadow-2xl backdrop-blur-md flex items-center gap-4 animate-in slide-in-from-bottom-5">
      <div className="flex items-center gap-2 text-xs">
        <span className="w-6 h-6 rounded-full bg-indigo-600 font-bold flex items-center justify-center text-white">
          {selectedCount}
        </span>
        <span className="font-medium">Students Selected</span>
      </div>

      <div className="h-4 w-px bg-slate-700" />

      {/* Button to open Selected Students Popup Modal */}
      <button
        onClick={onOpenModal}
        className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md transition flex items-center gap-1.5"
      >
        <Users className="w-3.5 h-3.5" />
        <span>View</span>
      </button>

      <button
        onClick={onMarkSelectedPresent}
        className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-md transition flex items-center gap-1.5"
      >
        <CheckCircle className="w-3.5 h-3.5" />
        <span>Mark Present</span>
      </button>

      <button
        onClick={onClearSelection}
        className="text-xs text-slate-400 hover:text-white transition"
      >
        Clear
      </button>
    </div>
  );
}
