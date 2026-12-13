import type { Locale } from "@/i18n/config";

/** Formats integer cents as USD. Always uses Latin digits so prices read the same in both languages. */
export function formatPrice(cents: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100);
}

export function formatDate(date: Date | string, locale: Locale) {
  return new Intl.DateTimeFormat(locale === "ar" ? "ar-LB" : "en-GB", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(date));
}

/** Pick the English or Arabic value of a bilingual record field. */
export function pick<T extends Record<string, unknown>>(
  record: T,
  base: string,
  locale: Locale,
): string {
  const key = `${base}${locale === "ar" ? "Ar" : "En"}`;
  const fallback = `${base}${locale === "ar" ? "En" : "Ar"}`;
  return ((record[key] as string | null | undefined) || (record[fallback] as string | null | undefined) || "") as string;
}

export function slugify(input: string) {
  return input
    .toString()
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, "-")
    .replace(/[^\p{L}\p{N}-]+/gu, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function cn(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}
