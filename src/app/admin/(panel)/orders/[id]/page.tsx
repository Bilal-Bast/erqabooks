import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { updateOrder } from "@/lib/actions/admin";
import { Badge, Field, Flash, PageTitle, Panel, PAYMENT_TONE, STATUS_TONE } from "@/components/admin/ui";

export const metadata = { title: "Order" };

export default async function OrderDetail({ params, searchParams }: PageProps<"/admin/orders/[id]">) {
  const { id } = await params;
  const order = await db.order.findUnique({
    where: { id },
    include: { items: true, zone: true, coupon: true, user: { select: { email: true } } },
  });
  if (!order) notFound();
  const whatsapp = `https://wa.me/${order.customerPhone.replace(/\D/g, "")}`;

  return (
    <>
      <PageTitle title={`Order #${order.number}`}>
        <div className="flex gap-2">
          <Badge tone={STATUS_TONE[order.status]}>{order.status}</Badge>
          <Badge tone={PAYMENT_TONE[order.paymentStatus]}>{order.paymentMethod} · {order.paymentStatus}</Badge>
        </div>
      </PageTitle>
      <Flash searchParams={searchParams} />
      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <Panel title="Items">
            <table className="w-full text-sm">
              <tbody className="divide-y divide-gold-100">
                {order.items.map((i) => (
                  <tr key={i.id}>
                    <td className="py-2"><Link href={`/admin/books/${i.bookId}`} dir="auto" className="hover:text-burgundy-700">{i.title}</Link></td>
                    <td className="py-2 text-ink/60">{formatPrice(i.unitPriceCents)} × {i.quantity}</td>
                    <td className="py-2 text-end font-semibold">{formatPrice(i.unitPriceCents * i.quantity)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <dl className="mt-4 space-y-1 border-t border-gold-100 pt-4 text-sm">
              <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatPrice(order.subtotalCents)}</dd></div>
              <div className="flex justify-between"><dt>Delivery ({order.zone.nameEn})</dt><dd>{formatPrice(order.deliveryFeeCents)}</dd></div>
              {order.discountCents > 0 && (
                <div className="flex justify-between text-emerald-700"><dt>Discount {order.coupon ? `(${order.coupon.code})` : ""}</dt><dd>−{formatPrice(order.discountCents)}</dd></div>
              )}
              <div className="flex justify-between pt-2 text-lg font-semibold text-burgundy-800"><dt>Total</dt><dd>{formatPrice(order.totalCents)}</dd></div>
            </dl>
          </Panel>
          <Panel title="Customer & delivery">
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              <div><dt className="text-ink/55">Name</dt><dd className="font-medium">{order.customerName}</dd></div>
              <div>
                <dt className="text-ink/55">Phone</dt>
                <dd className="font-medium">
                  <a href={`tel:${order.customerPhone}`} className="hover:underline">{order.customerPhone}</a>{" "}
                  · <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="text-emerald-700 hover:underline">WhatsApp</a>
                </dd>
              </div>
              <div><dt className="text-ink/55">Email</dt><dd className="font-medium">{order.customerEmail || order.user?.email || "—"}</dd></div>
              <div><dt className="text-ink/55">Account</dt><dd className="font-medium">{order.userId ? "Registered customer" : "Guest"}</dd></div>
              <div><dt className="text-ink/55">City</dt><dd className="font-medium">{order.zone.nameEn} ({order.zone.country === "LB" ? "Lebanon" : "Syria"})</dd></div>
              <div><dt className="text-ink/55">Address</dt><dd className="font-medium">{order.street}</dd></div>
              {order.notes && <div className="sm:col-span-2"><dt className="text-ink/55">Customer notes</dt><dd className="font-medium">{order.notes}</dd></div>}
              <div><dt className="text-ink/55">Placed</dt><dd className="font-medium">{order.createdAt.toLocaleString("en-GB")}</dd></div>
              <div><dt className="text-ink/55">Site language</dt><dd className="font-medium">{order.locale.toUpperCase()}</dd></div>
              <div><dt className="text-ink/55">Delivery provider</dt><dd className="font-medium">{order.deliveryProvider ?? "—"} {order.externalDeliveryId ? `· ${order.externalDeliveryId}` : ""}</dd></div>
            </dl>
          </Panel>
        </div>

        <Panel title="Update order" className="h-fit">
          <form action={updateOrder} className="space-y-4">
            <input type="hidden" name="id" value={order.id} />
            <Field label="Order status">
              <select name="status" defaultValue={order.status} className="input">
                {["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"].map((s) => <option key={s}>{s}</option>)}
              </select>
            </Field>
            <Field label="Payment status">
              <select name="paymentStatus" defaultValue={order.paymentStatus} className="input">
                <option value="UNPAID">UNPAID (cash on delivery)</option>
                <option value="AWAITING_TRANSFER">AWAITING_TRANSFER</option>
                <option value="PAID">PAID</option>
              </select>
            </Field>
            <Field label="Internal notes">
              <textarea name="adminNotes" rows={3} defaultValue={order.adminNotes ?? ""} className="input" />
            </Field>
            <p className="text-xs text-ink/55">Cancelling an order returns its books to stock.</p>
            <button type="submit" className="btn-primary w-full">Save changes</button>
          </form>
        </Panel>
      </div>
    </>
  );
}
