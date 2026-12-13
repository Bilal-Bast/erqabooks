import type { Metadata } from "next";
import { getDictionary } from "@/i18n/server";
import { CartView } from "@/components/checkout/CartView";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDictionary()).cart.title, robots: { index: false } };
}

export default function CartPage() {
  return <CartView />;
}
