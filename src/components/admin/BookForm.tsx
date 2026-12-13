import { connection } from "next/server";
import Link from "next/link";
import { db } from "@/lib/db";
import { saveBook, deleteBook } from "@/lib/actions/admin";
import type { Book } from "@/generated/prisma/client";
import { Field, Panel } from "./ui";
import { ConfirmButton } from "./ConfirmButton";

const dollars = (c: number | null | undefined) => (c == null ? "" : (c / 100).toFixed(2));

export async function BookForm({ book, categoryIds = [] }: { book?: Book; categoryIds?: string[] }) {
  await connection();
  const [authors, categories] = await Promise.all([
    db.author.findMany({ orderBy: { nameEn: "asc" } }),
    db.category.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);

  return (
    <form action={saveBook} className="grid gap-6 xl:grid-cols-[1fr_340px]">
      {book && <input type="hidden" name="id" value={book.id} />}
      <div className="space-y-6">
        <Panel title="Book details">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Title *" className="sm:col-span-2">
              <input name="title" required defaultValue={book?.title} dir="auto" className="input" />
            </Field>
            <Field label="Author *">
              <select name="authorId" required defaultValue={book?.authorId ?? ""} className="input">
                <option value="" disabled>Choose author…</option>
                {authors.map((a) => (
                  <option key={a.id} value={a.id}>{a.nameEn} — {a.nameAr}</option>
                ))}
              </select>
              <Link href="/admin/authors" className="mt-1 inline-block text-xs text-burgundy-700 hover:underline">+ Add a new author</Link>
            </Field>
            <Field label="Book language *">
              <select name="language" defaultValue={book?.language ?? "AR"} className="input">
                <option value="AR">Arabic</option>
                <option value="EN">English</option>
              </select>
            </Field>
            <Field label="Description" className="sm:col-span-2">
              <textarea name="description" rows={6} defaultValue={book?.description} dir="auto" className="input" />
            </Field>
            <Field label="Publisher"><input name="publisher" defaultValue={book?.publisher ?? ""} dir="auto" className="input" /></Field>
            <Field label="Year published"><input name="publishedYear" type="number" defaultValue={book?.publishedYear ?? ""} className="input" /></Field>
            <Field label="Pages"><input name="pages" type="number" min={1} defaultValue={book?.pages ?? ""} className="input" /></Field>
            <Field label="ISBN"><input name="isbn" defaultValue={book?.isbn ?? ""} className="input" /></Field>
            <Field label="URL slug (optional)" className="sm:col-span-2">
              <input name="slug" defaultValue={book?.slug} placeholder="generated from title" dir="auto" className="input" />
            </Field>
          </div>
        </Panel>
        <Panel title="Categories">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {categories.map((c) => (
              <label key={c.id} className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="categoryIds" value={c.id} defaultChecked={categoryIds.includes(c.id)} className="h-4 w-4 accent-burgundy-700" />
                {c.nameEn} <span className="text-ink/45">{c.nameAr}</span>
              </label>
            ))}
          </div>
        </Panel>
      </div>

      <div className="space-y-6">
        <Panel title="Price & stock (USD)">
          <div className="grid grid-cols-2 gap-4">
            <Field label="Price *"><input name="price" type="number" step="0.01" min="0" required defaultValue={dollars(book?.priceCents)} className="input" /></Field>
            <Field label="Sale price"><input name="salePrice" type="number" step="0.01" min="0" defaultValue={dollars(book?.salePriceCents)} placeholder="none" className="input" /></Field>
            <Field label="Stock"><input name="stock" type="number" min="0" defaultValue={book?.stock ?? 10} className="input" /></Field>
          </div>
        </Panel>
        <Panel title="Cover">
          {book?.coverUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={book.coverUrl} alt="" className="mb-3 w-32 rounded shadow" />
          ) : (
            <p className="mb-3 text-xs text-ink/55">No cover uploaded — an elegant generated cover is shown instead.</p>
          )}
          <input name="cover" type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="block w-full text-sm" />
          {book?.coverUrl && (
            <label className="mt-2 flex items-center gap-2 text-sm">
              <input type="checkbox" name="removeCover" className="accent-burgundy-700" /> Remove current cover
            </label>
          )}
        </Panel>
        <Panel title="Visibility">
          <div className="space-y-2 text-sm">
            <label className="flex items-center gap-2"><input type="checkbox" name="isActive" defaultChecked={book?.isActive ?? true} className="h-4 w-4 accent-burgundy-700" /> Visible in store</label>
            <label className="flex items-center gap-2"><input type="checkbox" name="isFeatured" defaultChecked={book?.isFeatured} className="h-4 w-4 accent-burgundy-700" /> Editor&apos;s pick (homepage)</label>
            <label className="flex items-center gap-2"><input type="checkbox" name="isBestSeller" defaultChecked={book?.isBestSeller} className="h-4 w-4 accent-burgundy-700" /> Pin to best sellers</label>
          </div>
        </Panel>
        <div className="flex items-center gap-3">
          <button type="submit" className="btn-primary flex-1">Save book</button>
          {book && (
            <ConfirmButton formAction={deleteBook} message="Delete this book? Books that appear in orders are hidden instead.">
              Delete
            </ConfirmButton>
          )}
        </div>
      </div>
    </form>
  );
}
