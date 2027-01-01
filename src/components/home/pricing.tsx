import { ProPrice } from "@/components/billing/pro-price";
import { FreePlan } from "@/components/home/free-plan";
import { PlanCard } from "@/components/home/plan-card";

const PRO_FEATURES = [
  "Unlimited items and collections",
  "Everything in Free",
  "Cancel whenever you like",
];

// Not built yet, so they are never listed as part of what people pay for.
const PLANNED_FEATURES = [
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
            price={<ProPrice />}
            features={PRO_FEATURES}
            className="bg-linear-to-b from-emerald-500/10 to-transparent ring-emerald-500/40"
          >
            <div className="flex flex-col gap-4 text-sm text-muted-foreground">
              <div>
                <p className="font-medium text-foreground">
                  Planned for later, not included yet
                </p>
                <ul className="mt-2 list-disc pl-5">
                  {PLANNED_FEATURES.map((text) => (
                    <li key={text}>{text}</li>
                  ))}
                </ul>
              </div>
              <p>Start on Free, then upgrade from your profile.</p>
            </div>
          </PlanCard>
        </div>
      </div>
    </section>
  );
}
