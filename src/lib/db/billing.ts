import "server-only";

import type Stripe from "stripe";

import { lockUser } from "@/lib/db/plan";
import { getCurrentUserId } from "@/lib/db/user";
import { requireEnv } from "@/lib/env";
import type { BillingInterval } from "@/lib/plan";
import { prisma } from "@/lib/prisma";
import { ActionError } from "@/lib/run-action";
import {
  expireOpenCheckouts,
  getPriceId,
  getStripe,
  getSubscription,
  hasProAccess,
} from "@/lib/stripe";

// Longer than Prisma's 5 seconds, because these wait for Stripe.
const TRANSACTION_OPTIONS = { maxWait: 10_000, timeout: 45_000 };

// Groups these payments in the Stripe Dashboard.
const INTEGRATION_IDENTIFIER = "devstash-pro-qkzvhwtb";

export interface BillingDetails {
  subscriptionStatus: string | null;
  subscriptionRenewsAt: Date | null;
  subscriptionEndsAt: Date | null;
}

/** The current user's subscription, as last copied from Stripe. */
export async function getBillingDetails(): Promise<BillingDetails> {
  return prisma.user.findUniqueOrThrow({
    where: { id: await getCurrentUserId() },
    select: {
      subscriptionStatus: true,
      subscriptionRenewsAt: true,
      subscriptionEndsAt: true,
    },
  });
}

const getAppUrl = (path: string) =>
  new URL(path, requireEnv("BETTER_AUTH_URL")).href;

const toDate = (seconds: number | null | undefined) =>
  seconds ? new Date(seconds * 1000) : null;

function toUserData(subscription: Stripe.Subscription | null) {
  return {
    isPro: subscription !== null && hasProAccess(subscription),
    stripeSubscriptionId: subscription?.id ?? null,
    subscriptionStatus: subscription?.status ?? null,
    subscriptionRenewsAt: toDate(subscription?.items.data[0]?.current_period_end),
    subscriptionEndsAt: toDate(subscription?.cancel_at),
  };
}

/**
 * Copies the customer's subscription from Stripe to the user.
 *
 * It asks Stripe for the current state instead of trusting an event, because
 * events can arrive late, twice or in the wrong order. The lock comes first, so
 * of two calls at the same time the last to save also asked last.
 */
export async function syncSubscription(customerId: string): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const user = await tx.user.findUnique({
      where: { stripeCustomerId: customerId },
      select: { id: true },
    });
    // A deleted account, or a customer that isn't from DevStash.
    if (!user) return;

    await lockUser(tx, user.id);
    const subscription = await getSubscription(customerId);
    // updateMany, because the account may have been deleted meanwhile.
    await tx.user.updateMany({
      where: { id: user.id },
      data: toUserData(subscription),
    });
  }, TRANSACTION_OPTIONS);
}

/** For a customer deleted in Stripe, so the user can subscribe again. */
export async function forgetCustomer(customerId: string): Promise<void> {
  await prisma.user.updateMany({
    where: { stripeCustomerId: customerId },
    data: { stripeCustomerId: null, ...toUserData(null) },
  });
}

async function getCustomerId(userId: string): Promise<string | null> {
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    select: { stripeCustomerId: true },
  });
  return user.stripeCustomerId;
}

/** The user's customer in Stripe, created the first time. */
async function ensureCustomer(userId: string): Promise<string> {
  return prisma.$transaction(async (tx) => {
    // So two requests at the same time don't create two customers.
    await lockUser(tx, userId);
    const user = await tx.user.findUniqueOrThrow({
      where: { id: userId },
      select: { email: true, name: true, stripeCustomerId: true },
    });
    if (user.stripeCustomerId) return user.stripeCustomerId;

    const customer = await getStripe().customers.create({
      email: user.email,
      name: user.name,
      // For people looking in the Dashboard; the app never reads it.
      metadata: { userId },
    });
    await tx.user.update({
      where: { id: userId },
      data: { stripeCustomerId: customer.id },
    });
    return customer.id;
  }, TRANSACTION_OPTIONS);
}

async function createPortalUrl(customerId: string): Promise<string> {
  const session = await getStripe().billingPortal.sessions.create({
    customer: customerId,
    return_url: getAppUrl("/api/billing/return"),
  });
  return session.url;
}

async function createCheckoutUrl(
  userId: string,
  customerId: string,
  interval: BillingInterval,
): Promise<string> {
  // payment_method_types is left out on purpose: Stripe then offers every
  // method that is turned on in the Dashboard and suits the customer.
  const session = await getStripe().checkout.sessions.create({
    mode: "subscription",
    customer: customerId,
    client_reference_id: userId,
    line_items: [{ price: getPriceId(interval), quantity: 1 }],
    success_url: getAppUrl("/api/billing/return?from=checkout"),
    cancel_url: getAppUrl("/profile#plan"),
    integration_identifier: INTEGRATION_IDENTIFIER,
  });
  if (!session.url) throw new Error("Stripe returned no payment page.");
  return session.url;
}

/**
 * The address of Stripe's payment page for Pro. Someone who already has a
 * subscription gets the billing page instead, so nobody pays twice.
 */
export async function startCheckout(
  userId: string,
  interval: BillingInterval,
): Promise<string> {
  const customerId = await ensureCustomer(userId);
  return prisma.$transaction(async (tx) => {
    // So two requests at the same time don't leave two payment pages open.
    await lockUser(tx, userId);
    if (await getSubscription(customerId)) return createPortalUrl(customerId);
    await expireOpenCheckouts(customerId);
    return createCheckoutUrl(userId, customerId, interval);
  }, TRANSACTION_OPTIONS);
}

/** The address of Stripe's page for cards, invoices and canceling. */
export async function openBillingPortal(userId: string): Promise<string> {
  const customerId = await getCustomerId(userId);
  if (!customerId) throw new ActionError("You don't have a subscription yet.");
  return createPortalUrl(customerId);
}

/**
 * Copies the current user's subscription now, so their page is right even when
 * the webhook hasn't arrived yet. The webhook follows, so failing is fine.
 */
export async function syncCurrentUser(): Promise<void> {
  const userId = await getCurrentUserId();
  try {
    const customerId = await getCustomerId(userId);
    if (customerId) await syncSubscription(customerId);
  } catch (error) {
    console.error("Subscription not copied after returning from Stripe", error);
  }
}
