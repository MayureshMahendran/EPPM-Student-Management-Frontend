import React from "react";
import { X, ShieldCheck } from "lucide-react";

/**
 * Modal to view medical candidate dossier
 */
export default function StudentViewModal({ student, isOpen, onClose, onEdit }) {
  if (!isOpen || !student) return null;

  const initialFirst = student.firstName ? student.firstName[0] : "";
  const initialLast = student.lastName ? student.lastName[0] : "";
  const isInactive = student.status?.toLowerCase() === "inactive";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-lg rounded-2xl glass-panel border border-slate-200 dark:border-slate-800 p-6 shadow-2xl relative animate-in fade-in zoom-in-95 bg-white dark:bg-slate-950">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-500 text-white font-bold flex items-center justify-center text-sm shadow-md shrink-0">
              {initialFirst}
              {initialLast}
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {student.firstName} {student.lastName}
              </h3>
              <p className="text-xs text-indigo-600 dark:text-indigo-400 font-mono">
                ID: {student.studentId || "—"}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Details Grid */}
        <div className="space-y-4 my-4 text-xs">
          <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800">
            <div>
              <span className="text-slate-500 dark:text-slate-400 block text-[11px]">
                SLMC Registration
              </span>
              <span className="text-slate-900 dark:text-slate-200 font-mono font-semibold">
                {student.medRegNo || "—"}
              </span>
            </div>

            <div>
              <span className="text-slate-500 dark:text-slate-400 block text-[11px]">
                Account Status
              </span>
              <span
                className={`font-semibold ${
                  !isInactive
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-slate-500"
                }`}
              >
                {student.status || "Active"}
              </span>
            </div>

            <div>
              <span className="text-slate-500 dark:text-slate-400 block text-[11px]">
                Faculty / Specialty
              </span>
              <span className="text-slate-900 dark:text-slate-200 font-semibold">
                {student.faculty || "—"}
              </span>
            </div>

            <div>
              <span className="text-slate-500 dark:text-slate-400 block text-[11px]">
                Graduation Class
              </span>
              <span className="text-slate-900 dark:text-slate-200 font-semibold">
                {student.gradYear ? `Class of ${student.gradYear}` : "—"}
              </span>
            </div>

            <div>
              <span className="text-slate-500 dark:text-slate-400 block text-[11px]">
                Email Address
              </span>
              <span className="text-slate-900 dark:text-slate-200 font-semibold truncate block">
                {student.email || "—"}
              </span>
            </div>

            <div>
              <span className="text-slate-500 dark:text-slate-400 block text-[11px]">
                Phone Number
              </span>
              <span className="text-slate-900 dark:text-slate-200 font-semibold">
                {student.phoneNumber || "—"}
              </span>
            </div>
          </div>
        </div>

        {/* Modal Actions */}
        <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-2">
          {onEdit && (
            <button
              onClick={() => {
                onClose();
                onEdit(student);
              }}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-600/20 transition"
            >
              Edit
            </button>
          )}
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
