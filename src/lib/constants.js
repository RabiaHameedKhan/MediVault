export const MAX_UPLOAD_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_UPLOAD_SIZE_LABEL = "5 MB";

export const DOCUMENT_CATEGORIES = [
  "Lab Report",
  "Prescription",
  "Imaging & Radiology",
  "Clinical Visit",
  "Vaccination",
  "Insurance & Billing",
  "Other",
];

export const CATEGORY_STYLES = {
  "Lab Report": {
    badge: "bg-red-50 text-red-700 border-red-200",
    dot: "bg-red-600",
  },
  Prescription: {
    badge: "bg-rose-50 text-rose-700 border-rose-200",
    dot: "bg-rose-500",
  },
  "Imaging & Radiology": {
    badge: "bg-neutral-100 text-neutral-800 border-neutral-300",
    dot: "bg-neutral-700",
  },
  "Clinical Visit": {
    badge: "bg-red-100/70 text-red-800 border-red-200",
    dot: "bg-red-700",
  },
  Vaccination: {
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dot: "bg-emerald-600",
  },
  "Insurance & Billing": {
    badge: "bg-amber-50 text-amber-800 border-amber-200",
    dot: "bg-amber-600",
  },
  Other: {
    badge: "bg-slate-100 text-slate-700 border-slate-200",
    dot: "bg-slate-500",
  },
};

export const SORT_OPTIONS = [
  { value: "newest", label: "Newest document date" },
  { value: "oldest", label: "Oldest document date" },
  { value: "uploaded", label: "Recently uploaded" },
  { value: "title", label: "Title (A–Z)" },
];
