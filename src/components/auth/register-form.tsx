"use client";

import { useRouter } from "next/navigation";

import { FormError } from "@/components/auth/form-error";
import { FormField } from "@/components/auth/form-field";
import { PasswordField } from "@/components/auth/password-field";
import { SubmitButton } from "@/components/auth/submit-button";
import { useAuthForm } from "@/hooks/use-auth-form";
import { authClient } from "@/lib/auth-client";
import { getAuthErrorMessage } from "@/lib/auth-errors";
import { PASSWORD_HINT, registerSchema } from "@/lib/validation/auth";

export function RegisterForm() {
  const router = useRouter();
  const { fieldErrors, formError, isPending, handleSubmit } = useAuthForm(
    registerSchema,
    async ({ name, email, password }) => {
      const { error } = await authClient.signUp.email({ name, email, password });
      if (error) return getAuthErrorMessage(error);
      router.push("/sign-in?registered=1");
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
        name="name"
        label="Name"
        autoComplete="name"
        error={fieldErrors.name?.[0]}
      />
      <FormField
        name="email"
        label="Email"
        type="email"
        autoComplete="email"
        error={fieldErrors.email?.[0]}
      />
      <PasswordField
        name="password"
        label="Password"
        autoComplete="new-password"
        hint={PASSWORD_HINT}
        error={fieldErrors.password?.[0]}
      />
      <PasswordField
        name="confirmPassword"
        label="Confirm password"
        autoComplete="new-password"
        error={fieldErrors.confirmPassword?.[0]}
      />
      <FormError message={formError} />
      <SubmitButton
        label="Create account"
        pendingLabel="Creating account…"
        isPending={isPending}
      />
    </form>
  );
}
