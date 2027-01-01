import { ArrowRight } from "lucide-react";

import { GetStartedLink, SignInLink } from "@/components/home/action-links";
import { ScatteredTiles } from "@/components/home/scattered-tiles";
import { StashPicture } from "@/components/home/stash-picture";

const ENTER =
  "motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-4 motion-safe:duration-700 motion-safe:fill-mode-both";

function TransformArrow() {
  return (
    <div
      aria-hidden="true"
      className="relative flex size-12 items-center justify-center self-center justify-self-center max-lg:rotate-90"
    >
      <span className="absolute inset-0 rounded-full bg-emerald-500/40 motion-safe:animate-ping motion-safe:[animation-duration:2.4s] motion-reduce:hidden" />
      <span className="relative flex size-12 items-center justify-center rounded-full bg-emerald-500 text-neutral-950">
        <ArrowRight className="size-5" />
      </span>
    </div>
  );
}

export function Hero() {
  return (
    <section className="relative isolate overflow-hidden">
      {/* Light on the tidy side only. */}
      <div
        aria-hidden="true"
        className="absolute right-0 bottom-0 -z-10 h-[44rem] w-full bg-radial-[at_75%_60%] from-emerald-500/15 to-transparent to-65%"
      />
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-4 pt-14 pb-20 sm:px-6 sm:pt-18 sm:pb-28">
        <div className="grid items-end gap-x-12 gap-y-6 lg:grid-cols-[3fr_2fr]">
          {/* Not animated: it is the first thing to read. */}
          <h1 className="text-5xl leading-[1.02] font-semibold tracking-tighter text-balance sm:text-6xl lg:text-7xl">
            Find that one command again.
          </h1>
          <div className={`flex flex-col gap-6 ${ENTER}`}>
            <p className="max-w-md text-lg text-pretty text-muted-foreground">
              DevStash keeps your snippets, commands, prompts, notes, links and
              images in one place, and searches all of it at once.
            </p>
            <div className="flex flex-wrap gap-3">
              <GetStartedLink />
              <SignInLink />
            </div>
          </div>
        </div>
        <div
          className={`grid gap-5 lg:grid-cols-[minmax(0,2fr)_auto_minmax(0,3fr)] ${ENTER} motion-safe:delay-150`}
        >
          <ScatteredTiles />
          <TransformArrow />
          <StashPicture />
        </div>
      </div>
    </section>
  );
}
