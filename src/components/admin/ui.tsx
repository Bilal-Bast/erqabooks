import { cn } from "@/lib/format";

export function PageTitle({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <h1 className="font-[family-name:var(--font-playfair)] text-3xl font-semibold text-burgundy-800">{title}</h1>
      {children}
    </div>
  );
}

/** Shows ?saved=1 / ?error=... feedback after a Server Action redirect. */
export async function Flash({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const error = typeof sp.error === "string" ? sp.error : null;
  if (error) return <p className="mb-6 rounded-md border border-burgundy-200 bg-burgundy-50 p-3 text-sm text-burgundy-700">{error}</p>;
  if (sp.saved) return <p className="mb-6 rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">Saved.</p>;
  return null;
}

export function Panel({ title, children, className }: { title?: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-lg border border-gold-200 bg-white p-5 shadow-sm", className)}>
      {title && <h2 className="mb-4 text-lg font-semibold text-burgundy-800">{title}</h2>}
      {children}
    </section>
  );
}

export function Field({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-1 block text-xs font-semibold tracking-wide text-ink/60 uppercase">{label}</span>
      {children}
    </label>
  );
}

export function Badge({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "good" | "warn" | "bad" | "info" }) {
  const tones = {
    neutral: "bg-ink/5 text-ink/70",
    good: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    warn: "bg-amber-50 text-amber-800 ring-amber-200",
    bad: "bg-burgundy-50 text-burgundy-700 ring-burgundy-200",
    info: "bg-sky-50 text-sky-800 ring-sky-200",
  };
  return <span className={cn("inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-transparent", tones[tone])}>{children}</span>;
}

export const STATUS_TONE = {
  PENDING: "warn",
  CONFIRMED: "info",
  SHIPPED: "info",
  DELIVERED: "good",
  CANCELLED: "bad",
} as const;

export const PAYMENT_TONE = { UNPAID: "neutral", AWAITING_TRANSFER: "warn", PAID: "good" } as const;
