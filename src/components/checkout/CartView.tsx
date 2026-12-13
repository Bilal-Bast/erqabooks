"use client";

import Link from "next/link";
import { useCart } from "@/components/providers/CartProvider";
import { useI18n } from "@/i18n/client";
import { BookCover } from "@/components/book/BookCover";
import { formatPrice } from "@/lib/format";

export function CartView() {
  const { items, ready, subtotalCents, setQuantity, remove } = useCart();
  const { dict, locale } = useI18n();
  const t = dict.cart;

  return (
    <div className="container-page py-12">
      <h1 className="mb-8 text-4xl font-semibold text-burgundy-800">{t.title}</h1>
      {!ready ? null : items.length === 0 ? (
        <div className="card grid place-items-center p-16 text-center">
          <p className="font-display text-5xl text-gold-400">❦</p>
          <p className="mt-4 text-ink/70">{t.empty}</p>
          <Link href={`/${locale}/shop`} className="btn-primary mt-6">{t.continue}</Link>
        </div>
      ) : (
        <div className="grid gap-10 lg:grid-cols-[1fr_360px]">
          <ul className="divide-y divide-gold-100 rounded-lg border border-gold-100 bg-white">
            {items.map((item) => (
              <li key={item.bookId} className="flex gap-4 p-4 sm:gap-6">
                <Link href={`/${locale}/book/${item.slug}`} className="w-20 shrink-0 sm:w-24">
                  <BookCover title={item.title} author={item.author} coverUrl={item.coverUrl} size="sm" className="text-[10px]" />
                </Link>
                <div className="flex flex-1 flex-col">
                  <Link href={`/${locale}/book/${item.slug}`} dir="auto" className="font-display font-semibold text-ink hover:text-burgundy-700">
                    {item.title}
                  </Link>
                  <span className="text-sm text-ink/60">{item.author}</span>
                  <span className="mt-1 text-sm font-semibold text-burgundy-700" dir="ltr">{formatPrice(item.unitPriceCents)}</span>
                  <div className="mt-auto flex items-center justify-between gap-4 pt-3">
                    <div className="flex items-center rounded-md border border-gold-300" dir="ltr">
                      <button type="button" className="px-3 py-1" onClick={() => setQuantity(item.bookId, item.quantity - 1)} aria-label="-">−</button>
                      <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
                      <button type="button" className="px-3 py-1" onClick={() => setQuantity(item.bookId, item.quantity + 1)} aria-label="+">+</button>
                    </div>
                    <button type="button" onClick={() => remove(item.bookId)} className="text-sm text-burgundy-600 hover:underline">
                      {t.remove}
                    </button>
                  </div>
                </div>
                <span className="hidden font-semibold sm:block" dir="ltr">{formatPrice(item.unitPriceCents * item.quantity)}</span>
              </li>
            ))}
          </ul>
          <aside className="card h-fit space-y-4 p-6 lg:sticky lg:top-44">
            <div className="flex justify-between text-lg">
              <span>{t.subtotal}</span>
              <span className="font-semibold text-burgundy-800" dir="ltr">{formatPrice(subtotalCents)}</span>
            </div>
            <p className="text-xs text-ink/60">{t.deliveryNote}</p>
            <Link href={`/${locale}/checkout`} className="btn-primary w-full py-3 text-base">{t.checkout}</Link>
            <Link href={`/${locale}/shop`} className="block text-center text-sm text-burgundy-700 hover:underline">{t.continue}</Link>
          </aside>
        </div>
      )}
    </div>
  );
}
