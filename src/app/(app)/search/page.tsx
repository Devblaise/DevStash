import type { Metadata } from "next";
import { Suspense } from "react";

import SearchLoading from "@/app/(app)/search/loading";
import { EmptyState } from "@/components/dashboard/empty-state";
import { ItemCard } from "@/components/dashboard/item-card";
import { PageLinks } from "@/components/page-links";
import { getItemPage, getSearchFilter } from "@/lib/db/items";
import { pageSchema } from "@/lib/validation/page";
import { getSearchWords, searchSchema } from "@/lib/validation/search";

export const metadata: Metadata = { title: "Search" };

interface SearchPageProps {
  searchParams: Promise<{ q?: string | string[]; page?: string | string[] }>;
}

interface SearchResultsProps {
  search: string;
  requestedPage: number;
}

async function SearchResults({ search, requestedPage }: SearchResultsProps) {
  const { items, total, page, pageCount } = await getItemPage(
    await getSearchFilter(getSearchWords(search)),
    requestedPage,
  );

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-xl font-semibold wrap-anywhere">
          Results for &quot;{search}&quot;
        </h1>
        <p className="text-sm text-muted-foreground">
          {total} {total === 1 ? "item" : "items"}
        </p>
      </div>

      {items.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => (
            <ItemCard key={item.id} item={item} />
          ))}
        </div>
      ) : (
        <EmptyState message={`No items match "${search}"`} />
      )}

      <PageLinks
        path="/search"
        page={page}
        pageCount={pageCount}
        params={{ q: search }}
      />
    </div>
  );
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const query = await searchParams;
  const search = searchSchema.parse(query.q);
  const requestedPage = pageSchema.parse(query.page);

  if (!search) {
    return (
      <div className="flex flex-col gap-8">
        <h1 className="text-xl font-semibold">Search</h1>
        <EmptyState message="Type in the search box to find your items" />
      </div>
    );
  }

  // loading.tsx doesn't show again when only the search or page changes. A new
  // key does that.
  return (
    <Suspense key={`${requestedPage} ${search}`} fallback={<SearchLoading />}>
      <SearchResults search={search} requestedPage={requestedPage} />
    </Suspense>
  );
}
