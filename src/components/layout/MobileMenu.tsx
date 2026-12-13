"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useI18n } from "@/i18n/client";
import { LanguageToggle } from "./LanguageToggle";

type NavCategory = { slug: string; name: string };

export function MobileMenu({ categories }: { categories: NavCategory[] }) {
  const [open, setOpen] = useState(false);
  const { locale, dict } = useI18n();
  const pathname = usePathname();
  const l = (p: string) => `/${locale}${p}`;

  // Close the drawer after navigating.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- close on route change
    setOpen(false);
  }, [pathname]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={dict.nav.menu}
        className="rounded-md p-2 text-burgundy-800 lg:hidden"
      >
        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      </button>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal>
          <div className="absolute inset-0 bg-ink/50" onClick={() => setOpen(false)} />
          <nav className="absolute inset-y-0 start-0 flex w-80 max-w-[85%] flex-col overflow-y-auto bg-cream shadow-2xl">
            <div className="flex items-center justify-between bg-burgundy-800 px-4 py-4 text-cream">
              <span className="font-display text-lg">{dict.nav.menu}</span>
              <button type="button" onClick={() => setOpen(false)} aria-label={dict.nav.close} className="p-1">
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>
            <ul className="divide-y divide-gold-100 px-4 text-burgundy-900">
              {[
                ["/", dict.nav.home],
                ["/shop", dict.nav.shop],
                ["/shop?sort=newest", dict.nav.newArrivals],
                ["/shop?sort=popular", dict.nav.bestSellers],
                ["/shop?sale=1", dict.nav.onSale],
                ["/authors", dict.nav.authors],
                ["/account", dict.nav.account],
                ["/about", dict.nav.about],
                ["/contact", dict.nav.contact],
              ].map(([href, label]) => (
                <li key={href}>
                  <Link href={l(href)} onClick={() => setOpen(false)} className="block py-3 font-medium">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-4 px-4 text-xs font-semibold tracking-wider text-gold-700 uppercase">{dict.nav.categories}</p>
            <ul className="px-4 pb-4 text-sm text-ink/80">
              {categories.map((c) => (
                <li key={c.slug}>
                  <Link href={l(`/shop?category=${c.slug}`)} onClick={() => setOpen(false)} className="block py-2">
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-auto p-4 text-burgundy-800">
              <LanguageToggle />
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
