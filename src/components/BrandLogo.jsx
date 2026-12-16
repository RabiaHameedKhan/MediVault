import Link from "next/link";

export function BrandLogo({ href = "/", size = "md" }) {
  const iconBox =
    size === "sm" ? "h-8 w-8 rounded-lg" : "h-9 w-9 rounded-xl";
  const textSize = size === "sm" ? "text-lg" : "text-xl";

  return (
    <Link
      href={href}
      className="inline-flex items-center gap-2.5 group focus-visible:rounded-lg"
    >
      <span
        className={`${iconBox} bg-[#C81E1E] text-white inline-flex items-center justify-center shadow-xs transition-transform group-hover:scale-[1.03]`}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 24 24"
          className="h-5 w-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
        >
          <path d="M12 5v14M5 12h14" />
        </svg>
      </span>
      <span className={`${textSize} font-bold tracking-tight text-neutral-900`}>
        Medi<span className="text-[#C81E1E]">Vault</span>
      </span>
    </Link>
  );
}
