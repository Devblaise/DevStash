import { Folder, Paperclip, Pin, Star } from "lucide-react";
import Image from "next/image";

import { CodePreview } from "@/components/code/code-preview";
import { TypeIcon } from "@/components/dashboard/type-icon";
import { OpenItemButton } from "@/components/items/open-item-button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { getCodeLanguage, isCodeType } from "@/lib/code-language";
import { type ItemWithMeta } from "@/lib/db/items";
import { formatFileSize, formatRelativeTime } from "@/lib/format";

interface ItemCardProps {
  item: ItemWithMeta;
  // Shows when the item was opened instead of when it was updated.
  showLastOpened?: boolean;
}

export function ItemCard({ item, showLastOpened = false }: ItemCardProps) {
  const { type, collectionName } = item;

  return (
    <Card
      className="relative gap-3 border-l-2 transition-colors hover:bg-muted/40"
      style={type.color ? { borderLeftColor: type.color } : undefined}
    >
      <CardHeader className="flex items-start justify-between gap-2">
        <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
          <TypeIcon
            name={type.icon ?? ""}
            color={type.color ?? undefined}
            className="size-3.5"
          />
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
        <h3 className="font-medium leading-snug">
          <OpenItemButton item={item} />
        </h3>
        {item.description ? (
          <p className="line-clamp-2 text-sm text-muted-foreground">
            {item.description}
          </p>
        ) : null}

        {item.image ? (
          // Already small, and the optimizer can't use links that expire.
          <Image
            src={item.image.thumbnailUrl}
            alt=""
            width={640}
            height={360}
            unoptimized
            // Not lazily: these are small, a page has few, and one of them is
            // often the largest thing on the screen when it opens.
            loading="eager"
            className="aspect-video w-full rounded-md bg-muted object-cover"
          />
        ) : item.fileName ? (
          <span className="flex items-center gap-1.5 rounded-md bg-muted px-3 py-2 text-xs text-muted-foreground">
            <Paperclip className="size-3.5 shrink-0" />
            <span className="truncate">{item.fileName}</span>
            {item.fileSize !== null ? (
              <span className="shrink-0">· {formatFileSize(item.fileSize)}</span>
            ) : null}
          </span>
        ) : item.url ? (
          <span className="truncate text-sm text-emerald-500">{item.url}</span>
        ) : item.content && isCodeType(type.id) ? (
          <CodePreview
            code={item.content}
            language={getCodeLanguage(type.id, item.language)}
          />
        ) : item.content ? (
          <pre className="max-h-26 overflow-hidden whitespace-pre-wrap rounded-md border-y-12 border-(--code-background) bg-(--code-background) px-3 font-sans text-xs text-muted-foreground">
            {item.content}
          </pre>
        ) : null}

        {item.tags.length > 0 ? (
          <div className="mt-auto flex flex-wrap gap-1.5 pt-1">
            {item.tags.map((tag) => (
              <Badge key={tag} variant="secondary" className="font-normal">
                #{tag}
              </Badge>
            ))}
          </div>
        ) : null}
      </CardContent>

      <CardFooter className="justify-between gap-3 bg-transparent py-2.5 text-xs text-muted-foreground">
        <span className="flex min-w-0 items-center gap-1.5">
          {collectionName ? (
            <>
              <Folder className="size-3.5 shrink-0" />
              <span className="truncate">{collectionName}</span>
            </>
          ) : null}
        </span>
        <span className="shrink-0">
          {showLastOpened && item.lastOpenedAt
            ? `Opened ${formatRelativeTime(item.lastOpenedAt)}`
            : formatRelativeTime(item.updatedAt)}
        </span>
      </CardFooter>
    </Card>
  );
}
