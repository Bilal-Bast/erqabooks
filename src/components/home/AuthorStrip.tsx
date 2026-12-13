import Link from "next/link";
import type { Locale } from "@/i18n/config";
import { pick } from "@/lib/format";
import { fmt } from "@/i18n/dictionary";
import { SectionHeading } from "./SectionHeading";

type A = { id: string; slug: string; nameEn: string; nameAr: string; photoUrl: string | null; _count: { books: number } };

export function AuthorAvatar({ name, photoUrl, className = "h-24 w-24 text-2xl" }: { name: string; photoUrl: string | null; className?: string }) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("");
  return photoUrl ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={photoUrl} alt={name} className={`${className} rounded-full object-cover ring-2 ring-gold-400 ring-offset-2 ring-offset-cream`} />
  ) : (
    <span className={`${className} grid place-items-center rounded-full bg-burgundy-700 font-display text-gold-200 ring-2 ring-gold-400 ring-offset-2 ring-offset-cream`}>
      {initials}
    </span>
  );
}

export function AuthorStrip({
  authors,
  locale,
  title,
  booksLabel,
  viewAll,
}: {
  authors: A[];
  locale: Locale;
  title: string;
  booksLabel: string;
  viewAll: string;
}) {
  if (!authors.length) return null;
  return (
    <section className="bg-parchment py-12">
      <div className="container-page">
        <SectionHeading title={title}>
          <Link href={`/${locale}/authors`} className="text-sm font-semibold text-burgundy-700 hover:text-gold-700">
            {viewAll}
          </Link>
        </SectionHeading>
        <div className="no-scrollbar flex gap-8 overflow-x-auto pb-2">
          {authors.map((a) => {
            const name = pick(a, "name", locale);
            return (
              <Link key={a.id} href={`/${locale}/authors/${a.slug}`} className="group flex w-28 shrink-0 flex-col items-center text-center">
                <AuthorAvatar name={name} photoUrl={a.photoUrl} />
                <span className="mt-3 text-sm font-semibold text-ink group-hover:text-burgundy-700">{name}</span>
                <span className="text-xs text-ink/55">{fmt(booksLabel, { count: a._count.books })}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
