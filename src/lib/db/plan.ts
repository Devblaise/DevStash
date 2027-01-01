import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import {
  getPlanLimitMessage,
  isPlanLimitReached,
  STORAGE_LIMIT_BYTES,
  STORAGE_LIMIT_MESSAGE,
  type LimitedResource,
} from "@/lib/plan";
import { prisma } from "@/lib/prisma";
import { ActionError } from "@/lib/run-action";

function countOwned(
  tx: Prisma.TransactionClient,
  userId: string,
  resource: LimitedResource,
): Promise<number> {
  return resource === "items"
    ? tx.item.count({ where: { userId } })
    : tx.collection.count({ where: { userId } });
}

/**
 * Makes other requests that lock the same user wait until this transaction
 * ends. The lock is the kind that doesn't block other work that only refers to
 * the user.
 */
export async function lockUser(
  tx: Prisma.TransactionClient,
  userId: string,
): Promise<{ isPro: boolean }> {
  const [user] = await tx.$queryRaw<{ isPro: boolean }[]>`
    SELECT "isPro" FROM "User" WHERE "id" = ${userId} FOR NO KEY UPDATE`;
  return { isPro: user?.isPro ?? false };
}

/**
 * Throws when the user's files leave no room for this many more bytes. The
 * files of an item that gets a new image don't count. Only certain after
 * lockUser(), which stops others being added.
 */
export async function requireStorageSpace(
  db: Prisma.TransactionClient,
  userId: string,
  bytes: number,
  replacedItemId?: string,
): Promise<void> {
  const { _sum } = await db.item.aggregate({
    where: {
      userId,
      fileKey: { not: null },
      id: replacedItemId ? { not: replacedItemId } : undefined,
    },
    _sum: { fileSize: true, thumbnailSize: true },
  });
  const used = (_sum.fileSize ?? 0) + (_sum.thumbnailSize ?? 0);
  if (used + bytes > STORAGE_LIMIT_BYTES) {
    throw new ActionError(STORAGE_LIMIT_MESSAGE);
  }
}

/**
 * Runs `create` unless the user's plan has no room for another one.
 *
 * Locks the user first, so of two requests sent at the same time the second
 * waits here and counts what the first one created.
 */
export async function createWithinPlan<T>(
  userId: string,
  resource: LimitedResource,
  create: (tx: Prisma.TransactionClient) => Promise<T>,
): Promise<T> {
  return prisma.$transaction(async (tx) => {
    const { isPro } = await lockUser(tx, userId);

    if (
      !isPro &&
      isPlanLimitReached(isPro, resource, await countOwned(tx, userId, resource))
    ) {
      throw new ActionError(getPlanLimitMessage(resource));
    }
    return create(tx);
  });
}
