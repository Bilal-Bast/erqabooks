import type { Coupon } from "@/generated/prisma/client";

export function effectivePrice(book: { priceCents: number; salePriceCents: number | null }) {
  return book.salePriceCents != null && book.salePriceCents < book.priceCents
    ? book.salePriceCents
    : book.priceCents;
}

export function discountPercent(book: { priceCents: number; salePriceCents: number | null }) {
  if (book.salePriceCents == null || book.salePriceCents >= book.priceCents) return 0;
  return Math.round((1 - book.salePriceCents / book.priceCents) * 100);
}

export type CouponError = "invalid" | "expired" | "minOrder" | "limit";

export function evaluateCoupon(
  coupon: Coupon | null,
  subtotalCents: number,
  now = new Date(),
): { ok: true; discountCents: number } | { ok: false; error: CouponError } {
  if (!coupon || !coupon.isActive) return { ok: false, error: "invalid" };
  if (coupon.expiresAt && coupon.expiresAt < now) return { ok: false, error: "expired" };
  if (coupon.usageLimit != null && coupon.usedCount >= coupon.usageLimit)
    return { ok: false, error: "limit" };
  if (subtotalCents < coupon.minOrderCents) return { ok: false, error: "minOrder" };
  const raw =
    coupon.type === "PERCENT"
      ? Math.round((subtotalCents * Math.min(coupon.value, 100)) / 100)
      : coupon.value;
  return { ok: true, discountCents: Math.min(raw, subtotalCents) };
}
