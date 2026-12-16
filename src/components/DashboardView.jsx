"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  Calendar,
  Clock,
  Download,
  Eye,
  FileText,
  FolderOpen,
  HardDrive,
  Plus,
} from "lucide-react";
import { formatDocumentDate, formatFileSize } from "@/lib/formatters";
import { CategoryBadge } from "./CategoryBadge";
import { PdfPreviewDialog } from "./PdfPreviewDialog";

export function DashboardView({ patient, summary }) {
  const [previewDoc, setPreviewDoc] = useState(null);

  const firstName = patient.fullName.split(/\s+/)[0] || patient.fullName;
  const maxCategoryCount = Math.max(
    1,
    ...(summary.categoryBreakdown || []).map((c) => c.count)
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl">
            Welcome back, {firstName}
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Here is a quick overview of your stored medical records.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/records"
            className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-sm font-medium text-neutral-800 hover:bg-neutral-50"
          >
            <span>All records</span>
          </Link>
          <Link
            href="/upload"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#C81E1E] px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-[#991B1B]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Upload PDF</span>
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <section aria-label="Vault statistics" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-neutral-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-neutral-500">
              Total Records
            </span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-[#C81E1E]">
              <FileText className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 font-mono text-2xl font-bold text-neutral-900">
            {summary.totalDocuments}
          </p>
          <p className="mt-1 text-xs text-neutral-500">PDF documents stored</p>
        </div>

        <div className="rounded-2xl border border-neutral-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-neutral-500">
              Categories
            </span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-[#C81E1E]">
              <FolderOpen className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 font-mono text-2xl font-bold text-neutral-900">
            {summary.categoriesCount}
          </p>
          <p className="mt-1 text-xs text-neutral-500">Active record types</p>
        </div>

        <div className="rounded-2xl border border-neutral-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-neutral-500">
              Latest Record
            </span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-[#C81E1E]">
              <Calendar className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 text-xl font-bold text-neutral-900">
            {summary.latestDocumentDate
              ? formatDocumentDate(summary.latestDocumentDate)
              : "No records"}
          </p>
          <p className="mt-1 text-xs text-neutral-500">Most recent document date</p>
        </div>

        <div className="rounded-2xl border border-neutral-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-neutral-500">
              Storage Used
            </span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-[#C81E1E]">
              <HardDrive className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 font-mono text-2xl font-bold text-neutral-900">
            {formatFileSize(summary.totalStorageBytes)}
          </p>
          <p className="mt-1 text-xs text-neutral-500">5 MB max per PDF</p>
        </div>
      </section>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Recent Uploads */}
        <section
          aria-labelledby="recent-uploads-heading"
          className="rounded-2xl border border-neutral-200 bg-white lg:col-span-7"
        >
          <div className="flex items-center justify-between border-b border-neutral-100 px-5 py-4">
            <h2
              id="recent-uploads-heading"
              className="text-base font-semibold text-neutral-900"
            >
              Recent Uploads
            </h2>
            <Link
              href="/records"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#C81E1E] hover:text-[#991B1B]"
            >
              <span>View all</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {summary.recentDocuments.length === 0 ? (
            <div className="flex flex-col items-center px-6 py-10 text-center">
              <div className="w-48 overflow-hidden rounded-xl border border-neutral-200">
                <Image
                  src="/images/records-vault.jpg"
                  alt="Empty medical records vault illustration"
                  width={480}
                  height={360}
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
              <h3 className="mt-4 text-sm font-semibold text-neutral-900">
                No medical records yet
              </h3>
              <p className="mt-1 max-w-xs text-xs text-neutral-500">
                Upload your first lab report, prescription, or clinical PDF to get
                started.
              </p>
              <Link
                href="/upload"
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#C81E1E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#991B1B]"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Upload first PDF</span>
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-neutral-100">
              {summary.recentDocuments.map((doc) => (
                <li
                  key={doc.id}
                  className="flex flex-col gap-3 px-5 py-4 transition-colors hover:bg-neutral-50/70 sm:flex-row sm:items-center sm:justify-between"
                >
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
                      {formatFileSize(doc.fileSizeBytes)}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setPreviewDoc(doc)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50"
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>View</span>
                    </button>
                    <a
                      href={`/api/documents/${doc.id}/file?download=1`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50"
                      aria-label={`Download ${doc.title}`}
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Category Breakdown + Quick Links */}
        <div className="space-y-6 lg:col-span-5">
          <section
            aria-labelledby="categories-breakdown-heading"
            className="rounded-2xl border border-neutral-200 bg-white p-5"
          >
            <h2
              id="categories-breakdown-heading"
              className="text-base font-semibold text-neutral-900"
            >
              Records by Category
            </h2>

            {summary.categoryBreakdown.length === 0 ? (
              <p className="mt-4 text-xs text-neutral-500">
                Categories will appear here once you upload your first PDF.
              </p>
            ) : (
              <ul className="mt-4 space-y-3.5">
                {summary.categoryBreakdown.map((item) => {
                  const pct = Math.round((item.count / maxCategoryCount) * 100);
                  return (
                    <li key={item.category}>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-neutral-800">
                          {item.category}
                        </span>
                        <span className="font-mono font-semibold text-neutral-600">
                          {item.count}
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-neutral-100">
                        <div
                          className="h-full rounded-full bg-[#C81E1E]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="rounded-2xl border border-red-200/80 bg-red-50/50 p-5">
            <div className="flex items-start gap-3">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#C81E1E] ring-1 ring-red-200">
                <Clock className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-sm font-semibold text-neutral-900">
                  Medical History Timeline
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-neutral-600">
                  Review your appointments, labs, and prescriptions in chronological
                  order.
                </p>
                <Link
                  href="/timeline"
                  className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#C81E1E] hover:text-[#991B1B]"
                >
                  <span>Open timeline</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </section>
        </div>
      </div>

      <PdfPreviewDialog
        documentRecord={previewDoc}
        onClose={() => setPreviewDoc(null)}
      />
    </div>
  );
}
