import { cn } from "@/lib/format";

/** ErqaBooks mark: an open book with a gold quill, plus the wordmark. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden className={cn("shrink-0", className)}>
      <circle cx="24" cy="24" r="23" fill="#6B1E2E" stroke="#C9A24B" strokeWidth="1.5" />
      <path
        d="M10 31.5c4.6-1.7 9.3-1.6 14 .6 4.7-2.2 9.4-2.3 14-.6V16.2c-4.6-1.7-9.3-1.6-14 .6-4.7-2.2-9.4-2.3-14-.6z"
        fill="none"
        stroke="#E8D3A0"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M24 16.8v15.3" stroke="#E8D3A0" strokeWidth="1.6" />
      <path
        d="M33.5 8.5c-3.6 2.4-6.4 6.3-7.6 11.2l1.3.4c1.6-3.9 3.9-7.2 7-9.5z"
        fill="#C9A24B"
      />
      <path d="M26 19.8l-1 2.4" stroke="#C9A24B" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ className, light = false }: { className?: string; light?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)} dir="ltr">
      <LogoMark className="h-10 w-10" />
      <span className="leading-none">
        <span
          className={cn(
            "block font-[family-name:var(--font-playfair)] text-2xl font-semibold tracking-wide",
            light ? "text-cream" : "text-burgundy-800",
          )}
        >
          Erqa<span className="text-gold-500">Books</span>
        </span>
      </span>
    </span>
  );
}
