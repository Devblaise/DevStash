import { Plus, Search } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getCurrentUser } from "@/lib/db/user";
import { getInitials } from "@/lib/format";

// Display-only header actions for Phase 1. Search and "New" are not wired up yet.
export async function TopBar() {
  const user = await getCurrentUser();
  const displayName = user.name ?? user.email;

  return (
    <div className="flex flex-1 items-center gap-3">
      <div className="relative w-full max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Search content, tags, titles & types…"
          className="pl-9"
          disabled
        />
      </div>
      <div className="ml-auto flex items-center gap-3">
        <Button className="gap-2 bg-emerald-600 text-white hover:bg-emerald-700">
          <Plus className="size-4" />
          New
        </Button>
        <Avatar className="size-8">
          {user.image ? (
            <AvatarImage src={user.image} alt={displayName} />
          ) : null}
          <AvatarFallback>{getInitials(displayName)}</AvatarFallback>
        </Avatar>
      </div>
    </div>
  );
}
