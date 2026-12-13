import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getDictionary, getLocale } from "@/i18n/server";
import { getCurrentUser } from "@/lib/auth";
import { AuthForm } from "@/components/account/AuthForm";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDictionary()).account.register, robots: { index: false } };
}

export default async function Page({ searchParams }: PageProps<"/[lang]/account/register">) {
  const [{ next }, user, locale] = await Promise.all([searchParams, getCurrentUser(), getLocale()]);
  const nextPath = typeof next === "string" && next.startsWith("/") && !next.startsWith("//") ? next : undefined;
  if (user) redirect(nextPath ?? `/${locale}/account`);
  return <AuthForm mode="register" next={nextPath} />;
}
