import "server-only";

import { prisma } from "@/lib/prisma";

const MAX_COLLECTIONS = 50;
const MAX_TAGS = 60;

export interface StashContext {
  collections: { id: string; name: string; description: string | null }[];
  // Most used first.
  tags: string[];
}

/** The user's collections and tags, so suggestions fit what they already have. */
export async function getStashContext(userId: string): Promise<StashContext> {
  const [collections, tags] = await Promise.all([
    prisma.collection.findMany({
      where: { userId },
      select: { id: true, name: true, description: true },
      orderBy: { updatedAt: "desc" },
      take: MAX_COLLECTIONS,
    }),
    prisma.tag.findMany({
      where: { userId, items: { some: {} } },
      select: { name: true },
      orderBy: [{ items: { _count: "desc" } }, { name: "asc" }],
      take: MAX_TAGS,
    }),
  ]);
  return { collections, tags: tags.map(({ name }) => name) };
}
