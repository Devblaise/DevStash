import "server-only";

import { prisma } from "@/lib/prisma";

const MAX_REQUESTS = 100;
const WINDOW_MS = 24 * 60 * 60 * 1000;

/**
 * Counts an AI request and says whether it may go ahead, because each one
 * costs money. As in sign-in-limit.ts, `lastRequest` holds when the limit ends:
 * Better Auth deletes rows whose `lastRequest` is over a minute old.
 */
export async function countAiRequest(userId: string): Promise<boolean> {
  const key = `ai:${userId}`;
  const now = Date.now();

  await prisma.rateLimit.deleteMany({
    where: { key, lastRequest: { lte: now } },
  });
  // One statement in the database, so requests sent at once are all counted.
  const { count } = await prisma.rateLimit.upsert({
    where: { key },
    create: { key, count: 1, lastRequest: now + WINDOW_MS },
    update: { count: { increment: 1 } },
  });
  return count <= MAX_REQUESTS;
}
