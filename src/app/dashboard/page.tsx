import {
  Boxes,
  ChevronRight,
  FolderHeart,
  FolderOpen,
  LayoutGrid,
  List,
  SlidersHorizontal,
  Star,
} from "lucide-react";

import { CollectionCard } from "@/components/dashboard/collection-card";
import { ItemCard } from "@/components/dashboard/item-card";
import { StatCard } from "@/components/dashboard/stat-card";
import { Button } from "@/components/ui/button";
import { getCollections } from "@/lib/db/collections";
// Items are still mock data — migrating them is a separate feature. The mock
// collections remain only to resolve each item card's collection name.
import {
  collections as mockCollections,
  items,
  itemTypes,
  type MockItem,
  type MockItemType,
} from "@/lib/mock-data";

// The dashboard reads per-user data, so it must be rendered per request rather
// than prerendered and frozen at build time.
export const dynamic = "force-dynamic";

interface DecoratedItem {
  item: MockItem;
  type: MockItemType;
  collectionName: string | null;
}

export default async function DashboardPage() {
  const collections = await getCollections();

  const typeById = new Map(itemTypes.map((type) => [type.id, type]));
  const collectionById = new Map(
    mockCollections.map((collection) => [collection.id, collection]),
  );

  // Resolve each item's type and collection name, skipping any with no type.
  const decorate = (list: MockItem[]): DecoratedItem[] =>
    list.flatMap((item) => {
      const type = typeById.get(item.typeId);
      if (!type) return [];
      const collectionName = item.collectionId
        ? (collectionById.get(item.collectionId)?.name ?? null)
        : null;
      return [{ item, type, collectionName }];
    });

  const favoriteItems = items.filter((item) => item.isFavorite);
  const favoriteCollections = collections.filter(
    (collection) => collection.isFavorite,
  );
  const pinnedItems = decorate(items.filter((item) => item.isPinned));
  const recentItems = decorate(
    [...items]
      .sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
      )
      .slice(0, 10),
  );
  const recentCollections = collections;

  const stats = [
    { label: "Items", value: items.length, icon: Boxes },
    { label: "Collections", value: collections.length, icon: FolderOpen },
    { label: "Favorite Items", value: favoriteItems.length, icon: Star },
    {
      label: "Favorite Collections",
      value: favoriteCollections.length,
      icon: FolderHeart,
    },
  ];

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-2">
          <nav className="flex items-center gap-1 text-xs text-muted-foreground">
            <span>Workspace</span>
            <ChevronRight className="size-3" />
            <span className="text-foreground">All Items</span>
          </nav>
          <div>
            <h1 className="text-xl font-semibold">All Items</h1>
            <p className="text-sm text-muted-foreground">
              {items.length} items across {collections.length} collections
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-2" disabled>
            <SlidersHorizontal className="size-4" />
            Filters
          </Button>
          <div className="flex items-center gap-0.5 rounded-md border border-border p-0.5">
            <Button variant="ghost" size="icon-sm" disabled>
              <LayoutGrid className="size-4" />
            </Button>
            <Button variant="ghost" size="icon-sm" disabled>
              <List className="size-4" />
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </div>

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold text-muted-foreground">
          Recent Collections
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {recentCollections.map((collection) => (
            <CollectionCard key={collection.id} collection={collection} />
          ))}
        </div>
      </section>

      {pinnedItems.length > 0 ? (
        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold text-muted-foreground">
            Pinned Items
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {pinnedItems.map(({ item, type, collectionName }) => (
              <ItemCard
                key={item.id}
                item={item}
                type={type}
                collectionName={collectionName}
              />
            ))}
          </div>
        </section>
      ) : null}

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold text-muted-foreground">
          Recent Items
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {recentItems.map(({ item, type, collectionName }) => (
            <ItemCard
              key={item.id}
              item={item}
              type={type}
              collectionName={collectionName}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
