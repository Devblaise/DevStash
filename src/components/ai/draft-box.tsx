"use client";

import { WandSparkles } from "lucide-react";
import { useState } from "react";

import { AiButton } from "@/components/ai/ai-button";
import { UndoNotice } from "@/components/ai/undo-notice";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { ItemAssistant } from "@/hooks/use-item-assistant";
import { AI_REQUEST_MAX_LENGTH } from "@/lib/validation/ai";

const EXAMPLES: Record<string, string> = {
  type_snippet: "a React hook that debounces a value",
  type_command: "find what is using port 3000",
  type_prompt: "review a pull request for security",
  type_note: "a checklist before a release",
};

interface DraftBoxProps {
  typeId: string;
  assistant: ItemAssistant;
  isDisabled: boolean;
}

/** Describe an item in a few words, and AI fills in the whole form. */
export function DraftBox({ typeId, assistant, isDisabled }: DraftBoxProps) {
  const { pendingTask, error, replacedBy } = assistant;
  const [request, setRequest] = useState("");
  const isPending = pendingTask === "draft";
  const isBlocked = isDisabled || pendingTask !== null || !request.trim();

  function draft() {
    if (!isBlocked) void assistant.draft(request);
  }

  return (
    <div className="flex flex-col gap-2 rounded-lg border border-border bg-muted/40 p-3">
      <Label htmlFor="aiRequest">Describe it, and AI writes it</Label>
      <div className="flex gap-2">
        <Input
          id="aiRequest"
          value={request}
          onChange={(event) => setRequest(event.target.value)}
          onKeyDown={(event) => {
            // Enter would submit the item form around this box. While typing
            // in e.g. Japanese, it only confirms a word.
            if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
            event.preventDefault();
            draft();
          }}
          placeholder={`e.g. ${EXAMPLES[typeId] ?? EXAMPLES.type_snippet}`}
          maxLength={AI_REQUEST_MAX_LENGTH}
          autoComplete="off"
          aria-describedby="aiRequest-message"
        />
        <AiButton
          icon={WandSparkles}
          label="Draft"
          pendingLabel="Writing…"
          isPending={isPending}
          isDisabled={isBlocked}
          onClick={draft}
        />
      </div>
      <div id="aiRequest-message" role="status">
        {error?.task === "draft" ? (
          <p className="text-sm text-destructive">{error.text}</p>
        ) : null}
        {replacedBy === "draft" ? (
          <UndoNotice
            text="Filled in below. Check it before you save it."
            onUndo={assistant.undo}
          />
        ) : null}
      </div>
    </div>
  );
}
