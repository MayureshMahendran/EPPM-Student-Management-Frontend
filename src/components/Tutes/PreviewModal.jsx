import React from "react";
import { FileText, X } from "lucide-react";

export default function PreviewModal({ previewTute, onClose }) {
  if (!previewTute) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md">
      <div className="w-full max-w-md rounded-2xl glass-panel border border-slate-200 dark:border-slate-800 p-6 shadow-2xl relative bg-white dark:bg-slate-950">
        <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-900 text-amber-700 dark:text-amber-400 border border-amber-500/30">
                {previewTute.type}
              </span>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-1">
                {previewTute.name}
              </h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3.5 my-4 text-xs">
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400 block mb-1">
              Source Reference Link:
            </span>
            <a
              href={previewTute.source}
              target="_blank"
              rel="noreferrer"
              className="text-amber-600 dark:text-amber-400 font-medium hover:underline break-all"
            >
              {previewTute.source}
            </a>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 text-xs"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
