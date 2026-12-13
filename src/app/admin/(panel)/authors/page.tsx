import { db } from "@/lib/db";
import { deleteAuthor, saveAuthor } from "@/lib/actions/admin";
import type { Author } from "@/generated/prisma/client";
import { Field, Flash, PageTitle } from "@/components/admin/ui";
import { ConfirmButton } from "@/components/admin/ConfirmButton";

export const metadata = { title: "Authors" };

export default async function AuthorsAdmin({ searchParams }: PageProps<"/admin/authors">) {
  const authors = await db.author.findMany({ orderBy: { nameEn: "asc" }, include: { _count: { select: { books: true } } } });
  return (
    <>
      <PageTitle title={`Authors (${authors.length})`} />
      <Flash searchParams={searchParams} />
      <details className="mb-6 rounded-lg border border-gold-200 bg-white p-5 shadow-sm" open={authors.length === 0}>
        <summary className="cursor-pointer font-semibold text-burgundy-800">+ Add author</summary>
        <div className="mt-4"><AuthorForm /></div>
      </details>
      <div className="space-y-3">
        {authors.map((a) => (
          <details key={a.id} className="rounded-lg border border-gold-200 bg-white p-5 shadow-sm">
            <summary className="flex cursor-pointer items-center justify-between gap-4">
              <span className="font-semibold">{a.nameEn} <span className="font-normal text-ink/55">· {a.nameAr}</span></span>
              <span className="text-xs text-ink/55">{a._count.books} books{a.featured && " · featured"}</span>
            </summary>
            <div className="mt-4"><AuthorForm author={a} /></div>
          </details>
        ))}
      </div>
    </>
  );
}

function AuthorForm({ author }: { author?: Author }) {
  return (
    <form action={saveAuthor} className="grid gap-4 sm:grid-cols-2">
      {author && <input type="hidden" name="id" value={author.id} />}
      <Field label="Name (English) *"><input name="nameEn" required defaultValue={author?.nameEn} className="input" /></Field>
      <Field label="Name (Arabic) *"><input name="nameAr" required defaultValue={author?.nameAr} dir="rtl" className="input" /></Field>
      <Field label="Bio (English)"><textarea name="bioEn" rows={3} defaultValue={author?.bioEn ?? ""} className="input" /></Field>
      <Field label="Bio (Arabic)"><textarea name="bioAr" rows={3} defaultValue={author?.bioAr ?? ""} dir="rtl" className="input" /></Field>
      <Field label="Slug"><input name="slug" defaultValue={author?.slug} placeholder="auto" className="input" /></Field>
      <Field label="Photo">
        <input name="photo" type="file" accept="image/*" className="block w-full text-sm" />
        {author?.photoUrl && <label className="mt-1 flex items-center gap-1 text-xs"><input type="checkbox" name="removePhoto" /> remove current photo</label>}
      </Field>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="featured" defaultChecked={author?.featured} className="h-4 w-4 accent-burgundy-700" /> Show in “Featured Authors” on the homepage</label>
      <div className="flex justify-end gap-2">
        {author && <ConfirmButton formAction={deleteAuthor} message="Delete this author?">Delete</ConfirmButton>}
        <button type="submit" className="btn-primary">{author ? "Save" : "Add author"}</button>
      </div>
    </form>
  );
}
