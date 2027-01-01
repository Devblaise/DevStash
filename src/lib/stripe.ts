import "server-only";

import Stripe from "stripe";

import { requireEnv } from "@/lib/env";
import type { BillingInterval } from "@/lib/plan";

// Past due keeps Pro while Stripe tries the payment again. Once Stripe gives
// up, the subscription becomes canceled or unpaid.
const PRO_STATUSES: Stripe.Subscription.Status[] = [
  "active",
  "trialing",
  "past_due",
];
// Also these still exist and can be brought back by paying.
const STOPPED_STATUSES: Stripe.Subscription.Status[] = ["unpaid", "paused"];

let client: Stripe | undefined;

// Created on first use, so the app builds without the Stripe settings.
export function getStripe(): Stripe {
  client ??= new Stripe(requireEnv("STRIPE_SECRET_KEY"), {
    // Short, because some calls run while the user's row is locked.
    timeout: 8_000,
    maxNetworkRetries: 1,
  });
  return client;
}

export function getPriceId(interval: BillingInterval): string {
  return requireEnv(
    interval === "yearly" ? "STRIPE_PRICE_ID_YEARLY" : "STRIPE_PRICE_ID_MONTHLY",
  );
}

export function hasProAccess(subscription: Stripe.Subscription): boolean {
  return PRO_STATUSES.includes(subscription.status);
}

/**
 * The customer's subscription as Stripe has it now, or null when there is none
 * or it has ended. Pro is the only thing sold, so the price isn't checked: that
 * way people keep Pro when a new price replaces theirs.
 */
export async function getSubscription(
  customerId: string,
): Promise<Stripe.Subscription | null> {
  const { data } = await getStripe().subscriptions.list({
    customer: customerId,
    limit: 100,
  });
  return (
    data.find(hasProAccess) ??
    data.find(({ status }) => STOPPED_STATUSES.includes(status)) ??
    null
  );
}

/** Closes payment pages that are still open, so they can't be paid later. */
export async function expireOpenCheckouts(customerId: string): Promise<void> {
  const { sessions } = getStripe().checkout;
  const open = await sessions.list({
    customer: customerId,
    status: "open",
    limit: 100,
  });
  await Promise.all(open.data.map(({ id }) => sessions.expire(id)));
}

/**
 * Cancels everything the customer could still be charged for. The customer
 * stays in Stripe, because past invoices and refunds belong to it.
 */
export async function endBilling(customerId: string): Promise<void> {
  await expireOpenCheckouts(customerId);
  const { subscriptions } = getStripe();
  // Without a status, this lists all that haven't been canceled.
  const { data } = await subscriptions.list({
    customer: customerId,
    limit: 100,
  });
  await Promise.all(
    data
      .filter(({ status }) => status !== "incomplete_expired")
      .map(({ id }) => subscriptions.cancel(id)),
  );
}
