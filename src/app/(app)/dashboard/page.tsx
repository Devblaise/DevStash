import type { Metadata } from "next";
import {
  Boxes,
  ChevronRight,
  FolderHeart,
  FolderOpen,
  LayoutGrid,
  List,
  Plus,
  SlidersHorizontal,
  Star,
} from "lucide-react";

import { SignInNotification } from "@/components/auth/sign-in-notification";
import { NewCollectionDialog } from "@/components/collections/new-collection-dialog";
import { CollectionCard } from "@/components/dashboard/collection-card";
import { EmptyState } from "@/components/dashboard/empty-state";
import { ItemCard } from "@/components/dashboard/item-card";
import { StatCard } from "@/components/dashboard/stat-card";
import { Button } from "@/components/ui/button";
import { getCollections } from "@/lib/db/collections";
import {
  getItemStats,
  getPinnedItems,
  getRecentItems,
} from "@/lib/db/items";
import { getCurrentUser } from "@/lib/db/user";

export const metadata: Metadata = { title: "Dashboard" };

const RECENT_COLLECTIONS_LIMIT = 6;

interface DashboardPageProps {
  searchParams: Promise<{ signedIn?: string | string[] }>;
}

export default async function DashboardPage({
  searchParams,
}: DashboardPageProps) {
  const [
    { signedIn },
    user,
    collections,
    itemStats,
    pinnedItems,
    recentItems,
  ] = await Promise.all([
    searchParams,
    getCurrentUser(),
    getCollections(),
    getItemStats(),
    getPinnedItems(),
    getRecentItems(),
  ]);

  const favoriteCollections = collections.filter(
    (collection) => collection.isFavorite,
  );
  const recentCollections = collections.slice(0, RECENT_COLLECTIONS_LIMIT);

  const stats = [
    { label: "Items", value: itemStats.total, icon: Boxes },
    { label: "Collections", value: collections.length, icon: FolderOpen },
    { label: "Favorite Items", value: itemStats.favorites, icon: Star },
    {
      label: "Favorite Collections",
      value: favoriteCollections.length,
      icon: FolderHeart,
    },
  ];

  return (
    <div className="flex flex-col gap-8">
      {signedIn ? <SignInNotification email={user.email} /> : null}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-2">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-xs text-muted-foreground">
            <span>Workspace</span>
            <ChevronRight className="size-3" />
            <span className="text-foreground">All Items</span>
          </nav>
          <div>
            <h1 className="text-xl font-semibold">All Items</h1>
            <p className="text-sm text-muted-foreground">
              {itemStats.total} items across {collections.length} collections
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-2" disabled>
            <SlidersHorizontal className="size-4" />
            Filters
          </Button>
          <div className="flex items-center gap-0.5 rounded-md border border-border p-0.5">
            <Button variant="ghost" size="icon-sm" aria-label="Grid view" disabled>
              <LayoutGrid className="size-4" />
            </Button>
            <Button variant="ghost" size="icon-sm" aria-label="List view" disabled>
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
        {recentCollections.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {recentCollections.map((collection) => (
              <CollectionCard key={collection.id} collection={collection} />
            ))}
          </div>
        ) : (
          <EmptyState message="No collections yet">
            <NewCollectionDialog trigger={<Button variant="outline" />}>
              <Plus />
              New Collection
            </NewCollectionDialog>
          </EmptyState>
        )}
      </section>

      {pinnedItems.length > 0 ? (
        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold text-muted-foreground">
            Pinned Items
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {pinnedItems.map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
        </section>
      ) : null}

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold text-muted-foreground">
          Recent Items
        </h2>
        {recentItems.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {recentItems.map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
        ) : (
          <EmptyState message="No items yet" />
        )}
      </section>
    </div>
  );
}
