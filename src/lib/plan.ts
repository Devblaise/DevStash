// What the free plan includes. Pro has no limits.
export const FREE_PLAN_LIMITS = { items: 50, collections: 3 } as const;

// Only for display: what is charged comes from the prices in Stripe, which
// STRIPE_PRICE_ID_MONTHLY and STRIPE_PRICE_ID_YEARLY point to. Keep them equal.
export const PRO_PRICES = {
  monthly: { perMonth: "€8", note: "Billed every month" },
  yearly: { perMonth: "€6", note: "€72 billed once a year" },
} as const;

export type BillingInterval = keyof typeof PRO_PRICES;

// The same for Free and Pro: Neon's free plan has 5 GB in all.
export const STORAGE_LIMIT_BYTES = 50 * 1024 * 1024;

export const STORAGE_LIMIT_MESSAGE =
  "This image doesn't fit in your 50 MB of storage. Delete some images you no longer need to make room.";

export type LimitedResource = keyof typeof FREE_PLAN_LIMITS;

export function isPlanLimitReached(
  isPro: boolean,
  resource: LimitedResource,
  count: number,
): boolean {
  return !isPro && count >= FREE_PLAN_LIMITS[resource];
}

export function getPlanLimitMessage(resource: LimitedResource): string {
  return `The free plan includes up to ${FREE_PLAN_LIMITS[resource]} ${resource}. Upgrade to Pro for unlimited ${resource}, or delete some you no longer need.`;
}
