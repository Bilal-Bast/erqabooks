"use client";

import { useI18n } from "@/i18n/client";
import { LOCALE_COOKIE } from "@/i18n/config";
import { cn } from "@/lib/format";

/** Switches /en/... <-> /ar/... keeping the current page and query string. */
export function LanguageToggle({ className }: { className?: string }) {
  const { locale, dict } = useI18n();
  const target = locale === "ar" ? "en" : "ar";

  return (
    <button
      type="button"
      lang={target}
      onClick={() => {
        const { pathname, search, hash } = window.location;
        const rest = pathname.replace(/^\/(en|ar)(?=\/|$)/, "");
        document.cookie = `${LOCALE_COOKIE}=${target}; path=/; max-age=31536000`;
        // Full page load so <html lang/dir> and fonts switch cleanly.
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.assign(`/${target}${rest}${search}${hash}`);
      }}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-gold-500/60 px-3 py-1 text-xs font-semibold transition hover:bg-gold-500 hover:text-burgundy-900",
        className,
      )}
    >
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3c2.5 2.7 3.7 5.7 3.7 9s-1.2 6.3-3.7 9c-2.5-2.7-3.7-5.7-3.7-9S9.5 5.7 12 3z" />
      </svg>
      {dict.nav.language}
    </button>
  );
}
