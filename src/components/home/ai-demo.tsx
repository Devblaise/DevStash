"use client";

import { useRef, useState, type ReactNode } from "react";

import { useIsInView } from "@/hooks/use-is-in-view";
import { cn } from "@/lib/utils";

export interface AiDemoExample {
  name: string;
  description: string;
  // Rendered on the server, so the highlighter isn't downloaded.
  picture: ReactNode;
}

interface AiDemoProps {
  examples: AiDemoExample[];
}

/** Shows one way of using AI at a time. Each plays once when it is chosen. */
export function AiDemo({ examples }: AiDemoProps) {
  const middleRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const isInView = useIsInView(middleRef);

  return (
    <div className="grid gap-4 lg:grid-cols-[2fr_3fr] lg:gap-8">
      <ul className="grid grid-cols-3 gap-2 lg:flex lg:flex-col">
        {examples.map(({ name, description }, index) => (
          <li key={name}>
            <button
              type="button"
              aria-pressed={index === activeIndex}
              onClick={() => setActiveIndex(index)}
              className="h-full w-full cursor-pointer rounded-xl border border-transparent px-2 py-3 text-center transition-colors outline-none hover:bg-card focus-visible:ring-3 focus-visible:ring-ring/50 aria-pressed:border-border aria-pressed:bg-card lg:p-5 lg:text-left"
            >
              <span className="block font-medium lg:text-lg">{name}</span>
              <span className="mt-1 block text-muted-foreground max-lg:hidden">
                {description}
              </span>
            </button>
          </li>
        ))}
      </ul>

      {/* All in the same place, so the page doesn't move when one of another
          height is chosen. */}
      <div className="relative grid min-w-0">
        <div ref={middleRef} className="absolute top-1/3 h-px w-px" />
        {examples.map(({ name, description, picture }, index) => {
          const isActive = index === activeIndex;
          return (
            <div
              key={name}
              data-active={isActive ? "" : undefined}
              data-waiting={isInView ? undefined : ""}
              className={cn(
                "col-start-1 row-start-1 flex min-w-0 flex-col gap-4",
                !isActive && "invisible",
              )}
            >
              <p className="text-muted-foreground lg:hidden">{description}</p>
              <div className="flex-1 rounded-2xl border border-border bg-sidebar/60 p-4 text-sm shadow-2xl shadow-black/60 sm:p-5">
                {picture}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
