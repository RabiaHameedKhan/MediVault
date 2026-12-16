import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Clock, FileText, Lock, Search } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { authService } from "@/services/auth/authService";

export default async function HomePage() {
  const patient = await authService.getCurrentPatient();

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA] text-neutral-900">
      {/* Minimal Header */}
      <header className="border-b border-neutral-200 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <BrandLogo href="/" />

          <div className="flex items-center gap-3">
            {patient ? (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#C81E1E] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#991B1B]"
              >
                <span>Open Dashboard</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="rounded-lg px-3.5 py-2 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-100 hover:text-neutral-900"
                >
                  Sign in
                </Link>
                <Link
                  href="/register"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#C81E1E] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#991B1B]"
                >
                  <span>Create account</span>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Clean Editorial Hero */}
        <section className="border-b border-neutral-200 bg-white">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:py-20">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold text-[#C81E1E]">
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Private Patient Portal</span>
              </div>

              <h1 className="mt-5 text-3xl font-bold tracking-tight text-neutral-900 sm:text-5xl sm:leading-[1.12]">
                Your medical records, organized in one calm place.
              </h1>

              <p className="mt-5 max-w-lg text-base leading-relaxed text-neutral-600">
                Keep lab results, prescriptions, imaging reports, and visit
                summaries neatly filed as PDFs—searchable in seconds and ordered
                along a clear health timeline.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href={patient ? "/dashboard" : "/register"}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#C81E1E] px-5 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#991B1B]"
                >
                  <span>{patient ? "Go to Dashboard" : "Get Started"}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href={patient ? "/records" : "/login"}
                  className="inline-flex items-center gap-2 rounded-xl border border-neutral-300 bg-white px-5 py-3 text-sm font-semibold text-neutral-800 transition-colors hover:bg-neutral-50"
                >
                  <span>{patient ? "Browse Records" : "Sign in"}</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-100 shadow-sm">
                <Image
                  src="/images/hero-clinic.jpg"
                  alt="Minimal bright modern medical clinic reception in white and crimson"
                  width={1280}
                  height={720}
                  priority
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Simple 3-Pillar Overview */}
        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl border border-neutral-200 bg-white p-6">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-[#C81E1E]">
                <FileText className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="mt-4 text-base font-semibold text-neutral-900">
                Upload & View PDFs
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-neutral-600">
                Add records up to 5 MB with title, category, and date. Preview or
                download anytime.
              </p>
            </div>

            <div className="rounded-2xl border border-neutral-200 bg-white p-6">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-[#C81E1E]">
                <Search className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="mt-4 text-base font-semibold text-neutral-900">
                Quick Search & Filters
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-neutral-600">
                Find any report immediately by keyword or medical category without
                digging through folders.
              </p>
            </div>

            <div className="rounded-2xl border border-neutral-200 bg-white p-6">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-[#C81E1E]">
                <Clock className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="mt-4 text-base font-semibold text-neutral-900">
                Chronological Timeline
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-neutral-600">
                Review your appointments, labs, and immunizations in clean
                date-ordered sequence.
              </p>
            </div>
          </div>

          {/* Clean Visual Strip */}
          <div className="mt-10 grid items-center gap-8 rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-xl border border-neutral-200 bg-[#FAFAFA]">
                <Image
                  src="/images/records-vault.jpg"
                  alt="Organized medical record cards with crimson index tabs and shield icon"
                  width={960}
                  height={720}
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
            </div>
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#C81E1E]">
                Simple & Private
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-neutral-900">
                Every document belongs strictly to your account.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-neutral-600">
                Each upload is validated as a genuine PDF and protected by
                per-patient ownership checks on every view, download, and delete
                request.
              </p>
              <div className="mt-6">
                <Link
                  href={patient ? "/upload" : "/login"}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#C81E1E] hover:text-[#991B1B]"
                >
                  <span>
                    {patient ? "Upload your next record" : "Sign in to your vault"}
                  </span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-neutral-200 bg-white py-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-xs text-neutral-500 sm:flex-row sm:px-6">
          <span>MediVault &mdash; Personal Medical Records Management</span>
          <span>Local MVP &middot; Fictional Demo Data Only</span>
        </div>
      </footer>
    </div>
  );
}
