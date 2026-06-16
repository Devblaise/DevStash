import { Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

// Display-only header actions for Phase 1. Search and login are not wired up yet.
export function TopBar() {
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
      <div className="ml-auto flex items-center gap-2">
        <Button variant="outline" disabled>
          Log in
        </Button>
      </div>
    </div>
  );
}
