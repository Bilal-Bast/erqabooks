import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { connection } from "next/server";
import { db } from "./db";
import type { Prisma } from "@/generated/prisma/client";

/*
 * Public catalog reads.
 *
 * Each exported getter first awaits `connection()` so the database is only
 * queried at request time (never during `next build`), then calls a
 * `use cache` function so results are shared across visitors until an admin
 * change calls `updateTag(...)` with the matching tag.
 */

export const TAGS = {
  catalog: "catalog",
  banners: "banners",
  settings: "settings",
  zones: "zones",
  reviews: "reviews",
} as const;

const cardSelect = {
  id: true,
  slug: true,
  title: true,
  language: true,
  priceCents: true,
  salePriceCents: true,
  stock: true,
  coverUrl: true,
  author: { select: { slug: true, nameEn: true, nameAr: true } },
} satisfies Prisma.BookSelect;

export type BookCardData = Prisma.BookGetPayload<{ select: typeof cardSelect }>;

const active = { isActive: true } satisfies Prisma.BookWhereInput;

// ---------- Home ----------

async function homeDataCached() {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.catalog, TAGS.banners);

  const [banners, categories, newArrivals, bestSellers, onSale, featured, authors] =
    await Promise.all([
      db.banner.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
      db.category.findMany({ orderBy: { sortOrder: "asc" } }),
      db.book.findMany({ where: active, orderBy: { createdAt: "desc" }, take: 12, select: cardSelect }),
      db.book.findMany({
        where: active,
        orderBy: [{ isBestSeller: "desc" }, { soldCount: "desc" }],
        take: 12,
        select: cardSelect,
      }),
      db.book.findMany({
        where: { ...active, salePriceCents: { not: null } },
        orderBy: { updatedAt: "desc" },
        take: 12,
        select: cardSelect,
      }),
      db.book.findMany({
        where: { ...active, isFeatured: true },
        orderBy: { updatedAt: "desc" },
        take: 12,
        select: cardSelect,
      }),
      db.author.findMany({
        where: { featured: true },
        take: 12,
        orderBy: { nameEn: "asc" },
        include: { _count: { select: { books: { where: active } } } },
      }),
    ]);

  return { banners, categories, newArrivals, bestSellers, onSale, featured, authors };
}

export async function getHomeData() {
  await connection();
  return homeDataCached();
}

// ---------- Navigation ----------

async function categoriesCached() {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.catalog);
  return db.category.findMany({ orderBy: { sortOrder: "asc" } });
}

export async function getCategories() {
  await connection();
  return categoriesCached();
}

async function authorsCached() {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.catalog);
  return db.author.findMany({
    orderBy: { nameEn: "asc" },
    include: { _count: { select: { books: { where: active } } } },
  });
}

export async function getAuthors() {
  await connection();
  return authorsCached();
}

// ---------- Shop / search ----------

export type ShopFilters = {
  q?: string;
  category?: string;
  author?: string;
  language?: "EN" | "AR";
  min?: number; // dollars
  max?: number; // dollars
  sale?: boolean;
  inStock?: boolean;
  sort?: "newest" | "price-asc" | "price-desc" | "popular" | "title";
  page?: number;
};

export const PAGE_SIZE = 20;

async function searchBooksCached(filters: ShopFilters) {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.catalog);

  const and: Prisma.BookWhereInput[] = [active];
  const q = filters.q?.trim();
  if (q) {
    and.push({
      OR: [
        { title: { contains: q, mode: "insensitive" } },
        { isbn: { contains: q } },
        { publisher: { contains: q, mode: "insensitive" } },
        { author: { nameEn: { contains: q, mode: "insensitive" } } },
        { author: { nameAr: { contains: q } } },
      ],
    });
  }
  if (filters.category) and.push({ categories: { some: { category: { slug: filters.category } } } });
  if (filters.author) and.push({ author: { slug: filters.author } });
  if (filters.language) and.push({ language: filters.language });
  if (filters.sale) and.push({ salePriceCents: { not: null } });
  if (filters.inStock) and.push({ stock: { gt: 0 } });
  // Price filters compare against the regular price; sale-aware filtering is applied below.
  const minCents = filters.min != null ? Math.round(filters.min * 100) : undefined;
  const maxCents = filters.max != null ? Math.round(filters.max * 100) : undefined;
  if (minCents != null || maxCents != null) {
    const range = { gte: minCents, lte: maxCents };
    and.push({
      OR: [
        { salePriceCents: null, priceCents: range },
        { salePriceCents: range },
      ],
    });
  }

  const orderBy: Prisma.BookOrderByWithRelationInput[] =
    filters.sort === "price-asc"
      ? [{ priceCents: "asc" }]
      : filters.sort === "price-desc"
        ? [{ priceCents: "desc" }]
        : filters.sort === "popular"
          ? [{ soldCount: "desc" }]
          : filters.sort === "title"
            ? [{ title: "asc" }]
            : [{ createdAt: "desc" }];

  const page = Math.max(1, filters.page ?? 1);
  const where = { AND: and };
  const [total, books] = await Promise.all([
    db.book.count({ where }),
    db.book.findMany({
      where,
      orderBy,
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: cardSelect,
    }),
  ]);
  return { total, books, page, pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

export async function searchBooks(filters: ShopFilters) {
  await connection();
  return searchBooksCached(filters);
}

// ---------- Book page ----------

async function bookCached(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.catalog, TAGS.reviews);

  const book = await db.book.findUnique({
    where: { slug },
    include: {
      author: true,
      categories: { include: { category: true } },
      reviews: {
        where: { approved: true },
        orderBy: { createdAt: "desc" },
        include: { user: { select: { name: true } } },
      },
    },
  });
  if (!book || !book.isActive) return null;

  const categoryIds = book.categories.map((c) => c.categoryId);
  const related = await db.book.findMany({
    where: {
      ...active,
      id: { not: book.id },
      OR: [{ authorId: book.authorId }, { categories: { some: { categoryId: { in: categoryIds } } } }],
    },
    take: 12,
    orderBy: { soldCount: "desc" },
    select: cardSelect,
  });

  const ratings = book.reviews.map((r) => r.rating);
  const avgRating = ratings.length ? ratings.reduce((a, b) => a + b, 0) / ratings.length : 0;

  return { book, related, avgRating, reviewCount: ratings.length };
}

export async function getBook(slug: string) {
  await connection();
  return bookCached(slug);
}

// ---------- Author page ----------

async function authorCached(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.catalog);
  const author = await db.author.findUnique({ where: { slug } });
  if (!author) return null;
  const books = await db.book.findMany({
    where: { ...active, authorId: author.id },
    orderBy: { createdAt: "desc" },
    select: cardSelect,
  });
  return { author, books };
}

export async function getAuthor(slug: string) {
  await connection();
  return authorCached(slug);
}

// ---------- Settings & delivery zones ----------

export const DEFAULT_SETTINGS = {
  whatsapp: "96170000000",
  phone: "+961 70 000 000",
  email: "hello@erqabooks.com",
  instagram: "https://instagram.com/erqabooks",
  facebook: "https://facebook.com/erqabooks",
  tiktok: "",
  whishInstructionsEn:
    "Send the order total via Whish Money to +961 70 000 000 (ErqaBooks) and include your order number in the note.",
  whishInstructionsAr:
    "أرسل قيمة الطلب عبر Whish Money إلى الرقم ‎+961 70 000 000 (ErqaBooks) واكتب رقم الطلب في الملاحظة.",
  omtInstructionsEn:
    "Send the order total via OMT to ErqaBooks, +961 70 000 000, and send us the receipt on WhatsApp with your order number.",
  omtInstructionsAr:
    "أرسل قيمة الطلب عبر OMT باسم ErqaBooks على الرقم ‎+961 70 000 000، ثم أرسل لنا الإيصال على واتساب مع رقم الطلب.",
};

export type Settings = typeof DEFAULT_SETTINGS;
export type SettingKey = keyof Settings;

async function settingsCached(): Promise<Settings> {
  "use cache";
  cacheLife("days");
  cacheTag(TAGS.settings);
  const rows = await db.setting.findMany();
  const out = { ...DEFAULT_SETTINGS };
  for (const row of rows) {
    if (row.key in out) out[row.key as SettingKey] = row.value;
  }
  return out;
}

export async function getSettings() {
  await connection();
  return settingsCached();
}

async function zonesCached() {
  "use cache";
  cacheLife("days");
  cacheTag(TAGS.zones);
  return db.deliveryZone.findMany({
    where: { isActive: true },
    orderBy: [{ country: "asc" }, { sortOrder: "asc" }, { nameEn: "asc" }],
  });
}

export async function getZones() {
  await connection();
  return zonesCached();
}
