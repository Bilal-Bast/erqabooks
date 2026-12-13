"use server";

import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { createSession, destroySession, getCurrentUser, hashPassword, verifyPassword } from "@/lib/auth";
import { createOrder, quote, type CartLine } from "@/lib/orders";
import { getDictionaryFor } from "@/i18n/server";
import { isLocale } from "@/i18n/config";
import { fmt } from "@/i18n/dictionary";
import { TAGS } from "@/lib/catalog";

const localeOf = (v: FormDataEntryValue | string | null) => (isLocale(String(v)) ? String(v) : "en");

/** Only allow redirects to local paths. */
function safeNext(value: FormDataEntryValue | null, fallback: string) {
  const s = typeof value === "string" ? value : "";
  return s.startsWith("/") && !s.startsWith("//") ? s : fallback;
}

// ---------- Auth ----------

export type FormState = { error?: string; ok?: boolean } | undefined;

export async function loginAction(_: FormState, formData: FormData): Promise<FormState> {
  const locale = localeOf(formData.get("locale"));
  const dict = await getDictionaryFor(locale);
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const user = await db.user.findUnique({ where: { email } });
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    return { error: dict.account.invalid };
  }
  await createSession(user.id);
  redirect(safeNext(formData.get("next"), `/${locale}/account`));
}

export async function registerAction(_: FormState, formData: FormData): Promise<FormState> {
  const locale = localeOf(formData.get("locale"));
  const dict = await getDictionaryFor(locale);
  const parsed = z
    .object({
      name: z.string().trim().min(2).max(100),
      email: z.string().trim().toLowerCase().email(),
      phone: z.string().trim().max(30).optional(),
      password: z.string().min(8).max(200),
    })
    .safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const pw = String(formData.get("password") ?? "");
    return { error: pw.length < 8 ? dict.account.passwordShort : dict.checkout.errors.required };
  }
  const { name, email, phone, password } = parsed.data;
  if (await db.user.findUnique({ where: { email } })) return { error: dict.account.exists };
  const user = await db.user.create({
    data: { name, email, phone: phone || null, passwordHash: await hashPassword(password) },
  });
  await createSession(user.id);
  redirect(safeNext(formData.get("next"), `/${locale}/account`));
}

export async function logoutAction(formData: FormData) {
  await destroySession();
  redirect(`/${localeOf(formData.get("locale"))}`);
}

// ---------- Wishlist ----------

export async function toggleWishlist(bookId: string): Promise<{ login: true } | { inWishlist: boolean }> {
  const user = await getCurrentUser();
  if (!user) return { login: true };
  const key = { userId_bookId: { userId: user.id, bookId } };
  const existing = await db.wishlistItem.findUnique({ where: key });
  if (existing) {
    await db.wishlistItem.delete({ where: key });
    return { inWishlist: false };
  }
  await db.wishlistItem.create({ data: { userId: user.id, bookId } });
  return { inWishlist: true };
}

// ---------- Reviews ----------

export async function submitReview(_: FormState, formData: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) return { error: "login" };
  const parsed = z
    .object({
      bookId: z.string().min(1),
      rating: z.coerce.number().int().min(1).max(5),
      text: z.string().trim().min(3).max(2000),
    })
    .safeParse(Object.fromEntries(formData));
  const dict = await getDictionaryFor(localeOf(formData.get("locale")));
  if (!parsed.success) return { error: dict.checkout.errors.required };
  const { bookId, rating, text } = parsed.data;
  await db.review.upsert({
    where: { bookId_userId: { bookId, userId: user.id } },
    create: { bookId, userId: user.id, rating, text },
    update: { rating, text, approved: false },
  });
  return { ok: true };
}

// ---------- Contact ----------

export async function sendContact(_: FormState, formData: FormData): Promise<FormState> {
  const dict = await getDictionaryFor(localeOf(formData.get("locale")));
  const parsed = z
    .object({
      name: z.string().trim().min(2).max(100),
      email: z.string().trim().email().max(200),
      phone: z.string().trim().max(30).optional(),
      message: z.string().trim().min(5).max(5000),
    })
    .safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: dict.checkout.errors.required };
  await db.contactMessage.create({ data: { ...parsed.data, phone: parsed.data.phone || null } });
  return { ok: true };
}

// ---------- Checkout ----------

const linesSchema = z
  .array(z.object({ bookId: z.string().min(1), quantity: z.number().int().min(1).max(99) }))
  .max(100);

export async function quoteAction(lines: CartLine[], zoneId: string | null, couponCode: string) {
  const safe = linesSchema.safeParse(lines);
  if (!safe.success) return null;
  const q = await quote(safe.data, zoneId, couponCode);
  return {
    subtotalCents: q.subtotalCents,
    deliveryFeeCents: q.deliveryFeeCents,
    discountCents: q.discountCents,
    totalCents: q.totalCents,
    couponError: q.couponError,
    couponApplied: !!q.coupon,
  };
}

export type CheckoutState = { error?: string } | undefined;

export async function placeOrderAction(_: CheckoutState, formData: FormData): Promise<CheckoutState> {
  const locale = localeOf(formData.get("locale"));
  const dict = await getDictionaryFor(locale);
  const parsed = z
    .object({
      customerName: z.string().trim().min(2).max(100),
      customerPhone: z.string().trim().min(6).max(30),
      customerEmail: z.union([z.literal(""), z.string().trim().email().max(200)]).optional(),
      zoneId: z.string().min(1),
      street: z.string().trim().min(3).max(300),
      notes: z.string().trim().max(1000).optional(),
      couponCode: z.string().trim().max(50).optional(),
      paymentMethod: z.enum(["COD", "WHISH", "OMT"]),
      cart: z.string(),
    })
    .safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: dict.checkout.errors.required };

  let lines: CartLine[];
  try {
    lines = linesSchema.parse(JSON.parse(parsed.data.cart));
  } catch {
    return { error: dict.checkout.errors.empty };
  }

  const user = await getCurrentUser();
  const result = await createOrder({ ...parsed.data, lines, locale, userId: user?.id });
  if (!result.ok) {
    const e = result.error;
    if (e.code === "empty") return { error: dict.checkout.errors.empty };
    if (e.code === "stock") return { error: fmt(dict.checkout.errors.stock, { items: e.titles.join("، ") }) };
    if (e.code === "coupon") return { error: dict.checkout.couponErrors[e.reason] };
    return { error: dict.checkout.errors.required };
  }
  // Remember the address for signed-in customers.
  if (user) {
    const { customerName, customerPhone, zoneId, street } = parsed.data;
    const same = await db.address.findFirst({ where: { userId: user.id, zoneId, street, phone: customerPhone } });
    if (!same) {
      await db.address.create({ data: { userId: user.id, fullName: customerName, phone: customerPhone, zoneId, street } });
    }
  }
  // Stock and best-seller data changed.
  updateTag(TAGS.catalog);
  redirect(`/${locale}/order/${result.publicToken}?placed=1`);
}
