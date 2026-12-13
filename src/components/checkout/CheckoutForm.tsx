"use client";

import { useActionState, useEffect, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useCart } from "@/components/providers/CartProvider";
import { useI18n } from "@/i18n/client";
import { placeOrderAction, quoteAction } from "@/lib/actions/store";
import { formatPrice, cn } from "@/lib/format";

type Zone = { id: string; country: "LB" | "SY"; name: string; feeCents: number };
type Quote = Awaited<ReturnType<typeof quoteAction>>;

export function CheckoutForm({
  zones,
  transfer,
  defaults,
  signedIn,
}: {
  zones: Zone[];
  transfer: { WHISH: string; OMT: string };
  defaults: { name: string; phone: string; email: string; zoneId: string; street: string };
  signedIn: boolean;
}) {
  const { items, ready } = useCart();
  const { dict, locale } = useI18n();
  const t = dict.checkout;
  const [state, action, placing] = useActionState(placeOrderAction, undefined);

  const defaultZone = zones.find((z) => z.id === defaults.zoneId);
  const [country, setCountry] = useState<"LB" | "SY">(defaultZone?.country ?? "LB");
  const [zoneId, setZoneId] = useState(defaultZone?.id ?? "");
  const [payment, setPayment] = useState<"COD" | "WHISH" | "OMT">("COD");
  const [couponInput, setCouponInput] = useState("");
  const [coupon, setCoupon] = useState("");
  const [quote, setQuote] = useState<Quote>(null);
  const [, startQuote] = useTransition();

  const lines = useMemo(() => items.map((i) => ({ bookId: i.bookId, quantity: i.quantity })), [items]);

  // Re-price on the server whenever the cart, city or coupon changes.
  useEffect(() => {
    if (!ready || !lines.length) return;
    startQuote(async () => setQuote(await quoteAction(lines, zoneId || null, coupon)));
  }, [ready, lines, zoneId, coupon]);

  if (!ready) return null;
  if (!items.length) {
    return (
      <div className="card p-12 text-center">
        <p className="text-ink/70">{dict.cart.empty}</p>
        <Link href={`/${locale}/shop`} className="btn-primary mt-6">{dict.cart.continue}</Link>
      </div>
    );
  }

  const countryZones = zones.filter((z) => z.country === country);
  const localSubtotal = items.reduce((s, i) => s + i.unitPriceCents * i.quantity, 0);
  const subtotal = quote?.subtotalCents ?? localSubtotal;
  const delivery = quote?.deliveryFeeCents ?? 0;
  const discount = quote?.discountCents ?? 0;
  const total = quote?.totalCents ?? subtotal;

  return (
    <form action={action} className="grid gap-10 lg:grid-cols-[1fr_400px]">
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="cart" value={JSON.stringify(lines)} />
      <input type="hidden" name="couponCode" value={quote?.couponApplied ? coupon : ""} />

      <div className="space-y-8">
        {!signedIn && (
          <p className="rounded-md border border-gold-200 bg-gold-50 p-4 text-sm text-burgundy-800">
            {t.guestNote}{" "}
            <Link href={`/${locale}/account/login?next=/${locale}/checkout`} className="font-semibold underline">
              {dict.account.login}
            </Link>
          </p>
        )}

        <fieldset className="card space-y-4 p-6">
          <legend className="px-2 font-display text-xl font-semibold text-burgundy-800">{t.contact}</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="co-name">{t.fullName} *</label>
              <input id="co-name" name="customerName" required defaultValue={defaults.name} className="input" autoComplete="name" />
            </div>
            <div>
              <label className="label" htmlFor="co-phone">{t.phone} *</label>
              <input id="co-phone" name="customerPhone" type="tel" required defaultValue={defaults.phone} className="input" dir="ltr" autoComplete="tel" placeholder="+961 …" />
            </div>
          </div>
          <div>
            <label className="label" htmlFor="co-email">{t.email}</label>
            <input id="co-email" name="customerEmail" type="email" defaultValue={defaults.email} className="input" autoComplete="email" />
          </div>
        </fieldset>

        <fieldset className="card space-y-4 p-6">
          <legend className="px-2 font-display text-xl font-semibold text-burgundy-800">{t.delivery}</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="co-country">{t.country} *</label>
              <select
                id="co-country"
                value={country}
                onChange={(e) => {
                  setCountry(e.target.value as "LB" | "SY");
                  setZoneId("");
                }}
                className="input"
              >
                <option value="LB">{t.lebanon}</option>
                <option value="SY">{t.syria}</option>
              </select>
            </div>
            <div>
              <label className="label" htmlFor="co-zone">{t.city} *</label>
              <select id="co-zone" name="zoneId" required value={zoneId} onChange={(e) => setZoneId(e.target.value)} className="input">
                <option value="">{t.chooseCity}</option>
                {countryZones.map((z) => (
                  <option key={z.id} value={z.id}>
                    {z.name} — {formatPrice(z.feeCents)}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="label" htmlFor="co-street">{t.street} *</label>
            <input id="co-street" name="street" required defaultValue={defaults.street} className="input" autoComplete="street-address" />
          </div>
          <div>
            <label className="label" htmlFor="co-notes">{t.notes}</label>
            <textarea id="co-notes" name="notes" rows={2} className="input" />
          </div>
        </fieldset>

        <fieldset className="card space-y-3 p-6">
          <legend className="px-2 font-display text-xl font-semibold text-burgundy-800">{t.payment}</legend>
          {(
            [
              ["COD", t.cod, t.codHint],
              ["WHISH", t.whish, transfer.WHISH],
              ["OMT", t.omt, transfer.OMT],
            ] as const
          ).map(([value, label, hint]) => (
            <label
              key={value}
              className={cn(
                "flex cursor-pointer gap-3 rounded-md border p-4 transition",
                payment === value ? "border-burgundy-700 bg-burgundy-50" : "border-gold-200 hover:border-gold-400",
              )}
            >
              <input
                type="radio"
                name="paymentMethod"
                value={value}
                checked={payment === value}
                onChange={() => setPayment(value)}
                className="mt-1 h-4 w-4 accent-burgundy-700"
              />
              <span>
                <span className="block font-semibold text-ink">{label}</span>
                {payment === value && <span className="mt-1 block text-sm text-ink/70">{hint}</span>}
                {payment === value && value !== "COD" && <span className="mt-1 block text-xs text-gold-700">{t.transferHint}</span>}
              </span>
            </label>
          ))}
        </fieldset>
      </div>

      <aside className="card h-fit space-y-4 p-6 lg:sticky lg:top-44">
        <h2 className="text-xl font-semibold text-burgundy-800">{t.summary}</h2>
        <ul className="max-h-64 space-y-2 overflow-y-auto text-sm">
          {items.map((i) => (
            <li key={i.bookId} className="flex justify-between gap-4">
              <span dir="auto" className="line-clamp-1">
                {i.title} <span className="text-ink/50">× {i.quantity}</span>
              </span>
              <span dir="ltr" className="shrink-0">{formatPrice(i.unitPriceCents * i.quantity)}</span>
            </li>
          ))}
        </ul>

        <div className="border-t border-gold-200 pt-4">
          <label className="label" htmlFor="co-coupon">{t.coupon}</label>
          <div className="flex gap-2">
            <input
              id="co-coupon"
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
              className="input uppercase"
              dir="ltr"
            />
            <button type="button" onClick={() => setCoupon(couponInput.trim())} className="btn-outline px-4">
              {t.applyCoupon}
            </button>
          </div>
          {coupon && quote?.couponError && <p className="mt-1 text-xs text-burgundy-600">{t.couponErrors[quote.couponError]}</p>}
          {coupon && quote?.couponApplied && <p className="mt-1 text-xs text-emerald-700">✓ {t.couponApplied}</p>}
        </div>

        <dl className="space-y-2 border-t border-gold-200 pt-4 text-sm">
          <div className="flex justify-between"><dt>{t.subtotal}</dt><dd dir="ltr">{formatPrice(subtotal)}</dd></div>
          <div className="flex justify-between"><dt>{t.deliveryFee}</dt><dd dir="ltr">{zoneId ? formatPrice(delivery) : "—"}</dd></div>
          {discount > 0 && (
            <div className="flex justify-between text-emerald-700"><dt>{t.discount}</dt><dd dir="ltr">−{formatPrice(discount)}</dd></div>
          )}
          <div className="flex justify-between border-t border-gold-200 pt-3 text-lg font-semibold text-burgundy-800">
            <dt>{t.total}</dt><dd dir="ltr">{formatPrice(total)}</dd>
          </div>
        </dl>

        {state?.error && <p className="rounded-md bg-burgundy-50 p-3 text-sm text-burgundy-700">{state.error}</p>}
        <button type="submit" disabled={placing} className="btn-primary w-full py-3 text-base">
          {placing ? t.placing : t.placeOrder}
        </button>
      </aside>
    </form>
  );
}
