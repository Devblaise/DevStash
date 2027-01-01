import Link from "next/link";
import { Folder, Star } from "lucide-react";

import { TypeIcon } from "@/components/dashboard/type-icon";
import { Card, CardContent } from "@/components/ui/card";
import { type CollectionWithMeta } from "@/lib/db/collections";

interface CollectionCardProps {
  collection: CollectionWithMeta;
}

export function CollectionCard({ collection }: CollectionCardProps) {
  const { accentColor, types } = collection;

  return (
    <Link href={`/collections/${collection.id}`} className="block min-w-0 rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
      <Card
        className="border-l-2 transition-colors hover:bg-muted/40"
        style={accentColor ? { borderLeftColor: accentColor } : undefined}
      >
        <CardContent className="flex items-center gap-3">
          <div
            className="flex size-10 shrink-0 items-center justify-center rounded-md bg-emerald-600/10 text-emerald-500"
            style={
              accentColor
                ? { backgroundColor: `${accentColor}1a`, color: accentColor }
                : undefined
            }
          >
            <Folder className="size-5" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="truncate font-medium">{collection.name}</span>
              {collection.isFavorite ? (
                <Star className="size-3.5 shrink-0 fill-amber-400 text-amber-400" />
              ) : null}
            </div>
            <p className="truncate text-sm text-muted-foreground">
              {collection.description}
            </p>
            <div className="mt-1.5 flex items-center gap-1.5">
              {types.map((type) => (
                <TypeIcon
                  key={type.id}
                  name={type.icon ?? ""}
                  color={type.color ?? undefined}
                  className="size-3.5"
                />
              ))}
              <span className="ml-auto text-xs text-muted-foreground tabular-nums">
                {collection.itemCount}{" "}
                {collection.itemCount === 1 ? "item" : "items"}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
