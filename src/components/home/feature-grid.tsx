import { Folder, Pin, Star } from "lucide-react";
import type { ReactNode } from "react";

import { CodePreview } from "@/components/code/code-preview";
import { TypeIcon } from "@/components/dashboard/type-icon";
import { EDITOR_SAMPLE, HOME_TYPES } from "@/lib/home-content";
import { cn } from "@/lib/utils";

interface FeatureProps {
  title: string;
  description: string;
  className?: string;
  // A picture of the feature. Decorative, so screen readers skip it.
  children: ReactNode;
}

function Feature({ title, description, className, children }: FeatureProps) {
  return (
    <li
      className={cn(
        "reveal flex min-w-0 flex-col justify-between gap-8 rounded-2xl bg-card p-6 ring-1 ring-foreground/10 transition-shadow hover:ring-foreground/25",
        className,
      )}
    >
      <div>
        <h3 className="text-lg font-medium">{title}</h3>
        <p className="mt-1 max-w-md text-muted-foreground">{description}</p>
      </div>
      <div aria-hidden="true">{children}</div>
    </li>
  );
}

const COLLECTION_ROWS = [
  { type: HOME_TYPES.command, title: "Build and tag the image" },
  { type: HOME_TYPES.snippet, title: "Health check route" },
  { type: HOME_TYPES.note, title: "Rollback steps" },
  { type: HOME_TYPES.link, title: "Status page" },
];

function EditorPicture() {
  return (
    <div className="flex overflow-hidden rounded-lg bg-(--code-background) py-4 pl-4 font-mono text-xs ring-1 ring-foreground/10 sm:text-sm">
      <div className="text-right text-muted-foreground/70">
        {EDITOR_SAMPLE.split("\n").map((_, index) => (
          <div key={index}>{index + 1}</div>
        ))}
      </div>
      <CodePreview
        code={EDITOR_SAMPLE}
        language="ts"
        className="max-h-none min-w-0 flex-1 border-y-0 pl-5 whitespace-pre sm:text-sm"
      />
    </div>
  );
}

function CollectionPicture() {
  return (
    <div className="rounded-lg bg-background p-3 text-sm ring-1 ring-foreground/10">
      <span className="flex items-center gap-2 px-1 pb-2 font-medium">
        <Folder className="size-4 text-emerald-500" />
        Release day
      </span>
      {COLLECTION_ROWS.map(({ type, title }) => (
        <span
          key={title}
          className="flex items-center gap-2 border-t border-border px-1 py-2 text-muted-foreground"
        >
          <TypeIcon
            name={type.icon}
            color={type.color}
            className="size-4 shrink-0"
          />
          <span className="truncate">{title}</span>
        </span>
      ))}
    </div>
  );
}

function KeyPicture({ label }: { label: string }) {
  return (
    <kbd className="flex h-16 min-w-16 items-center justify-center rounded-xl border border-b-4 border-border bg-background px-4 font-sans text-2xl font-medium">
      {label}
    </kbd>
  );
}

export function FeatureGrid() {
  return (
    <section id="features" className="scroll-mt-16 border-t border-border">
      <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
        <h2 className="reveal max-w-2xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          Quick to save, quicker to get back
        </h2>
        <ul className="mt-12 grid gap-4 lg:grid-cols-5">
          <Feature
            title="An editor made for code"
            description="Line numbers, indentation and syntax colours that follow the language you choose."
            className="lg:col-span-3"
          >
            <EditorPicture />
          </Feature>
          <Feature
            title="Collections that mix types"
            description="Keep the command, the snippet and the note about them together."
            className="lg:col-span-2"
          >
            <CollectionPicture />
          </Feature>
          <Feature
            title="Search from the keyboard"
            description="Jump to the search box from any page. On Windows and Linux it's Ctrl K."
            className="lg:col-span-2"
          >
            <div className="flex gap-2">
              <KeyPicture label="⌘" />
              <KeyPicture label="K" />
            </div>
          </Feature>
          <Feature
            title="The ones you use most, close by"
            description="Star or pin what matters. Recently Used remembers what you opened last."
            className="lg:col-span-3"
          >
            <div className="flex flex-col gap-2 text-sm sm:flex-row">
              <span className="flex flex-1 items-center gap-2 rounded-lg bg-background p-3 ring-1 ring-foreground/10">
                <Star className="size-4 fill-amber-400 text-amber-400" />
                Strict code reviewer
              </span>
              <span className="flex flex-1 items-center gap-2 rounded-lg bg-background p-3 ring-1 ring-foreground/10">
                <Pin className="size-4 fill-emerald-500 text-emerald-500" />
                Undo the last commit
              </span>
            </div>
          </Feature>
        </ul>
      </div>
    </section>
  );
}
