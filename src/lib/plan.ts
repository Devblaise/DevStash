// What the free plan includes. Pro has no limits.
export const FREE_PLAN_LIMITS = { items: 50, collections: 3 } as const;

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
