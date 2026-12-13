import type { Metadata } from "next";
import { Inter, Playfair_Display, Tajawal } from "next/font/google";
import "../globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair", display: "swap" });
const tajawal = Tajawal({ subsets: ["arabic"], weight: ["400", "500", "700"], variable: "--font-tajawal", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Admin · ErqaBooks", template: "%s · Admin · ErqaBooks" },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" dir="ltr" className={`${inter.variable} ${playfair.variable} ${tajawal.variable}`}>
      <body className="min-h-screen bg-[#f7f3ea]">{children}</body>
    </html>
  );
}
