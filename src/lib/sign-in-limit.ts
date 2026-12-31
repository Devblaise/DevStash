import "server-only";

import { createHash } from "node:crypto";

import { prisma } from "@/lib/prisma";

const MAX_ATTEMPTS = 10;
const WINDOW_MS = 15 * 60 * 1000;

// Hashed, so the table doesn't list the emails people tried.
function getKey(email: string): string {
  const hash = createHash("sha256").update(email.toLowerCase()).digest("hex");
  return `sign-in-email:${hash}`;
}

/**
 * Counts a sign-in attempt for an email and says whether it may go ahead.
 * Better Auth's own limit is per IP address, which an attacker can change.
 *
 * In these rows `lastRequest` holds when the limit ends, not the last request:
 * Better Auth deletes rows whose `lastRequest` is over a minute old.
 */
export async function countSignInAttempt(email: string): Promise<boolean> {
  const key = getKey(email);
  const now = Date.now();

  await prisma.rateLimit.deleteMany({
    where: { key, lastRequest: { lte: now } },
  });
  // One statement in the database, so attempts sent at once are all counted.
  const { count } = await prisma.rateLimit.upsert({
    where: { key },
    create: { key, count: 1, lastRequest: now + WINDOW_MS },
    update: { count: { increment: 1 } },
  });
  return count <= MAX_ATTEMPTS;
}

/** Starts again from zero, after a sign-in or password reset. */
export async function clearSignInAttempts(email: string): Promise<void> {
  await prisma.rateLimit.deleteMany({ where: { key: getKey(email) } });
}
