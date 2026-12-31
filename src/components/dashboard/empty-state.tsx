import type { ReactNode } from "react";

interface EmptyStateProps {
  message: string;
  // A button that helps fill the empty space.
  children?: ReactNode;
}

export function EmptyState({ message, children }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
      <p className="max-w-full wrap-anywhere">{message}</p>
      {children}
    </div>
  );
}
