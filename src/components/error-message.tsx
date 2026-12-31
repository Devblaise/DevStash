"use client";

import { useEffect } from "react";

import { Button } from "@/components/ui/button";

// The props Next.js passes to every error file.
export interface ErrorPageProps {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}

export function ErrorMessage({ error, unstable_retry }: ErrorPageProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
      <div className="flex flex-col gap-1">
        <h2 className="text-lg font-semibold">Something went wrong</h2>
        <p className="text-sm text-muted-foreground">
          We could not load this page. Please try again.
        </p>
      </div>
      <Button variant="outline" onClick={() => unstable_retry()}>
        Try again
      </Button>
    </div>
  );
}
