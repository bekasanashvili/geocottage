import { countWaiting } from "@/lib/bookings";
import { getAdmin, getUser } from "@/lib/session";

/** The number next to "Profile" in the header. */
export async function GET() {
  const user = await getUser();
  if (!user) return Response.json(0);
  const waiting = await countWaiting(user.id, Boolean(await getAdmin()));
  return Response.json(waiting.renter + waiting.owner + waiting.deposits, {
    headers: { "Cache-Control": "private, no-store" },
  });
}
