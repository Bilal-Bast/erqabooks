import Link from "next/link";
import { db } from "@/lib/db";
import { deleteReview, setReviewApproved } from "@/lib/actions/admin";
import { Badge, Flash, PageTitle, Panel } from "@/components/admin/ui";
import { ConfirmButton } from "@/components/admin/ConfirmButton";

export const metadata = { title: "Reviews" };

export default async function ReviewsAdmin({ searchParams }: PageProps<"/admin/reviews">) {
  const reviews = await db.review.findMany({
    orderBy: [{ approved: "asc" }, { createdAt: "desc" }],
    include: { book: { select: { id: true, title: true } }, user: { select: { name: true, email: true } } },
    take: 300,
  });
  return (
    <>
      <PageTitle title="Reviews" />
      <Flash searchParams={searchParams} />
      <div className="space-y-3">
        {reviews.length === 0 && <p className="text-ink/55">No reviews yet.</p>}
        {reviews.map((r) => (
          <Panel key={r.id}>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <p className="text-sm">
                  <Link href={`/admin/books/${r.book.id}`} dir="auto" className="font-semibold text-burgundy-700 hover:underline">{r.book.title}</Link>
                  <span className="text-ink/55"> · {r.user.name} ({r.user.email}) · {r.createdAt.toLocaleDateString("en-GB")}</span>
                </p>
                <p className="mt-1 text-gold-600">{"★".repeat(r.rating)}<span className="text-ink/20">{"★".repeat(5 - r.rating)}</span></p>
                <p dir="auto" className="mt-1 text-sm text-ink/80">{r.text}</p>
              </div>
              <form action={setReviewApproved} className="flex items-center gap-2">
                <input type="hidden" name="id" value={r.id} />
                {r.approved ? <Badge tone="good">Approved</Badge> : <Badge tone="warn">Pending</Badge>}
                <input type="hidden" name="approved" value={r.approved ? "0" : "1"} />
                <button type="submit" className={r.approved ? "btn-outline px-3 py-1.5" : "btn-primary px-3 py-1.5"}>{r.approved ? "Unapprove" : "Approve"}</button>
                <ConfirmButton formAction={deleteReview} message="Delete this review?">Delete</ConfirmButton>
              </form>
            </div>
          </Panel>
        ))}
      </div>
    </>
  );
}
