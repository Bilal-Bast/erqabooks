import Link from "next/link";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import type { Prisma } from "@/generated/prisma/client";
import { Badge, Flash, PageTitle } from "@/components/admin/ui";

export const metadata = { title: "Books" };

export default async function BooksAdmin({ searchParams }: PageProps<"/admin/books">) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const where: Prisma.BookWhereInput = q
    ? {
        OR: [
          { title: { contains: q, mode: "insensitive" } },
          { isbn: { contains: q } },
          { author: { nameEn: { contains: q, mode: "insensitive" } } },
          { author: { nameAr: { contains: q } } },
        ],
      }
    : {};
  const books = await db.book.findMany({ where, orderBy: { createdAt: "desc" }, include: { author: true }, take: 500 });

  return (
    <>
      <PageTitle title={`Books (${books.length})`}>
        <div className="flex gap-2">
          <form className="flex gap-2">
            <input name="q" defaultValue={q} placeholder="Search title, author, ISBN" className="input w-60" />
            <button className="btn-outline">Search</button>
          </form>
          <Link href="/admin/books/new" className="btn-primary">+ Add book</Link>
        </div>
      </PageTitle>
      <Flash searchParams={searchParams} />
      <div className="overflow-x-auto rounded-lg border border-gold-200 bg-white shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-parchment text-xs tracking-wide text-ink/60 uppercase">
            <tr>{["Title", "Author", "Lang", "Price", "Stock", "Sold", "Status"].map((h) => <th key={h} className="p-3 text-start">{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-gold-100">
            {books.map((b) => (
              <tr key={b.id} className="hover:bg-gold-50/50">
                <td className="p-3"><Link href={`/admin/books/${b.id}`} dir="auto" className="font-semibold text-burgundy-700 hover:underline">{b.title}</Link></td>
                <td className="p-3">{b.author.nameEn}</td>
                <td className="p-3">{b.language}</td>
                <td className="p-3 whitespace-nowrap">
                  {b.salePriceCents != null ? (
                    <><span className="font-semibold">{formatPrice(b.salePriceCents)}</span> <s className="text-ink/45">{formatPrice(b.priceCents)}</s></>
                  ) : formatPrice(b.priceCents)}
                </td>
                <td className="p-3"><Badge tone={b.stock === 0 ? "bad" : b.stock <= 3 ? "warn" : "neutral"}>{b.stock}</Badge></td>
                <td className="p-3">{b.soldCount}</td>
                <td className="p-3 space-x-1">
                  {b.isActive ? <Badge tone="good">Visible</Badge> : <Badge tone="bad">Hidden</Badge>}
                  {b.isFeatured && <Badge tone="info">Pick</Badge>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
