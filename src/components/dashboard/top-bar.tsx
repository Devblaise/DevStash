import { Plus } from "lucide-react";
import { headers } from "next/headers";
import { Suspense } from "react";

import { UserMenu } from "@/components/auth/user-menu";
import { NewCollectionDialog } from "@/components/collections/new-collection-dialog";
import { SearchForm } from "@/components/dashboard/search-form";
import { NewItemButton } from "@/components/items/new-item-button";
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
        {/* On phones the sidebar's own button is hidden behind the menu. */}
        <div className="md:hidden">
          <Suspense
            fallback={
              <Button variant="brand" size="icon-lg" aria-label="New item" disabled>
                <Plus />
              </Button>
            }
          >
            <NewItemButton
              trigger={
                <Button variant="brand" size="icon-lg" aria-label="New item" />
              }
            >
              <Plus />
            </NewItemButton>
          </Suspense>
        </div>
        <div className="max-md:hidden">
          <Suspense
            fallback={
              <Button variant="outline" disabled>
                <Plus />
                New Collection
              </Button>
            }
          >
            <NewCollectionDialog trigger={<Button variant="outline" />}>
              <Plus />
              New Collection
            </NewCollectionDialog>
          </Suspense>
        </div>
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
