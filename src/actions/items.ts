"use server";

import { after } from "next/server";
import { z } from "zod";

import type { Prisma } from "@/generated/prisma/client";
import { itemSelect, toItemWithMeta, type ItemWithMeta } from "@/lib/db/items";
import {
  createWithinPlan,
  lockUser,
  requireStorageSpace,
} from "@/lib/db/plan";
import { storeImage, type StoredImage } from "@/lib/image-storage";
import { prisma } from "@/lib/prisma";
import { ActionError, runForUser } from "@/lib/run-action";
import { deleteFiles } from "@/lib/storage";
import { uploadedImageSchema } from "@/lib/validation/images";
import {
  getItemSchema,
  getTypeFields,
  isCreatableType,
} from "@/lib/validation/items";
import type { ActionResult } from "@/types/actions";

// Also used for someone else's item, so it doesn't reveal that the id exists.
const NOT_FOUND_ERROR = "This item no longer exists.";

const idSchema = z.string().min(1);
const flagSchema = z.union([
  z.strictObject({ isFavorite: z.boolean() }),
  z.strictObject({ isPinned: z.boolean() }),
]);

// P2025: Prisma found no row to update or delete.
const RUN_OPTIONS = { prismaErrors: { P2025: NOT_FOUND_ERROR } };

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
    throw new ActionError("This collection no longer exists.");
  }
}

function createMissingTags(
  db: Prisma.TransactionClient,
  userId: string,
  names: string[],
) {
  return db.tag.createMany({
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

function getFileKeys(
  item: { fileKey: string | null; thumbnailKey: string | null } | null,
): string[] {
  return [item?.fileKey, item?.thumbnailKey].filter((key) => key != null);
}

/** Runs `save`, and deletes the stored image again if that fails. */
async function keepImageIfSaved<T>(
  image: StoredImage | null,
  save: () => Promise<T>,
): Promise<T> {
  try {
    return await save();
  } catch (error) {
    if (image) after(() => deleteFiles([image.fileKey, image.thumbnailKey]));
    throw error;
  }
}

/** Images also need `upload`: what uploadImage() returned in the browser. */
export async function createItem(
  typeId: string,
  values: unknown,
  upload?: unknown,
): Promise<ActionResult<ItemWithMeta>> {
  return runForUser(async (userId) => {
    const validTypeId = idSchema.refine(isCreatableType).parse(typeId);
    const { tags, collectionId, ...fields } =
      getItemSchema(validTypeId).parse(values);
    await requireOwnCollection(userId, collectionId);

    const image = getTypeFields(validTypeId).image
      ? await storeImage(userId, uploadedImageSchema.parse(upload))
      : null;

    const item = await keepImageIfSaved(image, () =>
      createWithinPlan(userId, "items", async (tx) => {
        if (image) {
          const size = image.fileSize + image.thumbnailSize;
          await requireStorageSpace(tx, userId, size);
        }
        await createMissingTags(tx, userId, tags);
        return tx.item.create({
          data: {
            ...fields,
            ...image,
            contentType: image ? "file" : "text",
            user: { connect: { id: userId } },
            type: { connect: { id: validTypeId } },
            collection: collectionId
              ? { connect: { id: collectionId } }
              : undefined,
            tags: connectTags(userId, tags),
          },
          select: itemSelect,
        });
      }),
    );
    return toItemWithMeta(item);
  }, RUN_OPTIONS);
}

/**
 * Checks that the new image fits, and returns the names of the old files. The
 * lock comes first, so of two replacements sent at the same time the second
 * finds the first one's files, and none are left behind.
 */
async function prepareReplacement(
  tx: Prisma.TransactionClient,
  userId: string,
  itemId: string,
  image: StoredImage,
): Promise<string[]> {
  await lockUser(tx, userId);
  const size = image.fileSize + image.thumbnailSize;
  await requireStorageSpace(tx, userId, size, itemId);
  const old = await tx.item.findFirst({
    where: { id: itemId, userId },
    select: { fileKey: true, thumbnailKey: true },
  });
  return getFileKeys(old);
}

/** `upload` replaces the image: what uploadImage() returned in the browser. */
export async function updateItem(
  itemId: string,
  values: unknown,
  upload?: unknown,
): Promise<ActionResult<ItemWithMeta>> {
  return runForUser(async (userId) => {
    const id = idSchema.parse(itemId);
    // The type decides which fields are allowed, so it comes from the database.
    const existing = await prisma.item.findFirst({
      where: { id, userId },
      select: { typeId: true },
    });
    if (!existing) throw new ActionError(NOT_FOUND_ERROR);

    const { tags, collectionId, ...fields } = getItemSchema(
      existing.typeId,
    ).parse(values);
    await requireOwnCollection(userId, collectionId);

    const image =
      getTypeFields(existing.typeId).image && upload !== undefined
        ? await storeImage(userId, uploadedImageSchema.parse(upload))
        : null;

    const { item, oldKeys } = await keepImageIfSaved(image, () =>
      prisma.$transaction(async (tx) => {
        const oldKeys = image
          ? await prepareReplacement(tx, userId, id, image)
          : [];
        // Before the tags, because it locks the item: a second save sent at the
        // same time waits here, instead of adding the same tags twice and
        // failing.
        await tx.item.update({
          where: { id, userId },
          data: {
            ...fields,
            ...image,
            collection: collectionId
              ? { connect: { id: collectionId } }
              : { disconnect: true },
          },
          select: { id: true },
        });
        await createMissingTags(tx, userId, tags);
        await tx.itemTag.deleteMany({ where: { itemId: id, item: { userId } } });
        const item = await tx.item.update({
          where: { id, userId },
          data: { tags: connectTags(userId, tags) },
          select: itemSelect,
        });
        return { item, oldKeys };
      }),
    );
    if (oldKeys.length > 0) after(() => deleteFiles(oldKeys));
    return toItemWithMeta(item);
  }, RUN_OPTIONS);
}

export async function deleteItem(itemId: string): Promise<ActionResult<null>> {
  return runForUser(async (userId) => {
    const deleted = await prisma.item.delete({
      where: { id: idSchema.parse(itemId), userId },
      select: { fileKey: true, thumbnailKey: true },
    });
    const keys = getFileKeys(deleted);
    if (keys.length > 0) after(() => deleteFiles(keys));
    return null;
  }, RUN_OPTIONS);
}

/**
 * Changes an item but keeps its old updatedAt, which Prisma would otherwise
 * change and so move the item to the top of Recent Items.
 */
async function updateWithoutTouching(
  userId: string,
  itemId: string,
  data: z.output<typeof flagSchema> | { lastOpenedAt: Date },
): Promise<ItemWithMeta> {
  const where = { id: idSchema.parse(itemId), userId };
  const existing = await prisma.item.findFirst({
    where,
    select: { updatedAt: true },
  });
  if (!existing) throw new ActionError(NOT_FOUND_ERROR);

  const item = await prisma.item.update({
    where,
    data: { ...data, updatedAt: existing.updatedAt },
    select: itemSelect,
  });
  return toItemWithMeta(item);
}

async function setFlag(
  itemId: string,
  flag: z.input<typeof flagSchema>,
): Promise<ActionResult<ItemWithMeta>> {
  return runForUser(
    (userId) => updateWithoutTouching(userId, itemId, flagSchema.parse(flag)),
    RUN_OPTIONS,
  );
}

/** Remembers when the item was opened, for the Recently Used page. */
export async function recordItemOpened(
  itemId: string,
): Promise<ActionResult<null>> {
  return runForUser(
    async (userId) => {
      await updateWithoutTouching(userId, itemId, { lastOpenedAt: new Date() });
      return null;
    },
    // The cards must not move while the item is being read.
    { ...RUN_OPTIONS, shouldRefresh: false },
  );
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
