import { getDictionary, getLocale } from "@/i18n/server";
import { getHomeData } from "@/lib/catalog";
import { pick } from "@/lib/format";
import { HeroSlider } from "@/components/home/HeroSlider";
import { BookCarousel } from "@/components/home/BookCarousel";
import { CategoryTiles } from "@/components/home/CategoryTiles";
import { AuthorStrip } from "@/components/home/AuthorStrip";
import { Perks } from "@/components/home/Perks";

export default async function HomePage() {
  const [locale, dict, data] = await Promise.all([getLocale(), getDictionary(), getHomeData()]);
  const l = (p: string) => `/${locale}${p}`;

  const slides = data.banners.map((b) => ({
    id: b.id,
    title: pick(b, "title", locale),
    subtitle: pick(b, "subtitle", locale),
    cta: pick(b, "cta", locale),
    link: b.link ? (b.link.startsWith("/") && !b.link.startsWith(`/${locale}`) ? l(b.link) : b.link) : l("/shop"),
    imageUrl: b.imageUrl,
  }));
  const covers = (data.featured.length >= 3 ? data.featured : data.newArrivals).map((b) => ({
    title: b.title,
    author: pick(b.author, "name", locale),
    coverUrl: b.coverUrl,
  }));

  return (
    <>
      <HeroSlider slides={slides} covers={covers} />
      <Perks dict={dict} />
      <CategoryTiles categories={data.categories} locale={locale} title={dict.home.categoriesTitle} />
      <BookCarousel title={dict.home.newArrivals} books={data.newArrivals} viewAllHref={l("/shop?sort=newest")} />
      <BookCarousel title={dict.home.bestSellers} books={data.bestSellers} viewAllHref={l("/shop?sort=popular")} />
      <AuthorStrip
        authors={data.authors}
        locale={locale}
        title={dict.home.authorsTitle}
        booksLabel={dict.authors.books}
        viewAll={dict.home.viewAll}
      />
      <BookCarousel title={dict.home.onSale} books={data.onSale} viewAllHref={l("/shop?sale=1")} />
      <BookCarousel title={dict.home.featured} books={data.featured} viewAllHref={l("/shop")} />
    </>
  );
}
