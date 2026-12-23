import "server-only";
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { client, db } from "./db";

const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET } = process.env;

export const googleEnabled = Boolean(GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET);

export const auth = betterAuth({
  database: mongodbAdapter(db, { client }),
  emailAndPassword: { enabled: true },
  socialProviders: googleEnabled
    ? {
        google: {
          clientId: GOOGLE_CLIENT_ID!,
          clientSecret: GOOGLE_CLIENT_SECRET!,
        },
      }
    : {},
  // Emails are not verified yet. Without this, someone could register another
  // person's email with a password and share the account after a Google sign-in.
  account: { accountLinking: { enabled: false } },
  // Vercel runs many short-lived servers, so attempts are counted in the database.
  rateLimit: { storage: "database" },
});
