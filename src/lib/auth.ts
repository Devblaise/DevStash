import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";

import { prisma } from "@/lib/prisma";

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set — check your .env file.`);
  return value;
}

// BETTER_AUTH_SECRET and BETTER_AUTH_URL are read from the environment by
// Better Auth itself.
export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  socialProviders: {
    github: {
      clientId: requireEnv("GITHUB_CLIENT_ID"),
      clientSecret: requireEnv("GITHUB_CLIENT_SECRET"),
    },
  },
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
