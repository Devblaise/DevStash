import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { createAuthMiddleware, isAPIError } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";

import { prisma } from "@/lib/prisma";

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set — check your .env file.`);
  return value;
}

// For an existing email, sign-up returns a made-up user whose id does not look
// like Prisma's, which would give it away. So no user is returned at all.
const hideSignUpUser = createAuthMiddleware(async (ctx) => {
  if (ctx.path !== "/sign-up/email" || isAPIError(ctx.context.returned)) return;
  return ctx.json({ success: true });
});

// BETTER_AUTH_SECRET and BETTER_AUTH_URL are read from the environment by
// Better Auth itself.
export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  // Without auto sign-in, sign-up also succeeds for an existing email, so it
  // does not reveal who has an account.
  emailAndPassword: { enabled: true, autoSignIn: false },
  hooks: { after: hideSignUpUser },
  socialProviders: {
    github: {
      clientId: requireEnv("GITHUB_CLIENT_ID"),
      clientSecret: requireEnv("GITHUB_CLIENT_SECRET"),
    },
  },
  // Where failed GitHub sign-ins go when their own error address is unknown,
  // e.g. after the attempt has expired.
  onAPIError: { errorURL: "/sign-in" },
  user: {
    additionalFields: {
      // input: false stops anyone setting it at sign-up.
      isPro: { type: "boolean", defaultValue: false, input: false },
    },
  },
  // Serverless instances share no memory, so counters live in the database.
  rateLimit: { storage: "database" },
  // Prisma creates the ids, matching the existing cuid() ones.
  advanced: { database: { generateId: false } },
  // nextCookies must stay the last plugin.
  plugins: [nextCookies()],
});
