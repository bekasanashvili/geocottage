import "server-only";
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { APIError, createAuthMiddleware, getIP } from "better-auth/api";
import { countAttempt } from "./attempts";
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
  hooks: {
    before: createAuthMiddleware(async ({ path, request, context }) => {
      if (!/^\/sign-(in|up)\//.test(path) || !request) return;
      // Without an address everyone would share one block, so only the database limit applies.
      const ip = getIP(request, context.options);
      const wait = ip ? countAttempt(ip) : 0;
      if (wait) {
        throw new APIError(
          "TOO_MANY_REQUESTS",
          { message: "Too many attempts. Try again later." },
          { "Retry-After": String(Math.ceil(wait / 1000)) },
        );
      }
    }),
  },
  // Vercel runs many short-lived servers and countAttempt sees only one of them, so
  // the database also counts. It allows more, or it would answer before the block starts.
  rateLimit: {
    storage: "database",
    customRules: {
      "/sign-in/*": { window: 60, max: 10 },
      "/sign-up/*": { window: 60, max: 10 },
    },
  },
});
