import { files } from "@/lib/collections";
import { decrypt } from "@/lib/crypto";
import { getAdmin, getUser } from "@/lib/session";

export async function GET(
  _request: Request,
  { params }: RouteContext<"/api/files/[id]">,
) {
  const { id } = await params;
  const file = await files.findOne({ _id: id });
  const isPrivate = file?.kind === "document";
  // A refused document looks the same as a missing one.
  const allowed =
    file &&
    (!isPrivate ||
      (await getUser())?.id === file.ownerId ||
      (await getAdmin()));
  if (!allowed) return new Response(null, { status: 404 });

  const data = isPrivate ? decrypt(file.data.buffer) : file.data.buffer;
  return new Response(new Uint8Array(data), {
    headers: {
      "Content-Type": file.type,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": isPrivate
        ? "private, no-store"
        : "public, max-age=31536000, s-maxage=31536000, immutable",
    },
  });
}
