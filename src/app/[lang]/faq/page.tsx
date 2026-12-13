import type { Metadata } from "next";
import { getDictionary } from "@/i18n/server";
import { StaticPage } from "@/components/StaticPage";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDictionary()).pages.faq.title };
}

export default async function FaqPage() {
  const p = (await getDictionary()).pages.faq;
  return (
    <StaticPage title={p.title}>
      <div className="space-y-3">
        {p.items.map((item, i) => (
          <details key={i} className="card group p-5 open:shadow-md" open={i === 0}>
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-lg font-semibold text-burgundy-800">
              {item.q}
              <span className="text-gold-500 transition group-open:rotate-45">+</span>
            </summary>
            <p className="mt-3 leading-relaxed text-ink/75">{item.a}</p>
          </details>
        ))}
      </div>
    </StaticPage>
  );
}
