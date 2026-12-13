import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getDictionary, getLocale } from "@/i18n/server";
import { getCurrentUser } from "@/lib/auth";
import { logoutAction } from "@/lib/actions/store";
import { db } from "@/lib/db";
import { fmt } from "@/i18n/dictionary";
import { formatDate, formatPrice } from "@/lib/format";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDictionary()).account.title, robots: { index: false } };
}

export default async function AccountPage() {
  const [locale, dict, user] = await Promise.all([getLocale(), getDictionary(), getCurrentUser()]);
  if (!user) redirect(`/${locale}/account/login`);
  const orders = await db.order.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 50 });
  const t = dict.account;

  return (
    <div className="container-page py-12">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-gold-200 pb-6">
        <div>
          <h1 className="text-4xl font-semibold text-burgundy-800">{t.title}</h1>
          <p className="mt-1 text-ink/70">{fmt(t.hello, { name: user.name })} · <span dir="ltr">{user.email}</span></p>
        </div>
        <div className="flex gap-3">
          <Link href={`/${locale}/account/wishlist`} className="btn-outline">{t.wishlist}</Link>
          {user.role === "ADMIN" && <Link href="/admin" className="btn-gold">Admin</Link>}
          <form action={logoutAction}>
            <input type="hidden" name="locale" value={locale} />
            <button type="submit" className="btn bg-ink/5 text-ink hover:bg-ink/10">{t.logout}</button>
          </form>
        </div>
      </div>

      <h2 className="mb-4 text-2xl font-semibold text-burgundy-800">{t.orders}</h2>
      {orders.length === 0 ? (
        <p className="text-ink/60">{t.noOrders}</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-gold-100 bg-white">
          <table className="w-full text-sm">
            <thead className="bg-parchment text-start text-ink/70">
              <tr>
                <th className="p-3 text-start">#</th>
                <th className="p-3 text-start">{t.date}</th>
                <th className="p-3 text-start">{dict.order.status}</th>
                <th className="p-3 text-start">{dict.checkout.total}</th>
                <th className="p-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gold-100">
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className="p-3 font-semibold">#{o.number}</td>
                  <td className="p-3">{formatDate(o.createdAt, locale)}</td>
                  <td className="p-3">{dict.order.statuses[o.status]}</td>
                  <td className="p-3" dir="ltr">{formatPrice(o.totalCents)}</td>
                  <td className="p-3 text-end">
                    <Link href={`/${locale}/order/${o.publicToken}`} className="font-semibold text-burgundy-700 hover:underline">{t.view}</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
