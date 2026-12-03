import React from "react";
import { Search } from "lucide-react";

export default function TuteSearchBar({
  searchQuery,
  setSearchQuery,
  topicsCount,
  totalTutesCount,
}) {
  return (
    <div className="glass-panel p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center gap-3">
      <div className="relative flex-1">
        <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search topics or tutes..."
          className="w-full pl-9 pr-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:border-amber-500"
        />
      </div>
      <div className="text-xs text-slate-500 dark:text-slate-400 px-2 font-medium">
        {topicsCount} Topics • {totalTutesCount} Tutes
      </div>
    </div>
  );
}
