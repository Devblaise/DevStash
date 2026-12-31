"use client";

import { Pause, Play, Search } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useIsInView } from "@/hooks/use-is-in-view";
import { useTypedSearches } from "@/hooks/use-typed-searches";
import { cn } from "@/lib/utils";

const SEARCH_MAX_LENGTH = 40;

export interface SearchDemoItem {
  id: string;
  // Lower case text that a search looks through.
  searchText: string;
  // Rendered on the server, so the highlighter isn't downloaded.
  card: ReactNode;
}

interface SearchDemoProps {
  items: SearchDemoItem[];
  searches: string[];
}

// The app's own rule: every word has to be found somewhere in the item.
function matches(item: SearchDemoItem, search: string): boolean {
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  return words.every((word) => item.searchText.includes(word.replace(/^#/, "")));
}

/** A small stash to search. It types by itself until the visitor takes over. */
export function SearchDemo({ items, searches }: SearchDemoProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [search, setSearch] = useState("");
  const [isPlaying, setIsPlaying] = useState(true);
  const isInView = useIsInView(ref);
  useTypedSearches(searches, isPlaying && isInView, setSearch);

  function takeOver(text: string) {
    setIsPlaying(false);
    setSearch(text);
  }

  const matchCount = items.filter((item) => matches(item, search)).length;

  return (
    <div
      ref={ref}
      className="overflow-hidden rounded-2xl border border-border bg-sidebar/60 shadow-2xl shadow-black/60"
    >
      <div className="flex items-center gap-2 border-b border-border p-3">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            aria-label="Search the sample items"
            placeholder="Search content, tags, titles & types…"
            autoComplete="off"
            maxLength={SEARCH_MAX_LENGTH}
            className="h-11 pl-10 text-base md:text-base"
            value={search}
            onFocus={() => isPlaying && takeOver("")}
            onChange={(event) => takeOver(event.target.value)}
          />
        </div>
        <Button
          variant="ghost"
          className="size-11 text-muted-foreground motion-reduce:hidden"
          aria-label={isPlaying ? "Pause the demo" : "Play the demo"}
          onClick={() => setIsPlaying(!isPlaying)}
        >
          {isPlaying ? <Pause /> : <Play />}
        </Button>
      </div>

      {/* Phones show only the matches, in a fixed height so the page below
          stays put. Wider screens dim the rest instead. */}
      <ul className="grid gap-3 p-3 max-sm:h-112 max-sm:auto-rows-max max-sm:overflow-hidden max-sm:mask-b-from-85% sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => {
          const isMatch = matches(item, search);
          return (
            <li
              key={item.id}
              aria-hidden={!isMatch}
              className={cn(
                "min-w-0 transition duration-300 ease-out motion-reduce:transition-none",
                !isMatch && "scale-[0.97] opacity-15 max-sm:hidden",
              )}
            >
              {item.card}
            </li>
          );
        })}
      </ul>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border px-4 py-3 text-sm text-muted-foreground">
        <p aria-live={isPlaying ? "off" : "polite"} className="tabular-nums">
          {matchCount} of {items.length} sample items
        </p>
        <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
          <span>Try</span>
          {searches.map((text) => (
            <Button
              key={text}
              variant="outline"
              className="font-normal"
              onClick={() => takeOver(text)}
            >
              {text}
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}
