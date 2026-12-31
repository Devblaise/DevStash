import "server-only";

import { cache } from "react";

import { getCurrentUserId } from "@/lib/db/user";
import { prisma } from "@/lib/prisma";

export interface ItemTypeSummary {
  id: string;
  name: string;
  icon: string | null;
  color: string | null;
}

// The table has no sort column, so built-in types are listed in this order.
const SYSTEM_TYPE_ORDER = [
  "Snippet",
  "Prompt",
  "Note",
  "Command",
  "File",
  "Image",
  "Link",
];

function sortRank(type: { name: string; isSystem: boolean }) {
  const index = type.isSystem ? SYSTEM_TYPE_ORDER.indexOf(type.name) : -1;
  return index === -1 ? SYSTEM_TYPE_ORDER.length : index;
}

/**
 * Item types available to the current user: the built-in ones first, then the
 * user's own custom types alphabetically. Cached per request.
 */
export const getItemTypes = cache(async (): Promise<ItemTypeSummary[]> => {
  const userId = await getCurrentUserId();
  const types = await prisma.itemType.findMany({
    where: { OR: [{ isSystem: true }, { userId }] },
    select: { id: true, name: true, icon: true, color: true, isSystem: true },
  });

  return types
    .sort((a, b) => sortRank(a) - sortRank(b) || a.name.localeCompare(b.name))
    .map(({ id, name, icon, color }) => ({ id, name, icon, color }));
});
