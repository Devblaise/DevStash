import type { Metadata } from "next";

import { CollectionCard } from "@/components/dashboard/collection-card";
import { EmptyState } from "@/components/dashboard/empty-state";
import { ItemCard } from "@/components/dashboard/item-card";
import { PageLinks } from "@/components/items/page-links";
import { getCollections } from "@/lib/db/collections";
import { getItemPage } from "@/lib/db/items";
import { pageSchema } from "@/lib/validation/page";

export const metadata: Metadata = { title: "Favorites" };

interface FavoritesPageProps {
  searchParams: Promise<{ page?: string | string[] }>;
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
  const collections = allCollections.filter(({ isFavorite }) => isFavorite);

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-xl font-semibold">Favorites</h1>
        <p className="text-sm text-muted-foreground">
          {total} {total === 1 ? "item" : "items"} and {collections.length}{" "}
          {collections.length === 1 ? "collection" : "collections"}
        </p>
      </div>

      {total === 0 && collections.length === 0 ? (
        <EmptyState message="No favorites yet. Open an item or collection and choose the star to add it here." />
      ) : null}

      {/* The pages are pages of items, so collections are only on the first. */}
      {collections.length > 0 && page === 1 ? (
        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold text-muted-foreground">
            Collections
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {collections.map((collection) => (
              <CollectionCard key={collection.id} collection={collection} />
            ))}
          </div>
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
        </section>
      ) : null}

      <PageLinks path="/favorites" page={page} pageCount={pageCount} />
    </div>
  );
}
