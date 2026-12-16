"use client";

import { useEffect, useRef, useState } from "react";
import { Download, ExternalLink, FileText, Loader2, X } from "lucide-react";
import { formatDocumentDate, formatFileSize } from "@/lib/formatters";
import { CategoryBadge } from "./CategoryBadge";

export function PdfPreviewDialog({ documentRecord, onClose }) {
  const dialogRef = useRef(null);
  const [loadedDocId, setLoadedDocId] = useState(null);
  const iframeLoading = Boolean(documentRecord && loadedDocId !== documentRecord.id);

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
      onClose?.();
    };

    // Light dismiss fallback when closedby="any" is unsupported
    let pressedOutside = false;
    const isOutside = (e) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };

    const handlePointerDown = (e) => {
      pressedOutside = isOutside(e);
    };
    const handlePointerUp = (e) => {
      if (pressedOutside && isOutside(e) && !("closedBy" in HTMLDialogElement.prototype)) {
        dialog.close();
      }
    };

    dialog.addEventListener("close", handleClose);
    dialog.addEventListener("pointerdown", handlePointerDown);
    dialog.addEventListener("pointerup", handlePointerUp);
    return () => {
      dialog.removeEventListener("close", handleClose);
      dialog.removeEventListener("pointerdown", handlePointerDown);
      dialog.removeEventListener("pointerup", handlePointerUp);
    };
  }, [onClose]);

  const inlineUrl = documentRecord ? `/api/documents/${documentRecord.id}/file` : "";
  const downloadUrl = documentRecord
    ? `/api/documents/${documentRecord.id}/file?download=1`
    : "";

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="pdf-preview-title"
      className="m-auto w-[min(94vw,64rem)] max-h-[90dvh] rounded-2xl border border-neutral-200 bg-white p-0 shadow-2xl open:flex open:flex-col"
    >
      {documentRecord ? (
        <>
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-neutral-200 px-5 py-4">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-red-50 text-[#C81E1E]">
                  <FileText className="h-4 w-4" aria-hidden="true" />
                </span>
                <h1
                  id="pdf-preview-title"
                  className="truncate text-base font-semibold text-neutral-900 sm:text-lg"
                >
                  {documentRecord.title}
                </h1>
                <CategoryBadge category={documentRecord.category} />
              </div>

              <p className="mt-1.5 font-mono text-xs text-neutral-500">
                {formatDocumentDate(documentRecord.documentDate)} &middot;{" "}
                {formatFileSize(documentRecord.fileSizeBytes)} &middot;{" "}
                {documentRecord.originalName}
              </p>

              {documentRecord.notes ? (
                <p className="mt-2 text-xs text-neutral-600">{documentRecord.notes}</p>
              ) : null}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <a
                href={inlineUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Open tab</span>
              </a>
              <a
                href={downloadUrl}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#C81E1E] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#991B1B]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Download</span>
              </a>
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                aria-label="Close document preview"
                className="rounded-lg border border-neutral-200 p-1.5 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="relative h-[70dvh] w-full bg-neutral-100">
            {iframeLoading ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-sm text-neutral-600">
                <Loader2 className="h-6 w-6 animate-spin text-[#C81E1E]" aria-hidden="true" />
                <span>Loading PDF document...</span>
              </div>
            ) : null}
            <iframe
              key={documentRecord.id}
              src={inlineUrl}
              title={`Preview of ${documentRecord.title}`}
              onLoad={() => setLoadedDocId(documentRecord.id)}
              className="h-full w-full border-0"
            />
          </div>
        </>
      ) : null}
    </dialog>
  );
}
