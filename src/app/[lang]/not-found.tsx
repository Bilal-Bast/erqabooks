import Link from "next/link";
import { getDictionary, getLocale } from "@/i18n/server";

export default async function NotFound() {
  const [locale, dict] = await Promise.all([getLocale(), getDictionary()]);
  return (
    <div className="container-page py-24 text-center">
      <p className="font-display text-7xl text-gold-500">404</p>
      <h1 className="mt-4 text-3xl text-burgundy-800">{dict.common.notFound}</h1>
      <p className="mt-2 text-ink/70">{dict.common.notFoundText}</p>
      <Link href={`/${locale}`} className="btn-primary mt-8">
        {dict.common.backHome}
      </Link>
    </div>
  );
}
