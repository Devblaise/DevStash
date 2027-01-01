"use client";

import { useState } from "react";

import { PRO_PRICES } from "@/lib/home-content";

type Billing = keyof typeof PRO_PRICES;

const OPTIONS: { value: Billing; label: string }[] = [
  { value: "monthly", label: "Monthly" },
  { value: "yearly", label: "Yearly" },
];

/** The price of Pro, with a switch between paying by month and by year. */
export function ProPrice() {
  const [billing, setBilling] = useState<Billing>("yearly");
  const { perMonth, note } = PRO_PRICES[billing];

  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div aria-live="polite">
        <p className="text-5xl font-semibold tracking-tighter tabular-nums">
          ${perMonth}
          <span className="ml-1 text-base font-normal tracking-normal text-muted-foreground">
            a month
          </span>
        </p>
        <p className="mt-2 text-sm text-muted-foreground">{note}</p>
      </div>
      <fieldset className="flex rounded-lg bg-background p-1 text-sm ring-1 ring-foreground/10">
        <legend className="sr-only">Billing period</legend>
        {OPTIONS.map(({ value, label }) => (
          <label
            key={value}
            className="flex h-9 cursor-pointer items-center rounded-md px-3 text-muted-foreground transition-colors has-checked:bg-secondary has-checked:text-foreground has-focus-visible:ring-2 has-focus-visible:ring-ring"
          >
            <input
              type="radio"
              name="billing"
              value={value}
              checked={billing === value}
              onChange={() => setBilling(value)}
              className="sr-only"
            />
            {label}
          </label>
        ))}
      </fieldset>
    </div>
  );
}
