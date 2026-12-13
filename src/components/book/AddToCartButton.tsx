"use client";

import { useState } from "react";
import { useCart, type CartItem } from "@/components/providers/CartProvider";
import { useI18n } from "@/i18n/client";
import { cn } from "@/lib/format";

export function AddToCartButton({
  item,
  quantity = 1,
  className,
  compact = false,
}: {
  item: Omit<CartItem, "quantity">;
  quantity?: number;
  className?: string;
  compact?: boolean;
}) {
  const { add } = useCart();
  const { dict } = useI18n();
  const [added, setAdded] = useState(false);
  const soldOut = item.stock <= 0;

  return (
    <button
      type="button"
      disabled={soldOut}
      onClick={() => {
        add(item, quantity);
        setAdded(true);
        setTimeout(() => setAdded(false), 1500);
      }}
      className={cn(soldOut ? "btn bg-ink/10 text-ink/50" : "btn-primary", compact && "px-3 py-2 text-xs", className)}
    >
      {!soldOut && !added && (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path d="M6 7h12l-1 13H7L6 7z" />
          <path d="M9 7a3 3 0 016 0" />
        </svg>
      )}
      {soldOut ? dict.book.outOfStock : added ? dict.book.added : dict.book.addToCart}
    </button>
  );
}
