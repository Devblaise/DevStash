"use client";

import { useState } from "react";
import { toast } from "sonner";

import { FormError } from "@/components/auth/form-error";
import { FormField } from "@/components/auth/form-field";
import { SubmitButton } from "@/components/auth/submit-button";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useAuthForm } from "@/hooks/use-auth-form";
import { authClient } from "@/lib/auth-client";
import { getAuthErrorMessage } from "@/lib/auth-errors";
import { changePasswordSchema } from "@/lib/validation/auth";

interface ChangePasswordFormProps {
  onChanged: () => void;
}

function ChangePasswordForm({ onChanged }: ChangePasswordFormProps) {
  const { fieldErrors, formError, isPending, handleSubmit } = useAuthForm(
    changePasswordSchema,
    async ({ currentPassword, password }) => {
      const { error } = await authClient.changePassword({
        currentPassword,
        newPassword: password,
        revokeOtherSessions: true,
      });
      if (error) return getAuthErrorMessage(error);
      toast.success("Password changed", {
        description: "Your other devices were signed out.",
      });
      onChanged();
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
        name="currentPassword"
        label="Current password"
        type="password"
        autoComplete="current-password"
        error={fieldErrors.currentPassword?.[0]}
      />
      <FormField
        name="password"
        label="New password"
        type="password"
        autoComplete="new-password"
        error={fieldErrors.password?.[0]}
      />
      <FormField
        name="confirmPassword"
        label="Confirm new password"
        type="password"
        autoComplete="new-password"
        error={fieldErrors.confirmPassword?.[0]}
      />
      <FormError message={formError} />
      <SubmitButton
        label="Change password"
        pendingLabel="Changing…"
        isPending={isPending}
      />
    </form>
  );
}

export function ChangePasswordDialog() {
  const [isOpen, setIsOpen] = useState(false);

  // The form is unmounted when closed, so it always opens empty.
  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger render={<Button variant="outline" />}>
        Change password
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Change password</DialogTitle>
          <DialogDescription>
            You&apos;ll be signed out on your other devices.
          </DialogDescription>
        </DialogHeader>
        <ChangePasswordForm onChanged={() => setIsOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}
