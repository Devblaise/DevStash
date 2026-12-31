import type { Metadata } from "next";

import { Brand } from "@/components/dashboard/brand";
import { FeatureGrid } from "@/components/home/feature-grid";
import { FreePlan } from "@/components/home/free-plan";
import { Hero } from "@/components/home/hero";
import { SiteHeader } from "@/components/home/site-header";
import { TypeList } from "@/components/home/type-list";

const TITLE = "DevStash: snippets, commands and prompts in one place";
const DESCRIPTION =
  "Save your code snippets, terminal commands, AI prompts, notes and links in one place, and search all of it at once. Free to start.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  openGraph: { title: TITLE, description: DESCRIPTION, type: "website" },
};

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <Hero />
        <TypeList />
        <FeatureGrid />
        <FreePlan />
      </main>
      <footer className="border-t border-border">
        <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
          <Brand />
        </div>
      </footer>
    </>
  );
}
