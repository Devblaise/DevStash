"use client";

import {
  AppWindow,
  Bookmark,
  FileCode,
  FileText,
  Image as ImageIcon,
  MessageSquare,
  Pause,
  Play,
  Send,
  Terminal,
  type LucideIcon,
} from "lucide-react";
import { useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { useFloatingTiles } from "@/hooks/use-floating-tiles";
import { useIsInView } from "@/hooks/use-is-in-view";
import { cn } from "@/lib/utils";

interface ScatteredTile {
  icon: LucideIcon;
  label: string;
  // Where it starts, and stays when nothing may move.
  className: string;
}

const TILES: ScatteredTile[] = [
  { icon: Terminal, label: "~/.zsh_history", className: "top-[5%] left-[6%] -rotate-6" },
  { icon: AppWindow, label: "38 open tabs", className: "top-[11%] right-[5%] rotate-5" },
  { icon: FileText, label: "notes-final-2.txt", className: "top-[30%] left-[24%] rotate-3" },
  { icon: MessageSquare, label: "Last month's chat", className: "top-[46%] left-[3%] -rotate-4" },
  { icon: Bookmark, label: "Bookmarks / misc", className: "top-[50%] right-[3%] rotate-7" },
  { icon: FileCode, label: "old-project/utils.ts", className: "top-[66%] left-[12%] rotate-4" },
  { icon: Send, label: "Message to myself", className: "top-[75%] right-[6%] -rotate-6" },
  { icon: ImageIcon, label: "Screenshot (14).png", className: "top-[87%] left-[7%] -rotate-2" },
];

/** The places things end up in without DevStash, drifting about. */
export function ScatteredTiles() {
  const ref = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const isInView = useIsInView(ref);
  useFloatingTiles(ref, isPlaying && isInView);

  return (
    <div className="flex flex-col rounded-2xl border border-dashed border-foreground/20">
      <div className="flex h-12 items-center justify-between pr-1 pl-4 text-sm text-muted-foreground">
        Your knowledge today
        <Button
          variant="ghost"
          className="size-10 motion-reduce:hidden"
          aria-label={isPlaying ? "Pause the animation" : "Play the animation"}
          onClick={() => setIsPlaying(!isPlaying)}
        >
          {isPlaying ? <Pause /> : <Play />}
        </Button>
      </div>
      <div
        ref={ref}
        aria-hidden="true"
        className="relative min-h-80 flex-1 overflow-hidden rounded-b-2xl select-none"
      >
        {TILES.map(({ icon: Icon, label, className }) => (
          <span
            key={label}
            data-tile
            className={cn(
              "absolute flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs whitespace-nowrap text-muted-foreground shadow-lg shadow-black/40 sm:text-sm",
              className,
            )}
          >
            <Icon className="size-4 shrink-0" />
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}
