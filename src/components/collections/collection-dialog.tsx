"use client";

import { useState, type ReactElement, type ReactNode } from "react";
import { toast } from "sonner";

import { createCollection, updateCollection } from "@/actions/collections";
import { FormError } from "@/components/auth/form-error";
import { FormField } from "@/components/auth/form-field";
import { SubmitButton } from "@/components/auth/submit-button";
import { DiscardChangesDialog } from "@/components/items/discard-changes-dialog";
import { PlanLimitNotice } from "@/components/plan-limit-notice";
import { TextareaField } from "@/components/textarea-field";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useAuthForm } from "@/hooks/use-auth-form";
import { useDiscardGuard } from "@/hooks/use-discard-guard";
import { collectionSchema } from "@/lib/validation/collections";

interface EditableCollection {
  id: string;
  name: string;
  description: string | null;
}

interface CollectionFormProps {
  // The collection being edited; left out when creating one.
  collection?: EditableCollection;
  onChange: () => void;
  onSaved: () => void;
}

function CollectionForm({ collection, onChange, onSaved }: CollectionFormProps) {
  const { fieldErrors, formError, isPending, handleSubmit } = useAuthForm(
    collectionSchema,
    async (values) => {
      const result = collection
        ? await updateCollection(collection.id, values)
        : await createCollection(values);
      if (!result.success) return result.error;
      toast.success(collection ? "Changes saved" : "Collection created", {
        description: values.name,
      });
      onSaved();
      return null;
    },
  );

  return (
    <form
      method="post"
      noValidate
      onSubmit={handleSubmit}
      onChange={onChange}
      className="flex min-w-0 flex-col gap-4"
    >
      <FormField
        name="name"
        label="Name"
        defaultValue={collection?.name}
        autoComplete="off"
        error={fieldErrors.name?.[0]}
      />
      <TextareaField
        name="description"
        label="Description (optional)"
        defaultValue={collection?.description ?? ""}
        className="max-h-40"
        error={fieldErrors.description?.[0]}
      />
      <FormError message={formError} />
      <SubmitButton
        label={collection ? "Save changes" : "Create collection"}
        pendingLabel="Saving…"
        isPending={isPending}
      />
    </form>
  );
}

interface CollectionDialogProps {
  collection?: EditableCollection;
  // The plan has no room for another collection.
  isLimitReached?: boolean;
  // The button that opens the dialog, and what it shows.
  trigger: ReactElement;
  children: ReactNode;
}

/** Creates a collection, or edits the given one. */
export function CollectionDialog({
  collection,
  isLimitReached = false,
  trigger,
  children,
}: CollectionDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  // Set on opening, so creating the last one doesn't replace the form.
  const [showsLimit, setShowsLimit] = useState(false);
  const { markDirty, reset, guard, dialogProps } = useDiscardGuard();

  function open() {
    setShowsLimit(isLimitReached);
    setIsOpen(true);
  }

  function close() {
    setIsOpen(false);
    reset();
  }

  // The form is unmounted when closed, so it always opens with saved values.
  return (
    <>
      <Dialog
        open={isOpen}
        onOpenChange={(shouldOpen) => (shouldOpen ? open() : guard(close))}
      >
        <DialogTrigger render={trigger}>{children}</DialogTrigger>
        <DialogContent className="max-h-[calc(100svh-2rem)] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {collection ? "Edit collection" : "New collection"}
            </DialogTitle>
          </DialogHeader>
          {showsLimit ? (
            <PlanLimitNotice resource="collections" />
          ) : (
            <CollectionForm
              collection={collection}
              onChange={markDirty}
              onSaved={close}
            />
          )}
        </DialogContent>
      </Dialog>
      <DiscardChangesDialog {...dialogProps} />
    </>
  );
}
