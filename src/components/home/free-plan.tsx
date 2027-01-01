import { GetStartedLink } from "@/components/home/action-links";
import { PlanCard } from "@/components/home/plan-card";
import { FREE_PLAN_LIMITS } from "@/lib/plan";

const INCLUDED = [
  `${FREE_PLAN_LIMITS.items} items and ${FREE_PLAN_LIMITS.collections} collections`,
  "Snippets, commands, prompts, notes, links and images",
  "Search, tags, favorites and pins",
  "Everything you saved stays yours to open, edit and delete, even at the limit",
];

export function FreePlan() {
  return (
    <PlanCard
      name="Free"
      price={
        <div>
          <p className="text-5xl font-semibold tracking-tighter">$0</p>
          <p className="mt-2 text-sm text-muted-foreground">
            No payment details needed
          </p>
        </div>
      }
      features={INCLUDED}
    >
      <GetStartedLink />
    </PlanCard>
  );
}
