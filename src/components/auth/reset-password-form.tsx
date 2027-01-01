"use client";

import { FormError } from "@/components/auth/form-error";
import { PasswordField } from "@/components/auth/password-field";
import { SubmitButton } from "@/components/auth/submit-button";
import { useAuthForm } from "@/hooks/use-auth-form";
import { authClient } from "@/lib/auth-client";
import { getAuthErrorMessage } from "@/lib/auth-errors";
import { PASSWORD_HINT, resetPasswordSchema } from "@/lib/validation/auth";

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
      <PasswordField
        name="password"
        label="New password"
        autoComplete="new-password"
        hint={PASSWORD_HINT}
        error={fieldErrors.password?.[0]}
      />
      <PasswordField
        name="confirmPassword"
        label="Confirm new password"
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
