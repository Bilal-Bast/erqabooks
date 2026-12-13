import Link from "next/link";
import { Suspense } from "react";
import { getDictionary, getLocale } from "@/i18n/server";
import { getSettings } from "@/lib/catalog";
import { Logo } from "@/components/Logo";

export async function Footer() {
  const [locale, dict] = await Promise.all([getLocale(), getDictionary()]);
  const l = (p: string) => `/${locale}${p}`;

  return (
    <footer className="mt-20 bg-burgundy-800 text-cream/85">
      <div className="h-1 bg-gradient-to-r from-gold-700 via-gold-300 to-gold-700" />
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo light />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-cream/70">{dict.footer.about}</p>
        </div>
        <div>
          <h3 className="mb-4 text-lg text-gold-300">{dict.footer.shop}</h3>
          <ul className="space-y-2 text-sm">
            <li><Link className="hover:text-gold-300" href={l("/shop?sort=newest")}>{dict.nav.newArrivals}</Link></li>
            <li><Link className="hover:text-gold-300" href={l("/shop?sort=popular")}>{dict.nav.bestSellers}</Link></li>
            <li><Link className="hover:text-gold-300" href={l("/shop?sale=1")}>{dict.nav.onSale}</Link></li>
            <li><Link className="hover:text-gold-300" href={l("/authors")}>{dict.nav.authors}</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="mb-4 text-lg text-gold-300">{dict.footer.help}</h3>
          <ul className="space-y-2 text-sm">
            <li><Link className="hover:text-gold-300" href={l("/about")}>{dict.nav.about}</Link></li>
            <li><Link className="hover:text-gold-300" href={l("/contact")}>{dict.nav.contact}</Link></li>
            <li><Link className="hover:text-gold-300" href={l("/faq")}>{dict.footer.faq}</Link></li>
            <li><Link className="hover:text-gold-300" href={l("/shipping")}>{dict.footer.shipping}</Link></li>
            <li><Link className="hover:text-gold-300" href={l("/returns")}>{dict.footer.returns}</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="mb-4 text-lg text-gold-300">{dict.footer.follow}</h3>
          <Suspense fallback={null}>
            <FooterContact />
          </Suspense>
        </div>
      </div>
      <div className="border-t border-cream/10">
        <div className="container-page flex flex-col items-center justify-between gap-2 py-5 text-xs text-cream/60 sm:flex-row">
          <p>
            © <CopyrightYear /> ErqaBooks. {dict.footer.rights}
          </p>
          <p dir="ltr">USD · Lebanon · Syria</p>
        </div>
      </div>
    </footer>
  );
}

async function CopyrightYear() {
  "use cache";
  return new Date().getFullYear();
}

async function FooterContact() {
  const s = await getSettings();
  const socials = [
    { href: s.instagram, label: "Instagram", d: "M7 3h10a4 4 0 014 4v10a4 4 0 01-4 4H7a4 4 0 01-4-4V7a4 4 0 014-4zm5 5a4 4 0 100 8 4 4 0 000-8zm5.5-1.5h.01" },
    { href: s.facebook, label: "Facebook", d: "M14 8h3V4h-3a4 4 0 00-4 4v2H8v4h2v7h4v-7h3l1-4h-4V8a0 0 0 010 0z" },
    { href: s.tiktok, label: "TikTok", d: "M14 3v11.5a3.5 3.5 0 11-3-3.46M14 3c.5 2.6 2.3 4.4 5 4.8" },
  ].filter((x) => x.href);
  return (
    <div className="space-y-4 text-sm">
      <div className="flex gap-3">
        {socials.map((x) => (
          <a
            key={x.label}
            href={x.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={x.label}
            className="grid h-10 w-10 place-items-center rounded-full border border-gold-500/50 text-gold-300 transition hover:bg-gold-500 hover:text-burgundy-900"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
              <path d={x.d} />
            </svg>
          </a>
        ))}
      </div>
      <p dir="ltr" className="text-start">{s.phone}</p>
      <p>
        <a href={`mailto:${s.email}`} className="hover:text-gold-300">{s.email}</a>
      </p>
    </div>
  );
}
