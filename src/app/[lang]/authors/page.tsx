import type { Metadata } from "next";
import Link from "next/link";
import { getDictionary, getLocale } from "@/i18n/server";
import { getAuthors } from "@/lib/catalog";
import { fmt } from "@/i18n/dictionary";
import { pick } from "@/lib/format";
import { AuthorAvatar } from "@/components/home/AuthorStrip";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDictionary()).authors.title };
}

export default async function AuthorsPage() {
  const [locale, dict, authors] = await Promise.all([getLocale(), getDictionary(), getAuthors()]);
  return (
    <div className="container-page py-12">
      <h1 className="mb-10 text-center text-4xl font-semibold text-burgundy-800">{dict.authors.title}</h1>
      <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {authors.map((a) => {
          const name = pick(a, "name", locale);
          return (
            <Link key={a.id} href={`/${locale}/authors/${a.slug}`} className="card group flex flex-col items-center p-5 text-center transition hover:-translate-y-1 hover:shadow-md">
              <AuthorAvatar name={name} photoUrl={a.photoUrl} />
              <span className="mt-4 font-semibold text-ink group-hover:text-burgundy-700">{name}</span>
              <span className="text-xs text-ink/55">{fmt(dict.authors.books, { count: a._count.books })}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
