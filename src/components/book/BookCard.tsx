"use client";

import Link from "next/link";
import type { BookCardData } from "@/lib/catalog";
import { useI18n } from "@/i18n/client";
import { pick } from "@/lib/format";
import { discountPercent, effectivePrice } from "@/lib/pricing";
import { BookCover } from "./BookCover";
import { Price } from "./Price";
import { AddToCartButton } from "./AddToCartButton";
import { WishlistButton } from "./WishlistButton";

export function BookCard({ book }: { book: BookCardData }) {
  const { locale, dict } = useI18n();
  const authorName = pick(book.author, "name", locale);
  const off = discountPercent(book);
  const href = `/${locale}/book/${book.slug}`;

  return (
    <article className="group flex h-full flex-col">
      <div className="relative">
        <Link href={href} className="block overflow-hidden rounded-sm bg-parchment p-3 transition group-hover:bg-gold-100">
          <BookCover
            title={book.title}
            author={authorName}
            coverUrl={book.coverUrl}
            size="sm"
            className="transition duration-300 group-hover:-translate-y-1 group-hover:shadow-xl"
          />
        </Link>
        {off > 0 && (
          <span dir="ltr" className="absolute start-2 top-2 rounded-sm bg-burgundy-700 px-2 py-0.5 text-xs font-bold text-gold-200 shadow">
            -{off}%
          </span>
        )}
        <WishlistButton bookId={book.id} className="absolute end-2 top-2 opacity-90" />
      </div>
      <div className="flex flex-1 flex-col pt-3">
        <Link href={href} dir="auto" className="line-clamp-2 font-display text-[0.95rem] leading-snug font-semibold text-ink hover:text-burgundy-700">
          {book.title}
        </Link>
        <Link href={`/${locale}/authors/${book.author.slug}`} className="mt-1 text-xs text-ink/60 hover:text-burgundy-700">
          {authorName}
        </Link>
        <div className="mt-auto pt-2">
          <Price priceCents={book.priceCents} salePriceCents={book.salePriceCents} />
          <AddToCartButton
            compact
            className="mt-2 w-full"
            item={{
              bookId: book.id,
              slug: book.slug,
              title: book.title,
              author: authorName,
              coverUrl: book.coverUrl,
              unitPriceCents: effectivePrice(book),
              stock: book.stock,
            }}
          />
          {book.stock > 0 && book.stock <= 3 && (
            <p className="mt-1 text-center text-[11px] text-burgundy-500">
              {dict.book.lowStock.replace("{count}", String(book.stock))}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}

export function BookGrid({ books }: { books: BookCardData[] }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
      {books.map((b) => (
        <BookCard key={b.id} book={b} />
      ))}
    </div>
  );
}
