import { Folder, Pin, Star } from "lucide-react";

import { TypeIcon } from "@/components/dashboard/type-icon";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { formatRelativeTime } from "@/lib/format";
import { type MockItem, type MockItemType } from "@/lib/mock-data";

interface ItemCardProps {
  item: MockItem;
  type: MockItemType;
  collectionName: string | null;
}

export function ItemCard({ item, type, collectionName }: ItemCardProps) {
  const isCode = Boolean(item.language);

  return (
    <Card className="gap-3 border-l-2" style={{ borderLeftColor: type.color }}>
      <CardHeader className="flex items-start justify-between gap-2">
        <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
          <TypeIcon name={type.icon} color={type.color} className="size-3.5" />
          {type.name}
        </span>
        <div className="flex items-center gap-1.5 text-muted-foreground">
          {item.isFavorite ? (
            <Star className="size-3.5 fill-amber-400 text-amber-400" />
          ) : null}
          {item.isPinned ? (
            <Pin className="size-3.5 fill-emerald-500 text-emerald-500" />
          ) : null}
        </div>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col gap-2">
        <h3 className="font-medium leading-snug">{item.title}</h3>
        <p className="line-clamp-2 text-sm text-muted-foreground">
          {item.description}
        </p>

        {item.url ? (
          <span className="truncate text-sm text-emerald-500">{item.url}</span>
        ) : item.content ? (
          <pre
            className={`max-h-28 overflow-hidden whitespace-pre-wrap rounded-md bg-muted p-3 text-xs text-muted-foreground ${
              isCode ? "font-mono" : "font-sans"
            }`}
          >
            {item.content}
          </pre>
        ) : null}

        {item.tags.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {item.tags.map((tag) => (
              <Badge key={tag} variant="secondary" className="font-normal">
                #{tag}
              </Badge>
            ))}
          </div>
        ) : null}
      </CardContent>

      <CardFooter className="justify-between text-xs text-muted-foreground">
        <span className="flex min-w-0 items-center gap-1.5">
          {collectionName ? (
            <>
              <Folder className="size-3.5 shrink-0" />
              <span className="truncate">{collectionName}</span>
            </>
          ) : null}
        </span>
        <span className="shrink-0">{formatRelativeTime(item.updatedAt)}</span>
      </CardFooter>
    </Card>
  );
}
