import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { BookForm } from "@/components/admin/BookForm";
import { Flash, PageTitle } from "@/components/admin/ui";

export const metadata = { title: "Edit book" };

export default async function EditBook({ params, searchParams }: PageProps<"/admin/books/[id]">) {
  const { id } = await params;
  const book = await db.book.findUnique({ where: { id }, include: { categories: true } });
  if (!book) notFound();
  return (
    <>
      <PageTitle title="Edit book">
        <a href={`/en/book/${book.slug}`} target="_blank" className="text-sm text-burgundy-700 hover:underline">View in store ↗</a>
      </PageTitle>
      <Flash searchParams={searchParams} />
      <BookForm book={book} categoryIds={book.categories.map((c) => c.categoryId)} />
    </>
  );
}
