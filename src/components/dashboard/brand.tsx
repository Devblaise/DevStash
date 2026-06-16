import { Database } from "lucide-react";

// DevStash logo + wordmark. Lives in the header cell above the sidebar.
export function Brand() {
  return (
    <div className="flex items-center gap-2">
      <div className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
        <Database className="size-4" />
      </div>
      <div className="flex flex-col leading-tight">
        <span className="text-sm font-semibold">DevStash</span>
        <span className="text-xs text-muted-foreground">Store Smarter</span>
      </div>
    </div>
  );
}
