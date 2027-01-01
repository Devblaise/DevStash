import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { AuthCard } from "@/components/auth/auth-card";
import { FormError } from "@/components/auth/form-error";
import { FormNotice } from "@/components/auth/form-notice";
import { GitHubSignInButton } from "@/components/auth/github-sign-in-button";
import { OrDivider } from "@/components/auth/or-divider";
import { SignInForm } from "@/components/auth/sign-in-form";
import { isEmailPasswordEnabled } from "@/lib/auth";
import { getOAuthErrorMessage } from "@/lib/auth-errors";
import { getSession } from "@/lib/db/user";

export const metadata: Metadata = { title: "Sign in" };

interface SignInPageProps {
  searchParams: Promise<{
    error?: string | string[];
    registered?: string | string[];
    reset?: string | string[];
    deleted?: string | string[];
  }>;
}

export default async function SignInPage({ searchParams }: SignInPageProps) {
  // Checked here rather than in the proxy, where an expired cookie would cause
  // a redirect loop.
  if (await getSession()) redirect("/dashboard");

  const { error, registered, reset, deleted } = await searchParams;
  const initialError = error ? getOAuthErrorMessage(String(error)) : null;

  return (
    <AuthCard title="Sign in" description="Welcome back to DevStash.">
      {registered ? (
        <FormNotice>
          Your account is ready. If you already had one, sign in with your
          existing password.
        </FormNotice>
      ) : null}
      {reset ? (
        <FormNotice>
          Your password was changed. Sign in with your new one.
        </FormNotice>
      ) : null}
      {deleted ? (
        <FormNotice>
          Your account was deleted.
        </FormNotice>
      ) : null}
      {isEmailPasswordEnabled ? null : <FormError message={initialError} />}
      <GitHubSignInButton />
      {isEmailPasswordEnabled ? (
        <>
          <OrDivider />
          <SignInForm initialError={initialError} />
        </>
      ) : null}
      {isEmailPasswordEnabled ? (
        <p className="text-center text-sm text-muted-foreground">
          New to DevStash?{" "}
          <Link
            href="/register"
            className="text-foreground underline underline-offset-4"
          >
            Create an account
          </Link>
        </p>
      ) : null}
    </AuthCard>
  );
}
