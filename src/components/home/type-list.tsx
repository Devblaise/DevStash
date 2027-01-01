import { ArrowRight } from "lucide-react";
import type { CSSProperties } from "react";

import { TypeIcon } from "@/components/dashboard/type-icon";
import { TYPE_DESCRIPTIONS } from "@/lib/home-content";

/** Where each kind of item usually ends up, and what it is in DevStash. */
export function TypeList() {
  return (
    <section className="border-t border-border">
      <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
        <h2 className="reveal max-w-2xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          You saved it. You just don&apos;t know where.
        </h2>
        <ul className="mt-12 border-b border-border">
          {TYPE_DESCRIPTIONS.map(({ type, usualPlace, description }) => (
            <li
              key={type.id}
              style={{ "--type": type.color } as CSSProperties}
              className="reveal group grid gap-x-8 gap-y-2 border-t border-border py-6 md:grid-cols-[5fr_auto_7fr] md:items-center"
            >
              <span className="text-muted-foreground">{usualPlace}</span>
              <ArrowRight
                aria-hidden="true"
                className="size-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-(--type) max-md:hidden motion-reduce:transition-none"
              />
              <div className="flex items-start gap-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-(--type)/12 ring-1 ring-(--type)/30">
                  <TypeIcon
                    name={type.icon}
                    color={type.color}
                    className="size-5"
                  />
                </span>
                <div>
                  <h3 className="text-lg font-medium">{type.name}</h3>
                  <p className="text-muted-foreground">{description}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
