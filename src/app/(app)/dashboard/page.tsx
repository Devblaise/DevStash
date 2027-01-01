import type { Metadata } from "next";
import {
  Boxes,
  FolderHeart,
  FolderOpen,
  Plus,
  Star,
} from "lucide-react";

import { SignInNotification } from "@/components/auth/sign-in-notification";
import { NewCollectionDialog } from "@/components/collections/new-collection-dialog";
import { CollectionCard } from "@/components/dashboard/collection-card";
import { EmptyState } from "@/components/dashboard/empty-state";
import { ItemCard } from "@/components/dashboard/item-card";
import { StatCard } from "@/components/dashboard/stat-card";
import { NewItemButton } from "@/components/items/new-item-button";
import { PageLinks } from "@/components/page-links";
import { Button } from "@/components/ui/button";
import { getCollections } from "@/lib/db/collections";
import { getItemPage, getItemStats } from "@/lib/db/items";
import { getCurrentUser } from "@/lib/db/user";
import { getListPage, SECTION_PAGE_SIZE } from "@/lib/pagination";
import { pageSchema } from "@/lib/validation/page";

export const metadata: Metadata = { title: "Dashboard" };

interface DashboardPageProps {
  // Each section has its own page number.
  searchParams: Promise<{
    signedIn?: string | string[];
    collections?: string | string[];
    pinned?: string | string[];
    recent?: string | string[];
  }>;
}

/** What a new user sees instead of a page full of zeros. */
function Welcome() {
  return (
    <div className="m-auto flex max-w-md flex-col items-center gap-3 py-16 text-center">
      <h1 className="text-2xl font-semibold tracking-tight">
        Your stash is empty
      </h1>
      <p className="text-muted-foreground">
        Save the first thing you&apos;d hate to look for again: a snippet, a
        command, a prompt, a note, a link or an image.
      </p>
      <div className="mt-3 flex flex-wrap justify-center gap-3">
        <NewItemButton trigger={<Button variant="brand" size="lg" />}>
          <Plus />
          New Item
        </NewItemButton>
        <NewCollectionDialog trigger={<Button variant="outline" size="lg" />}>
          <Plus />
          New Collection
        </NewCollectionDialog>
      </div>
    </div>
  );
}

export default async function DashboardPage({
  searchParams,
}: DashboardPageProps) {
  const query = await searchParams;
  const [user, collections, itemStats, pinned, recent] = await Promise.all([
    getCurrentUser(),
    getCollections(),
    getItemStats(),
    getItemPage({ isPinned: true }, pageSchema.parse(query.pinned), {
      pageSize: SECTION_PAGE_SIZE,
    }),
    getItemPage({}, pageSchema.parse(query.recent), {
      pageSize: SECTION_PAGE_SIZE,
    }),
  ]);

  const favoriteCollections = collections.filter(
    (collection) => collection.isFavorite,
  );
  const recentCollections = getListPage(
    collections,
    pageSchema.parse(query.collections),
    SECTION_PAGE_SIZE,
  );
  // Turning the page of one section keeps the others where they are.
  const pages = {
    collections: recentCollections.page,
    pinned: pinned.page,
    recent: recent.page,
  };

  if (itemStats.total === 0 && collections.length === 0) {
    return (
      <>
        {query.signedIn ? <SignInNotification email={user.email} /> : null}
        <Welcome />
      </>
    );
  }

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
      {query.signedIn ? <SignInNotification email={user.email} /> : null}
      <h1 className="text-xl font-semibold">All Items</h1>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </div>

      {pinned.total > 0 ? (
        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold">
            Pinned Items
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {pinned.items.map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
          <PageLinks
            path="/dashboard"
            param="pinned"
            params={pages}
            listName="Pinned Items"
            page={pinned.page}
            pageCount={pinned.pageCount}
          />
        </section>
      ) : null}

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold">
          Recent Items
        </h2>
        {recent.total > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {recent.items.map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
        ) : (
          <EmptyState message="No items yet">
            <NewItemButton trigger={<Button variant="brand" />}>
              <Plus />
              New Item
            </NewItemButton>
          </EmptyState>
        )}
        <PageLinks
          path="/dashboard"
          param="recent"
          params={pages}
          listName="Recent Items"
          page={recent.page}
          pageCount={recent.pageCount}
        />
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold">
          Recent Collections
        </h2>
        {recentCollections.total > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {recentCollections.entries.map((collection) => (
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
        <PageLinks
          path="/dashboard"
          param="collections"
          params={pages}
          listName="Recent Collections"
          page={recentCollections.page}
          pageCount={recentCollections.pageCount}
        />
      </section>
    </div>
  );
}
