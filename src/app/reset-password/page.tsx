import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { AuthCard } from "@/components/auth/auth-card";
import { FormError } from "@/components/auth/form-error";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import { isEmailPasswordEnabled } from "@/lib/auth";
import { INVALID_RESET_LINK_ERROR } from "@/lib/auth-errors";

export const metadata: Metadata = { title: "Choose a new password" };

interface ResetPasswordPageProps {
  searchParams: Promise<{ token?: string | string[] }>;
}

// Better Auth checks the emailed link, then redirects here with a token, or
// without one when the link is used, expired or wrong.
export default async function ResetPasswordPage({
  searchParams,
}: ResetPasswordPageProps) {
  if (!isEmailPasswordEnabled) redirect("/sign-in");

  const { token } = await searchParams;

  return (
    <AuthCard
      title="Choose a new password"
      description="You'll be signed out on all your devices."
    >
      {typeof token === "string" ? (
        <ResetPasswordForm token={token} />
      ) : (
        <FormError message={INVALID_RESET_LINK_ERROR} />
      )}
      <p className="text-center text-sm text-muted-foreground">
        <Link
          href="/forgot-password"
          className="text-foreground underline underline-offset-4"
        >
          Request a new link
        </Link>
      </p>
    </AuthCard>
  );
}
