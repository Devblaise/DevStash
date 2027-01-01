import { Calendar, Folder, Paperclip } from "lucide-react";
import Image from "next/image";

import { CodeViewer } from "@/components/code/code-viewer";
import { Badge } from "@/components/ui/badge";
import { getCodeLanguage, isCodeType } from "@/lib/code-language";
import type { ItemWithMeta } from "@/lib/db/items";
import { formatFileSize, formatRelativeTime } from "@/lib/format";

interface ItemDetailsProps {
  item: ItemWithMeta;
}

function SectionHeading({ children }: { children: string }) {
  return (
    <h3 className="text-xs font-medium text-muted-foreground uppercase">
      {children}
    </h3>
  );
}

/** The read-only body of the item drawer. */
export function ItemDetails({ item }: ItemDetailsProps) {
  return (
    <div className="flex flex-col gap-6">
      {item.url ? (
        <section className="flex flex-col gap-2">
          <SectionHeading>URL</SectionHeading>
          <a
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-emerald-500 wrap-anywhere underline-offset-4 hover:underline"
          >
            {item.url}
          </a>
        </section>
      ) : null}

      {item.content ? (
        <section className="flex flex-col gap-2">
          <SectionHeading>Content</SectionHeading>
          {isCodeType(item.type.id) ? (
            <CodeViewer
              code={item.content}
              language={getCodeLanguage(item.type.id, item.language)}
            />
          ) : (
            <pre className="rounded-lg border border-border bg-muted p-4 font-sans text-xs wrap-anywhere whitespace-pre-wrap">
              {item.content}
            </pre>
          )}
        </section>
      ) : null}

      {item.image ? (
        // The real width and height aren't known until it has loaded.
        <Image
          src={item.image.url}
          alt={item.title}
          width={0}
          height={0}
          unoptimized
          className="h-auto max-h-[70svh] min-h-24 w-full rounded-lg border border-border bg-muted object-contain"
        />
      ) : null}

      {item.fileName ? (
        <section className="flex flex-col gap-2">
          <SectionHeading>File</SectionHeading>
          <p className="flex items-center gap-2">
            <Paperclip className="size-4 shrink-0 text-muted-foreground" />
            <span className="wrap-anywhere">{item.fileName}</span>
            {item.fileSize !== null ? (
              <span className="shrink-0 text-muted-foreground">
                · {formatFileSize(item.fileSize)}
              </span>
            ) : null}
          </p>
        </section>
      ) : null}

      {item.tags.length > 0 ? (
        <section className="flex flex-col gap-2">
          <SectionHeading>Tags</SectionHeading>
          <div className="flex flex-wrap gap-1.5">
            {item.tags.map((tag) => (
              <Badge key={tag} variant="secondary" className="font-normal">
                #{tag}
              </Badge>
            ))}
          </div>
        </section>
      ) : null}

      <div className="flex flex-col gap-2">
        {item.collectionName ? (
          <p className="flex items-center gap-2">
            <Folder className="size-4 shrink-0 text-muted-foreground" />
            <span className="wrap-anywhere">{item.collectionName}</span>
          </p>
        ) : null}
        <p className="flex items-center gap-2 text-muted-foreground">
          <Calendar className="size-4 shrink-0" />
          Updated {formatRelativeTime(item.updatedAt)}
        </p>
      </div>
    </div>
  );
}
