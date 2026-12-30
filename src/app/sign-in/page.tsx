import { redirect } from "next/navigation";

import { GitHubSignInButton } from "@/components/auth/github-sign-in-button";
import { Brand } from "@/components/dashboard/brand";
import { getSession } from "@/lib/db/user";

interface SignInPageProps {
  searchParams: Promise<{ error?: string | string[] }>;
}

// Temporary page: phase 3 replaces it with a designed one.
export default async function SignInPage({ searchParams }: SignInPageProps) {
  // Checked here rather than in the proxy, where an expired cookie would cause
  // a redirect loop.
  if (await getSession()) redirect("/dashboard");

  const { error } = await searchParams;

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 p-6">
      <Brand />
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          Sign-in did not complete. Please try again.
        </p>
      ) : null}
      <GitHubSignInButton />
    </main>
  );
}
