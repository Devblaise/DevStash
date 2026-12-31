import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CollectionActions } from "@/components/collections/collection-actions";
import { EmptyState } from "@/components/dashboard/empty-state";
import { ItemCard } from "@/components/dashboard/item-card";
import { PageLinks } from "@/components/items/page-links";
import { getCollection } from "@/lib/db/collections";
import { getItemPage } from "@/lib/db/items";
import { pageSchema } from "@/lib/validation/page";

interface CollectionPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ page?: string | string[] }>;
}

export async function generateMetadata({
  params,
}: CollectionPageProps): Promise<Metadata> {
  const collection = await getCollection((await params).id);
  return { title: collection?.name ?? "Page not found" };
}

export default async function CollectionPage({
  params,
  searchParams,
}: CollectionPageProps) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const collection = await getCollection(id);
  if (!collection) notFound();

  const { items, total, page, pageCount } = await getItemPage(
    { collectionId: collection.id },
    pageSchema.parse(query.page),
  );
  const { name, description, isFavorite } = collection;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-xl font-semibold wrap-anywhere">{name}</h1>
          {description ? (
            <p className="text-sm wrap-anywhere">{description}</p>
          ) : null}
          <p className="text-sm text-muted-foreground">
            {total} {total === 1 ? "item" : "items"}
          </p>
        </div>
        <CollectionActions collection={{ id, name, description, isFavorite }} />
      </div>

      {items.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => (
            <ItemCard key={item.id} item={item} />
          ))}
        </div>
      ) : (
        <EmptyState message="No items in this collection yet" />
      )}

      <PageLinks
        path={`/collections/${id}`}
        page={page}
        pageCount={pageCount}
      />
    </div>
  );
}
