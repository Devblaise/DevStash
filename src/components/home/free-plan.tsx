import { Check } from "lucide-react";

import { GetStartedLink } from "@/components/home/action-links";
import { FREE_PLAN_LIMITS } from "@/lib/plan";

const INCLUDED = [
  "Snippets, commands, prompts, notes and links",
  "Search, tags, favorites and pins",
  "Everything you saved stays yours to open, edit and delete, even at the limit",
];

export function FreePlan() {
  return (
    <section className="border-t border-border">
      <div className="mx-auto grid w-full max-w-6xl gap-12 px-4 py-20 sm:px-6 sm:py-28 lg:grid-cols-2 lg:items-center">
        <div className="reveal flex flex-col items-start gap-6">
          <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Free to use, with room to start
          </h2>
          <ul className="flex flex-col gap-3 text-muted-foreground">
            {INCLUDED.map((text) => (
              <li key={text} className="flex gap-3">
                <Check
                  aria-hidden="true"
                  className="mt-1 size-4 shrink-0 text-emerald-500"
                />
                {text}
              </li>
            ))}
          </ul>
          <GetStartedLink />
        </div>
        <dl className="reveal grid grid-cols-2 divide-x divide-border rounded-2xl bg-card ring-1 ring-foreground/10">
          {Object.entries(FREE_PLAN_LIMITS).map(([resource, limit]) => (
            <div key={resource} className="flex flex-col-reverse gap-1 p-6 sm:p-10">
              <dt className="text-muted-foreground">{resource}</dt>
              <dd className="text-6xl font-semibold tracking-tighter tabular-nums sm:text-8xl">
                {limit}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
