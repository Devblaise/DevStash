"use client";

import { usePathname } from "next/navigation";
import { useState, type ReactElement, type ReactNode } from "react";
import { toast } from "sonner";

import { createItem } from "@/actions/items";
import { DiscardChangesDialog } from "@/components/items/discard-changes-dialog";
import { ItemForm, type CollectionOption } from "@/components/items/item-form";
import { PlanLimitNotice } from "@/components/plan-limit-notice";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { useDiscardGuard } from "@/hooks/use-discard-guard";
import { useImageUpload } from "@/hooks/use-image-upload";
import type { AiAccess } from "@/lib/ai";
import type { ItemTypeSummary } from "@/lib/db/item-types";
import { isCreatableType } from "@/lib/validation/items";

interface NewItemDialogProps {
  itemTypes: ItemTypeSummary[];
  collections: CollectionOption[];
  // The plan has no room for another item.
  isLimitReached: boolean;
  aiAccess: AiAccess;
  // The button that opens the dialog, and what it shows.
  trigger: ReactElement;
  children: ReactNode;
}

export function NewItemDialog({
  itemTypes,
  collections,
  isLimitReached,
  aiAccess,
  trigger,
  children,
}: NewItemDialogProps) {
  const types = itemTypes.filter((type) => isCreatableType(type.id));
  const [isOpen, setIsOpen] = useState(false);
  // Set on opening, so creating the last one doesn't replace the form.
  const [showsLimit, setShowsLimit] = useState(false);
  const [typeId, setTypeId] = useState(types[0]?.id ?? "");
  // On a collection's page, new items start in that collection.
  const pathname = usePathname();
  const openCollection = collections.find(
    ({ id }) => pathname === `/collections/${id}`,
  );
  const { markDirty, reset, guard, dialogProps } = useDiscardGuard();
  const { progress, upload, cancel } = useImageUpload();

  function open() {
    setShowsLimit(isLimitReached);
    setIsOpen(true);
  }

  function close() {
    cancel();
    setIsOpen(false);
    reset();
  }

  // The form is unmounted when closed, so it always opens empty.
  return (
    <>
      <Dialog
        open={isOpen}
        onOpenChange={(shouldOpen) => (shouldOpen ? open() : guard(close))}
      >
        <DialogTrigger render={trigger}>{children}</DialogTrigger>
        <DialogContent className="max-h-[calc(100svh-2rem)] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>New item</DialogTitle>
          </DialogHeader>
          {showsLimit ? (
            <PlanLimitNotice resource="items" />
          ) : (
            <ItemForm
              typeId={typeId}
              collections={collections}
              defaultCollectionId={openCollection?.id}
              submitLabel="Create item"
              onChange={markDirty}
              onTypeChange={setTypeId}
              aiAccess={aiAccess}
              uploadProgress={progress}
              onSubmit={async (values, image) => {
                const uploaded = image ? await upload(image) : null;
                if (uploaded && !uploaded.success) return uploaded.error;
                const result = await createItem(
                  typeId,
                  values,
                  uploaded?.data,
                );
                if (!result.success) return result.error;
                toast.success(`${result.data.type.name} created`, {
                  description: result.data.title,
                });
                close();
                return null;
              }}
            >
              <div className="flex flex-col gap-2">
                <Label htmlFor="typeId">Type</Label>
                <NativeSelect
                  id="typeId"
                  value={typeId}
                  onChange={(event) => setTypeId(event.target.value)}
                  className="w-full"
                >
                  {types.map((type) => (
                    <NativeSelectOption key={type.id} value={type.id}>
                      {type.name}
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
              </div>
            </ItemForm>
          )}
        </DialogContent>
      </Dialog>
      <DiscardChangesDialog {...dialogProps} />
    </>
  );
}
