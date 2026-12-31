import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";

import { EmptyState } from "@/components/dashboard/empty-state";
import { ItemCard } from "@/components/dashboard/item-card";
import { buttonVariants } from "@/components/ui/button";
import { getItemTypes } from "@/lib/db/item-types";
import { getItemsByType } from "@/lib/db/items";
import { getTypeSlug } from "@/lib/item-type-slug";

interface ItemsPageProps {
  params: Promise<{ type: string }>;
  searchParams: Promise<{ page?: string | string[] }>;
}

// Anything that isn't a valid page number shows the first page.
const pageSchema = z.coerce.number().int().min(1).catch(1);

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

interface PageLinkProps {
  label: string;
  href: string | null;
}

function PageLink({ label, href }: PageLinkProps) {
  const className = buttonVariants({ variant: "outline", size: "sm" });
  if (!href) {
    return (
      <span aria-disabled="true" className={`${className} opacity-50`}>
        {label}
      </span>
    );
  }
  return (
    <Link href={href} className={className}>
      {label}
    </Link>
  );
}

export default async function ItemsPage({
  params,
  searchParams,
}: ItemsPageProps) {
  const [{ type: slug }, query] = await Promise.all([params, searchParams]);
  const type = await findType(slug);
  if (!type) notFound();

  const { items, total, page, pageCount } = await getItemsByType(
    type.id,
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

      {pageCount > 1 ? (
        <nav
          aria-label="Pages"
          className="flex items-center justify-center gap-3 text-sm"
        >
          <PageLink
            label="Previous"
            href={page > 1 ? `/items/${slug}?page=${page - 1}` : null}
          />
          <span className="text-muted-foreground">
            Page {page} of {pageCount}
          </span>
          <PageLink
            label="Next"
            href={page < pageCount ? `/items/${slug}?page=${page + 1}` : null}
          />
        </nav>
      ) : null}
    </div>
  );
}
