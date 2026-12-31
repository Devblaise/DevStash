import "server-only";

import { cache } from "react";

import { getItemTypes, type ItemTypeSummary } from "@/lib/db/item-types";
import { getCurrentUserId } from "@/lib/db/user";
import { prisma } from "@/lib/prisma";

// An item type present in a collection, with how many items use it.
export interface CollectionTypeSummary extends ItemTypeSummary {
  count: number;
}

export interface CollectionWithMeta {
  id: string;
  name: string;
  description: string | null;
  isFavorite: boolean;
  itemCount: number;
  // Types present in the collection, most-used first.
  types: CollectionTypeSummary[];
  // Colour of the most-used type; null when the collection is empty.
  accentColor: string | null;
}

// Most-used first; ties break alphabetically so the accent colour is stable
// between renders.
function byUsageThenName(a: CollectionTypeSummary, b: CollectionTypeSummary) {
  return b.count - a.count || a.name.localeCompare(b.name);
}

/**
 * Collections for the current user, each with a real item count (no such
 * column exists — it comes from `_count`) and the item types it contains.
 *
 * Runs a fixed three queries regardless of how many items exist: the type
 * breakdown is aggregated in the database rather than by loading every item.
 * Cached per request, so the sidebar and page share one result.
 */
export const getCollections = cache(async (): Promise<CollectionWithMeta[]> => {
  const userId = await getCurrentUserId();

  const [collections, typeCounts, itemTypes] = await Promise.all([
    prisma.collection.findMany({
      where: { userId },
      select: {
        id: true,
        name: true,
        description: true,
        isFavorite: true,
        _count: { select: { items: true } },
      },
      // "Recent Collections" — newest first, name as a stable tiebreak.
      orderBy: [{ updatedAt: "desc" }, { name: "asc" }],
    }),
    prisma.item.groupBy({
      by: ["collectionId", "typeId"],
      where: { userId, collectionId: { not: null } },
      _count: { _all: true },
    }),
    getItemTypes(),
  ]);

  const typeById = new Map(itemTypes.map((type) => [type.id, type]));

  // collectionId -> the types it contains
  const typesByCollection = new Map<string, CollectionTypeSummary[]>();
  for (const row of typeCounts) {
    const type = row.collectionId ? typeById.get(row.typeId) : undefined;
    if (!row.collectionId || !type) continue;

    const summaries = typesByCollection.get(row.collectionId) ?? [];
    summaries.push({ ...type, count: row._count._all });
    typesByCollection.set(row.collectionId, summaries);
  }

  return collections.map(({ _count, ...collection }) => {
    const types = (typesByCollection.get(collection.id) ?? []).sort(
      byUsageThenName,
    );
    return {
      ...collection,
      itemCount: _count.items,
      types,
      accentColor: types[0]?.color ?? null,
    };
  });
});

/**
 * One of the current user's collections. Taken from the full list, which the
 * sidebar loads on every page anyway.
 */
export async function getCollection(
  id: string,
): Promise<CollectionWithMeta | undefined> {
  const collections = await getCollections();
  return collections.find((collection) => collection.id === id);
}
