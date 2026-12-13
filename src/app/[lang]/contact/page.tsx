import type { Metadata } from "next";
import { Suspense } from "react";
import { getDictionary } from "@/i18n/server";
import { getSettings } from "@/lib/catalog";
import { StaticPage } from "@/components/StaticPage";
import { ContactForm } from "@/components/ContactForm";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDictionary()).pages.contact.title };
}

export default async function ContactPage() {
  const p = (await getDictionary()).pages.contact;
  return (
    <StaticPage title={p.title} lead={p.lead}>
      <div className="grid gap-8 md:grid-cols-[1fr_260px]">
        <ContactForm />
        <Suspense fallback={null}>
          <ContactDetails label={p.or} whatsappLabel={p.whatsapp} />
        </Suspense>
      </div>
    </StaticPage>
  );
}

async function ContactDetails({ label, whatsappLabel }: { label: string; whatsappLabel: string }) {
  const s = await getSettings();
  return (
    <aside className="space-y-4 text-sm">
      <p className="font-semibold text-burgundy-800">{label}</p>
      <a href={`https://wa.me/${s.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="btn w-full bg-[#25D366] text-white hover:bg-[#1ebe5a]">
        {whatsappLabel}
      </a>
      <p dir="ltr" className="text-start">{s.phone}</p>
      <a href={`mailto:${s.email}`} className="block text-burgundy-700 hover:underline">{s.email}</a>
    </aside>
  );
}
