import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";

import { AuthCard } from "@/components/auth/auth-card";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import { isEmailPasswordEnabled } from "@/lib/auth";

export const metadata: Metadata = { title: "Reset your password" };

// Also open to signed-in users: the sign-in email links here so they can lock
// out someone else.
export default async function ForgotPasswordPage() {
  // Rendered per request, so the setting is not frozen at build time.
  await connection();
  if (!isEmailPasswordEnabled) redirect("/sign-in");

  return (
    <AuthCard
      title="Reset your password"
      description="We'll email you a link to choose a new one."
    >
      <ForgotPasswordForm />
      <p className="text-center text-sm text-muted-foreground">
        <Link
          href="/sign-in"
          className="text-foreground underline underline-offset-4"
        >
          Back to sign in
        </Link>
      </p>
    </AuthCard>
  );
}
