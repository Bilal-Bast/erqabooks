import Link from "next/link";
import { connection } from "next/server";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { Badge, PageTitle, Panel, STATUS_TONE, PAYMENT_TONE } from "@/components/admin/ui";

export const metadata = { title: "Dashboard" };

export default async function Dashboard() {
  await connection();
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  const startOfMonth = new Date(startOfDay.getFullYear(), startOfDay.getMonth(), 1);
  const notCancelled = { status: { not: "CANCELLED" as const } };

  const [today, month, pending, awaiting, lowStock, recent, unreadMessages, pendingReviews] = await Promise.all([
    db.order.aggregate({ where: { ...notCancelled, createdAt: { gte: startOfDay } }, _count: true, _sum: { totalCents: true } }),
    db.order.aggregate({ where: { ...notCancelled, createdAt: { gte: startOfMonth } }, _count: true, _sum: { totalCents: true } }),
    db.order.count({ where: { status: "PENDING" } }),
    db.order.count({ where: { paymentStatus: "AWAITING_TRANSFER", status: { not: "CANCELLED" } } }),
    db.book.findMany({ where: { isActive: true, stock: { lte: 3 } }, orderBy: { stock: "asc" }, take: 10, select: { id: true, title: true, stock: true } }),
    db.order.findMany({ orderBy: { createdAt: "desc" }, take: 8, include: { zone: true } }),
    db.contactMessage.count({ where: { isRead: false } }),
    db.review.count({ where: { approved: false } }),
  ]);

  const stats = [
    ["Orders today", today._count, formatPrice(today._sum.totalCents ?? 0)],
    ["This month", month._count, formatPrice(month._sum.totalCents ?? 0)],
    ["Pending orders", pending, "need confirmation"],
    ["Awaiting transfer", awaiting, "Whish / OMT"],
  ] as const;

  return (
    <>
      <PageTitle title="Dashboard" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map(([label, value, sub]) => (
          <div key={label} className="rounded-lg border border-gold-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold tracking-wide text-ink/55 uppercase">{label}</p>
            <p className="mt-2 font-[family-name:var(--font-playfair)] text-3xl text-burgundy-800">{value}</p>
            <p className="text-sm text-gold-700">{sub}</p>
          </div>
        ))}
      </div>

      {(unreadMessages > 0 || pendingReviews > 0) && (
        <div className="mt-6 flex flex-wrap gap-3 text-sm">
          {unreadMessages > 0 && <Link href="/admin/messages" className="rounded-md bg-gold-100 px-3 py-2 text-burgundy-800">{unreadMessages} unread messages →</Link>}
          {pendingReviews > 0 && <Link href="/admin/reviews" className="rounded-md bg-gold-100 px-3 py-2 text-burgundy-800">{pendingReviews} reviews to approve →</Link>}
        </div>
      )}

      <div className="mt-8 grid gap-6 xl:grid-cols-[1fr_320px]">
        <Panel title="Recent orders">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <tbody className="divide-y divide-gold-100">
                {recent.map((o) => (
                  <tr key={o.id}>
                    <td className="py-2.5"><Link href={`/admin/orders/${o.id}`} className="font-semibold text-burgundy-700 hover:underline">#{o.number}</Link></td>
                    <td className="py-2.5">{o.customerName}</td>
                    <td className="py-2.5 text-ink/60">{o.zone.nameEn}</td>
                    <td className="py-2.5"><Badge tone={STATUS_TONE[o.status]}>{o.status}</Badge></td>
                    <td className="py-2.5"><Badge tone={PAYMENT_TONE[o.paymentStatus]}>{o.paymentMethod}</Badge></td>
                    <td className="py-2.5 text-end font-semibold">{formatPrice(o.totalCents)}</td>
                  </tr>
                ))}
                {recent.length === 0 && <tr><td className="py-6 text-center text-ink/50">No orders yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </Panel>
        <Panel title="Low stock">
          <ul className="space-y-2 text-sm">
            {lowStock.map((b) => (
              <li key={b.id} className="flex justify-between gap-3">
                <Link href={`/admin/books/${b.id}`} dir="auto" className="truncate hover:text-burgundy-700">{b.title}</Link>
                <Badge tone={b.stock === 0 ? "bad" : "warn"}>{b.stock}</Badge>
              </li>
            ))}
            {lowStock.length === 0 && <li className="text-ink/50">All books are well stocked.</li>}
          </ul>
        </Panel>
      </div>
    </>
  );
}
