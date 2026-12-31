import { GetStartedLink, SignInLink } from "@/components/home/action-links";
import { SampleCard } from "@/components/home/sample-card";
import { SearchDemo } from "@/components/home/search-demo";
import {
  SAMPLE_ITEMS,
  SAMPLE_SEARCHES,
  type SampleItem,
} from "@/lib/home-content";

function getSearchText({ title, type, content, tags }: SampleItem): string {
  return [title, type.name, content, ...tags].join(" ").toLowerCase();
}

const demoItems = SAMPLE_ITEMS.map((item) => ({
  id: item.title,
  searchText: getSearchText(item),
  card: <SampleCard item={item} />,
}));

const ENTER =
  "motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-4 motion-safe:duration-700 motion-safe:fill-mode-both";

export function Hero() {
  return (
    <section className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-4 pt-16 pb-20 sm:px-6 sm:pt-24 sm:pb-28">
      <div className="grid items-end gap-x-12 gap-y-6 lg:grid-cols-[3fr_2fr]">
        {/* Not animated: it is the first thing to read. */}
        <h1 className="text-5xl leading-[1.02] font-semibold tracking-tighter text-balance sm:text-6xl lg:text-7xl">
          Find that one command again.
        </h1>
        <div className={`flex flex-col gap-6 ${ENTER}`}>
          <p className="max-w-md text-lg text-pretty text-muted-foreground">
            DevStash keeps your snippets, commands, prompts, notes and links in
            one place, and searches all of it at once.
          </p>
          <div className="flex flex-wrap gap-3">
            <GetStartedLink />
            <SignInLink />
          </div>
        </div>
      </div>
      <div className={`${ENTER} motion-safe:delay-150`}>
        <SearchDemo items={demoItems} searches={SAMPLE_SEARCHES} />
      </div>
    </section>
  );
}
