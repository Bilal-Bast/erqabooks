"use client";

import Link from "next/link";
import { useCart } from "@/components/providers/CartProvider";
import { useSession } from "@/components/providers/SessionProvider";
import { useI18n } from "@/i18n/client";

function Icon({ d, children }: { d?: string; children?: React.ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden>
      {d ? <path d={d} /> : children}
    </svg>
  );
}

export function HeaderActions() {
  const { count, ready } = useCart();
  const { user, wishlist } = useSession();
  const { locale, dict } = useI18n();

  return (
    <div className="flex items-center gap-1 sm:gap-3">
      <Link
        href={user ? `/${locale}/account` : `/${locale}/account/login`}
        className="hidden items-center gap-2 rounded-md px-2 py-1.5 text-burgundy-800 hover:text-burgundy-600 sm:flex"
      >
        <Icon>
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
        </Icon>
        <span className="hidden text-sm lg:inline">{user ? user.name.split(" ")[0] : dict.nav.login}</span>
      </Link>
      <Link
        href={`/${locale}/account/wishlist`}
        aria-label={dict.nav.wishlist}
        className="relative rounded-md p-1.5 text-burgundy-800 hover:text-burgundy-600"
      >
        <Icon d="M12 20.5s-7.5-4.6-9.3-9.4C1.4 7.6 3.6 4 7.2 4c2 0 3.6 1.1 4.8 2.8C13.2 5.1 14.8 4 16.8 4c3.6 0 5.8 3.6 4.5 7.1-1.8 4.8-9.3 9.4-9.3 9.4z" />
        {wishlist.size > 0 && (
          <span className="absolute -end-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-gold-500 px-1 text-[11px] font-bold text-burgundy-900">
            {wishlist.size}
          </span>
        )}
      </Link>
      <Link
        href={`/${locale}/cart`}
        aria-label={dict.nav.cart}
        className="relative rounded-md p-1.5 text-burgundy-800 hover:text-burgundy-600"
      >
        <Icon>
          <path d="M5 7h14l-1.2 13H6.2L5 7z" />
          <path d="M9 7a3 3 0 016 0" />
        </Icon>
        {ready && count > 0 && (
          <span className="absolute -end-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-burgundy-700 px-1 text-[11px] font-bold text-gold-100">
            {count}
          </span>
        )}
      </Link>
    </div>
  );
}
