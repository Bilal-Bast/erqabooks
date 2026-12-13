import Link from "next/link";
import { LogoMark } from "@/components/Logo";
import { adminLogout } from "@/lib/actions/admin";

const LINKS = [
  ["/admin", "Dashboard"],
  ["/admin/orders", "Orders"],
  ["/admin/books", "Books"],
  ["/admin/categories", "Categories"],
  ["/admin/authors", "Authors"],
  ["/admin/banners", "Banners"],
  ["/admin/coupons", "Coupons"],
  ["/admin/zones", "Delivery zones"],
  ["/admin/reviews", "Reviews"],
  ["/admin/messages", "Messages"],
  ["/admin/settings", "Settings"],
];

export function AdminNav() {
  return (
    <aside className="bg-burgundy-900 text-cream/85 lg:sticky lg:top-0 lg:h-screen lg:w-60 lg:shrink-0">
      <div className="flex items-center gap-2 px-5 py-5">
        <LogoMark className="h-9 w-9" />
        <div>
          <p className="font-[family-name:var(--font-playfair)] text-lg leading-none text-cream">
            Erqa<span className="text-gold-400">Books</span>
          </p>
          <p className="text-[11px] tracking-widest text-gold-300 uppercase">Admin</p>
        </div>
      </div>
      <nav className="no-scrollbar flex gap-1 overflow-x-auto px-3 pb-3 text-sm lg:flex-col lg:overflow-visible">
        {LINKS.map(([href, label]) => (
          <Link key={href} href={href} className="shrink-0 rounded-md px-3 py-2 whitespace-nowrap transition hover:bg-burgundy-700 hover:text-gold-200">
            {label}
          </Link>
        ))}
      </nav>
      <div className="hidden space-y-1 border-t border-cream/10 p-3 text-sm lg:block">
        <a href="/en" target="_blank" className="block rounded-md px-3 py-2 hover:bg-burgundy-700">View store ↗</a>
        <form action={adminLogout}>
          <button type="submit" className="w-full rounded-md px-3 py-2 text-start hover:bg-burgundy-700">Sign out</button>
        </form>
      </div>
    </aside>
  );
}
