import type { ReactElement, ReactNode } from "react";

import { CollectionDialog } from "@/components/collections/collection-dialog";
import { getCollections } from "@/lib/db/collections";
import { getCurrentUser } from "@/lib/db/user";
import { isPlanLimitReached } from "@/lib/plan";

interface NewCollectionDialogProps {
  // The button that opens the dialog, and what it shows.
  trigger: ReactElement;
  children: ReactNode;
}

/** Creates a collection, or says that the user's plan has no room for one. */
export async function NewCollectionDialog({
  trigger,
  children,
}: NewCollectionDialogProps) {
  const [user, collections] = await Promise.all([
    getCurrentUser(),
    getCollections(),
  ]);

  return (
    <CollectionDialog
      isLimitReached={isPlanLimitReached(
        user.isPro,
        "collections",
        collections.length,
      )}
      trigger={trigger}
    >
      {children}
    </CollectionDialog>
  );
}
