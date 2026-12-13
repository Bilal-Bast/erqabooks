import type { Metadata } from "next";
import Link from "next/link";
import { getDictionary, getLocale } from "@/i18n/server";
import { getAuthors, getCategories, searchBooks, type ShopFilters } from "@/lib/catalog";
import { fmt } from "@/i18n/dictionary";
import { pick } from "@/lib/format";
import { BookGrid } from "@/components/book/BookCard";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  return { title: dict.shop.title };
}

type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;
const num = (v: string | undefined) => (v && !Number.isNaN(Number(v)) ? Number(v) : undefined);

function parseFilters(sp: SP): ShopFilters {
  const sort = one(sp.sort);
  const language = one(sp.language);
  return {
    q: one(sp.q)?.slice(0, 100),
    category: one(sp.category),
    author: one(sp.author),
    language: language === "EN" || language === "AR" ? language : undefined,
    min: num(one(sp.min)),
    max: num(one(sp.max)),
    sale: one(sp.sale) === "1",
    inStock: one(sp.stock) === "1",
    sort: (["newest", "price-asc", "price-desc", "popular", "title"] as const).find((s) => s === sort),
    page: num(one(sp.page)),
  };
}

export default async function ShopPage({ searchParams }: PageProps<"/[lang]/shop">) {
  const sp = await searchParams;
  const filters = parseFilters(sp);
  const [locale, dict, result, categories, authors] = await Promise.all([
    getLocale(),
    getDictionary(),
    searchBooks(filters),
    getCategories(),
    getAuthors(),
  ]);
  const t = dict.shop;
  const activeCategory = categories.find((c) => c.slug === filters.category);

  const pageHref = (page: number) => {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(sp)) {
      const val = one(v);
      if (val && k !== "page") params.set(k, val);
    }
    if (page > 1) params.set("page", String(page));
    const qs = params.toString();
    return `/${locale}/shop${qs ? `?${qs}` : ""}`;
  };

  const title = filters.q
    ? fmt(t.searchFor, { q: filters.q })
    : activeCategory
      ? pick(activeCategory, "name", locale)
      : filters.sale
        ? dict.nav.onSale
        : t.title;

  return (
    <div className="container-page py-10">
      <div className="mb-8 border-b border-gold-200 pb-6">
        <nav className="mb-2 text-xs text-ink/55">
          <Link href={`/${locale}`} className="hover:text-burgundy-700">{dict.nav.home}</Link>
          <span className="mx-2">/</span>
          <span>{t.title}</span>
        </nav>
        <h1 className="text-3xl font-semibold text-burgundy-800 md:text-4xl">{title}</h1>
        <p className="mt-1 text-sm text-ink/60">{fmt(t.results, { count: result.total })}</p>
      </div>

      <div className="grid gap-10 lg:grid-cols-[260px_1fr]">
        {/* Filters: a plain GET form, works without JavaScript */}
        <aside>
          <form action={`/${locale}/shop`} className="card space-y-5 p-5 lg:sticky lg:top-44">
            <h2 className="text-lg font-semibold text-burgundy-800">{t.filters}</h2>
            {filters.q && <input type="hidden" name="q" value={filters.q} />}
            <div>
              <label className="label" htmlFor="f-category">{t.category}</label>
              <select id="f-category" name="category" defaultValue={filters.category ?? ""} className="input">
                <option value="">{t.any}</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.slug}>{pick(c, "name", locale)}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="f-author">{t.author}</label>
              <select id="f-author" name="author" defaultValue={filters.author ?? ""} className="input">
                <option value="">{t.any}</option>
                {authors.map((a) => (
                  <option key={a.id} value={a.slug}>{pick(a, "name", locale)}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="f-language">{t.language}</label>
              <select id="f-language" name="language" defaultValue={filters.language ?? ""} className="input">
                <option value="">{t.any}</option>
                <option value="AR">{dict.book.langAR}</option>
                <option value="EN">{dict.book.langEN}</option>
              </select>
            </div>
            <div>
              <span className="label">{t.price}</span>
              <div className="flex gap-2">
                <input name="min" type="number" min={0} step="1" placeholder={t.min} defaultValue={filters.min} className="input" aria-label={t.min} />
                <input name="max" type="number" min={0} step="1" placeholder={t.max} defaultValue={filters.max} className="input" aria-label={t.max} />
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="sale" value="1" defaultChecked={filters.sale} className="h-4 w-4 accent-burgundy-700" />
              {t.onSaleOnly}
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="stock" value="1" defaultChecked={filters.inStock} className="h-4 w-4 accent-burgundy-700" />
              {t.inStockOnly}
            </label>
            <div>
              <label className="label" htmlFor="f-sort">{t.sort}</label>
              <select id="f-sort" name="sort" defaultValue={filters.sort ?? "newest"} className="input">
                <option value="newest">{t.sortNewest}</option>
                <option value="popular">{t.sortPopular}</option>
                <option value="price-asc">{t.sortPriceAsc}</option>
                <option value="price-desc">{t.sortPriceDesc}</option>
                <option value="title">{t.sortTitle}</option>
              </select>
            </div>
            <div className="flex gap-2">
              <button type="submit" className="btn-primary flex-1">{t.apply}</button>
              <Link href={`/${locale}/shop`} className="btn-outline">{t.clear}</Link>
            </div>
          </form>
        </aside>

        <section>
          {result.books.length ? (
            <BookGrid books={result.books} />
          ) : (
            <div className="card grid place-items-center p-16 text-center">
              <p className="font-display text-5xl text-gold-400">❦</p>
              <p className="mt-4 text-ink/70">{t.noResults}</p>
              <Link href={`/${locale}/shop`} className="btn-outline mt-6">{t.clear}</Link>
            </div>
          )}

          {result.pageCount > 1 && (
            <nav className="mt-12 flex items-center justify-center gap-4 text-sm">
              {result.page > 1 && (
                <Link href={pageHref(result.page - 1)} className="btn-outline px-4 py-2">{t.prev}</Link>
              )}
              <span className="text-ink/60">{fmt(t.page, { page: result.page, total: result.pageCount })}</span>
              {result.page < result.pageCount && (
                <Link href={pageHref(result.page + 1)} className="btn-outline px-4 py-2">{t.next}</Link>
              )}
            </nav>
          )}
        </section>
      </div>
    </div>
  );
}
