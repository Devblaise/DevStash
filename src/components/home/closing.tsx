import type { CSSProperties } from "react";

import { TypeIcon } from "@/components/dashboard/type-icon";
import { GetStartedLink } from "@/components/home/action-links";
import { HOME_TYPES } from "@/lib/home-content";

/** The last invitation. The icons that drifted at the top now sit in a row. */
export function Closing() {
  return (
    <section className="border-t border-border bg-radial-[at_50%_100%] from-emerald-500/15 to-transparent to-65%">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-8 px-4 py-24 text-center sm:px-6 sm:py-32">
        <div aria-hidden="true" className="reveal flex gap-2 sm:gap-3">
          {Object.values(HOME_TYPES).map(({ id, icon, color }) => (
            <span
              key={id}
              style={{ "--type": color } as CSSProperties}
              className="flex size-11 items-center justify-center rounded-xl bg-(--type)/12 ring-1 ring-(--type)/30 sm:size-14"
            >
              <TypeIcon name={icon} color={color} className="size-5 sm:size-6" />
            </span>
          ))}
        </div>
        <h2 className="reveal max-w-3xl text-4xl font-semibold tracking-tighter text-balance sm:text-6xl">
          Put the next one where you&apos;ll find it.
        </h2>
        <GetStartedLink />
      </div>
    </section>
  );
}
