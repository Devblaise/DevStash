import type { Metadata } from "next";

import { CollectionCard } from "@/components/dashboard/collection-card";
import { EmptyState } from "@/components/dashboard/empty-state";
import { ItemCard } from "@/components/dashboard/item-card";
import { PageLinks } from "@/components/page-links";
import { getCollections } from "@/lib/db/collections";
import { getItemPage } from "@/lib/db/items";
import { getListPage, SECTION_PAGE_SIZE } from "@/lib/pagination";
import { pageSchema } from "@/lib/validation/page";

export const metadata: Metadata = { title: "Favorites" };

interface FavoritesPageProps {
  searchParams: Promise<{
    page?: string | string[];
    collections?: string | string[];
  }>;
}

export default async function FavoritesPage({
  searchParams,
}: FavoritesPageProps) {
  const query = await searchParams;
  const [allCollections, { items, total, page, pageCount }] = await Promise.all(
    [
      getCollections(),
      getItemPage({ isFavorite: true }, pageSchema.parse(query.page)),
    ],
  );
  const collections = getListPage(
    allCollections.filter(({ isFavorite }) => isFavorite),
    pageSchema.parse(query.collections),
    SECTION_PAGE_SIZE,
  );

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-xl font-semibold">Favorites</h1>
        <p className="text-sm text-muted-foreground">
          {total} {total === 1 ? "item" : "items"} and {collections.total}{" "}
          {collections.total === 1 ? "collection" : "collections"}
        </p>
      </div>

      {total === 0 && collections.total === 0 ? (
        <EmptyState message="No favorites yet. Open an item or collection and choose the star to add it here." />
      ) : null}

      {collections.total > 0 ? (
        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold text-muted-foreground">
            Collections
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {collections.entries.map((collection) => (
              <CollectionCard key={collection.id} collection={collection} />
            ))}
          </div>
          <PageLinks
            path="/favorites"
            param="collections"
            params={{ page }}
            listName="Collections"
            page={collections.page}
            pageCount={collections.pageCount}
          />
        </section>
      ) : null}

      {items.length > 0 ? (
        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold text-muted-foreground">Items</h2>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
          <PageLinks
            path="/favorites"
            params={{ collections: collections.page }}
            listName="Items"
            page={page}
            pageCount={pageCount}
          />
        </section>
      ) : null}
    </div>
  );
}
