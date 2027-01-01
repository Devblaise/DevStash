import { Check } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface PlanCardProps {
  name: string;
  // Next to the name, such as a badge.
  label?: ReactNode;
  price: ReactNode;
  features: string[];
  className?: string;
  // What to do next, at the bottom.
  children: ReactNode;
}

export function PlanCard({
  name,
  label,
  price,
  features,
  className,
  children,
}: PlanCardProps) {
  return (
    <div
      className={cn(
        "reveal flex flex-col gap-8 rounded-2xl bg-card p-6 ring-1 ring-foreground/10 sm:p-8",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-xl font-medium">{name}</h3>
        {label}
      </div>
      {price}
      <ul className="flex flex-col gap-3 text-muted-foreground">
        {features.map((text) => (
          <li key={text} className="flex gap-3">
            <Check
              aria-hidden="true"
              className="mt-1 size-4 shrink-0 text-emerald-500"
            />
            {text}
          </li>
        ))}
      </ul>
      <div className="mt-auto flex min-h-11 items-center">{children}</div>
    </div>
  );
}
