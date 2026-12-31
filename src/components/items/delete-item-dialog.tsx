"use client";

import { LoaderCircle, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { deleteItem } from "@/actions/items";
import { FormError } from "@/components/auth/form-error";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { GENERIC_AUTH_ERROR } from "@/lib/auth-errors";
import type { ItemWithMeta } from "@/lib/db/items";

interface DeleteItemDialogProps {
  item: ItemWithMeta;
  onDeleted: () => void;
}

export function DeleteItemDialog({ item, onDeleted }: DeleteItemDialogProps) {
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDelete() {
    setIsPending(true);
    setError(null);
    const message = await deleteItem(item.id)
      .then((result) => result.error)
      .catch(() => GENERIC_AUTH_ERROR);
    if (message) {
      setError(message);
      setIsPending(false);
      return;
    }
    toast.success("Item deleted", { description: item.title });
    onDeleted();
  }

  return (
    <AlertDialog onOpenChange={() => setError(null)}>
      <AlertDialogTrigger
        render={
          <Button variant="destructive" size="icon-lg" aria-label="Delete" />
        }
      >
        <Trash2 />
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this item?</AlertDialogTitle>
          <AlertDialogDescription className="wrap-anywhere">
            &ldquo;{item.title}&rdquo; will be permanently deleted. This
            can&apos;t be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <FormError message={error} />
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={isPending}
            onClick={handleDelete}
          >
            {isPending ? <LoaderCircle className="animate-spin" /> : null}
            {isPending ? "Deleting…" : "Delete"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
