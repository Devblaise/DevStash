"use client";

import { FormError } from "@/components/auth/form-error";
import { FormField } from "@/components/auth/form-field";
import { SubmitButton } from "@/components/auth/submit-button";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useAuthForm } from "@/hooks/use-auth-form";
import { authClient } from "@/lib/auth-client";
import { getAuthErrorMessage } from "@/lib/auth-errors";
import { deleteAccountSchema } from "@/lib/validation/auth";

interface DeleteAccountProps {
  email: string;
}

function DeleteAccountForm({ email }: DeleteAccountProps) {
  const { fieldErrors, formError, isPending, handleSubmit } = useAuthForm(
    deleteAccountSchema(email),
    async () => {
      const { error } = await authClient.deleteUser();
      if (error) return getAuthErrorMessage(error);
      // A full page load, so no cached page of the old account stays behind.
      window.location.replace("/sign-in?deleted=1");
      return null;
    },
  );

  return (
    <form
      method="post"
      noValidate
      onSubmit={handleSubmit}
      className="flex flex-col gap-4"
    >
      <FormField
        name="confirmEmail"
        label={`Type ${email} to confirm`}
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        error={fieldErrors.confirmEmail?.[0]}
      />
      <FormError message={formError} />
      <SubmitButton
        label="Delete my account"
        pendingLabel="Deleting…"
        isPending={isPending}
        isDestructive
      />
      <AlertDialogCancel size="lg" disabled={isPending}>
        Cancel
      </AlertDialogCancel>
    </form>
  );
}

export function DeleteAccountDialog({ email }: DeleteAccountProps) {
  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="destructive" />}>
        Delete account
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete your account?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently deletes your account and all your items,
            collections and tags. It can&apos;t be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <DeleteAccountForm email={email} />
      </AlertDialogContent>
    </AlertDialog>
  );
}
