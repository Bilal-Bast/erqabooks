import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getDictionary, getLocale } from "@/i18n/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { BookGrid } from "@/components/book/BookCard";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDictionary()).account.wishlist, robots: { index: false } };
}

export default async function WishlistPage() {
  const [locale, dict, user] = await Promise.all([getLocale(), getDictionary(), getCurrentUser()]);
  if (!user) redirect(`/${locale}/account/login?next=/${locale}/account/wishlist`);
  const items = await db.wishlistItem.findMany({
    where: { userId: user.id, book: { isActive: true } },
    orderBy: { createdAt: "desc" },
    include: {
      book: {
        select: {
          id: true, slug: true, title: true, language: true, priceCents: true, salePriceCents: true,
          stock: true, coverUrl: true, author: { select: { slug: true, nameEn: true, nameAr: true } },
        },
      },
    },
  });
  return (
    <div className="container-page py-12">
      <h1 className="mb-8 text-4xl font-semibold text-burgundy-800">{dict.account.wishlist}</h1>
      {items.length ? <BookGrid books={items.map((i) => i.book)} /> : <p className="text-ink/60">{dict.account.emptyWishlist}</p>}
    </div>
  );
}
