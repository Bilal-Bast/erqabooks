import Link from "next/link";
import { Suspense } from "react";
import { getDictionary, getLocale } from "@/i18n/server";
import { getCategories } from "@/lib/catalog";
import { pick } from "@/lib/format";
import { Logo } from "@/components/Logo";
import { LanguageToggle } from "./LanguageToggle";
import { HeaderActions } from "./HeaderActions";
import { MobileMenu } from "./MobileMenu";

export async function Header() {
  const [locale, dict] = await Promise.all([getLocale(), getDictionary()]);
  const l = (p: string) => `/${locale}${p}`;

  return (
    <header className="sticky top-0 z-40 shadow-sm">
      {/* Top bar */}
      <div className="bg-burgundy-900 text-gold-100">
        <div className="container-page flex h-9 items-center justify-between gap-4 text-xs">
          <p className="flex items-center gap-4 truncate">
            <span className="flex items-center gap-1.5">
              <span className="text-gold-400">✦</span> {dict.topbar.delivery}
            </span>
            <span className="hidden items-center gap-1.5 sm:flex">
              <span className="text-gold-400">✦</span> {dict.topbar.cod}
            </span>
          </p>
          <div className="flex items-center gap-4">
            <Link href={l("/contact")} className="hidden hover:text-gold-300 md:inline">
              {dict.topbar.help}
            </Link>
            <LanguageToggle className="text-gold-100" />
          </div>
        </div>
      </div>

      {/* Main bar */}
      <div className="border-b border-gold-200 bg-cream/95 backdrop-blur">
        <div className="container-page flex h-20 items-center gap-3 lg:gap-8">
          <Suspense fallback={<span className="w-10 lg:hidden" />}>
            <MobileMenuLoader />
          </Suspense>
          <Link href={l("")} aria-label="ErqaBooks" className="shrink-0">
            <Logo />
          </Link>
          <form action={l("/shop")} className="relative mx-auto hidden max-w-xl flex-1 md:block" role="search">
            <input
              name="q"
              type="search"
              placeholder={dict.nav.searchPlaceholder}
              aria-label={dict.nav.search}
              className="w-full rounded-full border border-gold-300 bg-white py-2.5 ps-5 pe-12 text-sm shadow-inner outline-none transition focus:border-gold-500 focus:ring-2 focus:ring-gold-200"
            />
            <button
              type="submit"
              aria-label={dict.nav.search}
              className="absolute inset-y-1 end-1 grid w-10 place-items-center rounded-full bg-burgundy-700 text-gold-100 hover:bg-burgundy-800"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden>
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-3.5-3.5" />
              </svg>
            </button>
          </form>
          <div className="ms-auto md:ms-0">
            <HeaderActions />
          </div>
        </div>
        {/* Mobile search */}
        <form action={l("/shop")} className="container-page pb-3 md:hidden" role="search">
          <input
            name="q"
            type="search"
            placeholder={dict.nav.searchPlaceholder}
            aria-label={dict.nav.search}
            className="w-full rounded-full border border-gold-300 bg-white px-4 py-2 text-sm outline-none focus:border-gold-500"
          />
        </form>
      </div>

      {/* Navigation */}
      <nav className="hidden bg-burgundy-700 text-cream lg:block">
        <div className="container-page flex h-12 items-center gap-1 text-sm font-medium">
          <Suspense
            fallback={
              <Link href={l("/shop")} className="px-3 py-3 hover:text-gold-300">
                {dict.nav.categories}
              </Link>
            }
          >
            <CategoriesMenu />
          </Suspense>
          {[
            ["", dict.nav.home],
            ["/shop?sort=newest", dict.nav.newArrivals],
            ["/shop?sort=popular", dict.nav.bestSellers],
            ["/shop?sale=1", dict.nav.onSale],
            ["/authors", dict.nav.authors],
            ["/about", dict.nav.about],
            ["/contact", dict.nav.contact],
          ].map(([href, label]) => (
            <Link key={href} href={l(href)} className="px-3 py-3 transition hover:text-gold-300">
              {label}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  );
}

async function MobileMenuLoader() {
  const [locale, categories] = await Promise.all([getLocale(), getCategories()]);
  return <MobileMenu categories={categories.map((c) => ({ slug: c.slug, name: pick(c, "name", locale) }))} />;
}

/** Desktop "Categories" mega menu (CSS-only hover/focus dropdown). */
async function CategoriesMenu() {
  const [locale, dict, categories] = await Promise.all([getLocale(), getDictionary(), getCategories()]);
  return (
    <div className="group relative">
      <Link
        href={`/${locale}/shop`}
        className="flex items-center gap-2 bg-burgundy-800 px-4 py-3 text-gold-200 transition group-hover:text-gold-300"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path d="M4 6h16M4 12h16M4 18h10" />
        </svg>
        {dict.nav.categories}
        <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden>
          <path d="M6 9l6 6 6-6" />
        </svg>
      </Link>
      <div className="invisible absolute start-0 top-full z-50 w-[36rem] translate-y-1 rounded-b-lg border border-gold-200 bg-cream p-5 opacity-0 shadow-xl transition group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
        <div className="grid grid-cols-2 gap-x-6 gap-y-1">
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/${locale}/shop?category=${c.slug}`}
              className="rounded px-2 py-2 text-ink/85 transition hover:bg-gold-100 hover:text-burgundy-700"
            >
              {pick(c, "name", locale)}
            </Link>
          ))}
        </div>
        <Link href={`/${locale}/shop`} className="mt-3 block border-t border-gold-200 pt-3 text-sm font-semibold text-burgundy-700">
          {dict.nav.allCategories} {locale === "ar" ? "←" : "→"}
        </Link>
      </div>
    </div>
  );
}
