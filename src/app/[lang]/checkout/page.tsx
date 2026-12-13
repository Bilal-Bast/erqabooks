import type { Metadata } from "next";
import { getDictionary, getLocale } from "@/i18n/server";
import { getCurrentUser } from "@/lib/auth";
import { getSettings, getZones } from "@/lib/catalog";
import { db } from "@/lib/db";
import { pick } from "@/lib/format";
import { CheckoutForm } from "@/components/checkout/CheckoutForm";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDictionary()).checkout.title, robots: { index: false } };
}

export default async function CheckoutPage() {
  const [locale, dict, zones, settings, user] = await Promise.all([
    getLocale(),
    getDictionary(),
    getZones(),
    getSettings(),
    getCurrentUser(),
  ]);
  const address = user
    ? await db.address.findFirst({ where: { userId: user.id }, orderBy: { createdAt: "desc" } })
    : null;

  return (
    <div className="container-page py-12">
      <h1 className="mb-8 text-4xl font-semibold text-burgundy-800">{dict.checkout.title}</h1>
      <CheckoutForm
        zones={zones.map((z) => ({ id: z.id, country: z.country, name: pick(z, "name", locale), feeCents: z.feeCents }))}
        transfer={{
          WHISH: pick(settings, "whishInstructions", locale),
          OMT: pick(settings, "omtInstructions", locale),
        }}
        defaults={{
          name: address?.fullName ?? user?.name ?? "",
          phone: address?.phone ?? user?.phone ?? "",
          email: user?.email ?? "",
          zoneId: address?.zoneId ?? "",
          street: address?.street ?? "",
        }}
        signedIn={!!user}
      />
    </div>
  );
}
