"use client";

import { FormError } from "@/components/auth/form-error";
import { FormField } from "@/components/auth/form-field";
import { SubmitButton } from "@/components/auth/submit-button";
import { useAuthForm } from "@/hooks/use-auth-form";
import { authClient } from "@/lib/auth-client";
import { getAuthErrorMessage } from "@/lib/auth-errors";
import { resetPasswordSchema } from "@/lib/validation/auth";

interface ResetPasswordFormProps {
  token: string;
}

export function ResetPasswordForm({ token }: ResetPasswordFormProps) {
  const { fieldErrors, formError, isPending, handleSubmit } = useAuthForm(
    resetPasswordSchema,
    async ({ password }) => {
      const { error } = await authClient.resetPassword({
        newPassword: password,
        token,
      });
      if (error) return getAuthErrorMessage(error);
      // A full page load that also takes the used link out of the history.
      window.location.replace("/sign-in?reset=1");
      return null;
    },
  );

  // method="post" keeps the password out of the URL if the form is submitted
  // before the page's JavaScript has loaded.
  return (
    <form
      method="post"
      noValidate
      onSubmit={handleSubmit}
      className="flex flex-col gap-4"
    >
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
        label="Save new password"
        pendingLabel="Saving…"
        isPending={isPending}
      />
    </form>
  );
}
