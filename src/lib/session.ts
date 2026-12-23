import "server-only";
import { headers } from "next/headers";
import { cache } from "react";
import { auth } from "./auth";

export const getUser = cache(async () => {
  const session = await auth.api.getSession({ headers: await headers() });
  return session?.user ?? null;
});

export async function getAdmin() {
  const user = await getUser();
  const admins = (process.env.ADMIN_EMAILS ?? "")
    .toLowerCase()
    .split(",")
    .map((email) => email.trim());
  return user?.emailVerified && admins.includes(user.email.toLowerCase())
    ? user
    : null;
}
