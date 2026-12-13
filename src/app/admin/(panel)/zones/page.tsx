import { db } from "@/lib/db";
import { deleteZone, saveZone } from "@/lib/actions/admin";
import type { DeliveryZone } from "@/generated/prisma/client";
import { Field, Flash, PageTitle, Panel } from "@/components/admin/ui";
import { ConfirmButton } from "@/components/admin/ConfirmButton";

export const metadata = { title: "Delivery zones" };

export default async function ZonesAdmin({ searchParams }: PageProps<"/admin/zones">) {
  const zones = await db.deliveryZone.findMany({ orderBy: [{ country: "asc" }, { sortOrder: "asc" }] });
  return (
    <>
      <PageTitle title="Delivery zones & fees" />
      <p className="-mt-4 mb-6 text-sm text-ink/60">Customers pick one of these cities/regions at checkout; its fee is added to the order.</p>
      <Flash searchParams={searchParams} />
      <Panel title="Add zone" className="mb-6"><ZoneForm /></Panel>
      {(["LB", "SY"] as const).map((country) => (
        <Panel key={country} title={country === "LB" ? "Lebanon" : "Syria"} className="mb-6">
          <div className="divide-y divide-gold-100">
            {zones.filter((z) => z.country === country).map((z) => (
              <div key={z.id} className="py-3"><ZoneForm zone={z} /></div>
            ))}
          </div>
        </Panel>
      ))}
    </>
  );
}

function ZoneForm({ zone }: { zone?: DeliveryZone }) {
  return (
    <form action={saveZone} className="grid items-end gap-3 sm:grid-cols-3 lg:grid-cols-[100px_1fr_1fr_100px_80px_auto_auto]">
      {zone && <input type="hidden" name="id" value={zone.id} />}
      <Field label="Country">
        <select name="country" defaultValue={zone?.country ?? "LB"} className="input">
          <option value="LB">Lebanon</option>
          <option value="SY">Syria</option>
        </select>
      </Field>
      <Field label="Name (English)"><input name="nameEn" required defaultValue={zone?.nameEn} className="input" /></Field>
      <Field label="Name (Arabic)"><input name="nameAr" required defaultValue={zone?.nameAr} dir="rtl" className="input" /></Field>
      <Field label="Fee $"><input name="fee" type="number" step="0.01" min="0" required defaultValue={zone ? zone.feeCents / 100 : ""} className="input" /></Field>
      <Field label="Order"><input name="sortOrder" type="number" defaultValue={zone?.sortOrder ?? 0} className="input" /></Field>
      <label className="flex items-center gap-2 pb-2.5 text-sm"><input type="checkbox" name="isActive" defaultChecked={zone?.isActive ?? true} className="h-4 w-4 accent-burgundy-700" /> Active</label>
      <div className="flex gap-1">
        <button type="submit" className="btn-primary">{zone ? "Save" : "Add"}</button>
        {zone && <ConfirmButton formAction={deleteZone} message="Delete this zone? (Zones used by orders are deactivated instead.)">Delete</ConfirmButton>}
      </div>
    </form>
  );
}
