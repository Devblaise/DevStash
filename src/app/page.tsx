import type { Metadata } from "next";

import { AiSection } from "@/components/home/ai-section";
import { Closing } from "@/components/home/closing";
import { FeatureGrid } from "@/components/home/feature-grid";
import { Hero } from "@/components/home/hero";
import { Pricing } from "@/components/home/pricing";
import { SearchSection } from "@/components/home/search-section";
import { SiteFooter } from "@/components/home/site-footer";
import { SiteHeader } from "@/components/home/site-header";
import { TypeList } from "@/components/home/type-list";
import { isAiEnabled } from "@/lib/ai";

const TITLE = "DevStash: snippets, commands and prompts in one place";
const DESCRIPTION =
  "Save your code snippets, terminal commands, AI prompts, notes, links and images in one place, and search all of it at once. Free to start.";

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
        <SearchSection />
        <TypeList />
        {isAiEnabled() ? <AiSection /> : null}
        <FeatureGrid />
        <Pricing />
        <Closing />
      </main>
      <SiteFooter />
    </>
  );
}
