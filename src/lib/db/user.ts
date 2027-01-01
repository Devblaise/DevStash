import "server-only";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export interface CurrentUser {
  id: string;
  name: string;
  email: string;
  image: string | null;
  isPro: boolean;
  createdAt: Date;
}

/** The validated session, or null when signed out. Cached per request. */
export const getSession = cache(async () =>
  auth.api.getSession({ headers: await headers() }),
);

/**
 * The signed-in user; redirects to /sign-in when there is none. Every query
 * gets its user from here, so this is the check that protects the data.
 * Cached so the layout, page and queries share one lookup.
 */
export const getCurrentUser = cache(async (): Promise<CurrentUser> => {
  const session = await getSession();
  if (!session) redirect("/sign-in");

  const { id, name, email, image, isPro, createdAt } = session.user;
  return { id, name, email, image: image ?? null, isPro, createdAt };
});

export async function getCurrentUserId(): Promise<string> {
  const user = await getCurrentUser();
  return user.id;
}

/**
 * Whether the current user can sign in with a password. How they signed up
 * doesn't say, because a GitHub or Google user can add one through a reset link.
 */
export async function hasPassword(): Promise<boolean> {
  const userId = await getCurrentUserId();
  const count = await prisma.account.count({
    where: { userId, providerId: "credential", password: { not: null } },
  });
  return count > 0;
}
