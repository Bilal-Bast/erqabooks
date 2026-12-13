import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary, getLocale } from "@/i18n/server";
import { getBook } from "@/lib/catalog";
import { fmt } from "@/i18n/dictionary";
import { formatDate, pick } from "@/lib/format";
import { discountPercent, effectivePrice } from "@/lib/pricing";
import { BookCover } from "@/components/book/BookCover";
import { Price } from "@/components/book/Price";
import { Stars } from "@/components/book/Stars";
import { BuyBox } from "@/components/book/BuyBox";
import { ReviewForm } from "@/components/book/ReviewForm";
import { BookCarousel } from "@/components/home/BookCarousel";
import { AuthorAvatar } from "@/components/home/AuthorStrip";

export async function generateMetadata({ params }: PageProps<"/[lang]/book/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const data = await getBook(decodeURIComponent(slug));
  if (!data) return {};
  return { title: data.book.title, description: data.book.description.slice(0, 160) };
}

export default async function BookPage({ params }: PageProps<"/[lang]/book/[slug]">) {
  const { slug } = await params;
  const [locale, dict, data] = await Promise.all([getLocale(), getDictionary(), getBook(decodeURIComponent(slug))]);
  if (!data) notFound();
  const { book, related, avgRating, reviewCount } = data;
  const t = dict.book;
  const authorName = pick(book.author, "name", locale);
  const off = discountPercent(book);

  const details: [string, string | number | null | undefined][] = [
    [t.language, book.language === "AR" ? t.langAR : t.langEN],
    [t.publisher, book.publisher],
    [t.year, book.publishedYear],
    [t.pages, book.pages],
    [t.isbn, book.isbn],
  ];

  return (
    <>
      <div className="container-page py-10">
        <nav className="mb-6 text-xs text-ink/55">
          <Link href={`/${locale}`} className="hover:text-burgundy-700">{dict.nav.home}</Link>
          <span className="mx-2">/</span>
          <Link href={`/${locale}/shop`} className="hover:text-burgundy-700">{dict.nav.shop}</Link>
          <span className="mx-2">/</span>
          <span dir="auto">{book.title}</span>
        </nav>

        <div className="grid gap-10 md:grid-cols-[minmax(0,380px)_1fr] lg:gap-16">
          <div className="relative mx-auto w-full max-w-sm rounded-lg bg-parchment p-8">
            <BookCover title={book.title} author={authorName} coverUrl={book.coverUrl} size="lg" className="shadow-2xl" />
            {off > 0 && (
              <span dir="ltr" className="absolute start-4 top-4 rounded-sm bg-burgundy-700 px-3 py-1 text-sm font-bold text-gold-200">-{off}%</span>
            )}
          </div>

          <div>
            <h1 dir="auto" className="text-3xl leading-tight font-semibold text-burgundy-900 md:text-4xl">{book.title}</h1>
            <p className="mt-2 text-ink/70">
              {t.by}{" "}
              <Link href={`/${locale}/authors/${book.author.slug}`} className="font-semibold text-burgundy-700 hover:text-gold-700">
                {authorName}
              </Link>
            </p>
            {reviewCount > 0 && (
              <p className="mt-3 flex items-center gap-2 text-sm text-ink/60">
                <Stars rating={avgRating} /> <span dir="ltr">{avgRating.toFixed(1)}</span> · {reviewCount} {t.reviews}
              </p>
            )}
            <div className="ornament my-6 text-xs">✦</div>
            <Price priceCents={book.priceCents} salePriceCents={book.salePriceCents} large />
            <p className={`mt-2 text-sm font-medium ${book.stock > 0 ? "text-emerald-700" : "text-burgundy-600"}`}>
              {book.stock <= 0 ? t.outOfStock : book.stock <= 3 ? fmt(t.lowStock, { count: book.stock }) : t.inStock}
            </p>
            <div className="mt-6">
              <BuyBox
                item={{
                  bookId: book.id,
                  slug: book.slug,
                  title: book.title,
                  author: authorName,
                  coverUrl: book.coverUrl,
                  unitPriceCents: effectivePrice(book),
                  stock: book.stock,
                }}
              />
            </div>

            <div className="mt-10">
              <h2 className="mb-3 text-xl font-semibold text-burgundy-800">{t.description}</h2>
              <p dir="auto" className="leading-relaxed whitespace-pre-line text-ink/85">{book.description}</p>
            </div>

            <div className="mt-8">
              <h2 className="mb-3 text-xl font-semibold text-burgundy-800">{t.details}</h2>
              <dl className="grid grid-cols-2 gap-x-6 gap-y-2 rounded-lg border border-gold-200 bg-white p-5 text-sm sm:grid-cols-3">
                {details
                  .filter(([, v]) => v)
                  .map(([k, v]) => (
                    <div key={k}>
                      <dt className="text-ink/55">{k}</dt>
                      <dd className="font-medium" dir="auto">{v}</dd>
                    </div>
                  ))}
                <div className="col-span-full">
                  <dt className="text-ink/55">{t.categories}</dt>
                  <dd className="mt-1 flex flex-wrap gap-2">
                    {book.categories.map(({ category }) => (
                      <Link
                        key={category.id}
                        href={`/${locale}/shop?category=${category.slug}`}
                        className="rounded-full border border-gold-300 px-3 py-0.5 text-xs text-burgundy-700 hover:bg-gold-100"
                      >
                        {pick(category, "name", locale)}
                      </Link>
                    ))}
                  </dd>
                </div>
              </dl>
            </div>

            {pick(book.author, "bio", locale) && (
              <div className="mt-8 flex gap-4 rounded-lg bg-parchment p-5">
                <AuthorAvatar name={authorName} photoUrl={book.author.photoUrl} className="h-16 w-16 shrink-0 text-lg" />
                <div>
                  <h2 className="text-lg font-semibold text-burgundy-800">{t.aboutAuthor}</h2>
                  <p className="mt-1 text-sm text-ink/75">{pick(book.author, "bio", locale)}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        <section className="mt-16 grid gap-10 lg:grid-cols-[1fr_380px]">
          <div>
            <h2 className="mb-6 text-2xl font-semibold text-burgundy-800">{t.reviews}</h2>
            {book.reviews.length === 0 ? (
              <p className="text-ink/60">{t.noReviews}</p>
            ) : (
              <ul className="space-y-5">
                {book.reviews.map((r) => (
                  <li key={r.id} className="card p-5">
                    <div className="flex items-center justify-between gap-4">
                      <span className="font-semibold text-burgundy-800">{r.user.name}</span>
                      <span className="text-xs text-ink/50">{formatDate(r.createdAt, locale)}</span>
                    </div>
                    <Stars rating={r.rating} className="mt-1" />
                    <p dir="auto" className="mt-2 text-sm leading-relaxed text-ink/80">{r.text}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div>
            <ReviewForm bookId={book.id} slug={book.slug} />
          </div>
        </section>
      </div>

      <BookCarousel title={t.related} books={related} viewAllHref={`/${locale}/shop?author=${book.author.slug}`} />
    </>
  );
}
