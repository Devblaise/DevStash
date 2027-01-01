import { FreePlan } from "@/components/home/free-plan";
import { PlanCard } from "@/components/home/plan-card";
import { ProPrice } from "@/components/home/pro-price";
import { Badge } from "@/components/ui/badge";

const PRO_FEATURES = [
  "Unlimited items and collections",
  "AI tags, summaries, code explanations and better prompts",
  "File uploads and your own item types",
  "Export everything as JSON or ZIP",
];

export function Pricing() {
  return (
    <section id="pricing" className="scroll-mt-16 border-t border-border">
      <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
        <h2 className="reveal max-w-2xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          Free to use, with room to start
        </h2>
        <div className="mt-12 grid gap-4 lg:grid-cols-2">
          <FreePlan />
          <PlanCard
            name="Pro"
            label={<Badge variant="secondary">Coming soon</Badge>}
            price={<ProPrice />}
            features={PRO_FEATURES}
            className="bg-linear-to-b from-emerald-500/10 to-transparent ring-emerald-500/40"
          >
            <p className="text-muted-foreground">
              Pro isn&apos;t on sale yet. You can start on Free today.
            </p>
          </PlanCard>
        </div>
      </div>
    </section>
  );
}
