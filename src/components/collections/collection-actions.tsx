"use client";

import { Pencil, Star } from "lucide-react";
import { toast } from "sonner";

import { setCollectionFavorite } from "@/actions/collections";
import { CollectionDialog } from "@/components/collections/collection-dialog";
import { DeleteCollectionDialog } from "@/components/collections/delete-collection-dialog";
import { Button } from "@/components/ui/button";
import { GENERIC_AUTH_ERROR } from "@/lib/auth-errors";
import { cn } from "@/lib/utils";

interface CollectionActionsProps {
  collection: {
    id: string;
    name: string;
    description: string | null;
    isFavorite: boolean;
  };
}

export function CollectionActions({ collection }: CollectionActionsProps) {
  const { id, name, isFavorite } = collection;

  async function toggleFavorite() {
    try {
      const result = await setCollectionFavorite(id, !isFavorite);
      if (!result.success) toast.error(result.error);
    } catch {
      toast.error(GENERIC_AUTH_ERROR);
    }
  }

  return (
    <div className="flex items-center gap-2">
      <CollectionDialog
        collection={collection}
        trigger={<Button variant="outline" />}
      >
        <Pencil />
        Edit
      </CollectionDialog>
      <Button
        variant="outline"
        size="icon"
        aria-label="Favorite"
        aria-pressed={isFavorite}
        onClick={toggleFavorite}
      >
        <Star className={cn(isFavorite && "fill-amber-400 text-amber-400")} />
      </Button>
      <DeleteCollectionDialog id={id} name={name} />
    </div>
  );
}
