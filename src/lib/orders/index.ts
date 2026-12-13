import "server-only";
import { randomBytes } from "node:crypto";
import { db } from "@/lib/db";
import { effectivePrice, evaluateCoupon, type CouponError } from "@/lib/pricing";
import type { PaymentMethod } from "@/generated/prisma/client";
import { getDeliveryProvider } from "./delivery";

export type CartLine = { bookId: string; quantity: number };

export type OrderInput = {
  lines: CartLine[];
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  zoneId: string;
  street: string;
  notes?: string;
  couponCode?: string;
  paymentMethod: PaymentMethod;
  locale: string;
  userId?: string | null;
};

export type OrderError =
  | { code: "empty" }
  | { code: "zone" }
  | { code: "stock"; titles: string[] }
  | { code: "coupon"; reason: CouponError };

function normalizeLines(lines: CartLine[]) {
  const merged = new Map<string, number>();
  for (const l of lines) {
    const q = Math.floor(Number(l.quantity));
    if (!l.bookId || !Number.isFinite(q) || q < 1) continue;
    merged.set(l.bookId, Math.min(99, (merged.get(l.bookId) ?? 0) + q));
  }
  return [...merged].map(([bookId, quantity]) => ({ bookId, quantity }));
}

/** Server-side quote: authoritative prices, delivery fee and coupon discount. */
export async function quote(linesIn: CartLine[], zoneId: string | null, couponCode?: string) {
  const lines = normalizeLines(linesIn);
  const books = await db.book.findMany({
    where: { id: { in: lines.map((l) => l.bookId) }, isActive: true },
  });
  const byId = new Map(books.map((b) => [b.id, b]));
  const items = lines
    .filter((l) => byId.has(l.bookId))
    .map((l) => {
      const book = byId.get(l.bookId)!;
      return { book, quantity: l.quantity, unitPriceCents: effectivePrice(book) };
    });
  const subtotalCents = items.reduce((s, i) => s + i.unitPriceCents * i.quantity, 0);

  const zone = zoneId ? await db.deliveryZone.findFirst({ where: { id: zoneId, isActive: true } }) : null;
  const deliveryFeeCents = zone?.feeCents ?? 0;

  let discountCents = 0;
  let coupon = null;
  let couponError: CouponError | null = null;
  const code = couponCode?.trim().toUpperCase();
  if (code) {
    coupon = await db.coupon.findUnique({ where: { code } });
    const result = evaluateCoupon(coupon, subtotalCents);
    if (result.ok) discountCents = result.discountCents;
    else {
      couponError = result.error;
      coupon = null;
    }
  }

  return {
    items,
    zone,
    coupon,
    couponError,
    subtotalCents,
    deliveryFeeCents,
    discountCents,
    totalCents: Math.max(0, subtotalCents - discountCents) + deliveryFeeCents,
  };
}

export async function createOrder(
  input: OrderInput,
): Promise<{ ok: true; publicToken: string } | { ok: false; error: OrderError }> {
  const q = await quote(input.lines, input.zoneId, input.couponCode);
  if (q.items.length === 0) return { ok: false, error: { code: "empty" } };
  if (!q.zone) return { ok: false, error: { code: "zone" } };
  if (q.couponError) return { ok: false, error: { code: "coupon", reason: q.couponError } };

  const short = q.items.filter((i) => i.book.stock < i.quantity).map((i) => i.book.title);
  if (short.length) return { ok: false, error: { code: "stock", titles: short } };

  const publicToken = randomBytes(16).toString("hex");
  const zone = q.zone;

  try {
    const order = await db.$transaction(async (tx) => {
      // Decrement stock atomically; fail if someone else bought the last copy.
      for (const item of q.items) {
        const updated = await tx.book.updateMany({
          where: { id: item.book.id, stock: { gte: item.quantity } },
          data: { stock: { decrement: item.quantity }, soldCount: { increment: item.quantity } },
        });
        if (updated.count === 0) throw new StockError(item.book.title);
      }
      if (q.coupon) {
        await tx.coupon.update({ where: { id: q.coupon.id }, data: { usedCount: { increment: 1 } } });
      }
      return tx.order.create({
        data: {
          publicToken,
          userId: input.userId ?? null,
          customerName: input.customerName,
          customerPhone: input.customerPhone,
          customerEmail: input.customerEmail || null,
          zoneId: zone.id,
          street: input.street,
          notes: input.notes || null,
          locale: input.locale,
          subtotalCents: q.subtotalCents,
          deliveryFeeCents: q.deliveryFeeCents,
          discountCents: q.discountCents,
          totalCents: q.totalCents,
          couponId: q.coupon?.id ?? null,
          paymentMethod: input.paymentMethod,
          paymentStatus: input.paymentMethod === "COD" ? "UNPAID" : "AWAITING_TRANSFER",
          items: {
            create: q.items.map((i) => ({
              bookId: i.book.id,
              title: i.book.title,
              unitPriceCents: i.unitPriceCents,
              quantity: i.quantity,
            })),
          },
        },
      });
    });

    // Hand off to the delivery provider (manual for now). Failures here must not lose the order.
    try {
      const provider = getDeliveryProvider();
      const shipment = await provider.createShipment({
        orderNumber: order.number,
        customerName: order.customerName,
        customerPhone: order.customerPhone,
        country: zone.country,
        city: zone.nameEn,
        street: order.street,
        notes: order.notes,
        codAmountCents: order.paymentMethod === "COD" ? order.totalCents : 0,
        itemCount: q.items.reduce((s, i) => s + i.quantity, 0),
      });
      await db.order.update({
        where: { id: order.id },
        data: {
          deliveryProvider: shipment.provider,
          externalDeliveryId: shipment.externalId,
          deliveryStatus: shipment.status,
        },
      });
    } catch (e) {
      console.error("Delivery provider error", e);
    }

    return { ok: true, publicToken };
  } catch (e) {
    if (e instanceof StockError) return { ok: false, error: { code: "stock", titles: [e.title] } };
    throw e;
  }
}

class StockError extends Error {
  constructor(public title: string) {
    super(`Out of stock: ${title}`);
  }
}
