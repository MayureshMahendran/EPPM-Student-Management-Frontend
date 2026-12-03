import React, { createContext, useContext, useState, useCallback, useRef } from "react";
import { AlertTriangle, AlertCircle, Info, HelpCircle, X } from "lucide-react";

const ConfirmContext = createContext(null);

export function ConfirmProvider({ children }) {
  const [dialogState, setDialogState] = useState(null);
  const resolveRef = useRef(null);

  /**
   * Show confirmation modal.
   * Can be used as simple yes/no:
   *   const ok = await confirm({ title, message, confirmText, cancelText, type: "danger" });
   * Or with multiple custom action buttons:
   *   const action = await confirm({ title, message, actions: [{ label: 'Option 1', value: 'opt1' }] });
   */
  const confirm = useCallback((options) => {
    return new Promise((resolve) => {
      resolveRef.current = resolve;
      setDialogState({
        title: options.title || "Confirmation",
        message: options.message || "Are you sure you want to proceed?",
        confirmText: options.confirmText || "Confirm",
        cancelText: options.cancelText || "Cancel",
        type: options.type || "danger", // 'danger' | 'warning' | 'info' | 'primary'
        actions: options.actions || null,
      });
    });
  }, []);

  const handleClose = (result) => {
    if (resolveRef.current) {
      resolveRef.current(result);
      resolveRef.current = null;
    }
    setDialogState(null);
  };

  return (
    <ConfirmContext.Provider value={{ confirm }}>
      {children}

      {dialogState && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-2xl glass-panel border border-slate-200 dark:border-slate-800 p-6 shadow-2xl relative animate-in fade-in zoom-in-95 bg-white dark:bg-slate-950 text-xs">
            {/* Header */}
            <div className="flex items-start justify-between gap-3 mb-4">
              <div className="flex items-center gap-3">
                <div
                  className={`p-2.5 rounded-xl shrink-0 ${
                    dialogState.type === "danger"
                      ? "bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400"
                      : dialogState.type === "warning"
                      ? "bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400"
                      : "bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400"
                  }`}
                >
                  {dialogState.type === "danger" ? (
                    <AlertCircle className="w-5 h-5" />
                  ) : dialogState.type === "warning" ? (
                    <AlertTriangle className="w-5 h-5" />
                  ) : (
                    <HelpCircle className="w-5 h-5" />
                  )}
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {dialogState.title}
                  </h3>
                </div>
              </div>

              <button
                onClick={() => handleClose(dialogState.actions ? null : false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Message Body */}
            <div className="text-slate-600 dark:text-slate-300 text-xs leading-relaxed mb-6">
              {typeof dialogState.message === "string" ? (
                <p>{dialogState.message}</p>
              ) : (
                dialogState.message
              )}
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => handleClose(dialogState.actions ? null : false)}
                className="w-full sm:w-auto px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 font-semibold transition"
              >
                {dialogState.cancelText}
              </button>

              {dialogState.actions ? (
                dialogState.actions.map((act) => {
                  const btnColor = {
                    danger: "bg-rose-600 hover:bg-rose-500 text-white shadow-rose-600/20",
                    warning: "bg-amber-600 hover:bg-amber-500 text-white shadow-amber-600/20",
                    primary: "bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/20",
                  }[act.variant || "primary"];

                  return (
                    <button
                      key={act.value}
                      type="button"
                      onClick={() => handleClose(act.value)}
                      className={`w-full sm:w-auto px-4 py-2 rounded-xl font-semibold shadow-md transition ${btnColor}`}
                    >
                      {act.label}
                    </button>
                  );
                })
              ) : (
                <button
                  type="button"
                  onClick={() => handleClose(true)}
                  className={`w-full sm:w-auto px-4 py-2 rounded-xl text-white font-semibold shadow-md transition ${
                    dialogState.type === "danger"
                      ? "bg-rose-600 hover:bg-rose-500 shadow-rose-600/20"
                      : dialogState.type === "warning"
                      ? "bg-amber-600 hover:bg-amber-500 shadow-amber-600/20"
                      : "bg-indigo-600 hover:bg-indigo-500 shadow-indigo-600/20"
                  }`}
                >
                  {dialogState.confirmText}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  );
}

export function useConfirm() {
  const context = useContext(ConfirmContext);
  if (!context) {
    throw new Error("useConfirm must be used within a ConfirmProvider");
  }
  return context.confirm;
}

export default ConfirmContext;
