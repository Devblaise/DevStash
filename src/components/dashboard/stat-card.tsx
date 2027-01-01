import { type LucideIcon } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

interface StatCardProps {
  label: string;
  value: number;
  icon: LucideIcon;
}

// One line high, so it doesn't push the items themselves down the page.
export function StatCard({ label, value, icon: Icon }: StatCardProps) {
  return (
    <Card size="sm">
      <CardContent className="flex items-center gap-2 text-muted-foreground">
        <Icon className="size-4 shrink-0 max-sm:hidden" />
        <span className="min-w-0 truncate max-sm:text-xs">{label}</span>
        <span className="ml-auto text-base font-semibold text-foreground tabular-nums">
          {value}
        </span>
      </CardContent>
    </Card>
  );
}
