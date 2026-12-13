import type { Metadata } from "next";
import { Suspense } from "react";
import { Amiri, Inter, Playfair_Display, Tajawal } from "next/font/google";
import { getDictionary, getLocale } from "@/i18n/server";
import { dirOf, locales } from "@/i18n/config";
import { I18nProvider } from "@/i18n/client";
import { CartProvider } from "@/components/providers/CartProvider";
import { SessionProvider } from "@/components/providers/SessionProvider";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";
import "../globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair", display: "swap" });
const amiri = Amiri({ subsets: ["arabic", "latin"], weight: ["400", "700"], variable: "--font-amiri", display: "swap" });
const tajawal = Tajawal({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "700"],
  variable: "--font-tajawal",
  display: "swap",
});

export async function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  const locale = await getLocale();
  return {
    title: { default: dict.meta.title, template: "%s · ErqaBooks" },
    description: dict.meta.description,
    alternates: { languages: { en: "/en", ar: "/ar" } },
    openGraph: { siteName: "ErqaBooks", locale: locale === "ar" ? "ar_LB" : "en_US" },
  };
}

export default async function RootLayout({ children }: LayoutProps<"/[lang]">) {
  const [locale, dict] = await Promise.all([getLocale(), getDictionary()]);

  return (
    <html
      lang={locale}
      dir={dirOf(locale)}
      className={`${inter.variable} ${playfair.variable} ${amiri.variable} ${tajawal.variable}`}
    >
      <body className="flex min-h-screen flex-col">
        <I18nProvider locale={locale} dict={dict}>
          <SessionProvider>
            <CartProvider>
              <Header />
              <main className="flex-1">{children}</main>
              <Footer />
              <Suspense fallback={null}>
                <WhatsAppButton />
              </Suspense>
            </CartProvider>
          </SessionProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
