"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

export function GitHubSignInButton() {
  const [isPending, setIsPending] = useState(false);
  const [hasError, setHasError] = useState(false);

  async function handleClick() {
    setIsPending(true);
    setHasError(false);
    // On success the browser leaves for GitHub, so the button stays disabled.
    const { error } = await authClient.signIn.social({
      provider: "github",
      callbackURL: "/dashboard",
      errorCallbackURL: "/sign-in",
    });
    if (error) {
      setIsPending(false);
      setHasError(true);
    }
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <Button size="lg" onClick={handleClick} disabled={isPending}>
        Sign in with GitHub
      </Button>
      {hasError ? (
        <p role="alert" className="text-sm text-destructive">
          Could not reach GitHub sign-in. Please try again.
        </p>
      ) : null}
    </div>
  );
}
