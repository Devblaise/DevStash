"use client";

import { useItemDrawer } from "@/components/items/item-drawer-provider";
import type { ItemWithMeta } from "@/lib/db/items";

interface OpenItemButtonProps {
  item: ItemWithMeta;
}

/** A card's title. Its click area covers the whole card. */
export function OpenItemButton({ item }: OpenItemButtonProps) {
  const { openItem } = useItemDrawer();

  return (
    <button
      type="button"
      aria-haspopup="dialog"
      onClick={() => openItem(item)}
      className="cursor-pointer text-left wrap-anywhere outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-3 focus-visible:after:ring-ring/50 focus-visible:after:ring-inset"
    >
      {item.title}
    </button>
  );
}
