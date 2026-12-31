import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { EmptyState } from "@/components/dashboard/empty-state";
import { ItemCard } from "@/components/dashboard/item-card";
import { PageLinks } from "@/components/items/page-links";
import { getItemTypes } from "@/lib/db/item-types";
import { getItemPage } from "@/lib/db/items";
import { getTypeSlug } from "@/lib/item-type-slug";
import { pageSchema } from "@/lib/validation/page";

interface ItemsPageProps {
  params: Promise<{ type: string }>;
  searchParams: Promise<{ page?: string | string[] }>;
}

async function findType(slug: string) {
  const types = await getItemTypes();
  return types.find((type) => getTypeSlug(type.name) === slug);
}

export async function generateMetadata({
  params,
}: ItemsPageProps): Promise<Metadata> {
  const type = await findType((await params).type);
  return { title: type ? `${type.name}s` : "Page not found" };
}

export default async function ItemsPage({
  params,
  searchParams,
}: ItemsPageProps) {
  const [{ type: slug }, query] = await Promise.all([params, searchParams]);
  const type = await findType(slug);
  if (!type) notFound();

  const { items, total, page, pageCount } = await getItemPage(
    { typeId: type.id },
    pageSchema.parse(query.page),
  );

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-xl font-semibold">{type.name}s</h1>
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
        <EmptyState message={`No ${type.name.toLowerCase()}s yet`} />
      )}

      <PageLinks path={`/items/${slug}`} page={page} pageCount={pageCount} />
    </div>
  );
}
