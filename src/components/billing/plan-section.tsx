import { ManageBillingButton } from "@/components/billing/manage-billing-button";
import { UpgradeForm } from "@/components/billing/upgrade-form";
import { Card, CardContent } from "@/components/ui/card";
import { getBillingDetails, type BillingDetails } from "@/lib/db/billing";
import { getCurrentUser } from "@/lib/db/user";
import { formatDate } from "@/lib/format";
import { FREE_PLAN_LIMITS } from "@/lib/plan";

const FREE_TEXT = `Up to ${FREE_PLAN_LIMITS.items} items and ${FREE_PLAN_LIMITS.collections} collections. Pro has no limit on either.`;
const PAYMENT_PROBLEM_TEXT =
  "Your last payment didn't go through. Update your payment details to keep Pro.";
const STOPPED_TEXT =
  "Pro has stopped because a payment is missing. Open billing to start it again.";

function getProText(billing: BillingDetails): string {
  const { subscriptionStatus, subscriptionEndsAt, subscriptionRenewsAt } =
    billing;
  if (subscriptionEndsAt) {
    return `Canceled. You keep Pro until ${formatDate(subscriptionEndsAt)}.`;
  }
  if (subscriptionStatus === "past_due") return PAYMENT_PROBLEM_TEXT;
  if (subscriptionRenewsAt) {
    return `Unlimited items and collections. Renews on ${formatDate(subscriptionRenewsAt)}.`;
  }
  return "Unlimited items and collections.";
}

/** The current plan, with a way to upgrade or to manage the subscription. */
export async function PlanSection() {
  const [user, billing] = await Promise.all([
    getCurrentUser(),
    getBillingDetails(),
  ]);
  const hasSubscription = billing.subscriptionStatus !== null;
  const freeText = hasSubscription ? STOPPED_TEXT : FREE_TEXT;

  return (
    <section id="plan" className="flex scroll-mt-6 flex-col gap-3">
      <h2 className="text-sm font-semibold">Plan</h2>
      <Card>
        <CardContent className="flex flex-col gap-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-medium">
                {user.isPro ? "Pro" : "Free"}
              </h3>
              <p className="text-sm text-muted-foreground">
                {user.isPro ? getProText(billing) : freeText}
              </p>
            </div>
            {hasSubscription ? <ManageBillingButton /> : null}
          </div>
          {!user.isPro && !hasSubscription ? <UpgradeForm /> : null}
        </CardContent>
      </Card>
    </section>
  );
}
