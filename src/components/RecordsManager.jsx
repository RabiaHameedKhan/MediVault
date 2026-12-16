"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  Download,
  Eye,
  FileText,
  Loader2,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { DOCUMENT_CATEGORIES, SORT_OPTIONS } from "@/lib/constants";
import { formatDocumentDate, formatFileSize } from "@/lib/formatters";
import { CategoryBadge } from "./CategoryBadge";
import { DeleteConfirmDialog } from "./DeleteConfirmDialog";
import { PdfPreviewDialog } from "./PdfPreviewDialog";
import { useToast } from "./ToastProvider";

export function RecordsManager({ initialDocuments }) {
  const { showToast } = useToast();

  const [documents, setDocuments] = useState(initialDocuments || []);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("newest");
  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState("");

  const [previewDoc, setPreviewDoc] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(
      async () => {
        setLoading(true);
        setFetchError("");
        try {
          const params = new URLSearchParams();
          if (search.trim()) params.set("search", search.trim());
          if (category !== "All") params.set("category", category);
          params.set("sort", sort);

          const res = await fetch(`/api/documents?${params.toString()}`, {
            signal: controller.signal,
          });
          const payload = await res.json();
          if (!res.ok || !payload.ok) {
            throw new Error(payload?.error?.message || "Could not load records.");
          }
          setDocuments(payload.data.documents);
        } catch (err) {
          if (err?.name !== "AbortError") {
            setFetchError(err?.message || "Failed to refresh medical records.");
          }
        } finally {
          setLoading(false);
        }
      },
      search ? 220 : 0
    );

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search, category, sort]);

  async function handleConfirmDelete(doc) {
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/documents/${doc.id}`, {
        method: "DELETE",
      });
      const payload = await res.json();
      if (!res.ok || !payload.ok) {
        throw new Error(payload?.error?.message || "Could not delete document.");
      }

      setDocuments((prev) => prev.filter((item) => item.id !== doc.id));
      if (previewDoc?.id === doc.id) {
        setPreviewDoc(null);
      }
      setDeleteTarget(null);

      showToast({
        title: "Record deleted",
        message: `"${doc.title}" has been permanently removed.`,
        variant: "success",
      });
    } catch (err) {
      showToast({
        title: "Delete failed",
        message: err?.message || "Please try again.",
        variant: "error",
      });
    } finally {
      setIsDeleting(false);
    }
  }

  function resetFilters() {
    setSearch("");
    setCategory("All");
    setSort("newest");
  }

  const hasActiveFilters = Boolean(search.trim()) || category !== "All";

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl">
            Medical Records
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Search, filter, preview, download, or manage your uploaded PDFs.
          </p>
        </div>

        <Link
          href="/upload"
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#C81E1E] px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-[#991B1B]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Upload PDF</span>
        </Link>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="rounded-2xl border border-neutral-200 bg-white p-4 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Search medical records"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title, filename, or note..."
              className="block w-full rounded-xl border border-neutral-300 bg-white py-2.5 pl-10 pr-9 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-[#C81E1E] focus:outline-none"
            />
            {search ? (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : null}
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="records-sort" className="sr-only">
              Sort records
            </label>
            <select
              id="records-sort"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 text-sm font-medium text-neutral-800 focus:border-[#C81E1E] focus:outline-none"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by category">
          {["All", ...DOCUMENT_CATEGORIES].map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={active}
                onClick={() => setCategory(cat)}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                  active
                    ? "border-[#C81E1E] bg-[#C81E1E] text-white"
                    : "border-neutral-200 bg-[#FAFAFA] text-neutral-700 hover:border-neutral-300 hover:bg-neutral-100"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Error State */}
      {fetchError ? (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-[#991B1B]"
        >
          {fetchError}
        </div>
      ) : null}

      {/* Records List */}
      <div className="rounded-2xl border border-neutral-200 bg-white overflow-hidden">
        <div className="flex items-center justify-between border-b border-neutral-100 px-5 py-3.5">
          <p className="text-xs font-medium text-neutral-500">
            Showing{" "}
            <span className="font-mono font-semibold text-neutral-900">
              {documents.length}
            </span>{" "}
            {documents.length === 1 ? "record" : "records"}
          </p>
          {loading ? (
            <span className="inline-flex items-center gap-1.5 text-xs text-neutral-500">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#C81E1E]" aria-hidden="true" />
              <span>Updating...</span>
            </span>
          ) : null}
        </div>

        {documents.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-14 text-center">
            <div className="w-52 overflow-hidden rounded-xl border border-neutral-200">
              <Image
                src="/images/records-vault.jpg"
                alt="Medical records vault illustration"
                width={480}
                height={360}
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
            <h2 className="mt-5 text-base font-semibold text-neutral-900">
              {hasActiveFilters ? "No matching records" : "Your vault is empty"}
            </h2>
            <p className="mt-1 max-w-sm text-sm text-neutral-500">
              {hasActiveFilters
                ? "Try clearing your search or picking a different category."
                : "Upload your first PDF medical record to keep everything organized here."}
            </p>
            <div className="mt-5">
              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="rounded-xl border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-800 hover:bg-neutral-50"
                >
                  Clear filters
                </button>
              ) : (
                <Link
                  href="/upload"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#C81E1E] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#991B1B]"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Upload PDF</span>
                </Link>
              )}
            </div>
          </div>
        ) : (
          <ul className="divide-y divide-neutral-100">
            {documents.map((doc) => (
              <li
                key={doc.id}
                className="flex flex-col gap-4 px-5 py-4 transition-colors hover:bg-neutral-50/70 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-3.5 min-w-0 flex-1">
                  <span
                    className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-[#C81E1E]"
                    aria-hidden="true"
                  >
                    <FileText className="h-5 w-5" />
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setPreviewDoc(doc)}
                        className="truncate text-left text-sm font-semibold text-neutral-900 hover:text-[#C81E1E]"
                      >
                        {doc.title}
                      </button>
                      <CategoryBadge category={doc.category} />
                    </div>

                    <p className="mt-1 font-mono text-xs text-neutral-500">
                      {formatDocumentDate(doc.documentDate)} &middot;{" "}
                      {formatFileSize(doc.fileSizeBytes)} &middot;{" "}
                      <span className="break-all">{doc.originalName}</span>
                    </p>

                    {doc.notes ? (
                      <p className="mt-1.5 line-clamp-1 text-xs text-neutral-600">
                        {doc.notes}
                      </p>
                    ) : null}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setPreviewDoc(doc)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-800 hover:bg-neutral-50"
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>View</span>
                  </button>
                  <a
                    href={`/api/documents/${doc.id}/file?download=1`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-800 hover:bg-neutral-50"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Download</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(doc)}
                    aria-label={`Delete ${doc.title}`}
                    className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-2.5 py-1.5 text-xs font-medium text-[#C81E1E] hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="hidden md:inline">Delete</span>
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <PdfPreviewDialog
        documentRecord={previewDoc}
        onClose={() => setPreviewDoc(null)}
      />

      <DeleteConfirmDialog
        documentRecord={deleteTarget}
        isDeleting={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          if (!isDeleting) setDeleteTarget(null);
        }}
      />
    </div>
  );
}
