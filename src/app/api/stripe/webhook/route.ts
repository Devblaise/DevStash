import type Stripe from "stripe";

import { forgetCustomer, syncSubscription } from "@/lib/db/billing";
import { requireEnv } from "@/lib/env";
import { getStripe } from "@/lib/stripe";

type CustomerRef = string | { id: string } | null;

const getId = (customer: CustomerRef) =>
  typeof customer === "string" ? customer : customer?.id;

// Turn on exactly these events for the endpoint in Stripe. Others are ignored.
async function handleEvent(event: Stripe.Event): Promise<void> {
  switch (event.type) {
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded":
    case "customer.subscription.created":
    case "customer.subscription.updated":
    case "customer.subscription.deleted":
    case "customer.subscription.paused":
    case "customer.subscription.resumed":
    case "invoice.paid":
    case "invoice.payment_failed": {
      const customerId = getId(event.data.object.customer);
      if (customerId) await syncSubscription(customerId);
      return;
    }
    case "customer.deleted":
      return forgetCustomer(event.data.object.id);
  }
}

/** Stripe reports changes to subscriptions here. */
export async function POST(request: Request) {
  const secret = requireEnv("STRIPE_WEBHOOK_SECRET");
  // The signature covers the exact text, so it must not be parsed first.
  const body = await request.text();

  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(
      body,
      request.headers.get("stripe-signature") ?? "",
      secret,
    );
  } catch {
    return Response.json({ error: "Invalid signature" }, { status: 400 });
  }

  try {
    await handleEvent(event);
  } catch (error) {
    console.error(`Stripe event ${event.id} (${event.type}) failed`, error);
    // Any error status makes Stripe send the event again later.
    return Response.json({ error: "Not handled" }, { status: 500 });
  }
  return Response.json({ received: true });
}
