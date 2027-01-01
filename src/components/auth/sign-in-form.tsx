"use client";

import Link from "next/link";

import { FormError } from "@/components/auth/form-error";
import { FormField } from "@/components/auth/form-field";
import { PasswordField } from "@/components/auth/password-field";
import { SubmitButton } from "@/components/auth/submit-button";
import { useAuthForm } from "@/hooks/use-auth-form";
import { authClient, SIGNED_IN_URL } from "@/lib/auth-client";
import { getAuthErrorMessage } from "@/lib/auth-errors";
import { signInSchema } from "@/lib/validation/auth";

interface SignInFormProps {
  // Shown until the next submit, e.g. after a failed GitHub sign-in.
  initialError: string | null;
}

// Calls authClient rather than a Server Action: Better Auth's rate limits only
// apply to its own endpoints.
export function SignInForm({ initialError }: SignInFormProps) {
  const { fieldErrors, formError, isPending, handleSubmit } = useAuthForm(
    signInSchema,
    async (values) => {
      const { error } = await authClient.signIn.email(values);
      if (error) return getAuthErrorMessage(error);
      // A full page load, so nothing cached while signed out is reused.
      window.location.assign(SIGNED_IN_URL);
      return null;
    },
    initialError,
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
        name="email"
        label="Email"
        type="email"
        autoComplete="email"
        error={fieldErrors.email?.[0]}
      />
      <PasswordField
        name="password"
        label="Password"
        autoComplete="current-password"
        error={fieldErrors.password?.[0]}
        labelEnd={
          <Link
            href="/forgot-password"
            className="text-muted-foreground underline underline-offset-4 hover:text-foreground"
          >
            Forgot password?
          </Link>
        }
      />
      <FormError message={formError} />
      <SubmitButton
        label="Sign in"
        pendingLabel="Signing in…"
        isPending={isPending}
      />
    </form>
  );
}
