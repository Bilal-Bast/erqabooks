import Link from "next/link";
import type { Locale } from "@/i18n/config";
import { pick } from "@/lib/format";
import { SectionHeading } from "./SectionHeading";

type Cat = { id: string; slug: string; nameEn: string; nameAr: string; imageUrl: string | null };

const GLYPHS = ["❦", "✦", "❧", "✧", "☙", "✺", "❋", "✵", "❉", "✶"];

export function CategoryTiles({ categories, locale, title }: { categories: Cat[]; locale: Locale; title: string }) {
  if (!categories.length) return null;
  return (
    <section className="container-page py-10">
      <SectionHeading title={title} />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {categories.map((c, i) => (
          <Link
            key={c.id}
            href={`/${locale}/shop?category=${c.slug}`}
            className="group relative flex aspect-[4/3] flex-col items-center justify-center overflow-hidden rounded-lg border border-gold-200 bg-gradient-to-br from-burgundy-700 to-burgundy-900 p-4 text-center shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
          >
            {c.imageUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={c.imageUrl} alt="" className="absolute inset-0 h-full w-full object-cover opacity-30 transition group-hover:opacity-40" />
            )}
            <span className="absolute inset-2 rounded border border-gold-400/30" />
            <span className="relative text-3xl text-gold-400 transition group-hover:scale-110">{GLYPHS[i % GLYPHS.length]}</span>
            <span className="relative mt-2 font-display text-lg leading-tight font-semibold text-cream">{pick(c, "name", locale)}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
