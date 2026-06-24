import Link from "next/link";
import { Folder, Star } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { type MockCollection } from "@/lib/mock-data";

interface CollectionCardProps {
  collection: MockCollection;
}

export function CollectionCard({ collection }: CollectionCardProps) {
  return (
    <Link href={`/collections/${collection.id}`} className="block">
      <Card className="transition-colors hover:border-emerald-600/50">
        <CardContent className="flex items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-md bg-emerald-600/10 text-emerald-500">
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
          </div>
          <span className="shrink-0 text-sm text-muted-foreground">
            {collection.itemCount}
          </span>
        </CardContent>
      </Card>
    </Link>
  );
}
