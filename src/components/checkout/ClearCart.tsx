"use client";

import { useEffect } from "react";
import { useCart } from "@/components/providers/CartProvider";

/** Empties the cart once, after an order is placed. */
export function ClearCart() {
  const { clear, ready } = useCart();
  useEffect(() => {
    if (ready) clear();
  }, [ready, clear]);
  return null;
}
