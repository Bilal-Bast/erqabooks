"use client";

import { useRef } from "react";
import Link from "next/link";
import type { BookCardData } from "@/lib/catalog";
import { BookCard } from "@/components/book/BookCard";
import { useI18n } from "@/i18n/client";
import { SectionHeading } from "./SectionHeading";

export function BookCarousel({ title, books, viewAllHref }: { title: string; books: BookCardData[]; viewAllHref: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { dict, locale } = useI18n();
  if (!books.length) return null;

  const scroll = (dir: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    const sign = locale === "ar" ? -1 : 1; // RTL scrolls toward negative x
    el.scrollBy({ left: dir * sign * el.clientWidth * 0.8, behavior: "smooth" });
  };

  return (
    <section className="container-page py-10">
      <SectionHeading title={title}>
        <div className="flex items-center gap-2">
          <Link href={viewAllHref} className="me-2 text-sm font-semibold text-burgundy-700 hover:text-gold-700">
            {dict.home.viewAll}
          </Link>
          {[-1, 1].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => scroll(d as 1 | -1)}
              aria-label={d < 0 ? "Previous" : "Next"}
              className="grid h-9 w-9 place-items-center rounded-full border border-gold-300 text-burgundy-700 transition hover:bg-burgundy-700 hover:text-gold-100"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4 rtl:rotate-180" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden>
                <path d={d < 0 ? "M15 6l-6 6 6 6" : "M9 6l6 6-6 6"} />
              </svg>
            </button>
          ))}
        </div>
      </SectionHeading>
      <div ref={ref} className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth px-4 pb-2">
        {books.map((b) => (
          <div key={b.id} className="w-[44%] shrink-0 snap-start sm:w-[30%] md:w-[23%] lg:w-[18%]">
            <BookCard book={b} />
          </div>
        ))}
      </div>
    </section>
  );
}
