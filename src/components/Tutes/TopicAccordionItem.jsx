import React from "react";
import {
  FileText,
  Video,
  ExternalLink,
  Plus,
  BookOpen,
  Stethoscope,
  Eye,
  Trash2,
  ChevronDown,
  ChevronRight,
  Edit2,
} from "lucide-react";

const getTypeBadge = (type) => {
  switch (type) {
    case "PDF Document":
      return {
        icon: FileText,
        bg: "bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/20",
      };
    case "Video Lecture":
      return {
        icon: Video,
        bg: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20",
      };
    case "Slide Deck":
      return {
        icon: BookOpen,
        bg: "bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border-indigo-500/20",
      };
    case "Clinical Case":
      return {
        icon: Stethoscope,
        bg: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20",
      };
    default:
      return {
        icon: ExternalLink,
        bg: "bg-cyan-500/10 text-cyan-700 dark:text-cyan-400 border-cyan-500/20",
      };
  }
};

export default function TopicAccordionItem({
  topic,
  isExpanded,
  toggleTopicExpand,
  handleOpenAddTuteForTopic,
  handleOpenEditTopic,
  handleDeleteTopic,
  handleDeleteTute,
  setPreviewTute,
}) {
  return (
    <div className="glass-panel rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden transition-all shadow-sm">
      {/* Topic Table Header Row */}
      <div
        onClick={() => toggleTopicExpand(topic.name)}
        className="px-5 py-3.5 bg-slate-50/80 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between cursor-pointer hover:bg-slate-100/80 dark:hover:bg-slate-900 transition"
      >
        <div className="flex items-center gap-3">
          <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
            {isExpanded ? (
              <ChevronDown className="w-4 h-4" />
            ) : (
              <ChevronRight className="w-4 h-4" />
            )}
          </div>
          <span className="font-bold text-slate-900 dark:text-white text-sm">
            {topic.name}
          </span>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
            {topic.tutes.length} {topic.tutes.length === 1 ? "Tute" : "Tutes"}
          </span>
        </div>

        {/* Topic Action Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={(e) => handleOpenAddTuteForTopic(e, topic.tuteTopicId)}
            className="px-2.5 py-1 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-400 text-xs font-semibold flex items-center gap-1 border border-amber-500/20 transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Tute</span>
          </button>
          <button
            type="button"
            onClick={(e) => handleOpenEditTopic(e, topic)}
            className="p-1.5 rounded-lg bg-slate-200/60 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition"
            title="Edit Topic Name"
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={(e) => handleDeleteTopic(e, topic.tuteTopicId, topic.name)}
            className="p-1.5 rounded-lg bg-slate-200/60 dark:bg-slate-800 hover:bg-rose-100 dark:hover:bg-rose-900/40 text-slate-500 dark:text-slate-400 hover:text-rose-600 transition"
            title="Delete Topic"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Nested Tutes Table */}
      {isExpanded && (
        <div className="p-0 overflow-x-auto">
          {topic.filteredTutes.length > 0 ? (
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800/80 text-slate-400 dark:text-slate-500 font-semibold bg-white/40 dark:bg-slate-950/20">
                  <th className="py-2.5 px-5">Tute Name</th>
                  <th className="py-2.5 px-4">Type</th>
                  <th className="py-2.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800/60">
                {topic.filteredTutes.map((tute) => {
                  const typeBadge = getTypeBadge(tute.type);
                  const Icon = typeBadge.icon;

                  return (
                    <tr
                      key={tute.tuteId}
                      className="hover:bg-slate-50/60 dark:hover:bg-slate-900/40 transition group"
                    >
                      <td className="py-3 px-5 font-medium text-slate-900 dark:text-slate-100 flex items-center gap-2.5">
                        <span className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                          <FileText className="w-3.5 h-3.5 text-amber-500" />
                        </span>
                        {tute.name}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-semibold border ${typeBadge.bg}`}
                        >
                          <Icon className="w-3 h-3" />
                          {tute.type}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setPreviewTute(tute)}
                            className="px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-600/15 hover:bg-amber-100 dark:hover:bg-amber-600/30 text-amber-700 dark:text-amber-300 font-semibold flex items-center gap-1 transition border border-amber-200 dark:border-amber-500/30"
                            title="Preview"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>View</span>
                          </button>
                          <a
                            href={tute.source}
                            target="_blank"
                            rel="noreferrer"
                            className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition"
                            title="Open Link"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                          <button
                            onClick={() =>
                              handleDeleteTute(topic.tuteTopicId, tute.tuteId)
                            }
                            className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-rose-100 dark:hover:bg-rose-900/40 text-slate-500 dark:text-slate-400 hover:text-rose-600 transition"
                            title="Delete Tute"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <div className="p-6 text-center text-slate-400 dark:text-slate-500 text-xs">
              No tutes listed under this topic.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
