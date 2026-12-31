"use client";

import { LoaderCircle, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { deleteCollection } from "@/actions/collections";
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

interface DeleteCollectionDialogProps {
  id: string;
  name: string;
}

export function DeleteCollectionDialog({
  id,
  name,
}: DeleteCollectionDialogProps) {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDelete() {
    setIsPending(true);
    setError(null);
    const message = await deleteCollection(id)
      .then((result) => result.error)
      .catch(() => GENERIC_AUTH_ERROR);
    if (message) {
      setError(message);
      setIsPending(false);
      return;
    }
    toast.success("Collection deleted", { description: name });
    // Leave first, then refresh, so the sidebar updates without this page
    // showing a 404.
    router.replace("/dashboard");
    router.refresh();
  }

  return (
    <AlertDialog onOpenChange={() => setError(null)}>
      <AlertDialogTrigger
        render={<Button variant="destructive" size="icon" aria-label="Delete" />}
      >
        <Trash2 />
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this collection?</AlertDialogTitle>
          <AlertDialogDescription className="wrap-anywhere">
            &ldquo;{name}&rdquo; will be permanently deleted. Its items are kept,
            without a collection.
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
