import { Sparkles } from "lucide-react";
import Link from "next/link";

import { FREE_PLAN_LIMITS, type LimitedResource } from "@/lib/plan";
import { cn } from "@/lib/utils";

interface PlanUsageProps {
  counts: Record<LimitedResource, number>;
}

/** How much of the free plan is used, so reaching a limit is no surprise. */
export function PlanUsage({ counts }: PlanUsageProps) {
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-sidebar-border bg-sidebar-accent/40 p-3 text-xs">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">Free plan</span>
        <Link
          href="/profile#plan"
          className="flex items-center gap-1.5 rounded-sm text-emerald-500 outline-none hover:text-emerald-400 focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Sparkles className="size-3.5" />
          Upgrade
        </Link>
      </div>
      {(["items", "collections"] as const).map((resource) => {
        const count = counts[resource];
        const limit = FREE_PLAN_LIMITS[resource];
        const isFull = count >= limit;
        return (
          <div key={resource} className="flex flex-col gap-1.5">
            <div className="flex justify-between text-muted-foreground">
              <span className="capitalize">{resource}</span>
              <span className={cn("tabular-nums", isFull && "text-amber-400")}>
                {count} of {limit}
              </span>
            </div>
            <progress
              aria-label={`${resource} used`}
              value={Math.min(count, limit)}
              max={limit}
              className={cn(
                "h-1 w-full appearance-none overflow-hidden rounded-full bg-muted [&::-webkit-progress-bar]:bg-muted",
                isFull
                  ? "[&::-moz-progress-bar]:bg-amber-400 [&::-webkit-progress-value]:bg-amber-400"
                  : "[&::-moz-progress-bar]:bg-emerald-500 [&::-webkit-progress-value]:bg-emerald-500",
              )}
            />
          </div>
        );
      })}
    </div>
  );
}
