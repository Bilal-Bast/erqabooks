import { db } from "@/lib/db";
import { deleteCategory, saveCategory } from "@/lib/actions/admin";
import { Field, Flash, PageTitle, Panel } from "@/components/admin/ui";
import { ConfirmButton } from "@/components/admin/ConfirmButton";

export const metadata = { title: "Categories" };

export default async function CategoriesAdmin({ searchParams }: PageProps<"/admin/categories">) {
  const categories = await db.category.findMany({ orderBy: { sortOrder: "asc" }, include: { _count: { select: { books: true } } } });
  return (
    <>
      <PageTitle title="Categories" />
      <Flash searchParams={searchParams} />
      <Panel title="Add category" className="mb-6">
        <CategoryRow />
      </Panel>
      <div className="space-y-3">
        {categories.map((c) => (
          <Panel key={c.id}>
            <CategoryRow category={c} count={c._count.books} />
          </Panel>
        ))}
      </div>
    </>
  );
}

function CategoryRow({
  category,
  count,
}: {
  category?: { id: string; slug: string; nameEn: string; nameAr: string; sortOrder: number; imageUrl: string | null };
  count?: number;
}) {
  return (
    <form action={saveCategory} className="grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_80px_1fr_auto]">
      {category && <input type="hidden" name="id" value={category.id} />}
      <Field label="Name (English)"><input name="nameEn" required defaultValue={category?.nameEn} className="input" /></Field>
      <Field label="Name (Arabic)"><input name="nameAr" required defaultValue={category?.nameAr} dir="rtl" className="input" /></Field>
      <Field label="Slug"><input name="slug" defaultValue={category?.slug} placeholder="auto" className="input" /></Field>
      <Field label="Order"><input name="sortOrder" type="number" defaultValue={category?.sortOrder ?? 0} className="input" /></Field>
      <Field label={category?.imageUrl ? "Replace image" : "Tile image (optional)"}>
        <input name="image" type="file" accept="image/*" className="block w-full text-xs" />
      </Field>
      <div className="flex items-center gap-2">
        <button type="submit" className="btn-primary">{category ? "Save" : "Add"}</button>
        {category && (
          <ConfirmButton formAction={deleteCategory} message={`Delete this category? (${count} books will simply lose this category)`}>
            Delete
          </ConfirmButton>
        )}
      </div>
      {category && <p className="text-xs text-ink/50 lg:col-span-6">{count} books{category.imageUrl && <> · <label className="inline-flex items-center gap-1"><input type="checkbox" name="removeImage" /> remove image</label></>}</p>}
    </form>
  );
}
