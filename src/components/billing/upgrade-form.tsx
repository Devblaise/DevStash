"use client";

import type { FormEvent } from "react";

import { createCheckout } from "@/actions/billing";
import { FormError } from "@/components/auth/form-error";
import { SubmitButton } from "@/components/auth/submit-button";
import { ProPrice } from "@/components/billing/pro-price";
import { useBillingRedirect } from "@/hooks/use-billing-redirect";

/** Choose monthly or yearly, then pay on Stripe's page. */
export function UpgradeForm() {
  const { isPending, error, goTo } = useBillingRedirect();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const interval = new FormData(event.currentTarget).get("billing");
    void goTo(() => createCheckout(interval));
  }

  return (
    <form
      method="post"
      onSubmit={handleSubmit}
      className="flex flex-col gap-4"
    >
      <ProPrice />
      <SubmitButton
        label="Upgrade to Pro"
        pendingLabel="Opening payment page…"
        isPending={isPending}
      />
      <FormError message={error} />
    </form>
  );
}
