import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { AuthCard } from "@/components/auth/auth-card";
import { RegisterForm } from "@/components/auth/register-form";
import { isEmailPasswordEnabled } from "@/lib/auth";
import { getSession } from "@/lib/db/user";

export const metadata: Metadata = { title: "Create an account" };

export default async function RegisterPage() {
  if (await getSession()) redirect("/dashboard");
  if (!isEmailPasswordEnabled) redirect("/sign-in");

  return (
    <AuthCard
      title="Create an account"
      description="Keep your developer knowledge in one place."
    >
      <RegisterForm />
      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href="/sign-in"
          className="text-foreground underline underline-offset-4"
        >
          Sign in
        </Link>
      </p>
    </AuthCard>
  );
}
