"use client";

import { useActionState } from "react";
import { useI18n } from "@/i18n/client";
import { sendContact } from "@/lib/actions/store";

export function ContactForm() {
  const { dict, locale } = useI18n();
  const t = dict.pages.contact;
  const [state, action, pending] = useActionState(sendContact, undefined);
  if (state?.ok) return <p className="card p-6 text-center text-burgundy-800">{t.sent}</p>;
  return (
    <form action={action} className="card space-y-4 p-6">
      <input type="hidden" name="locale" value={locale} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="c-name">{t.name}</label>
          <input id="c-name" name="name" required className="input" />
        </div>
        <div>
          <label className="label" htmlFor="c-email">{t.email}</label>
          <input id="c-email" name="email" type="email" required className="input" />
        </div>
      </div>
      <div>
        <label className="label" htmlFor="c-phone">{t.phone}</label>
        <input id="c-phone" name="phone" type="tel" className="input" dir="ltr" />
      </div>
      <div>
        <label className="label" htmlFor="c-message">{t.message}</label>
        <textarea id="c-message" name="message" required rows={5} className="input" />
      </div>
      {state?.error && <p className="text-sm text-burgundy-600">{state.error}</p>}
      <button type="submit" disabled={pending} className="btn-primary w-full">{t.send}</button>
    </form>
  );
}
