"use client";

import { useEffect, useRef } from "react";
import { AlertTriangle, Loader2 } from "lucide-react";

export function DeleteConfirmDialog({
  documentRecord,
  isDeleting,
  onConfirm,
  onCancel,
}) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (documentRecord) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [documentRecord]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const handleClose = () => {
      dialog.returnValue = "";
      onCancel?.();
    };
    dialog.addEventListener("close", handleClose);
    return () => dialog.removeEventListener("close", handleClose);
  }, [onCancel]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="delete-confirm-title"
      className="m-auto w-[min(92vw,26rem)] rounded-2xl border border-neutral-200 bg-white p-6 shadow-2xl"
    >
      {documentRecord ? (
        <div>
          <div className="flex items-start gap-3.5">
            <span
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-50 text-[#C81E1E]"
              aria-hidden="true"
            >
              <AlertTriangle className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <h1
                id="delete-confirm-title"
                className="text-base font-semibold text-neutral-900"
              >
                Delete medical record?
              </h1>
              <p className="mt-1.5 text-sm text-neutral-600 leading-relaxed">
                This will permanently remove{" "}
                <span className="font-semibold text-neutral-900">
                  {documentRecord.title}
                </span>{" "}
                and its PDF file from your vault.
              </p>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-end gap-2.5">
            <button
              type="button"
              autoFocus
              disabled={isDeleting}
              onClick={() => dialogRef.current?.close()}
              className="rounded-lg border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={isDeleting}
              onClick={() => onConfirm?.(documentRecord)}
              className="inline-flex items-center gap-2 rounded-lg bg-[#C81E1E] px-4 py-2 text-sm font-semibold text-white hover:bg-[#991B1B] disabled:opacity-60"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Deleting...</span>
                </>
              ) : (
                <span>Delete record</span>
              )}
            </button>
          </div>
        </div>
      ) : null}
    </dialog>
  );
}
