import { db } from "@/lib/db";
import { deleteBanner, saveBanner } from "@/lib/actions/admin";
import type { Banner } from "@/generated/prisma/client";
import { Field, Flash, PageTitle, Panel } from "@/components/admin/ui";
import { ConfirmButton } from "@/components/admin/ConfirmButton";

export const metadata = { title: "Banners" };

export default async function BannersAdmin({ searchParams }: PageProps<"/admin/banners">) {
  const banners = await db.banner.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <>
      <PageTitle title="Homepage banners" />
      <p className="-mt-4 mb-6 text-sm text-ink/60">Slides in the homepage hero. Links can be store paths like <code>/shop?sale=1</code> — the language prefix is added automatically.</p>
      <Flash searchParams={searchParams} />
      <div className="space-y-4">
        {banners.map((b) => <Panel key={b.id}><BannerForm banner={b} /></Panel>)}
        <Panel title="Add banner"><BannerForm /></Panel>
      </div>
    </>
  );
}

function BannerForm({ banner }: { banner?: Banner }) {
  return (
    <form action={saveBanner} className="grid gap-4 sm:grid-cols-2">
      {banner && <input type="hidden" name="id" value={banner.id} />}
      <Field label="Title (English) *"><input name="titleEn" required defaultValue={banner?.titleEn} className="input" /></Field>
      <Field label="Title (Arabic) *"><input name="titleAr" required defaultValue={banner?.titleAr} dir="rtl" className="input" /></Field>
      <Field label="Subtitle (English)"><input name="subtitleEn" defaultValue={banner?.subtitleEn ?? ""} className="input" /></Field>
      <Field label="Subtitle (Arabic)"><input name="subtitleAr" defaultValue={banner?.subtitleAr ?? ""} dir="rtl" className="input" /></Field>
      <Field label="Button text (English)"><input name="ctaEn" defaultValue={banner?.ctaEn ?? ""} className="input" /></Field>
      <Field label="Button text (Arabic)"><input name="ctaAr" defaultValue={banner?.ctaAr ?? ""} dir="rtl" className="input" /></Field>
      <Field label="Link"><input name="link" defaultValue={banner?.link ?? ""} placeholder="/shop" className="input" /></Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Order"><input name="sortOrder" type="number" defaultValue={banner?.sortOrder ?? 0} className="input" /></Field>
        <label className="mt-6 flex items-center gap-2 text-sm"><input type="checkbox" name="isActive" defaultChecked={banner?.isActive ?? true} className="h-4 w-4 accent-burgundy-700" /> Active</label>
      </div>
      <Field label="Background image (optional)">
        <input name="image" type="file" accept="image/*" className="block w-full text-sm" />
        {banner?.imageUrl && <label className="mt-1 flex items-center gap-1 text-xs"><input type="checkbox" name="removeImage" /> remove current image</label>}
      </Field>
      <div className="flex items-end justify-end gap-2">
        {banner && <ConfirmButton formAction={deleteBanner} message="Delete this banner?">Delete</ConfirmButton>}
        <button type="submit" className="btn-primary">{banner ? "Save" : "Add banner"}</button>
      </div>
    </form>
  );
}
