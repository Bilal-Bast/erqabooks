"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useI18n } from "@/i18n/client";
import { BookCover } from "@/components/book/BookCover";
import { cn } from "@/lib/format";

export type Slide = {
  id: string;
  title: string;
  subtitle: string;
  cta: string;
  link: string;
  imageUrl: string | null;
};

type CoverBook = { title: string; author: string; coverUrl: string | null };

export function HeroSlider({ slides, covers }: { slides: Slide[]; covers: CoverBook[] }) {
  const { locale, dict } = useI18n();
  const [index, setIndex] = useState(0);
  const count = slides.length;

  const go = useCallback((i: number) => setIndex(((i % count) + count) % count), [count]);

  useEffect(() => {
    if (count < 2) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % count), 6000);
    return () => clearInterval(t);
  }, [count]);

  if (!count) return null;

  return (
    <section className="relative overflow-hidden bg-burgundy-800 text-cream" aria-roledescription="carousel">
      {/* decorative pattern */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, #E8D3A0 1px, transparent 0), radial-gradient(circle at 12px 12px, #E8D3A0 1px, transparent 0)",
          backgroundSize: "24px 24px",
        }}
      />
      <div className="pointer-events-none absolute -end-40 -top-40 h-[32rem] w-[32rem] rounded-full bg-gold-500/10 blur-3xl" />

      {slides.map((s, i) => (
        <div
          key={s.id}
          className={cn("transition-opacity duration-700", i === index ? "relative opacity-100" : "pointer-events-none absolute inset-0 opacity-0")}
          aria-hidden={i !== index}
        >
          {s.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={s.imageUrl} alt="" className="absolute inset-0 h-full w-full object-cover opacity-35" />
          ) : null}
          <div className="container-page relative grid min-h-[380px] items-center gap-10 py-14 md:min-h-[440px] md:grid-cols-2">
            <div className="animate-fade-in">
              <p className="mb-4 flex items-center gap-2 text-sm tracking-[0.25em] text-gold-300 uppercase">
                <span className="h-px w-10 bg-gold-400" /> ErqaBooks
              </p>
              <h1 className="text-4xl leading-tight font-semibold text-cream md:text-5xl lg:text-6xl">{s.title}</h1>
              {s.subtitle && <p className="mt-5 max-w-lg text-lg text-cream/80">{s.subtitle}</p>}
              <Link href={s.link || `/${locale}/shop`} className="btn-gold mt-8 px-7 py-3 text-base">
                {s.cta || dict.home.shopNow}
              </Link>
            </div>
            {!s.imageUrl && covers.length >= 3 && (
              <div className="relative hidden h-80 md:block" aria-hidden>
                {covers.slice((i * 3) % Math.max(covers.length - 2, 1)).slice(0, 3).map((c, k) => (
                  <div
                    key={c.title + k}
                    className="absolute top-1/2 w-44 transition-transform"
                    style={{
                      insetInlineStart: `${18 + k * 22}%`,
                      transform: `translateY(-50%) rotate(${(k - 1) * 8}deg) translateY(${k === 1 ? -16 : 0}px)`,
                      zIndex: k === 1 ? 2 : 1,
                    }}
                  >
                    <BookCover title={c.title} author={c.author} coverUrl={c.coverUrl} className="shadow-2xl ring-1 ring-gold-300/40" />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ))}

      {count > 1 && (
        <>
          <div className="absolute inset-x-0 bottom-5 flex justify-center gap-2">
            {slides.map((s, i) => (
              <button
                key={s.id}
                type="button"
                onClick={() => go(i)}
                aria-label={`${i + 1}`}
                className={cn("h-2 rounded-full transition-all", i === index ? "w-8 bg-gold-400" : "w-2 bg-cream/40 hover:bg-cream/70")}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => go(index - 1)}
            aria-label="Previous"
            className="absolute start-3 top-1/2 hidden h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-gold-400/40 text-gold-200 hover:bg-gold-500 hover:text-burgundy-900 md:grid"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5 rtl:rotate-180" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <path d="M15 6l-6 6 6 6" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => go(index + 1)}
            aria-label="Next"
            className="absolute end-3 top-1/2 hidden h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-gold-400/40 text-gold-200 hover:bg-gold-500 hover:text-burgundy-900 md:grid"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5 rtl:rotate-180" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <path d="M9 6l6 6-6 6" />
            </svg>
          </button>
        </>
      )}
    </section>
  );
}
