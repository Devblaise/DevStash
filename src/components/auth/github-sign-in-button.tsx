"use client";

import { useState } from "react";

import { FormError } from "@/components/auth/form-error";
import { Button } from "@/components/ui/button";
import { authClient, SIGNED_IN_URL } from "@/lib/auth-client";
import { GENERIC_AUTH_ERROR, getAuthErrorMessage } from "@/lib/auth-errors";

// Resolves to an error message, or null when the browser is leaving for GitHub.
async function startGitHubSignIn(): Promise<string | null> {
  const { error } = await authClient.signIn.social({
    provider: "github",
    callbackURL: SIGNED_IN_URL,
    errorCallbackURL: "/sign-in",
  });
  return error ? getAuthErrorMessage(error) : null;
}

export function GitHubSignInButton() {
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleClick() {
    setIsPending(true);
    setError(null);
    const message = await startGitHubSignIn().catch(() => GENERIC_AUTH_ERROR);
    if (message) {
      setError(message);
      setIsPending(false);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <Button
        variant="outline"
        size="lg"
        className="w-full"
        onClick={handleClick}
        disabled={isPending}
      >
        {isPending ? "Opening GitHub…" : "Sign in with GitHub"}
      </Button>
      <FormError message={error} />
    </div>
  );
}
