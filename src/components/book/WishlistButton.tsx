"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/components/providers/SessionProvider";
import { useI18n } from "@/i18n/client";
import { toggleWishlist } from "@/lib/actions/store";
import { cn } from "@/lib/format";

export function WishlistButton({ bookId, className }: { bookId: string; className?: string }) {
  const { wishlist, setInWishlist } = useSession();
  const { dict, locale } = useI18n();
  const router = useRouter();
  const [pending, start] = useTransition();
  const active = wishlist.has(bookId);

  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={active ? dict.book.removeFromWishlist : dict.book.addToWishlist}
      title={active ? dict.book.removeFromWishlist : dict.book.addToWishlist}
      disabled={pending}
      onClick={() =>
        start(async () => {
          setInWishlist(bookId, !active);
          const res = await toggleWishlist(bookId);
          if ("login" in res) {
            setInWishlist(bookId, false);
            router.push(`/${locale}/account/login?next=${encodeURIComponent(location.pathname)}`);
          } else {
            setInWishlist(bookId, res.inWishlist);
          }
        })
      }
      className={cn(
        "grid h-9 w-9 place-items-center rounded-full border border-gold-200 bg-white/90 text-burgundy-700 shadow-sm transition hover:border-gold-500 hover:text-burgundy-800",
        className,
      )}
    >
      <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" aria-hidden fill={active ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
        <path d="M12 20.5s-7.5-4.6-9.3-9.4C1.4 7.6 3.6 4 7.2 4c2 0 3.6 1.1 4.8 2.8C13.2 5.1 14.8 4 16.8 4c3.6 0 5.8 3.6 4.5 7.1-1.8 4.8-9.3 9.4-9.3 9.4z" />
      </svg>
    </button>
  );
}
