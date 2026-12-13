import type { Metadata } from "next";
import { getDictionary } from "@/i18n/server";
import { StaticPage } from "@/components/StaticPage";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDictionary()).pages.about.title };
}

export default async function Page() {
  const p = (await getDictionary()).pages.about;
  return (
    <StaticPage title={p.title} lead={p.lead}>
      <div className="prose-erqa text-lg">
        {p.body.map((para, i) => (
          <p key={i}>{para}</p>
        ))}
      </div>
    </StaticPage>
  );
}
