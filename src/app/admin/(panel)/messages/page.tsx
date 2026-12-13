import { db } from "@/lib/db";
import { deleteMessage, toggleMessageRead } from "@/lib/actions/admin";
import { Badge, PageTitle, Panel } from "@/components/admin/ui";
import { ConfirmButton } from "@/components/admin/ConfirmButton";

export const metadata = { title: "Messages" };

export default async function MessagesAdmin() {
  const messages = await db.contactMessage.findMany({ orderBy: [{ isRead: "asc" }, { createdAt: "desc" }], take: 300 });
  return (
    <>
      <PageTitle title="Contact messages" />
      <div className="space-y-3">
        {messages.length === 0 && <p className="text-ink/55">No messages yet.</p>}
        {messages.map((m) => (
          <Panel key={m.id} className={m.isRead ? "opacity-75" : ""}>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <p className="text-sm">
                  <span className="font-semibold">{m.name}</span>{" "}
                  <a href={`mailto:${m.email}`} className="text-burgundy-700 hover:underline">{m.email}</a>
                  {m.phone && <> · <a href={`https://wa.me/${m.phone.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="text-emerald-700 hover:underline">{m.phone}</a></>}
                  <span className="text-ink/50"> · {m.createdAt.toLocaleString("en-GB")}</span>
                </p>
                <p dir="auto" className="mt-2 text-sm whitespace-pre-line text-ink/85">{m.message}</p>
              </div>
              <form action={toggleMessageRead} className="flex items-center gap-2">
                <input type="hidden" name="id" value={m.id} />
                <input type="hidden" name="isRead" value={m.isRead ? "0" : "1"} />
                {!m.isRead && <Badge tone="warn">New</Badge>}
                <button type="submit" className="btn-outline px-3 py-1.5">{m.isRead ? "Mark unread" : "Mark read"}</button>
                <ConfirmButton formAction={deleteMessage} message="Delete this message?">Delete</ConfirmButton>
              </form>
            </div>
          </Panel>
        ))}
      </div>
    </>
  );
}
