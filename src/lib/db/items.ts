import "server-only";

import { cache } from "react";

import { getItemTypes, type ItemTypeSummary } from "@/lib/db/item-types";
import { getCurrentUserId } from "@/lib/db/user";
import type { Prisma } from "@/generated/prisma/client";
import { getTypeSlug } from "@/lib/item-type-slug";
import { prisma } from "@/lib/prisma";
import { getDownloadUrl, getViewUrl } from "@/lib/storage";

const RECENT_ITEMS_LIMIT = 10;
const ITEMS_PER_PAGE = 24;

export interface ItemWithMeta {
  id: string;
  title: string;
  description: string | null;
  contentType: string;
  content: string | null;
  url: string | null;
  language: string | null;
  fileName: string | null;
  fileSize: number | null;
  // Links that expire, for items with an uploaded image.
  image: { url: string; thumbnailUrl: string; downloadUrl: string } | null;
  isFavorite: boolean;
  isPinned: boolean;
  updatedAt: Date;
  lastOpenedAt: Date | null;
  type: ItemTypeSummary;
  collectionId: string | null;
  collectionName: string | null;
  // Flattened from the ItemTag join — the card renders plain names.
  tags: string[];
}

// Everything the card and drawer need, resolved in a single query per call.
export const itemSelect = {
  id: true,
  title: true,
  description: true,
  contentType: true,
  content: true,
  url: true,
  language: true,
  fileName: true,
  fileSize: true,
  fileKey: true,
  thumbnailKey: true,
  isFavorite: true,
  isPinned: true,
  updatedAt: true,
  lastOpenedAt: true,
  type: { select: { id: true, name: true, icon: true, color: true } },
  collectionId: true,
  collection: { select: { name: true } },
  tags: {
    select: { tag: { select: { name: true } } },
    orderBy: { tag: { name: "asc" } },
  },
} as const;

type ItemRow = {
  collection: { name: string } | null;
  tags: { tag: { name: string } }[];
  fileKey: string | null;
  thumbnailKey: string | null;
} & Omit<ItemWithMeta, "collectionName" | "tags" | "image">;

async function getImageLinks(
  fileKey: string | null,
  thumbnailKey: string | null,
  fileName: string | null,
): Promise<ItemWithMeta["image"]> {
  if (!fileKey || !thumbnailKey) return null;
  // Made on this server, without asking the storage service.
  const [url, thumbnailUrl, downloadUrl] = await Promise.all([
    getViewUrl(fileKey),
    getViewUrl(thumbnailKey),
    getDownloadUrl(fileKey, fileName ?? "image"),
  ]);
  return { url, thumbnailUrl, downloadUrl };
}

/** Only for items already known to be the user's: it gives access to files. */
export async function toItemWithMeta({
  collection,
  tags,
  fileKey,
  thumbnailKey,
  ...item
}: ItemRow): Promise<ItemWithMeta> {
  return {
    ...item,
    image: await getImageLinks(fileKey, thumbnailKey, item.fileName),
    collectionName: collection?.name ?? null,
    tags: tags.map((link) => link.tag.name),
  };
}

/** Pinned items for the current user, most recently updated first. */
export async function getPinnedItems(): Promise<ItemWithMeta[]> {
  const userId = await getCurrentUserId();
  const rows = await prisma.item.findMany({
    where: { userId, isPinned: true },
    select: itemSelect,
    orderBy: { updatedAt: "desc" },
  });
  return Promise.all(rows.map(toItemWithMeta));
}

/** The most recently updated items for the current user. */
export async function getRecentItems(
  limit: number = RECENT_ITEMS_LIMIT,
): Promise<ItemWithMeta[]> {
  const userId = await getCurrentUserId();
  const rows = await prisma.item.findMany({
    where: { userId },
    select: itemSelect,
    orderBy: { updatedAt: "desc" },
    take: limit,
  });
  return Promise.all(rows.map(toItemWithMeta));
}

function containsText(text: string) {
  // Prisma leaves LIKE's special characters as they are, so "_" would match
  // every item.
  const escaped = text.replace(/[\\%_]/g, "\\$&");
  return { contains: escaped, mode: "insensitive" } as const;
}

function matchWord(word: string, types: ItemTypeSummary[]) {
  const text = containsText(word);
  const conditions: Prisma.ItemWhereInput[] = [
    { title: text },
    { description: text },
    { content: text },
    { url: text },
    { fileName: text },
    { language: text },
  ];

  // Empty for "#" alone, which would match every tag.
  const tag = word.replace(/^#+/, "");
  if (tag) {
    conditions.push({ tags: { some: { tag: { name: containsText(tag) } } } });
  }

  const typeName = word.toLowerCase();
  const typeIds = types
    .filter(
      ({ name }) =>
        name.toLowerCase() === typeName || getTypeSlug(name) === typeName,
    )
    .map(({ id }) => id);
  if (typeIds.length > 0) conditions.push({ typeId: { in: typeIds } });

  return { OR: conditions };
}

/** Filter for items where every word is found in at least one field. */
export async function getSearchFilter(words: string[]): Promise<Prisma.ItemWhereInput> {
  const types = await getItemTypes();
  return { AND: words.map((word) => matchWord(word, types)) };
}

export interface ItemPage {
  items: ItemWithMeta[];
  total: number;
  page: number;
  pageCount: number;
}

/**
 * One page of the current user's items that match the filter, the latest date
 * first. A page past the end gives the last one, e.g. after its only item is
 * deleted.
 */
export async function getItemPage(
  filter: Prisma.ItemWhereInput,
  requestedPage: number,
  sortBy: "updatedAt" | "lastOpenedAt" = "updatedAt",
): Promise<ItemPage> {
  const userId = await getCurrentUserId();
  // userId comes last, so no filter can replace it.
  const where = { ...filter, userId };

  const total = await prisma.item.count({ where });
  const pageCount = Math.max(1, Math.ceil(total / ITEMS_PER_PAGE));
  const page = Math.min(requestedPage, pageCount);

  const rows = await prisma.item.findMany({
    where,
    select: itemSelect,
    // The id keeps the order stable between pages.
    orderBy: [{ [sortBy]: "desc" }, { id: "asc" }],
    skip: (page - 1) * ITEMS_PER_PAGE,
    take: ITEMS_PER_PAGE,
  });
  const items = await Promise.all(rows.map(toItemWithMeta));
  return { items, total, page, pageCount };
}

export interface ItemStats {
  total: number;
  favorites: number;
}

/** Item totals. Cached per request, so the sidebar and page share one result. */
export const getItemStats = cache(async (): Promise<ItemStats> => {
  const userId = await getCurrentUserId();
  const [total, favorites] = await Promise.all([
    prisma.item.count({ where: { userId } }),
    prisma.item.count({ where: { userId, isFavorite: true } }),
  ]);
  return { total, favorites };
});

export interface ItemTypeCount extends ItemTypeSummary {
  count: number;
}

/**
 * Every item type available to the current user, with how many items use it.
 * Cached per request, so the sidebar and page share one result.
 */
export const getItemTypeCounts = cache(async (): Promise<ItemTypeCount[]> => {
  const userId = await getCurrentUserId();
  const [types, rows] = await Promise.all([
    getItemTypes(),
    prisma.item.groupBy({
      by: ["typeId"],
      where: { userId },
      _count: { _all: true },
    }),
  ]);
  const countById = new Map(rows.map((row) => [row.typeId, row._count._all]));
  return types.map((type) => ({ ...type, count: countById.get(type.id) ?? 0 }));
});
