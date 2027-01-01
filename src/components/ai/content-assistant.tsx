"use client";

import { Sparkles, WandSparkles } from "lucide-react";
import { useRef } from "react";

import { AiButton } from "@/components/ai/ai-button";
import { DetailsPanel } from "@/components/ai/details-panel";
import { ImprovementPanel } from "@/components/ai/improvement-panel";
import { UndoNotice } from "@/components/ai/undo-notice";
import type { ItemAssistant } from "@/hooks/use-item-assistant";
import { getTypeFields } from "@/lib/validation/items";

interface ContentAssistantProps {
  typeId: string;
  content: string;
  language: string;
  collections: { id: string; name: string }[];
  assistant: ItemAssistant;
  isDisabled: boolean;
}

/** Suggests details for what was entered, and a better version of it. */
export function ContentAssistant({
  typeId,
  content,
  language,
  collections,
  assistant,
  isDisabled,
}: ContentAssistantProps) {
  const { pendingTask, error, details, improvement, replacedBy } = assistant;
  const containerRef = useRef<HTMLDivElement>(null);
  const hasContent = getTypeFields(typeId).content;
  const isBusy = isDisabled || pendingTask !== null;

  // The button that was pressed disappears, which would lose the keyboard's
  // place in the form.
  function runAndFocus(action: () => void) {
    action();
    containerRef.current?.focus({ preventScroll: true });
  }

  return (
    <div
      ref={containerRef}
      tabIndex={-1}
      className="flex min-w-0 flex-col gap-3 outline-none"
    >
      <div className="flex flex-wrap gap-2">
        <AiButton
          icon={Sparkles}
          label="Suggest details"
          pendingLabel="Reading…"
          isPending={pendingTask === "details"}
          isDisabled={isBusy || (hasContent && !content.trim())}
          onClick={() => void assistant.suggestDetails()}
        />
        {hasContent ? (
          <AiButton
            icon={WandSparkles}
            label="Improve content"
            pendingLabel="Improving…"
            isPending={pendingTask === "improve"}
            isDisabled={isBusy || !content.trim()}
            onClick={() => void assistant.improve()}
          />
        ) : null}
      </div>
      {/* Always there, or screen readers miss the first message. Empty, it takes
          back the gap around it. */}
      <div role="status" className="empty:-mt-3">
        {error && error.task !== "draft" ? (
          <p className="text-sm text-destructive">{error.text}</p>
        ) : null}
        {replacedBy === "details" || replacedBy === "improve" ? (
          <UndoNotice
            text={
              replacedBy === "improve" ? "Content replaced." : "Details filled in."
            }
            onUndo={() => runAndFocus(assistant.undo)}
          />
        ) : null}
        {details ? (
          <p className="sr-only">Suggestions are ready below.</p>
        ) : null}
        {improvement ? (
          <p className="sr-only">An improved version is ready below.</p>
        ) : null}
      </div>
      {details ? (
        <DetailsPanel
          details={details}
          collections={collections}
          isBusy={isBusy}
          onAccept={(accepted) =>
            runAndFocus(() => assistant.accept(accepted))
          }
          onShowTip={() => void assistant.improve(details.tip)}
          onDismiss={() => runAndFocus(assistant.dismissDetails)}
        />
      ) : null}
      {improvement && hasContent ? (
        <ImprovementPanel
          improvement={improvement}
          currentContent={content}
          typeId={typeId}
          language={language}
          onAccept={() => runAndFocus(assistant.acceptImprovement)}
          onDismiss={() => runAndFocus(assistant.dismissImprovement)}
        />
      ) : null}
      <p className="text-xs text-muted-foreground">
        AI can be wrong. What you ask about is sent to an outside AI service,
        with the names of your tags and collections.
      </p>
    </div>
  );
}
