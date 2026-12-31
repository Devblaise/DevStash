import "server-only";

import { cache } from "react";

import { getItemTypes, type ItemTypeSummary } from "@/lib/db/item-types";
import { getCurrentUserId } from "@/lib/db/user";
import { prisma } from "@/lib/prisma";

const RECENT_ITEMS_LIMIT = 10;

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
  isFavorite: boolean;
  isPinned: boolean;
  updatedAt: Date;
  type: ItemTypeSummary;
  collectionName: string | null;
  // Flattened from the ItemTag join — the card renders plain names.
  tags: string[];
}

// Everything the item card needs, resolved in a single query per call.
const itemSelect = {
  id: true,
  title: true,
  description: true,
  contentType: true,
  content: true,
  url: true,
  language: true,
  fileName: true,
  fileSize: true,
  isFavorite: true,
  isPinned: true,
  updatedAt: true,
  type: { select: { id: true, name: true, icon: true, color: true } },
  collection: { select: { name: true } },
  tags: { select: { tag: { select: { name: true } } } },
} as const;

type ItemRow = {
  collection: { name: string } | null;
  tags: { tag: { name: string } }[];
} & Omit<ItemWithMeta, "collectionName" | "tags">;

function toItemWithMeta({ collection, tags, ...item }: ItemRow): ItemWithMeta {
  return {
    ...item,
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
  return rows.map(toItemWithMeta);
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
  return rows.map(toItemWithMeta);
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

/** Every item type available to the current user, with how many items use it. */
export async function getItemTypeCounts(): Promise<ItemTypeCount[]> {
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
}
