"use client";

import { useState } from "react";
import type { CartItem } from "@/components/providers/CartProvider";
import { useI18n } from "@/i18n/client";
import { AddToCartButton } from "./AddToCartButton";
import { WishlistButton } from "./WishlistButton";

export function BuyBox({ item }: { item: Omit<CartItem, "quantity"> }) {
  const { dict } = useI18n();
  const [qty, setQty] = useState(1);
  const max = Math.max(1, Math.min(item.stock, 99));

  return (
    <div className="flex flex-wrap items-center gap-3">
      {item.stock > 0 && (
        <div className="flex items-center rounded-md border border-gold-300 bg-white" dir="ltr" aria-label={dict.book.quantity}>
          <button type="button" className="px-3 py-2.5 text-lg text-burgundy-700" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="-">
            −
          </button>
          <span className="w-8 text-center font-semibold">{qty}</span>
          <button type="button" className="px-3 py-2.5 text-lg text-burgundy-700" onClick={() => setQty((q) => Math.min(max, q + 1))} aria-label="+">
            +
          </button>
        </div>
      )}
      <AddToCartButton item={item} quantity={qty} className="flex-1 py-3 sm:flex-none sm:px-10" />
      <WishlistButton bookId={item.bookId} className="h-11 w-11" />
    </div>
  );
}
