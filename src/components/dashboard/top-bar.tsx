import { Plus, Search } from "lucide-react";

import { UserMenu } from "@/components/auth/user-menu";
import { CollectionDialog } from "@/components/collections/collection-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getCurrentUser } from "@/lib/db/user";

// Search is display-only for now.
export async function TopBar() {
  const user = await getCurrentUser();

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
        <CollectionDialog
          trigger={
            <Button
              aria-label="New Collection"
              className="gap-2 bg-emerald-600 text-white hover:bg-emerald-700"
            />
          }
        >
          <Plus className="size-4" />
          <span>
            <span className="max-sm:hidden">New </span>Collection
          </span>
        </CollectionDialog>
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
