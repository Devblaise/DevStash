"use client";

import { Copy, Download, Pencil, Pin, Star } from "lucide-react";
import { toast } from "sonner";

import { setItemFavorite, setItemPinned } from "@/actions/items";
import { DeleteItemDialog } from "@/components/items/delete-item-dialog";
import { useItemDrawer } from "@/components/items/item-drawer-provider";
import { Button } from "@/components/ui/button";
import { GENERIC_AUTH_ERROR } from "@/lib/auth-errors";
import type { ItemWithMeta } from "@/lib/db/items";
import { cn } from "@/lib/utils";
import type { ActionResult } from "@/types/actions";

interface ItemActionsProps {
  item: ItemWithMeta;
  onEdit: () => void;
  onDeleted: () => void;
}

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast.success("Copied");
  } catch {
    toast.error("Couldn't copy. Select the text and copy it instead.");
  }
}

export function ItemActions({ item, onEdit, onDeleted }: ItemActionsProps) {
  const { replaceItem } = useItemDrawer();
  const copyValue = item.url ?? item.content;

  // Next.js runs actions one at a time, so quick clicks are saved in order.
  async function toggle(action: () => Promise<ActionResult<ItemWithMeta>>) {
    try {
      const result = await action();
      if (result.success) replaceItem(result.data);
      else toast.error(result.error);
    } catch {
      toast.error(GENERIC_AUTH_ERROR);
    }
  }

  return (
    <div className="flex items-center gap-2">
      <Button size="lg" className="flex-1" onClick={onEdit}>
        <Pencil />
        Edit
      </Button>
      {copyValue ? (
        <Button
          variant="outline"
          size="icon-lg"
          aria-label="Copy"
          onClick={() => copyText(copyValue)}
        >
          <Copy />
        </Button>
      ) : null}
      {item.image ? (
        <Button
          variant="outline"
          size="icon-lg"
          aria-label="Download"
          nativeButton={false}
          render={<a href={item.image.downloadUrl} />}
        >
          <Download />
        </Button>
      ) : null}
      <Button
        variant="outline"
        size="icon-lg"
        aria-label="Favorite"
        aria-pressed={item.isFavorite}
        onClick={() => toggle(() => setItemFavorite(item.id, !item.isFavorite))}
      >
        <Star
          className={cn(item.isFavorite && "fill-amber-400 text-amber-400")}
        />
      </Button>
      <Button
        variant="outline"
        size="icon-lg"
        aria-label="Pin"
        aria-pressed={item.isPinned}
        onClick={() => toggle(() => setItemPinned(item.id, !item.isPinned))}
      >
        <Pin
          className={cn(item.isPinned && "fill-emerald-500 text-emerald-500")}
        />
      </Button>
      <DeleteItemDialog item={item} onDeleted={onDeleted} />
    </div>
  );
}
