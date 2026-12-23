import { randomUUID } from "node:crypto";
import { Binary } from "mongodb";
import { files, profiles } from "@/lib/collections";
import { encrypt } from "@/lib/crypto";
import { getUser } from "@/lib/session";
import { fileType, maxFileBytes } from "@/lib/validation";

const day = 24 * 60 * 60 * 1000;
const maxUnsaved = 40;

const refuse = (status: number) => new Response(null, { status });

export async function POST(request: Request) {
  const user = await getUser();
  if (!user) return refuse(401);
  if (!(await profiles.findOne({ _id: user.id }))) return refuse(403);

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  const kind = form?.get("kind");
  if (!(file instanceof File) || (kind !== "photo" && kind !== "document")) {
    return refuse(400);
  }
  if (file.size > maxFileBytes) return refuse(413);
  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = fileType(bytes);
  if (!type || (kind === "photo" && type === "application/pdf")) {
    return refuse(415);
  }

  // Files from forms that were never saved are removed after a day.
  await files.createIndex({ ownerId: 1, cottageId: 1 });
  const unsaved = { ownerId: user.id, cottageId: null };
  await files.deleteMany({
    ...unsaved,
    createdAt: { $lt: new Date(Date.now() - day) },
  });
  if ((await files.countDocuments(unsaved)) >= maxUnsaved) return refuse(429);

  const _id = randomUUID();
  await files.insertOne({
    ...unsaved,
    _id,
    kind,
    type,
    data: new Binary(kind === "document" ? encrypt(bytes) : bytes),
    createdAt: new Date(),
  });
  return Response.json({ id: _id });
}
