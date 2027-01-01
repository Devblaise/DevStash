"use client";

import { useState } from "react";

import { FormError } from "@/components/auth/form-error";
import { FormField } from "@/components/auth/form-field";
import { FormNotice } from "@/components/auth/form-notice";
import { SubmitButton } from "@/components/auth/submit-button";
import { useAuthForm } from "@/hooks/use-auth-form";
import { authClient } from "@/lib/auth-client";
import { getAuthErrorMessage } from "@/lib/auth-errors";
import { forgotPasswordSchema } from "@/lib/validation/auth";

export function ForgotPasswordForm() {
  const [isSent, setIsSent] = useState(false);
  const { fieldErrors, formError, isPending, handleSubmit } = useAuthForm(
    forgotPasswordSchema,
    async ({ email }) => {
      const { error } = await authClient.requestPasswordReset({
        email,
        redirectTo: "/reset-password",
      });
      if (error) return getAuthErrorMessage(error);
      setIsSent(true);
      return null;
    },
  );

  // The same message either way, so it doesn't reveal who has an account.
  if (isSent) {
    return (
      <FormNotice>
        If an account uses that email, a reset link is on its way. It works for
        1 hour.
      </FormNotice>
    );
  }

  return (
    <form
      method="post"
      noValidate
      onSubmit={handleSubmit}
      className="flex flex-col gap-4"
    >
      <FormField
        name="email"
        label="Email"
        type="email"
        autoComplete="email"
        error={fieldErrors.email?.[0]}
      />
      <FormError message={formError} />
      <SubmitButton
        label="Send reset link"
        pendingLabel="Sending…"
        isPending={isPending}
      />
    </form>
  );
}
