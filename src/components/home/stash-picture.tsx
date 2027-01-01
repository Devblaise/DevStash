import { Search } from "lucide-react";
import type { CSSProperties } from "react";

import { Brand } from "@/components/dashboard/brand";
import { TypeIcon } from "@/components/dashboard/type-icon";
import { HOME_TYPES, STASH_CARDS, type StashCard } from "@/lib/home-content";

const CARD_DELAY_MS = 90;

function PictureCard({ card, index }: { card: StashCard; index: number }) {
  const { type, title, preview } = card;
  const style = {
    "--type": type.color,
    animationDelay: `${300 + index * CARD_DELAY_MS}ms`,
  } as CSSProperties;

  return (
    <div
      style={style}
      className="flex min-w-0 flex-col gap-1.5 rounded-lg border-t-2 border-t-(--type) bg-linear-to-b from-(--type)/15 to-(--type)/3 p-3 ring-1 ring-foreground/10 fill-mode-both motion-safe:animate-in motion-safe:duration-500 motion-safe:fade-in motion-safe:slide-in-from-left-8"
    >
      <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <TypeIcon name={type.icon} color={type.color} className="size-3.5" />
        {type.name}
      </span>
      <span className="truncate text-sm font-medium">{title}</span>
      <span
        className={`truncate text-xs text-muted-foreground ${type.isCode ? "font-mono" : ""}`}
      >
        {preview}
      </span>
    </div>
  );
}

/** A small picture of the app, holding what the scattered tiles held. */
export function StashPicture() {
  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-border bg-sidebar shadow-2xl shadow-black/60">
      <p className="flex h-12 items-center border-b border-border px-4 text-sm">
        With DevStash
      </p>
      <div aria-hidden="true" className="flex flex-1">
        <div className="flex w-40 shrink-0 flex-col gap-4 border-r border-border p-4 max-sm:hidden">
          <Brand />
          <div className="flex flex-col gap-3 pt-1 text-sm text-muted-foreground">
            {Object.values(HOME_TYPES).map(({ id, name, icon, color }) => (
              <span key={id} className="flex items-center gap-2">
                <TypeIcon name={icon} color={color} className="size-4" />
                {name}s
              </span>
            ))}
          </div>
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-3 bg-background p-3 sm:p-4">
          <span className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm text-muted-foreground">
            <Search className="size-4" />
            Search
            <kbd className="ml-auto font-sans text-xs">⌘K</kbd>
          </span>
          <div className="grid flex-1 grid-cols-2 gap-3">
            {STASH_CARDS.map((card, index) => (
              <PictureCard key={card.title} card={card} index={index} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
