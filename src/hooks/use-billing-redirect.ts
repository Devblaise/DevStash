"use client";

import { useEffect, useState } from "react";

import type { ActionResult } from "@/types/actions";

const CONNECTION_ERROR = "Something went wrong. Please try again.";

/** Runs an action that returns an address at Stripe, then goes there. */
export function useBillingRedirect() {
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // With Back, browsers can show this page as it was left: still waiting.
  useEffect(() => {
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) setIsPending(false);
    };
    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, []);

  async function goTo(getUrl: () => Promise<ActionResult<string>>) {
    setIsPending(true);
    setError(null);
    try {
      const result = await getUrl();
      if (result.success) {
        // Stays pending until the browser has left.
        window.location.assign(result.data);
        return;
      }
      setError(result.error);
    } catch {
      setError(CONNECTION_ERROR);
    }
    setIsPending(false);
  }

  return { isPending, error, goTo };
}
