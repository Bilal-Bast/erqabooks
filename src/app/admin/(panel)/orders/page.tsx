import Link from "next/link";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import type { OrderStatus, Prisma } from "@/generated/prisma/client";
import { Badge, PageTitle, PAYMENT_TONE, STATUS_TONE } from "@/components/admin/ui";

export const metadata = { title: "Orders" };
const STATUSES: OrderStatus[] = ["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"];

export default async function OrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  const sp = await searchParams;
  const status = STATUSES.find((s) => s === sp.status);
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const where: Prisma.OrderWhereInput = {
    ...(status ? { status } : {}),
    ...(sp.payment === "awaiting" ? { paymentStatus: "AWAITING_TRANSFER" } : {}),
    ...(q
      ? {
          OR: [
            { customerName: { contains: q, mode: "insensitive" } },
            { customerPhone: { contains: q } },
            ...(Number.isInteger(Number(q.replace("#", ""))) ? [{ number: Number(q.replace("#", "")) }] : []),
          ],
        }
      : {}),
  };
  const orders = await db.order.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 200,
    include: { zone: true, _count: { select: { items: true } } },
  });

  const tab = (s?: string, label?: string) => (
    <Link
      key={label}
      href={s ? `/admin/orders?status=${s}` : "/admin/orders"}
      className={`rounded-full px-3 py-1.5 text-sm ${status === s ? "bg-burgundy-700 text-cream" : "bg-white text-ink/70 ring-1 ring-gold-200 hover:bg-gold-50"}`}
    >
      {label}
    </Link>
  );

  return (
    <>
      <PageTitle title="Orders">
        <form className="flex gap-2">
          {status && <input type="hidden" name="status" value={status} />}
          <input name="q" defaultValue={q} placeholder="Search name, phone or #" className="input w-64" />
          <button className="btn-primary">Search</button>
        </form>
      </PageTitle>
      <div className="mb-4 flex flex-wrap gap-2">
        {tab(undefined, "All")}
        {STATUSES.map((s) => tab(s, s.charAt(0) + s.slice(1).toLowerCase()))}
        <Link href="/admin/orders?payment=awaiting" className="rounded-full bg-amber-50 px-3 py-1.5 text-sm text-amber-800 ring-1 ring-amber-200">Awaiting transfer</Link>
      </div>
      <div className="overflow-x-auto rounded-lg border border-gold-200 bg-white shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-parchment text-start text-xs tracking-wide text-ink/60 uppercase">
            <tr>
              {["#", "Date", "Customer", "Phone", "City", "Items", "Status", "Payment", "Total"].map((h) => (
                <th key={h} className="p-3 text-start">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gold-100">
            {orders.map((o) => (
              <tr key={o.id} className="hover:bg-gold-50/50">
                <td className="p-3"><Link href={`/admin/orders/${o.id}`} className="font-semibold text-burgundy-700 hover:underline">#{o.number}</Link></td>
                <td className="p-3 whitespace-nowrap text-ink/60">{o.createdAt.toLocaleString("en-GB", { dateStyle: "short", timeStyle: "short" })}</td>
                <td className="p-3">{o.customerName}</td>
                <td className="p-3 whitespace-nowrap">{o.customerPhone}</td>
                <td className="p-3">{o.zone.nameEn}, {o.zone.country}</td>
                <td className="p-3">{o._count.items}</td>
                <td className="p-3"><Badge tone={STATUS_TONE[o.status]}>{o.status}</Badge></td>
                <td className="p-3"><Badge tone={PAYMENT_TONE[o.paymentStatus]}>{o.paymentMethod} · {o.paymentStatus.replace("_", " ").toLowerCase()}</Badge></td>
                <td className="p-3 font-semibold">{formatPrice(o.totalCents)}</td>
              </tr>
            ))}
            {orders.length === 0 && <tr><td colSpan={9} className="p-8 text-center text-ink/50">No orders found.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
