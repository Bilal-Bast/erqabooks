import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return Response.json({ user: null, wishlist: [] });
  const items = await db.wishlistItem.findMany({ where: { userId: user.id }, select: { bookId: true } });
  return Response.json(
    {
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
      wishlist: items.map((i) => i.bookId),
    },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
