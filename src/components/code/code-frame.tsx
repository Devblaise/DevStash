import { Code } from "lucide-react";
import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

interface CodeFrameProps extends ComponentProps<"div"> {
  language: string;
}

/** The border around code, with the language at the top. */
export function CodeFrame({
  language,
  className,
  children,
  ...props
}: CodeFrameProps) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-lg border border-border bg-(--code-background)",
        className,
      )}
      {...props}
    >
      <div className="flex items-center gap-1.5 border-b border-border px-3 py-1.5 text-xs text-muted-foreground">
        <Code className="size-3.5 shrink-0" />
        <span className="truncate">{language || "plain text"}</span>
      </div>
      {children}
    </div>
  );
}
