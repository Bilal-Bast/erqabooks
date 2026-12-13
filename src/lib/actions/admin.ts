"use server";

import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { db } from "@/lib/db";
import { createSession, destroySession, requireAdmin, verifyPassword } from "@/lib/auth";
import { saveImage } from "@/lib/uploads";
import { slugify } from "@/lib/format";
import { DEFAULT_SETTINGS, TAGS, type SettingKey } from "@/lib/catalog";
import type { Country, CouponType, OrderStatus, PaymentStatus } from "@/generated/prisma/client";

// ---------- helpers ----------

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const optStr = (fd: FormData, k: string) => str(fd, k) || null;
const bool = (fd: FormData, k: string) => fd.get(k) === "on" || fd.get(k) === "1";
const optInt = (fd: FormData, k: string) => {
  const v = str(fd, k);
  return v === "" || Number.isNaN(Number(v)) ? null : Math.round(Number(v));
};
/** Dollars in the form -> integer cents. */
const cents = (fd: FormData, k: string) => {
  const v = str(fd, k);
  return v === "" || Number.isNaN(Number(v)) ? null : Math.round(Number(v) * 100);
};

function fail(path: string, message: string): never {
  const sep = path.includes("?") ? "&" : "?";
  redirect(`${path}${sep}error=${encodeURIComponent(message)}`);
}

async function uniqueSlug(model: "book" | "author" | "category", base: string, excludeId?: string) {
  const root = slugify(base) || "item";
  for (let i = 0; ; i++) {
    const slug = i === 0 ? root : `${root}-${i + 1}`;
    const where = { slug };
    const found =
      model === "book"
        ? await db.book.findUnique({ where, select: { id: true } })
        : model === "author"
          ? await db.author.findUnique({ where, select: { id: true } })
          : await db.category.findUnique({ where, select: { id: true } });
    if (!found || found.id === excludeId) return slug;
  }
}

async function image(fd: FormData, field: string, folder: string, back: string) {
  try {
    return await saveImage(fd.get(field), folder);
  } catch (e) {
    fail(back, (e as Error).message);
  }
}

// ---------- auth ----------

export async function adminLogin(_: { error?: string } | undefined, fd: FormData) {
  const email = str(fd, "email").toLowerCase();
  const user = await db.user.findUnique({ where: { email } });
  if (!user || user.role !== "ADMIN" || !(await verifyPassword(str(fd, "password"), user.passwordHash))) {
    return { error: "Incorrect email or password." };
  }
  await createSession(user.id);
  redirect("/admin");
}

export async function adminLogout() {
  await destroySession();
  redirect("/admin/login");
}

// ---------- books ----------

export async function saveBook(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id") || undefined;
  const back = id ? `/admin/books/${id}` : "/admin/books/new";

  const title = str(fd, "title");
  const authorId = str(fd, "authorId");
  const priceCents = cents(fd, "price");
  const language = str(fd, "language") === "AR" ? "AR" : "EN";
  if (!title || !authorId || priceCents == null) fail(back, "Title, author and price are required.");

  const salePriceCents = cents(fd, "salePrice");
  if (salePriceCents != null && salePriceCents >= priceCents) fail(back, "Sale price must be lower than the price.");

  const slug = await uniqueSlug("book", str(fd, "slug") || title, id);
  const cover = await image(fd, "cover", "covers", back);
  const removeCover = bool(fd, "removeCover");
  const categoryIds = fd.getAll("categoryIds").map(String).filter(Boolean);

  const data = {
    title,
    slug,
    description: str(fd, "description"),
    language: language as "AR" | "EN",
    priceCents,
    salePriceCents,
    stock: Math.max(0, optInt(fd, "stock") ?? 0),
    isbn: optStr(fd, "isbn"),
    pages: optInt(fd, "pages"),
    publisher: optStr(fd, "publisher"),
    publishedYear: optInt(fd, "publishedYear"),
    authorId,
    isFeatured: bool(fd, "isFeatured"),
    isBestSeller: bool(fd, "isBestSeller"),
    isActive: bool(fd, "isActive"),
    ...(cover ? { coverUrl: cover } : removeCover ? { coverUrl: null } : {}),
  };

  const book = id ? await db.book.update({ where: { id }, data }) : await db.book.create({ data });
  await db.bookCategory.deleteMany({ where: { bookId: book.id } });
  if (categoryIds.length) {
    await db.bookCategory.createMany({ data: categoryIds.map((categoryId) => ({ bookId: book.id, categoryId })) });
  }
  updateTag(TAGS.catalog);
  redirect(`/admin/books?saved=1`);
}

export async function deleteBook(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  const used = await db.orderItem.count({ where: { bookId: id } });
  if (used > 0) {
    // Keep order history intact: hide instead of deleting.
    await db.book.update({ where: { id }, data: { isActive: false } });
  } else {
    await db.book.delete({ where: { id } });
  }
  updateTag(TAGS.catalog);
  redirect("/admin/books?saved=1");
}

// ---------- categories ----------

export async function saveCategory(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id") || undefined;
  const nameEn = str(fd, "nameEn");
  const nameAr = str(fd, "nameAr");
  if (!nameEn || !nameAr) fail("/admin/categories", "Both English and Arabic names are required.");
  const imageUrl = await image(fd, "image", "categories", "/admin/categories");
  const data = {
    nameEn,
    nameAr,
    slug: await uniqueSlug("category", str(fd, "slug") || nameEn, id),
    sortOrder: optInt(fd, "sortOrder") ?? 0,
    ...(imageUrl ? { imageUrl } : bool(fd, "removeImage") ? { imageUrl: null } : {}),
  };
  if (id) await db.category.update({ where: { id }, data });
  else await db.category.create({ data });
  updateTag(TAGS.catalog);
  redirect("/admin/categories?saved=1");
}

export async function deleteCategory(fd: FormData) {
  await requireAdmin();
  await db.category.delete({ where: { id: str(fd, "id") } });
  updateTag(TAGS.catalog);
  redirect("/admin/categories?saved=1");
}

// ---------- authors ----------

export async function saveAuthor(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id") || undefined;
  const back = id ? `/admin/authors?edit=${id}` : "/admin/authors";
  const nameEn = str(fd, "nameEn");
  const nameAr = str(fd, "nameAr");
  if (!nameEn || !nameAr) fail(back, "Both English and Arabic names are required.");
  const photoUrl = await image(fd, "photo", "authors", back);
  const data = {
    nameEn,
    nameAr,
    bioEn: optStr(fd, "bioEn"),
    bioAr: optStr(fd, "bioAr"),
    featured: bool(fd, "featured"),
    slug: await uniqueSlug("author", str(fd, "slug") || nameEn, id),
    ...(photoUrl ? { photoUrl } : bool(fd, "removePhoto") ? { photoUrl: null } : {}),
  };
  if (id) await db.author.update({ where: { id }, data });
  else await db.author.create({ data });
  updateTag(TAGS.catalog);
  redirect("/admin/authors?saved=1");
}

export async function deleteAuthor(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  if ((await db.book.count({ where: { authorId: id } })) > 0) {
    fail("/admin/authors", "This author still has books. Reassign or delete them first.");
  }
  await db.author.delete({ where: { id } });
  updateTag(TAGS.catalog);
  redirect("/admin/authors?saved=1");
}

// ---------- banners ----------

export async function saveBanner(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id") || undefined;
  const titleEn = str(fd, "titleEn");
  const titleAr = str(fd, "titleAr");
  if (!titleEn || !titleAr) fail("/admin/banners", "Both English and Arabic titles are required.");
  const imageUrl = await image(fd, "image", "banners", "/admin/banners");
  const data = {
    titleEn,
    titleAr,
    subtitleEn: optStr(fd, "subtitleEn"),
    subtitleAr: optStr(fd, "subtitleAr"),
    ctaEn: optStr(fd, "ctaEn"),
    ctaAr: optStr(fd, "ctaAr"),
    link: optStr(fd, "link"),
    sortOrder: optInt(fd, "sortOrder") ?? 0,
    isActive: bool(fd, "isActive"),
    ...(imageUrl ? { imageUrl } : bool(fd, "removeImage") ? { imageUrl: null } : {}),
  };
  if (id) await db.banner.update({ where: { id }, data });
  else await db.banner.create({ data });
  updateTag(TAGS.banners);
  redirect("/admin/banners?saved=1");
}

export async function deleteBanner(fd: FormData) {
  await requireAdmin();
  await db.banner.delete({ where: { id: str(fd, "id") } });
  updateTag(TAGS.banners);
  redirect("/admin/banners?saved=1");
}

// ---------- coupons ----------

export async function saveCoupon(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id") || undefined;
  const code = str(fd, "code").toUpperCase().replace(/\s+/g, "");
  const type = (str(fd, "type") === "FIXED" ? "FIXED" : "PERCENT") as CouponType;
  const raw = Number(str(fd, "value"));
  if (!code || !raw || raw <= 0) fail("/admin/coupons", "Code and a positive value are required.");
  if (type === "PERCENT" && raw > 100) fail("/admin/coupons", "A percentage can't exceed 100.");
  const expires = str(fd, "expiresAt");
  const data = {
    code,
    type,
    value: type === "PERCENT" ? Math.round(raw) : Math.round(raw * 100),
    minOrderCents: cents(fd, "minOrder") ?? 0,
    usageLimit: optInt(fd, "usageLimit"),
    expiresAt: expires ? new Date(`${expires}T23:59:59`) : null,
    isActive: bool(fd, "isActive"),
  };
  try {
    if (id) await db.coupon.update({ where: { id }, data });
    else await db.coupon.create({ data });
  } catch {
    fail("/admin/coupons", `A coupon with code ${code} already exists.`);
  }
  redirect("/admin/coupons?saved=1");
}

export async function deleteCoupon(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  if ((await db.order.count({ where: { couponId: id } })) > 0) {
    await db.coupon.update({ where: { id }, data: { isActive: false } });
  } else {
    await db.coupon.delete({ where: { id } });
  }
  redirect("/admin/coupons?saved=1");
}

// ---------- delivery zones ----------

export async function saveZone(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id") || undefined;
  const nameEn = str(fd, "nameEn");
  const nameAr = str(fd, "nameAr");
  const feeCents = cents(fd, "fee");
  if (!nameEn || !nameAr || feeCents == null) fail("/admin/zones", "Names and fee are required.");
  const data = {
    country: (str(fd, "country") === "SY" ? "SY" : "LB") as Country,
    nameEn,
    nameAr,
    feeCents,
    sortOrder: optInt(fd, "sortOrder") ?? 0,
    isActive: bool(fd, "isActive"),
  };
  if (id) await db.deliveryZone.update({ where: { id }, data });
  else await db.deliveryZone.create({ data });
  updateTag(TAGS.zones);
  redirect("/admin/zones?saved=1");
}

export async function deleteZone(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  const used = (await db.order.count({ where: { zoneId: id } })) + (await db.address.count({ where: { zoneId: id } }));
  if (used > 0) await db.deliveryZone.update({ where: { id }, data: { isActive: false } });
  else await db.deliveryZone.delete({ where: { id } });
  updateTag(TAGS.zones);
  redirect("/admin/zones?saved=1");
}

// ---------- orders ----------

const STATUSES: OrderStatus[] = ["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"];
const PAYMENT_STATUSES: PaymentStatus[] = ["UNPAID", "AWAITING_TRANSFER", "PAID"];

export async function updateOrder(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  const status = str(fd, "status") as OrderStatus;
  const paymentStatus = str(fd, "paymentStatus") as PaymentStatus;
  if (!STATUSES.includes(status) || !PAYMENT_STATUSES.includes(paymentStatus)) fail(`/admin/orders/${id}`, "Invalid status.");

  const order = await db.order.findUniqueOrThrow({ where: { id }, include: { items: true } });
  await db.$transaction(async (tx) => {
    // Return items to stock when an order is cancelled (and take them again if un-cancelled).
    const wasCancelled = order.status === "CANCELLED";
    const isCancelled = status === "CANCELLED";
    if (wasCancelled !== isCancelled) {
      for (const item of order.items) {
        await tx.book.update({
          where: { id: item.bookId },
          data: isCancelled
            ? { stock: { increment: item.quantity }, soldCount: { decrement: item.quantity } }
            : { stock: { decrement: item.quantity }, soldCount: { increment: item.quantity } },
        });
      }
    }
    await tx.order.update({ where: { id }, data: { status, paymentStatus, adminNotes: optStr(fd, "adminNotes") } });
  });
  updateTag(TAGS.catalog);
  redirect(`/admin/orders/${id}?saved=1`);
}

// ---------- reviews ----------

export async function setReviewApproved(fd: FormData) {
  await requireAdmin();
  await db.review.update({ where: { id: str(fd, "id") }, data: { approved: bool(fd, "approved") } });
  updateTag(TAGS.reviews);
  redirect("/admin/reviews?saved=1");
}

export async function deleteReview(fd: FormData) {
  await requireAdmin();
  await db.review.delete({ where: { id: str(fd, "id") } });
  updateTag(TAGS.reviews);
  redirect("/admin/reviews?saved=1");
}

// ---------- messages ----------

export async function toggleMessageRead(fd: FormData) {
  await requireAdmin();
  await db.contactMessage.update({ where: { id: str(fd, "id") }, data: { isRead: bool(fd, "isRead") } });
  redirect("/admin/messages");
}

export async function deleteMessage(fd: FormData) {
  await requireAdmin();
  await db.contactMessage.delete({ where: { id: str(fd, "id") } });
  redirect("/admin/messages");
}

// ---------- settings ----------

export async function saveSettings(fd: FormData) {
  await requireAdmin();
  const keys = Object.keys(DEFAULT_SETTINGS) as SettingKey[];
  await db.$transaction(
    keys.map((key) =>
      db.setting.upsert({ where: { key }, create: { key, value: str(fd, key) }, update: { value: str(fd, key) } }),
    ),
  );
  updateTag(TAGS.settings);
  redirect("/admin/settings?saved=1");
}
