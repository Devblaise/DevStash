import { Sparkles } from "lucide-react";
import Link from "next/link";

/** Tells free users what AI does here. */
export function AiLockedNotice() {
  return (
    <p className="flex items-start gap-2 rounded-lg border border-border bg-muted/40 p-3 text-sm text-muted-foreground">
      <Sparkles
        aria-hidden="true"
        className="mt-0.5 size-4 shrink-0 text-emerald-500"
      />
      <span>
        With Pro, AI writes items from a description, suggests titles and tags,
        and improves your content.{" "}
        {/* A new tab, so what was typed here isn't lost. */}
        <Link
          href="/profile#plan"
          target="_blank"
          className="text-emerald-500 underline-offset-4 hover:underline"
        >
          See Pro
        </Link>
      </span>
    </p>
  );
}
