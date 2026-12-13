import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary, getLocale } from "@/i18n/server";
import { getSettings } from "@/lib/catalog";
import { db } from "@/lib/db";
import { fmt } from "@/i18n/dictionary";
import { formatDate, formatPrice, pick } from "@/lib/format";
import { ClearCart } from "@/components/checkout/ClearCart";

export const metadata: Metadata = { robots: { index: false } };

export default async function OrderPage({ params, searchParams }: PageProps<"/[lang]/order/[token]">) {
  const [{ token }, sp] = await Promise.all([params, searchParams]);
  const [locale, dict, settings] = await Promise.all([getLocale(), getDictionary(), getSettings()]);
  const order = await db.order.findUnique({ where: { publicToken: token }, include: { items: true, zone: true } });
  if (!order) notFound();
  const t = dict.order;
  const instructions =
    order.paymentMethod === "WHISH"
      ? pick(settings, "whishInstructions", locale)
      : order.paymentMethod === "OMT"
        ? pick(settings, "omtInstructions", locale)
        : null;

  return (
    <div className="container-page max-w-3xl py-14">
      {sp.placed === "1" && <ClearCart />}
      <div className="text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-burgundy-700 text-3xl text-gold-200">✓</span>
        <h1 className="mt-5 text-4xl font-semibold text-burgundy-800">{t.thanks}</h1>
        <p className="mt-2 font-semibold text-gold-700">{fmt(t.number, { number: order.number })}</p>
        <p className="mx-auto mt-3 max-w-lg text-ink/70">{t.received}</p>
      </div>

      {instructions && order.paymentStatus !== "PAID" && (
        <div className="mt-10 rounded-lg border-2 border-gold-400 bg-gold-50 p-6">
          <h2 className="text-xl font-semibold text-burgundy-800">{t.transferTitle}</h2>
          <p className="mt-2 text-ink/80">{instructions}</p>
          <p className="mt-3 text-lg font-semibold text-burgundy-700" dir="ltr">
            {formatPrice(order.totalCents)} · #{order.number}
          </p>
        </div>
      )}

      <div className="card mt-10 divide-y divide-gold-100">
        <div className="grid gap-4 p-6 text-sm sm:grid-cols-3">
          <div><p className="text-ink/55">{t.status}</p><p className="font-semibold">{t.statuses[order.status]}</p></div>
          <div><p className="text-ink/55">{t.payment}</p><p className="font-semibold">{t.methods[order.paymentMethod]} · {t.paymentStatuses[order.paymentStatus]}</p></div>
          <div><p className="text-ink/55">{dict.account.date}</p><p className="font-semibold">{formatDate(order.createdAt, locale)}</p></div>
        </div>
        <div className="p-6">
          <h2 className="mb-3 font-semibold text-burgundy-800">{t.items}</h2>
          <ul className="space-y-2 text-sm">
            {order.items.map((i) => (
              <li key={i.id} className="flex justify-between gap-4">
                <span dir="auto">{i.title} <span className="text-ink/50">× {i.quantity}</span></span>
                <span dir="ltr">{formatPrice(i.unitPriceCents * i.quantity)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-1 border-t border-gold-100 pt-4 text-sm">
            <div className="flex justify-between"><dt>{dict.checkout.subtotal}</dt><dd dir="ltr">{formatPrice(order.subtotalCents)}</dd></div>
            <div className="flex justify-between"><dt>{dict.checkout.deliveryFee}</dt><dd dir="ltr">{formatPrice(order.deliveryFeeCents)}</dd></div>
            {order.discountCents > 0 && (
              <div className="flex justify-between text-emerald-700"><dt>{dict.checkout.discount}</dt><dd dir="ltr">−{formatPrice(order.discountCents)}</dd></div>
            )}
            <div className="flex justify-between pt-2 text-lg font-semibold text-burgundy-800"><dt>{dict.checkout.total}</dt><dd dir="ltr">{formatPrice(order.totalCents)}</dd></div>
          </dl>
        </div>
        <div className="p-6 text-sm">
          <h2 className="mb-2 font-semibold text-burgundy-800">{t.deliverTo}</h2>
          <p>{order.customerName} · <span dir="ltr">{order.customerPhone}</span></p>
          <p>{pick(order.zone, "name", locale)} — {order.street}</p>
        </div>
      </div>
      <div className="mt-8 text-center">
        <Link href={`/${locale}/shop`} className="btn-outline">{dict.cart.continue}</Link>
      </div>
    </div>
  );
}
