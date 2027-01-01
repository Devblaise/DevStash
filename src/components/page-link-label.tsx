"use client";

import { useLinkStatus } from "next/link";

import { cn } from "@/lib/utils";

/** The text of a page link. It pulses until the page it leads to is there. */
export function PageLinkLabel({ label }: { label: string }) {
  const { pending } = useLinkStatus();
  return (
    <span className={cn(pending && "animate-pulse motion-reduce:opacity-50")}>
      {label}
    </span>
  );
}
