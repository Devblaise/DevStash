import type { ReactElement, ReactNode } from "react";

import { NewItemDialog } from "@/components/items/new-item-dialog";
import { getAiAccess } from "@/lib/ai";
import { getCollections } from "@/lib/db/collections";
import { getItemStats, getItemTypeCounts } from "@/lib/db/items";
import { getCurrentUser } from "@/lib/db/user";
import { isPlanLimitReached } from "@/lib/plan";

interface NewItemButtonProps {
  // The button that opens the dialog, and what it shows.
  trigger: ReactElement;
  children: ReactNode;
}

/** Creates an item, or says that the user's plan has no room for one. */
export async function NewItemButton({ trigger, children }: NewItemButtonProps) {
  const [user, itemTypes, collections, itemStats] = await Promise.all([
    getCurrentUser(),
    getItemTypeCounts(),
    getCollections(),
    getItemStats(),
  ]);

  return (
    <NewItemDialog
      itemTypes={itemTypes}
      collections={collections.map(({ id, name }) => ({ id, name }))}
      isLimitReached={isPlanLimitReached(user.isPro, "items", itemStats.total)}
      aiAccess={getAiAccess(user.isPro)}
      trigger={trigger}
    >
      {children}
    </NewItemDialog>
  );
}
