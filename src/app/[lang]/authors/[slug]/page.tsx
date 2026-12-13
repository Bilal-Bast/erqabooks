import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary, getLocale } from "@/i18n/server";
import { getAuthor } from "@/lib/catalog";
import { fmt } from "@/i18n/dictionary";
import { pick } from "@/lib/format";
import { AuthorAvatar } from "@/components/home/AuthorStrip";
import { BookGrid } from "@/components/book/BookCard";

export async function generateMetadata({ params }: PageProps<"/[lang]/authors/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const [data, locale] = await Promise.all([getAuthor(slug), getLocale()]);
  return data ? { title: pick(data.author, "name", locale) } : {};
}

export default async function AuthorPage({ params }: PageProps<"/[lang]/authors/[slug]">) {
  const { slug } = await params;
  const [locale, dict, data] = await Promise.all([getLocale(), getDictionary(), getAuthor(slug)]);
  if (!data) notFound();
  const name = pick(data.author, "name", locale);
  const bio = pick(data.author, "bio", locale);
  return (
    <>
      <section className="bg-parchment">
        <div className="container-page flex flex-col items-center gap-8 py-14 text-center md:flex-row md:text-start">
          <AuthorAvatar name={name} photoUrl={data.author.photoUrl} className="h-36 w-36 text-4xl" />
          <div>
            <h1 className="text-4xl font-semibold text-burgundy-800">{name}</h1>
            {bio && <p className="mt-4 max-w-2xl leading-relaxed text-ink/75">{bio}</p>}
            <p className="mt-3 text-sm text-gold-700">{fmt(dict.authors.books, { count: data.books.length })}</p>
          </div>
        </div>
      </section>
      <div className="container-page py-12">
        <h2 className="mb-8 text-2xl font-semibold text-burgundy-800">{fmt(dict.authors.booksBy, { name })}</h2>
        <BookGrid books={data.books} />
      </div>
    </>
  );
}
