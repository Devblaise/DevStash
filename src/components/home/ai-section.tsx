import { AiDemo, type AiDemoExample } from "@/components/home/ai-demo";
import {
  DetailsPicture,
  DraftPicture,
  ImprovePicture,
} from "@/components/home/ai-pictures";

const EXAMPLES: AiDemoExample[] = [
  {
    name: "Describe it",
    description:
      "Say what you need in a few words. AI writes the script and fills in the rest.",
    picture: <DraftPicture />,
  },
  {
    name: "Paste it",
    description:
      "Drop in a script you found. AI suggests a title, tags and a collection you already have.",
    picture: <DetailsPicture />,
  },
  {
    name: "Improve it",
    description:
      "Get a safer version beside your own, with what changed. You decide which one to keep.",
    picture: <ImprovePicture />,
  },
];

/** How AI helps with saving an item. Only for sites where AI is set up. */
export function AiSection() {
  return (
    <section id="ai" className="scroll-mt-16 border-t border-border">
      <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
        <div className="reveal">
          <h2 className="max-w-2xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Let AI do the filing
          </h2>
          <p className="mt-3 max-w-xl text-lg text-pretty text-muted-foreground">
            It works right in the form where you save an item, and nothing is
            saved until you say so. Included in Pro.
          </p>
        </div>
        <div className="reveal mt-12">
          <AiDemo examples={EXAMPLES} />
          <p className="mt-4 text-sm text-muted-foreground">
            These are examples. AI can be wrong, so check what it writes.
          </p>
        </div>
      </div>
    </section>
  );
}
