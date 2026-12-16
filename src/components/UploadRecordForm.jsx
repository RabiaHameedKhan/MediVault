"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  FileText,
  Loader2,
  UploadCloud,
  X,
} from "lucide-react";
import {
  DOCUMENT_CATEGORIES,
  MAX_UPLOAD_SIZE_BYTES,
  MAX_UPLOAD_SIZE_LABEL,
} from "@/lib/constants";
import { formatFileSize, toDateInputValue } from "@/lib/formatters";
import { useToast } from "./ToastProvider";

export function UploadRecordForm() {
  const router = useRouter();
  const { showToast } = useToast();
  const fileInputRef = useRef(null);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(DOCUMENT_CATEGORIES[0]);
  const [documentDate, setDocumentDate] = useState(() => toDateInputValue(new Date()));
  const [notes, setNotes] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [fileError, setFileError] = useState("");
  const [serverError, setServerError] = useState("");
  const [uploading, setUploading] = useState(false);

  function validateAndSelectFile(file) {
    setFileError("");
    setServerError("");
    if (!file) {
      setSelectedFile(null);
      return;
    }

    const isPdfExtension = file.name.toLowerCase().endsWith(".pdf");
    const isPdfMime = !file.type || file.type === "application/pdf";

    if (!isPdfExtension || !isPdfMime) {
      setSelectedFile(null);
      setFileError("Only PDF (.pdf) documents are supported.");
      return;
    }

    if (file.size <= 0) {
      setSelectedFile(null);
      setFileError("The selected PDF file appears to be empty.");
      return;
    }

    if (file.size > MAX_UPLOAD_SIZE_BYTES) {
      setSelectedFile(null);
      setFileError(
        `File is ${formatFileSize(file.size)}. Maximum allowed size is ${MAX_UPLOAD_SIZE_LABEL}.`
      );
      return;
    }

    setSelectedFile(file);
    if (!title.trim()) {
      const cleanName = file.name.replace(/\.pdf$/i, "").replace(/[_-]+/g, " ");
      setTitle(cleanName);
    }
  }

  function clearFile() {
    setSelectedFile(null);
    setFileError("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setServerError("");
    setFileError("");

    const form = event.currentTarget;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    if (!selectedFile) {
      setFileError("Please select a PDF file to upload.");
      fileInputRef.current?.focus();
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("title", title.trim());
      formData.append("category", category);
      formData.append("documentDate", documentDate);
      formData.append("notes", notes.trim());
      formData.append("file", selectedFile);

      const response = await fetch("/api/documents", {
        method: "POST",
        body: formData,
      });

      const payload = await response.json();
      if (!response.ok || !payload.ok) {
        setServerError(
          payload?.error?.message || "Upload failed. Please check your file and try again."
        );
        setUploading(false);
        return;
      }

      showToast({
        title: "Record uploaded",
        message: `"${payload.data.document.title}" has been added to your vault.`,
        variant: "success",
      });

      router.push("/records");
      router.refresh();
    } catch {
      setServerError("Network error during upload. Please try again.");
      setUploading(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <Link
          href="/records"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600 hover:text-neutral-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to records</span>
        </Link>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-neutral-900">
          Upload Medical Record
        </h1>
        <p className="mt-1 text-sm text-neutral-600">
          Attach a PDF document up to {MAX_UPLOAD_SIZE_LABEL} with its date and category.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs space-y-5"
      >
        {serverError ? (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-[#991B1B]"
          >
            {serverError}
          </div>
        ) : null}

        {/* PDF File Picker */}
        <div>
          <label
            htmlFor="pdf-file-input"
            className="block text-sm font-medium text-neutral-800"
          >
            PDF Document <span className="text-[#C81E1E]">*</span>
          </label>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              const file = e.dataTransfer.files?.[0];
              if (file) validateAndSelectFile(file);
            }}
            className={`mt-1.5 rounded-2xl border-2 border-dashed p-6 text-center transition-colors ${
              dragOver
                ? "border-[#C81E1E] bg-red-50/70"
                : fileError
                  ? "border-red-300 bg-red-50/40"
                  : selectedFile
                    ? "border-emerald-300 bg-emerald-50/30"
                    : "border-neutral-300 bg-[#FAFAFA] hover:border-neutral-400"
            }`}
          >
            <input
              ref={fileInputRef}
              id="pdf-file-input"
              name="file"
              type="file"
              accept="application/pdf,.pdf"
              onChange={(e) => validateAndSelectFile(e.target.files?.[0])}
              className="sr-only"
            />

            {selectedFile ? (
              <div className="flex items-center justify-between gap-3 text-left">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                    <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-neutral-900">
                      {selectedFile.name}
                    </p>
                    <p className="font-mono text-xs text-neutral-500">
                      {formatFileSize(selectedFile.size)} &middot; Valid PDF
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={clearFile}
                  aria-label="Remove selected file"
                  className="rounded-lg border border-neutral-200 bg-white p-1.5 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <div>
                <span className="mx-auto inline-flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-[#C81E1E]">
                  <UploadCloud className="h-5 w-5" aria-hidden="true" />
                </span>
                <p className="mt-3 text-sm font-medium text-neutral-800">
                  Drag and drop your PDF here, or{" "}
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="font-semibold text-[#C81E1E] underline-offset-2 hover:underline"
                  >
                    browse files
                  </button>
                </p>
                <p className="mt-1 text-xs text-neutral-500">
                  PDF format only &middot; Up to {MAX_UPLOAD_SIZE_LABEL}
                </p>
              </div>
            )}
          </div>

          {fileError ? (
            <p role="alert" className="mt-1.5 text-xs font-medium text-[#C81E1E]">
              {fileError}
            </p>
          ) : null}
        </div>

        {/* Title */}
        <div>
          <label
            htmlFor="record-title"
            className="block text-sm font-medium text-neutral-800"
          >
            Document Title <span className="text-[#C81E1E]">*</span>
          </label>
          <input
            id="record-title"
            name="title"
            type="text"
            required
            minLength={2}
            maxLength={150}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Annual Blood Panel Results"
            className="mv-input mt-1.5 block w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-[#C81E1E] focus:outline-none"
          />
        </div>

        {/* Category & Date */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="record-category"
              className="block text-sm font-medium text-neutral-800"
            >
              Category <span className="text-[#C81E1E]">*</span>
            </label>
            <select
              id="record-category"
              name="category"
              required
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mv-input mt-1.5 block w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-neutral-900 focus:border-[#C81E1E] focus:outline-none"
            >
              {DOCUMENT_CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="record-date"
              className="block text-sm font-medium text-neutral-800"
            >
              Document Date <span className="text-[#C81E1E]">*</span>
            </label>
            <input
              id="record-date"
              name="documentDate"
              type="date"
              required
              value={documentDate}
              onChange={(e) => setDocumentDate(e.target.value)}
              className="mv-input mt-1.5 block w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-neutral-900 focus:border-[#C81E1E] focus:outline-none"
            />
          </div>
        </div>

        {/* Optional Notes */}
        <div>
          <label
            htmlFor="record-notes"
            className="block text-sm font-medium text-neutral-800"
          >
            Short Note <span className="font-normal text-neutral-400">(optional)</span>
          </label>
          <textarea
            id="record-notes"
            name="notes"
            rows={3}
            maxLength={500}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Clinic name, doctor, or key takeaway..."
            className="mv-input mt-1.5 block w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-[#C81E1E] focus:outline-none"
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-2 border-t border-neutral-100">
          <Link
            href="/records"
            className="rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={uploading}
            className="inline-flex items-center gap-2 rounded-xl bg-[#C81E1E] px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-[#991B1B] disabled:opacity-60"
          >
            {uploading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Uploading PDF...</span>
              </>
            ) : (
              <>
                <FileText className="h-4 w-4" aria-hidden="true" />
                <span>Save to Vault</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
