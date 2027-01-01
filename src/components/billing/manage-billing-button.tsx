"use client";

import { createPortal } from "@/actions/billing";
import { FormError } from "@/components/auth/form-error";
import { Button } from "@/components/ui/button";
import { useBillingRedirect } from "@/hooks/use-billing-redirect";

/** Opens Stripe's page for cards, invoices and canceling. */
export function ManageBillingButton() {
  const { isPending, error, goTo } = useBillingRedirect();

  return (
    <div className="flex flex-col items-start gap-2">
      <Button
        variant="outline"
        disabled={isPending}
        onClick={() => void goTo(createPortal)}
      >
        {isPending ? "Opening…" : "Manage billing"}
      </Button>
      <FormError message={error} />
    </div>
  );
}
