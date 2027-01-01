import { Check, Lightbulb, LoaderCircle, WandSparkles } from "lucide-react";
import type { ReactNode } from "react";

import { CodePreview } from "@/components/code/code-preview";
import { SampleCard } from "@/components/home/sample-card";
import { Badge } from "@/components/ui/badge";
import {
  AI_DETAILS_EXAMPLE,
  AI_DRAFT_EXAMPLE,
  AI_IMPROVE_EXAMPLE,
} from "@/lib/home-content";

function Caption({ children }: { children: string }) {
  return <p className="text-xs text-muted-foreground">{children}</p>;
}

/** Looks like a button in the app, but doesn't do anything here. */
function FakeButton({ children }: { children: ReactNode }) {
  return (
    <span
      aria-hidden="true"
      className="flex h-7 shrink-0 items-center gap-1.5 rounded-lg border border-border bg-input/30 px-2.5 text-xs font-medium"
    >
      {children}
    </span>
  );
}

function Waiting({ text, className }: { text: string; className: string }) {
  return (
    <span
      aria-hidden="true"
      className={`demo-wait flex items-center gap-1.5 text-xs text-muted-foreground ${className}`}
    >
      <LoaderCircle className="size-3.5 animate-spin" />
      {text}
    </span>
  );
}

function Code({ code, language }: { code: string; language: string }) {
  return <CodePreview code={code} language={language} className="max-h-none" />;
}

export function DraftPicture() {
  const { request, description, ...item } = AI_DRAFT_EXAMPLE;
  return (
    <div className="flex flex-col gap-3">
      <Caption>You type</Caption>
      <div className="flex items-center gap-2 rounded-lg border border-border bg-background py-2 pr-2 pl-3">
        <p className="demo-type min-w-0 text-base [--at:0.3s]">{request}</p>
        <span className="ml-auto">
          <FakeButton>
            <WandSparkles className="size-3.5 text-emerald-500" />
            Draft
          </FakeButton>
        </span>
      </div>
      <div className="flex items-center justify-between">
        <Caption>AI writes</Caption>
        <Waiting text="Writing…" className="[--at:1.6s]" />
      </div>
      <div className="demo-show [--at:2.6s]">
        <SampleCard item={item} />
      </div>
      <p className="demo-show text-muted-foreground [--at:3s]">{description}</p>
    </div>
  );
}

export function DetailsPicture() {
  const { content, suggestions, tags, tip } = AI_DETAILS_EXAMPLE;
  return (
    <div className="flex flex-col gap-3">
      <Caption>You paste</Caption>
      <div className="demo-show [--at:0.2s]">
        <Code code={content} language="bash" />
      </div>
      <div className="flex items-center justify-between">
        <Caption>AI suggests, you choose</Caption>
        <Waiting text="Reading…" className="[--at:0.8s]" />
      </div>
      <dl className="demo-show flex flex-col gap-2.5 [--at:1.8s]">
        {suggestions.map(({ label, value }) => (
          <div key={label} className="flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd>{value}</dd>
            </div>
            <FakeButton>Use</FakeButton>
          </div>
        ))}
        <div>
          <dt className="text-xs text-muted-foreground">Tags</dt>
          <dd className="mt-1 flex gap-1.5">
            {tags.map((tag) => (
              <Badge key={tag} variant="secondary" className="font-normal">
                #{tag}
              </Badge>
            ))}
          </dd>
        </div>
      </dl>
      <p className="demo-show flex items-center gap-2 border-t border-border pt-3 [--at:2.4s]">
        <Lightbulb
          aria-hidden="true"
          className="size-4 shrink-0 text-amber-400"
        />
        <span className="flex-1">{tip}</span>
        <FakeButton>Show me</FakeButton>
      </p>
    </div>
  );
}

export function ImprovePicture() {
  const { before, after, changes } = AI_IMPROVE_EXAMPLE;
  return (
    <div className="flex flex-col gap-3">
      <Caption>Yours</Caption>
      <div className="demo-show [--at:0.2s]">
        <Code code={before} language="js" />
      </div>
      <div className="flex items-center justify-between">
        <Caption>Improved</Caption>
        <Waiting text="Improving…" className="[--at:0.8s]" />
      </div>
      <div className="demo-show [--at:1.8s]">
        <Code code={after} language="js" />
      </div>
      <ul className="demo-show flex flex-col gap-1.5 text-muted-foreground [--at:2.3s]">
        {changes.map((change) => (
          <li key={change} className="flex items-center gap-2">
            <Check
              aria-hidden="true"
              className="size-4 shrink-0 text-emerald-500"
            />
            {change}
          </li>
        ))}
      </ul>
      <div className="demo-show flex justify-end gap-2 [--at:2.3s]">
        <FakeButton>Keep mine</FakeButton>
        <FakeButton>Use this version</FakeButton>
      </div>
    </div>
  );
}
