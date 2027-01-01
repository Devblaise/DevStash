"use client";

import { useState } from "react";
import { toast } from "sonner";

import { updateItem } from "@/actions/items";
import { TypeIcon } from "@/components/dashboard/type-icon";
import { DiscardChangesDialog } from "@/components/items/discard-changes-dialog";
import { ItemActions } from "@/components/items/item-actions";
import { ItemDetails } from "@/components/items/item-details";
import { useItemDrawer } from "@/components/items/item-drawer-provider";
import { ItemForm, type CollectionOption } from "@/components/items/item-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useDiscardGuard } from "@/hooks/use-discard-guard";
import { useImageUpload } from "@/hooks/use-image-upload";
import type { AiAccess } from "@/lib/ai";
import type { ItemWithMeta } from "@/lib/db/items";

interface ItemDrawerProps {
  collections: CollectionOption[];
  aiAccess: AiAccess;
}

function ItemDrawerHeader({ item }: { item: ItemWithMeta }) {
  return (
    <SheetHeader className="gap-3 border-b border-border pr-12">
      <div className="flex flex-col gap-1">
        <SheetTitle className="wrap-anywhere">{item.title}</SheetTitle>
        {item.description ? (
          <SheetDescription className="wrap-anywhere">
            {item.description}
          </SheetDescription>
        ) : null}
      </div>
      <div className="flex flex-wrap gap-1.5">
        <Badge variant="secondary">
          <TypeIcon
            name={item.type.icon ?? ""}
            color={item.type.color ?? undefined}
          />
          {item.type.name}
        </Badge>
        {item.language ? (
          <Badge variant="outline">{item.language}</Badge>
        ) : null}
      </div>
    </SheetHeader>
  );
}

export function ItemDrawer({ collections, aiAccess }: ItemDrawerProps) {
  const { item, isOpen, replaceItem, closeDrawer } = useItemDrawer();
  const [isEditing, setIsEditing] = useState(false);
  const { markDirty, reset, guard, dialogProps } = useDiscardGuard();
  const { progress, upload, cancel } = useImageUpload();

  function stopEditing() {
    cancel();
    setIsEditing(false);
    reset();
  }

  function close() {
    closeDrawer();
    stopEditing();
  }

  if (!item) return null;

  return (
    <>
      <Sheet
        open={isOpen}
        onOpenChange={(open) => !open && guard(close)}
        // Also runs when a page change closed the drawer.
        onOpenChangeComplete={(open) => !open && stopEditing()}
      >
        <SheetContent className="gap-0 data-[side=right]:w-full data-[side=right]:sm:max-w-md">
          <ItemDrawerHeader item={item} />
          <div className="min-h-0 flex-1 overflow-y-auto p-4">
            {isEditing ? (
              <ItemForm
                key={item.id}
                typeId={item.type.id}
                collections={collections}
                item={item}
                submitLabel="Save changes"
                onChange={markDirty}
                aiAccess={aiAccess}
                uploadProgress={progress}
                onSubmit={async (values, image) => {
                  const uploaded = image ? await upload(image, item.id) : null;
                  if (uploaded && !uploaded.success) return uploaded.error;
                  const result = await updateItem(
                    item.id,
                    values,
                    uploaded?.data,
                  );
                  if (!result.success) return result.error;
                  replaceItem(result.data);
                  toast.success("Changes saved");
                  stopEditing();
                  return null;
                }}
              />
            ) : (
              <ItemDetails item={item} />
            )}
          </div>
          <SheetFooter className="border-t border-border">
            {isEditing ? (
              <Button
                variant="outline"
                size="lg"
                onClick={() => guard(stopEditing)}
              >
                Cancel
              </Button>
            ) : (
              <ItemActions
                item={item}
                onEdit={() => setIsEditing(true)}
                onDeleted={close}
              />
            )}
          </SheetFooter>
        </SheetContent>
      </Sheet>
      <DiscardChangesDialog {...dialogProps} />
    </>
  );
}
