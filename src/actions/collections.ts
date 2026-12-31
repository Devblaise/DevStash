"use server";

import { z } from "zod";

import { createWithinPlan } from "@/lib/db/plan";
import { prisma } from "@/lib/prisma";
import { ActionError, runForUser } from "@/lib/run-action";
import { collectionSchema } from "@/lib/validation/collections";
import type { ActionResult } from "@/types/actions";

// Also used for someone else's collection, so it doesn't reveal that it exists.
const NOT_FOUND_ERROR = "This collection no longer exists.";

const RUN_OPTIONS = {
  prismaErrors: {
    // No row to update or delete.
    P2025: NOT_FOUND_ERROR,
    // The name breaks @@unique([userId, name]).
    P2002: "You already have a collection with this name.",
  },
};

const idSchema = z.string().min(1);

export async function createCollection(
  values: unknown,
): Promise<ActionResult<null>> {
  return runForUser(async (userId) => {
    const data = collectionSchema.parse(values);
    await createWithinPlan(userId, "collections", (tx) =>
      tx.collection.create({ data: { ...data, userId } }),
    );
    return null;
  }, RUN_OPTIONS);
}

export async function updateCollection(
  collectionId: string,
  values: unknown,
): Promise<ActionResult<null>> {
  return runForUser(async (userId) => {
    await prisma.collection.update({
      where: { id: idSchema.parse(collectionId), userId },
      data: collectionSchema.parse(values),
    });
    return null;
  }, RUN_OPTIONS);
}

/** The database keeps the items and empties their collection. */
export async function deleteCollection(
  collectionId: string,
): Promise<ActionResult<null>> {
  return runForUser(
    async (userId) => {
      await prisma.collection.delete({
        where: { id: idSchema.parse(collectionId), userId },
      });
      return null;
    },
    // Refreshing the deleted collection's page would show a 404.
    { ...RUN_OPTIONS, shouldRefresh: false },
  );
}

export async function setCollectionFavorite(
  collectionId: string,
  isFavorite: boolean,
): Promise<ActionResult<null>> {
  return runForUser(async (userId) => {
    const where = { id: idSchema.parse(collectionId), userId };
    const existing = await prisma.collection.findFirst({
      where,
      select: { updatedAt: true },
    });
    if (!existing) throw new ActionError(NOT_FOUND_ERROR);

    // Keeps the old updatedAt, which Prisma would otherwise change and so move
    // the collection to the top of Recent Collections.
    await prisma.collection.update({
      where,
      data: {
        isFavorite: z.boolean().parse(isFavorite),
        updatedAt: existing.updatedAt,
      },
    });
    return null;
  }, RUN_OPTIONS);
}
