import { cache } from "react";

import { prisma } from "@/lib/prisma";

// Single swap point for authentication. Until sign-in is built there is no session,
// so every query is scoped to the seeded demo user.
const DEMO_USER_EMAIL = "demo@devstash.dev";

export interface CurrentUser {
  id: string;
  name: string | null;
  email: string;
  image: string | null;
  isPro: boolean;
}

/** The current user. Cached so the layout, page and queries share one lookup. */
export const getCurrentUser = cache(async (): Promise<CurrentUser> => {
  const user = await prisma.user.findUnique({
    where: { email: DEMO_USER_EMAIL },
    select: { id: true, name: true, email: true, image: true, isPro: true },
  });

  if (!user) {
    throw new Error(
      `Demo user ${DEMO_USER_EMAIL} not found — run \`npx prisma db seed\`.`,
    );
  }

  return user;
});

export async function getCurrentUserId(): Promise<string> {
  const user = await getCurrentUser();
  return user.id;
}
