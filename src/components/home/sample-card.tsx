import { Folder } from "lucide-react";

import { CodePreview } from "@/components/code/code-preview";
import { TypeIcon } from "@/components/dashboard/type-icon";
import { Badge } from "@/components/ui/badge";
import { getCodeLanguage, isCodeType } from "@/lib/code-language";
import type { SampleItem } from "@/lib/home-content";

interface SampleCardProps {
  item: SampleItem;
}

/** Looks like an item card in the app, but doesn't open anything. */
export function SampleCard({ item }: SampleCardProps) {
  const { title, type, collection, content, tags } = item;
  const language = type.name === "Snippet" ? "ts" : null;

  return (
    <article
      className="flex h-full flex-col gap-2.5 rounded-xl border-l-2 bg-card p-4 text-sm ring-1 ring-foreground/10"
      style={{ borderLeftColor: type.color }}
    >
      <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
        <TypeIcon name={type.icon} color={type.color} className="size-3.5" />
        {type.name}
      </span>
      <h3 className="font-medium">{title}</h3>
      {isCodeType(type.id) ? (
        <CodePreview code={content} language={getCodeLanguage(type.id, language)} />
      ) : type.name === "Link" ? (
        <p className="truncate text-emerald-500">{content}</p>
      ) : (
        <p className="text-muted-foreground">{content}</p>
      )}
      <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-1 text-xs text-muted-foreground">
        {tags.map((tag) => (
          <Badge key={tag} variant="secondary" className="font-normal">
            #{tag}
          </Badge>
        ))}
        <span className="ml-auto flex items-center gap-1.5">
          <Folder className="size-3.5" />
          {collection}
        </span>
      </div>
    </article>
  );
}
