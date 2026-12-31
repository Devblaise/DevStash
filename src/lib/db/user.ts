import "server-only";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";

import { auth } from "@/lib/auth";

export interface CurrentUser {
  id: string;
  name: string;
  email: string;
  image: string | null;
  isPro: boolean;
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

  const { id, name, email, image, isPro } = session.user;
  return { id, name, email, image: image ?? null, isPro };
});

export async function getCurrentUserId(): Promise<string> {
  const user = await getCurrentUser();
  return user.id;
}
