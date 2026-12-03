import React, { useState, useEffect } from "react";
import { FolderPlus, Edit2, X } from "lucide-react";

export default function TuteTopicForm({
  isOpen,
  onClose,
  onSubmit,
  initialData = null, // If provided, mode = Edit. If null, mode = Add.
}) {
  const isEditing = Boolean(initialData?.tuteTopicId);
  const [topicName, setTopicName] = useState("");

  useEffect(() => {
    if (initialData) {
      setTopicName(initialData.name || "");
    } else {
      setTopicName("");
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!topicName.trim()) return;

    onSubmit({
      ...initialData,
      name: topicName.trim(),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md">
      <div className="w-full max-w-md rounded-2xl glass-panel border border-slate-200 dark:border-slate-800 p-6 shadow-2xl relative bg-white dark:bg-slate-950">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2">
            {isEditing ? (
              <Edit2 className="w-5 h-5 text-amber-500" />
            ) : (
              <FolderPlus className="w-5 h-5 text-amber-500" />
            )}
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {isEditing ? "Update Topic Name" : "Add New Tute Topic"}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="space-y-4 mt-4 text-xs">
          <div>
            <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
              Topic Name
            </label>
            <input
              type="text"
              required
              value={topicName}
              onChange={(e) => setTopicName(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-200 focus:outline-none focus:border-amber-500"
              placeholder="e.g. Cardiology, Pathology"
            />
          </div>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-semibold shadow-lg shadow-amber-600/30 transition"
            >
              {isEditing ? "Update Topic" : "Create Topic"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
