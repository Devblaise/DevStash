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

export function SearchSection() {
  return (
    <section className="border-t border-border">
      <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
        <div className="reveal">
          <h2 className="max-w-2xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            One search looks through all of it
          </h2>
          <p className="mt-3 max-w-xl text-lg text-pretty text-muted-foreground">
            Titles, code, tags and types. Try it on these sample items.
          </p>
        </div>
        <div className="reveal mt-12">
          <SearchDemo items={demoItems} searches={SAMPLE_SEARCHES} />
        </div>
      </div>
    </section>
  );
}
