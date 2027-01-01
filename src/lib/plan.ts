// What the free plan includes. Pro has no limits.
export const FREE_PLAN_LIMITS = { items: 50, collections: 3 } as const;

// The same for Pro until it can be bought: Neon's free plan has 5 GB in all.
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
  return `The free plan includes up to ${FREE_PLAN_LIMITS[resource]} ${resource}. Delete some you no longer need to make room.`;
}
