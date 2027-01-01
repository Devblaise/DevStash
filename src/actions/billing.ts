"use server";

import { openBillingPortal, startCheckout } from "@/lib/db/billing";
import { runForUser } from "@/lib/run-action";
import { billingIntervalSchema } from "@/lib/validation/billing";
import type { ActionResult } from "@/types/actions";

// Nothing to refresh: the browser leaves for Stripe.
const RUN_OPTIONS = { prismaErrors: {}, shouldRefresh: false };

/** Returns the address of Stripe's payment page. */
export async function createCheckout(
  interval: unknown,
): Promise<ActionResult<string>> {
  return runForUser(
    (userId) => startCheckout(userId, billingIntervalSchema.parse(interval)),
    RUN_OPTIONS,
  );
}

/** Returns the address of Stripe's page for managing a subscription. */
export async function createPortal(): Promise<ActionResult<string>> {
  return runForUser(openBillingPortal, RUN_OPTIONS);
}
