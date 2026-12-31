"use client";

import { usePathname } from "next/navigation";
import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";

import { recordItemOpened } from "@/actions/items";
import type { ItemWithMeta } from "@/lib/db/items";

interface ItemDrawerContextValue {
  // Kept after closing, so the drawer isn't empty while it slides out.
  item: ItemWithMeta | null;
  isOpen: boolean;
  openItem: (item: ItemWithMeta) => void;
  /** Shows the saved version, unless another item was opened meanwhile. */
  replaceItem: (item: ItemWithMeta) => void;
  closeDrawer: () => void;
}

const ItemDrawerContext = createContext<ItemDrawerContextValue | null>(null);

export function useItemDrawer(): ItemDrawerContextValue {
  const value = useContext(ItemDrawerContext);
  if (!value) {
    throw new Error("useItemDrawer must be used inside ItemDrawerProvider.");
  }
  return value;
}

/**
 * Holds the open item. It lives in the layout rather than in each card, because
 * a card can disappear while its drawer is open, e.g. after unpinning.
 */
export function ItemDrawerProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [item, setItem] = useState<ItemWithMeta | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [lastPathname, setLastPathname] = useState(pathname);

  // Close when the page changes, e.g. with the browser's Back button.
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setIsOpen(false);
  }

  return (
    <ItemDrawerContext
      value={{
        item,
        isOpen,
        openItem: (next) => {
          setItem(next);
          setIsOpen(true);
          // Not important enough to show an error for.
          recordItemOpened(next.id).catch((error: unknown) =>
            console.error("Opened item not recorded:", error),
          );
        },
        replaceItem: (next) =>
          setItem((current) => (current?.id === next.id ? next : current)),
        closeDrawer: () => setIsOpen(false),
      }}
    >
      {children}
    </ItemDrawerContext>
  );
}
