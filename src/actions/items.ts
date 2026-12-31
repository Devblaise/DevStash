"use server";

import { refresh } from "next/cache";
import { z } from "zod";

import { Prisma } from "@/generated/prisma/client";
import { itemSelect, toItemWithMeta, type ItemWithMeta } from "@/lib/db/items";
import { getCurrentUserId } from "@/lib/db/user";
import { prisma } from "@/lib/prisma";
import { getItemSchema, isCreatableType } from "@/lib/validation/items";
import type { ActionResult } from "@/types/actions";

const GENERIC_ERROR = "Something went wrong. Please try again.";
// Also used for someone else's item, so it doesn't reveal that the id exists.
const NOT_FOUND_ERROR = "This item no longer exists.";

const idSchema = z.string().min(1);
const flagSchema = z.union([
  z.strictObject({ isFavorite: z.boolean() }),
  z.strictObject({ isPinned: z.boolean() }),
]);

/** An error whose message is meant for the user. */
class ItemActionError extends Error {}

function getErrorMessage(error: unknown): string {
  if (error instanceof ItemActionError) return error.message;
  // P2025: Prisma found no row to update or delete.
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2025"
  ) {
    return NOT_FOUND_ERROR;
  }
  console.error("Item action failed", error);
  return GENERIC_ERROR;
}

/** Runs an action for the signed-in user, then refreshes the page's data. */
async function runForUser<T>(
  work: (userId: string) => Promise<T>,
): Promise<ActionResult<T>> {
  // Outside the try, because its redirect to /sign-in works by throwing.
  const userId = await getCurrentUserId();
  try {
    const data = await work(userId);
    refresh();
    return { success: true, data, error: null };
  } catch (error) {
    return { success: false, data: null, error: getErrorMessage(error) };
  }
}

// The database only checks that the collection exists, not who owns it.
async function requireOwnCollection(
  userId: string,
  collectionId: string | null,
) {
  if (!collectionId) return;
  const count = await prisma.collection.count({
    where: { id: collectionId, userId },
  });
  if (count === 0) {
    throw new ItemActionError("This collection no longer exists.");
  }
}

function createMissingTags(userId: string, names: string[]) {
  return prisma.tag.createMany({
    data: names.map((name) => ({ userId, name })),
    skipDuplicates: true,
  });
}

function connectTags(userId: string, names: string[]) {
  return {
    create: names.map((name) => ({
      tag: { connect: { userId_name: { userId, name } } },
    })),
  };
}

export async function createItem(
  typeId: string,
  values: unknown,
): Promise<ActionResult<ItemWithMeta>> {
  return runForUser(async (userId) => {
    const validTypeId = idSchema.refine(isCreatableType).parse(typeId);
    const { tags, collectionId, ...fields } =
      getItemSchema(validTypeId).parse(values);
    await requireOwnCollection(userId, collectionId);

    const [, item] = await prisma.$transaction([
      createMissingTags(userId, tags),
      prisma.item.create({
        data: {
          ...fields,
          contentType: "text",
          user: { connect: { id: userId } },
          type: { connect: { id: validTypeId } },
          collection: collectionId
            ? { connect: { id: collectionId } }
            : undefined,
          tags: connectTags(userId, tags),
        },
        select: itemSelect,
      }),
    ]);
    return toItemWithMeta(item);
  });
}

export async function updateItem(
  itemId: string,
  values: unknown,
): Promise<ActionResult<ItemWithMeta>> {
  return runForUser(async (userId) => {
    const id = idSchema.parse(itemId);
    // The type decides which fields are allowed, so it comes from the database.
    const existing = await prisma.item.findFirst({
      where: { id, userId },
      select: { typeId: true },
    });
    if (!existing) throw new ItemActionError(NOT_FOUND_ERROR);

    const { tags, collectionId, ...fields } = getItemSchema(
      existing.typeId,
    ).parse(values);
    await requireOwnCollection(userId, collectionId);

    const [, , item] = await prisma.$transaction([
      createMissingTags(userId, tags),
      prisma.itemTag.deleteMany({ where: { itemId: id, item: { userId } } }),
      prisma.item.update({
        where: { id, userId },
        data: {
          ...fields,
          collection: collectionId
            ? { connect: { id: collectionId } }
            : { disconnect: true },
          tags: connectTags(userId, tags),
        },
        select: itemSelect,
      }),
    ]);
    return toItemWithMeta(item);
  });
}

export async function deleteItem(itemId: string): Promise<ActionResult<null>> {
  return runForUser(async (userId) => {
    await prisma.item.delete({ where: { id: idSchema.parse(itemId), userId } });
    return null;
  });
}

async function setFlag(
  itemId: string,
  flag: z.input<typeof flagSchema>,
): Promise<ActionResult<ItemWithMeta>> {
  return runForUser(async (userId) => {
    const where = { id: idSchema.parse(itemId), userId };
    const existing = await prisma.item.findFirst({
      where,
      select: { updatedAt: true },
    });
    if (!existing) throw new ItemActionError(NOT_FOUND_ERROR);

    // Keeps the old updatedAt, which Prisma would otherwise change and so move
    // the item to the top of Recent Items.
    const item = await prisma.item.update({
      where,
      data: { ...flagSchema.parse(flag), updatedAt: existing.updatedAt },
      select: itemSelect,
    });
    return toItemWithMeta(item);
  });
}

export async function setItemFavorite(
  itemId: string,
  isFavorite: boolean,
): Promise<ActionResult<ItemWithMeta>> {
  return setFlag(itemId, { isFavorite });
}

export async function setItemPinned(
  itemId: string,
  isPinned: boolean,
): Promise<ActionResult<ItemWithMeta>> {
  return setFlag(itemId, { isPinned });
}
