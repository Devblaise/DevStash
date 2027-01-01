import "server-only";

import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { APIError, createAuthMiddleware, isAPIError } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { after } from "next/server";

import { requireEnv } from "@/lib/env";
import { sendPasswordResetEmail } from "@/lib/password-reset-email";
import { prisma } from "@/lib/prisma";
import { sendSignInEmail, type SignInMethod } from "@/lib/sign-in-email";
import { clearSignInAttempts, countSignInAttempt } from "@/lib/sign-in-limit";
import { deleteUserFiles } from "@/lib/storage";
import { endBilling } from "@/lib/stripe";

// On unless EMAIL_PASSWORD_ENABLED is "false". Turn it off where reset emails
// can't be delivered yet, so nobody creates a password they can't recover.
export const isEmailPasswordEnabled =
  process.env.EMAIL_PASSWORD_ENABLED !== "false";

// Optional, so the app also runs without a Google project.
const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;
export const isGoogleEnabled = Boolean(googleClientId && googleClientSecret);

// Better Auth also reports a new session when it only refreshes one, so the
// email is limited to the endpoints that sign someone in.
function getSignInMethod(path: string, provider: unknown): SignInMethod | null {
  if (path === "/sign-in/email") return "Email and password";
  if (path !== "/callback/:id") return null;
  return provider === "google" ? "Google" : "GitHub";
}

const beforeAuth = createAuthMiddleware(async (ctx) => {
  if (ctx.path !== "/sign-in/email") return;

  // Better Auth checks the body after this hook, so it can be anything here.
  const email: unknown = ctx.body?.email;
  if (typeof email !== "string") return;
  // The same answer whether or not the email has an account.
  if (!(await countSignInAttempt(email))) {
    throw new APIError("TOO_MANY_REQUESTS", {
      code: "TOO_MANY_SIGN_IN_ATTEMPTS",
      message: "Too many sign-in attempts for this email.",
    });
  }
});

const afterAuth = createAuthMiddleware(async (ctx) => {
  // For an existing email, sign-up returns a made-up user whose id does not
  // look like Prisma's, which would give it away. So no user is returned.
  if (ctx.path === "/sign-up/email" && !isAPIError(ctx.context.returned)) {
    return ctx.json({ success: true });
  }

  const method = getSignInMethod(ctx.path, ctx.params?.id);
  const signIn = ctx.context.newSession;
  if (!method || !signIn) return;

  const { user, session } = signIn;
  if (ctx.path === "/sign-in/email") await clearSignInAttempts(user.email);
  // Runs once the response is sent, so sign-in never waits for the email.
  after(() =>
    sendSignInEmail({
      sessionId: session.id,
      email: user.email,
      method,
      signedInAt: session.createdAt,
      ipAddress: session.ipAddress,
      userAgent: session.userAgent,
      resetUrl: new URL("/forgot-password", ctx.context.baseURL).href,
    }),
  );
});

// Stops the deletion when it fails: without an account, nobody could cancel the
// subscription, and Stripe would keep charging for it.
async function endUserBilling(userId: string): Promise<void> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { stripeCustomerId: true },
  });
  if (!user?.stripeCustomerId) return;
  try {
    await endBilling(user.stripeCustomerId);
  } catch (error) {
    console.error("Subscription not canceled, so account not deleted:", error);
    throw new APIError("BAD_GATEWAY", {
      code: "SUBSCRIPTION_NOT_CANCELED",
      message: "The subscription could not be canceled.",
    });
  }
}

// BETTER_AUTH_SECRET and BETTER_AUTH_URL are read from the environment by
// Better Auth itself.
export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  // Without auto sign-in, sign-up also succeeds for an existing email, so it
  // does not reveal who has an account.
  emailAndPassword: {
    enabled: isEmailPasswordEnabled,
    autoSignIn: false,
    // Left out when disabled, which makes Better Auth refuse reset requests.
    // Sent after the response, so its timing doesn't reveal who has an account.
    sendResetPassword: isEmailPasswordEnabled
      ? async ({ user, url, token }) =>
          after(() => sendPasswordResetEmail({ email: user.email, url, token }))
      : undefined,
    revokeSessionsOnPasswordReset: true,
    // So someone locked out by another person's attempts can get back in.
    onPasswordReset: ({ user }) => clearSignInAttempts(user.email),
  },
  // Only hashes of reset tokens are stored, so a leaked database can't be used
  // to reset passwords.
  verification: { storeIdentifier: "hashed" },
  hooks: { before: beforeAuth, after: afterAuth },
  socialProviders: {
    github: {
      clientId: requireEnv("GITHUB_CLIENT_ID"),
      clientSecret: requireEnv("GITHUB_CLIENT_SECRET"),
    },
    ...(googleClientId && googleClientSecret
      ? {
          google: {
            clientId: googleClientId,
            clientSecret: googleClientSecret,
            // Many people have several Google accounts, so always ask which.
            prompt: "select_account" as const,
          },
        }
      : {}),
  },
  // Where failed GitHub and Google sign-ins go when their own error address is unknown,
  // e.g. after the attempt has expired.
  onAPIError: { errorURL: "/sign-in" },
  // Deleting an account needs a sign-in from the last 10 minutes, so an unlocked
  // computer is not enough.
  session: { freshAge: 60 * 10 },
  user: {
    // Items, collections, tags and sessions go too, through the database's
    // cascading deletes.
    deleteUser: {
      enabled: true,
      beforeDelete: (user) => endUserBilling(user.id),
      // The database can't delete the files in storage.
      afterDelete: async (user) => after(() => deleteUserFiles(user.id)),
    },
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
