"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { useI18n } from "@/i18n/client";
import { useSession } from "@/components/providers/SessionProvider";
import { submitReview } from "@/lib/actions/store";

export function ReviewForm({ bookId, slug }: { bookId: string; slug: string }) {
  const { dict, locale } = useI18n();
  const { user, loaded } = useSession();
  const [state, action, pending] = useActionState(submitReview, undefined);
  const [rating, setRating] = useState(5);

  if (!loaded) return null;
  if (!user) {
    return (
      <Link href={`/${locale}/account/login?next=/${locale}/book/${slug}`} className="btn-outline">
        {dict.book.loginToReview}
      </Link>
    );
  }
  if (state?.ok) return <p className="rounded-md bg-gold-50 p-4 text-sm text-burgundy-800">{dict.book.reviewPending}</p>;

  return (
    <form action={action} className="card space-y-4 p-5">
      <h3 className="text-lg font-semibold text-burgundy-800">{dict.book.writeReview}</h3>
      <input type="hidden" name="bookId" value={bookId} />
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="rating" value={rating} />
      <div>
        <span className="label">{dict.book.yourRating}</span>
        <div className="flex gap-1" dir="ltr">
          {[1, 2, 3, 4, 5].map((i) => (
            <button key={i} type="button" onClick={() => setRating(i)} aria-label={`${i}`} className={i <= rating ? "text-2xl text-gold-500" : "text-2xl text-ink/20"}>
              ★
            </button>
          ))}
        </div>
      </div>
      <div>
        <label className="label" htmlFor="review-text">{dict.book.yourReview}</label>
        <textarea id="review-text" name="text" required minLength={3} rows={4} className="input" />
      </div>
      {state?.error && state.error !== "login" && <p className="text-sm text-burgundy-600">{state.error}</p>}
      <button type="submit" disabled={pending} className="btn-primary">
        {dict.book.submitReview}
      </button>
    </form>
  );
}
