import type { Metadata } from "next";

import { EmptyState } from "@/components/dashboard/empty-state";
import { ItemCard } from "@/components/dashboard/item-card";
import { PageLinks } from "@/components/page-links";
import { getItemPage } from "@/lib/db/items";
import { pageSchema } from "@/lib/validation/page";

export const metadata: Metadata = { title: "Recently Used" };

interface RecentlyUsedPageProps {
  searchParams: Promise<{ page?: string | string[] }>;
}

export default async function RecentlyUsedPage({
  searchParams,
}: RecentlyUsedPageProps) {
  const query = await searchParams;
  const { items, total, page, pageCount } = await getItemPage(
    { lastOpenedAt: { not: null } },
    pageSchema.parse(query.page),
    { sortBy: "lastOpenedAt" },
  );

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-xl font-semibold">Recently Used</h1>
        <p className="text-sm text-muted-foreground">
          {total} {total === 1 ? "item" : "items"}, last opened first
        </p>
      </div>

      {items.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => (
            <ItemCard key={item.id} item={item} showLastOpened />
          ))}
        </div>
      ) : (
        <EmptyState message="Items you open will show up here" />
      )}

      <PageLinks path="/recently-used" page={page} pageCount={pageCount} />
    </div>
  );
}
