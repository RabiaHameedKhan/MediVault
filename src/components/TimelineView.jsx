"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowDownUp, Download, Eye, Plus } from "lucide-react";
import { DOCUMENT_CATEGORIES } from "@/lib/constants";
import {
  formatDocumentDate,
  formatFileSize,
  formatMonthYear,
} from "@/lib/formatters";
import { CategoryBadge } from "./CategoryBadge";
import { PdfPreviewDialog } from "./PdfPreviewDialog";

export function TimelineView({ initialDocuments }) {
  const [category, setCategory] = useState("All");
  const [order, setOrder] = useState("newest");
  const [previewDoc, setPreviewDoc] = useState(null);

  const groupedTimeline = useMemo(() => {
    const filtered = (initialDocuments || []).filter((doc) =>
      category === "All" ? true : doc.category === category
    );

    const sorted = [...filtered].sort((a, b) => {
      const diff = new Date(a.documentDate) - new Date(b.documentDate);
      return order === "newest" ? -diff : diff;
    });

    const groups = [];
    for (const doc of sorted) {
      const label = formatMonthYear(doc.documentDate);
      const last = groups[groups.length - 1];
      if (!last || last.label !== label) {
        groups.push({ label, items: [doc] });
      } else {
        last.items.push(doc);
      }
    }
    return groups;
  }, [initialDocuments, category, order]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl">
            Medical History Timeline
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Your clinical visits, lab reports, and immunizations in date order.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() =>
              setOrder((prev) => (prev === "newest" ? "oldest" : "newest"))
            }
            className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 text-sm font-medium text-neutral-800 hover:bg-neutral-50"
          >
            <ArrowDownUp className="h-4 w-4 text-[#C81E1E]" aria-hidden="true" />
            <span>{order === "newest" ? "Newest first" : "Oldest first"}</span>
          </button>

          <Link
            href="/upload"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#C81E1E] px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-[#991B1B]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Upload PDF</span>
          </Link>
        </div>
      </div>

      {/* Category Filter Bar */}
      <div
        className="flex flex-wrap items-center gap-2 rounded-2xl border border-neutral-200 bg-white p-4"
        role="group"
        aria-label="Filter timeline by category"
      >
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

      {groupedTimeline.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-neutral-200 bg-white px-6 py-14 text-center">
          <div className="w-52 overflow-hidden rounded-xl border border-neutral-200">
            <Image
              src="/images/records-vault.jpg"
              alt="Medical history timeline empty state"
              width={480}
              height={360}
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
          <h2 className="mt-5 text-base font-semibold text-neutral-900">
            No timeline events found
          </h2>
          <p className="mt-1 max-w-sm text-sm text-neutral-500">
            {category === "All"
              ? "Upload a medical PDF to start building your chronological health history."
              : `No records recorded under ${category}.`}
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {groupedTimeline.map((group) => (
            <section key={group.label} aria-label={group.label}>
              <div className="mb-4 flex items-center gap-3">
                <span className="rounded-lg border border-red-200 bg-red-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#C81E1E]">
                  {group.label}
                </span>
                <div className="h-px flex-1 bg-neutral-200" aria-hidden="true" />
              </div>

              <ol className="relative ml-3 border-l-2 border-red-200 pl-6 space-y-4">
                {group.items.map((doc) => (
                  <li key={doc.id} className="relative">
                    <span
                      className="absolute -left-[31px] top-5 h-3 w-3 rounded-full border-2 border-white bg-[#C81E1E] ring-2 ring-red-200"
                      aria-hidden="true"
                    />

                    <div className="rounded-2xl border border-neutral-200 bg-white p-5 transition-colors hover:border-neutral-300">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-semibold text-[#C81E1E]">
                              {formatDocumentDate(doc.documentDate)}
                            </span>
                            <CategoryBadge category={doc.category} />
                          </div>

                          <h3 className="mt-2 text-base font-semibold text-neutral-900">
                            {doc.title}
                          </h3>

                          {doc.notes ? (
                            <p className="mt-1.5 text-sm leading-relaxed text-neutral-600">
                              {doc.notes}
                            </p>
                          ) : null}

                          <p className="mt-2 font-mono text-xs text-neutral-400">
                            {doc.originalName} &middot;{" "}
                            {formatFileSize(doc.fileSizeBytes)}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => setPreviewDoc(doc)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-800 hover:bg-neutral-50"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>View PDF</span>
                          </button>
                          <a
                            href={`/api/documents/${doc.id}/file?download=1`}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-800 hover:bg-neutral-50"
                            aria-label={`Download ${doc.title}`}
                          >
                            <Download className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>
      )}

      <PdfPreviewDialog
        documentRecord={previewDoc}
        onClose={() => setPreviewDoc(null)}
      />
    </div>
  );
}
