import { Search } from "lucide-react";

import { UserMenu } from "@/components/auth/user-menu";
import { NewItemDialog } from "@/components/items/new-item-dialog";
import { Input } from "@/components/ui/input";
import { getCollections } from "@/lib/db/collections";
import { getItemTypes } from "@/lib/db/item-types";
import { getCurrentUser } from "@/lib/db/user";

// Search is display-only for now.
export async function TopBar() {
  const [user, itemTypes, collections] = await Promise.all([
    getCurrentUser(),
    getItemTypes(),
    getCollections(),
  ]);

  return (
    <div className="flex flex-1 items-center gap-3">
      <div className="relative w-full max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          aria-label="Search"
          placeholder="Search content, tags, titles & types…"
          className="pl-9"
          disabled
        />
      </div>
      <div className="ml-auto flex items-center gap-3">
        <NewItemDialog
          label="New"
          itemTypes={itemTypes}
          collections={collections.map(({ id, name }) => ({ id, name }))}
        />
        <UserMenu
          name={user.name}
          email={user.email}
          image={user.image}
          variant="avatar"
        />
      </div>
    </div>
  );
}
