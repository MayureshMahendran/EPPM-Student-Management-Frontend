import React, { useState, useEffect } from "react";
import { FileText, Edit2, X } from "lucide-react";

export default function TuteForm({
  isOpen,
  onClose,
  onSubmit,
  topics = [],
  initialData = null, // Pass item to edit; null for creating new tute
  defaultTopicId = "",
}) {
  const isEditing = Boolean(initialData?.tuteId);

  const [formData, setFormData] = useState({
    tuteTopicId: "",
    name: "",
    type: "PDF Document",
    source: "",
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        tuteTopicId: initialData.tuteTopicId || defaultTopicId || "",
        name: initialData.name || "",
        type: initialData.type || "PDF Document",
        source: initialData.source || "",
      });
    } else {
      setFormData({
        tuteTopicId: defaultTopicId || topics[0]?.tuteTopicId || "",
        name: "",
        type: "PDF Document",
        source: "",
      });
    }
  }, [initialData, defaultTopicId, isOpen, topics]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.tuteTopicId) return;

    onSubmit({
      ...initialData,
      ...formData,
      name: formData.name.trim(),
      source: formData.source || "https://erpm-med.edu/resources/download",
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md">
      <div className="w-full max-w-lg rounded-2xl glass-panel border border-slate-200 dark:border-slate-800 p-6 shadow-2xl relative bg-white dark:bg-slate-950">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2">
            {isEditing ? (
              <Edit2 className="w-5 h-5 text-amber-500" />
            ) : (
              <FileText className="w-5 h-5 text-amber-500" />
            )}
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {isEditing ? "Edit Tute" : "Add New Tute"}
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
              Topic
            </label>
            <select
              required
              value={formData.tuteTopicId}
              onChange={(e) =>
                setFormData({ ...formData, tuteTopicId: e.target.value })
              }
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-200 focus:outline-none focus:border-amber-500"
            >
              <option value="">-- Select Topic --</option>
              {topics.map((t) => (
                <option key={t.tuteTopicId} value={t.tuteTopicId}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
              Tute Name
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-200 focus:outline-none focus:border-amber-500"
              placeholder="e.g. Clinical Examination Guide"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
                Resource Type
              </label>
              <select
                value={formData.type}
                onChange={(e) =>
                  setFormData({ ...formData, type: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-200 focus:outline-none focus:border-amber-500"
              >
                <option value="PDF Document">PDF Document</option>
                <option value="Video Lecture">Video Lecture</option>
                <option value="Slide Deck">Slide Deck</option>
                <option value="Clinical Case">Clinical Case</option>
                <option value="External Web Resource">
                  External Web Resource
                </option>
              </select>
            </div>

            <div>
              <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
                Source Link
              </label>
              <input
                type="text"
                value={formData.source}
                onChange={(e) =>
                  setFormData({ ...formData, source: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-200 focus:outline-none focus:border-amber-500"
                placeholder="https://..."
              />
            </div>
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
              {isEditing ? "Update Tute" : "Add Tute"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
