"use client";

import { useActionState } from "react";
import Link from "next/link";
import { useI18n } from "@/i18n/client";
import { loginAction, registerAction } from "@/lib/actions/store";

export function AuthForm({ mode, next }: { mode: "login" | "register"; next?: string }) {
  const { dict, locale } = useI18n();
  const t = dict.account;
  const [state, action, pending] = useActionState(mode === "login" ? loginAction : registerAction, undefined);
  const nextQs = next ? `?next=${encodeURIComponent(next)}` : "";

  return (
    <div className="container-page grid min-h-[60vh] place-items-center py-14">
      <form action={action} className="card w-full max-w-md space-y-4 p-8">
        <h1 className="text-center text-3xl font-semibold text-burgundy-800">{mode === "login" ? t.login : t.register}</h1>
        <div className="ornament mx-auto max-w-[8rem] text-xs">✦</div>
        <input type="hidden" name="locale" value={locale} />
        {next && <input type="hidden" name="next" value={next} />}
        {mode === "register" && (
          <>
            <div>
              <label className="label" htmlFor="a-name">{t.name}</label>
              <input id="a-name" name="name" required autoComplete="name" className="input" />
            </div>
            <div>
              <label className="label" htmlFor="a-phone">{t.phone}</label>
              <input id="a-phone" name="phone" type="tel" autoComplete="tel" className="input" dir="ltr" />
            </div>
          </>
        )}
        <div>
          <label className="label" htmlFor="a-email">{t.email}</label>
          <input id="a-email" name="email" type="email" required autoComplete="email" className="input" dir="ltr" />
        </div>
        <div>
          <label className="label" htmlFor="a-password">{t.password}</label>
          <input
            id="a-password"
            name="password"
            type="password"
            required
            minLength={mode === "register" ? 8 : undefined}
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            className="input"
            dir="ltr"
          />
        </div>
        {state?.error && <p className="rounded-md bg-burgundy-50 p-3 text-sm text-burgundy-700">{state.error}</p>}
        <button type="submit" disabled={pending} className="btn-primary w-full py-3">
          {mode === "login" ? t.login : t.register}
        </button>
        <p className="text-center text-sm text-ink/70">
          {mode === "login" ? t.noAccount : t.haveAccount}{" "}
          <Link
            href={`/${locale}/account/${mode === "login" ? "register" : "login"}${nextQs}`}
            className="font-semibold text-burgundy-700 hover:underline"
          >
            {mode === "login" ? t.register : t.login}
          </Link>
        </p>
      </form>
    </div>
  );
}
