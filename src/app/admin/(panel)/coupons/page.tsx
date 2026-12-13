import { db } from "@/lib/db";
import { deleteCoupon, saveCoupon } from "@/lib/actions/admin";
import type { Coupon } from "@/generated/prisma/client";
import { Field, Flash, PageTitle, Panel } from "@/components/admin/ui";
import { ConfirmButton } from "@/components/admin/ConfirmButton";

export const metadata = { title: "Coupons" };

export default async function CouponsAdmin({ searchParams }: PageProps<"/admin/coupons">) {
  const coupons = await db.coupon.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <>
      <PageTitle title="Coupons" />
      <Flash searchParams={searchParams} />
      <div className="space-y-3">
        <Panel title="Add coupon"><CouponForm /></Panel>
        {coupons.map((c) => <Panel key={c.id}><CouponForm coupon={c} /></Panel>)}
      </div>
    </>
  );
}

function CouponForm({ coupon }: { coupon?: Coupon }) {
  const value = coupon ? (coupon.type === "PERCENT" ? coupon.value : coupon.value / 100) : "";
  return (
    <form action={saveCoupon} className="grid items-end gap-3 sm:grid-cols-3 lg:grid-cols-[1fr_110px_90px_100px_90px_140px_auto_auto]">
      {coupon && <input type="hidden" name="id" value={coupon.id} />}
      <Field label="Code"><input name="code" required defaultValue={coupon?.code} className="input uppercase" /></Field>
      <Field label="Type">
        <select name="type" defaultValue={coupon?.type ?? "PERCENT"} className="input">
          <option value="PERCENT">% off</option>
          <option value="FIXED">$ off</option>
        </select>
      </Field>
      <Field label="Value"><input name="value" type="number" step="0.01" min="0" required defaultValue={value} className="input" /></Field>
      <Field label="Min order $"><input name="minOrder" type="number" step="0.01" min="0" defaultValue={coupon ? coupon.minOrderCents / 100 : ""} className="input" /></Field>
      <Field label="Max uses"><input name="usageLimit" type="number" min="1" defaultValue={coupon?.usageLimit ?? ""} placeholder="∞" className="input" /></Field>
      <Field label="Expires"><input name="expiresAt" type="date" defaultValue={coupon?.expiresAt?.toISOString().slice(0, 10) ?? ""} className="input" /></Field>
      <label className="flex items-center gap-2 pb-2.5 text-sm"><input type="checkbox" name="isActive" defaultChecked={coupon?.isActive ?? true} className="h-4 w-4 accent-burgundy-700" /> Active</label>
      <div className="flex gap-1">
        <button type="submit" className="btn-primary">{coupon ? "Save" : "Add"}</button>
        {coupon && <ConfirmButton formAction={deleteCoupon} message="Delete this coupon? (Used coupons are deactivated instead.)">Delete</ConfirmButton>}
      </div>
      {coupon && <p className="text-xs text-ink/50 lg:col-span-8">Used {coupon.usedCount} times</p>}
    </form>
  );
}
