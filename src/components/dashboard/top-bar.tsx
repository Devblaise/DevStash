import { Plus } from "lucide-react";
import { headers } from "next/headers";

import { UserMenu } from "@/components/auth/user-menu";
import { CollectionDialog } from "@/components/collections/collection-dialog";
import { SearchForm } from "@/components/dashboard/search-form";
import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/db/user";

export async function TopBar() {
  const [user, requestHeaders] = await Promise.all([
    getCurrentUser(),
    headers(),
  ]);
  const isMac = (requestHeaders.get("user-agent") ?? "").includes("Mac OS X");

  return (
    <div className="flex flex-1 items-center gap-3">
      <SearchForm isMac={isMac} />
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
