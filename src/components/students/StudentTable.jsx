import React from "react";
import {
  Mail,
  ShieldCheck,
  Eye,
  Edit3,
  Trash2,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Loader2,
  AlertCircle,
} from "lucide-react";

/**
 * Student Directory Table with sorting, action buttons, and loading/empty states
 */
export default function StudentTable({
  students = [],
  loading = false,
  error = null,
  sortBy = null,
  sortDirection = "asc",
  onSort,
  onView,
  onEdit,
  onDelete,
  onRetry,
}) {
  return (
    <div className="glass-panel rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
      {/* Error Banner inside Table */}
      {error && (
        <div className="p-3.5 bg-rose-50 dark:bg-rose-950/40 border-b border-rose-200 dark:border-rose-900 text-xs text-rose-600 dark:text-rose-400 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
          {onRetry && (
            <button
              onClick={onRetry}
              className="font-semibold underline hover:text-rose-700 dark:hover:text-rose-300 ml-3"
            >
              Retry
            </button>
          )}
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-100/90 dark:bg-slate-900/90 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 font-semibold uppercase text-[10px] tracking-wider">
            <tr>
              {/* Sortable Name Column */}
              <th
                onClick={() => onSort("firstname")}
                className="px-5 py-3.5 cursor-pointer hover:text-indigo-600 dark:hover:text-indigo-400 select-none transition"
              >
                <div className="flex items-center gap-1.5">
                  <span>Name</span>
                  {sortBy === "firstname" ? (
                    sortDirection === "asc" ? (
                      <ArrowUp className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                    ) : (
                      <ArrowDown className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                    )
                  ) : (
                    <ArrowUpDown className="w-3 h-3 opacity-40" />
                  )}
                </div>
              </th>

              {/* Sortable Student ID Column */}
              <th
                onClick={() => onSort("studentid")}
                className="px-4 py-3.5 cursor-pointer hover:text-indigo-600 dark:hover:text-indigo-400 select-none transition"
              >
                <div className="flex items-center gap-1.5">
                  <span>Student ID</span>
                  {sortBy === "studentid" ? (
                    sortDirection === "asc" ? (
                      <ArrowUp className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                    ) : (
                      <ArrowDown className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                    )
                  ) : (
                    <ArrowUpDown className="w-3 h-3 opacity-40" />
                  )}
                </div>
              </th>

              <th className="px-4 py-3.5">SLMC Med Reg</th>
              <th className="px-4 py-3.5">Faculty</th>
              <th className="px-4 py-3.5">Grad Year</th>
              <th className="px-4 py-3.5">Phone</th>
              {/* <th className="px-4 py-3.5">Status</th> */}
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800/60">
            {loading ? (
              <tr>
                <td
                  colSpan={8}
                  className="px-5 py-12 text-center text-slate-500"
                >
                  <div className="flex flex-col items-center justify-center gap-2">
                    <Loader2 className="w-6 h-6 animate-spin text-indigo-600 dark:text-indigo-400" />
                    <span>Loading medical students...</span>
                  </div>
                </td>
              </tr>
            ) : students.length === 0 ? (
              <tr>
                <td
                  colSpan={8}
                  className="px-5 py-12 text-center text-slate-500"
                >
                  No medical students found matching your criteria.
                </td>
              </tr>
            ) : (
              students.map((s) => {
                const initialFirst = s.firstName ? s.firstName[0] : "";
                const initialLast = s.lastName ? s.lastName[0] : "";
                const isInactive = s.status?.toLowerCase() === "inactive";

                return (
                  <tr
                    key={s.userId}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-900/50 transition-colors"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-600 to-purple-600 text-white font-bold flex items-center justify-center text-xs shadow-md shadow-indigo-500/20 shrink-0">
                          {initialFirst}
                          {initialLast}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900 dark:text-slate-200 truncate">
                            {s.firstName} {s.lastName}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1 truncate">
                            <Mail className="w-3 h-3 shrink-0 text-slate-400 dark:text-slate-500" />
                            <span className="truncate">{s.email}</span>
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3.5 font-mono font-medium text-slate-700 dark:text-slate-300">
                      {s.studentId || "—"}
                    </td>

                    <td className="px-4 py-3.5">
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] px-2 py-0.5 rounded bg-indigo-500/10 border border-indigo-500/20 text-indigo-700 dark:text-indigo-300">
                        {s.medRegNo || "—"}
                      </span>
                    </td>

                    <td className="px-4 py-3.5 text-slate-700 dark:text-slate-300">
                      {s.faculty || "—"}
                    </td>

                    <td className="px-4 py-3.5 text-slate-700 dark:text-slate-300">
                      {s.gradYear ? (
                        <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px]">
                          {s.gradYear}
                        </span>
                      ) : (
                        "—"
                      )}
                    </td>

                    <td className="px-4 py-3.5 text-slate-600 dark:text-slate-400">
                      {s.phoneNumber || "—"}
                    </td>

                    {/* <td className="px-4 py-3.5">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                          !isInactive
                            ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20"
                            : "bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20"
                        }`}
                      >
                        {s.status || "Active"}
                      </span>
                    </td> */}

                    <td className="px-5 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => onView(s)}
                          className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition"
                          title="View Dossier"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onEdit(s)}
                          className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-indigo-100 dark:hover:bg-indigo-950/50 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition"
                          title="Edit Student"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onDelete(s)}
                          className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-rose-100 dark:hover:bg-rose-900/40 text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-300 transition"
                          title="Delete Student"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
