import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import {
  getPlanLimitMessage,
  isPlanLimitReached,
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
 * Runs `create` unless the user's plan has no room for another one.
 *
 * Locks the user first, so of two requests sent at the same time the second
 * waits here and counts what the first one created. The lock is the kind that
 * doesn't block other work that only refers to the user.
 */
export async function createWithinPlan<T>(
  userId: string,
  resource: LimitedResource,
  create: (tx: Prisma.TransactionClient) => Promise<T>,
): Promise<T> {
  return prisma.$transaction(async (tx) => {
    const [user] = await tx.$queryRaw<{ isPro: boolean }[]>`
      SELECT "isPro" FROM "User" WHERE "id" = ${userId} FOR NO KEY UPDATE`;
    const isPro = user?.isPro ?? false;

    if (
      !isPro &&
      isPlanLimitReached(isPro, resource, await countOwned(tx, userId, resource))
    ) {
      throw new ActionError(getPlanLimitMessage(resource));
    }
    return create(tx);
  });
}
