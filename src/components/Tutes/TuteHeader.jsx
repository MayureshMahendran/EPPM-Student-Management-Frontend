import React from "react";
import { FileText, FolderPlus, Plus } from "lucide-react";

export default function TuteHeader({ onOpenAddTopic, onOpenAddTute }) {
  return (
    <div className="glass-panel p-6 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <div className="flex items-center gap-2">
          <FileText className="w-6 h-6 text-amber-500 dark:text-amber-400" />
          <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
            Tute Topics & Tutes Directory
          </h2>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Manage learning topics and nested tute resources
        </p>
      </div>

      <div className="flex items-center gap-2.5 self-start sm:self-auto">
        <button
          onClick={onOpenAddTopic}
          className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition border border-slate-200 dark:border-slate-700"
        >
          <FolderPlus className="w-4 h-4 text-amber-500" />
          Add Topic
        </button>
        <button
          onClick={onOpenAddTute}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white text-xs font-semibold shadow-lg shadow-amber-600/30 flex items-center gap-1.5 transition"
        >
          <Plus className="w-4 h-4" />
          Add Tute
        </button>
      </div>
    </div>
  );
}
