import { useEffect, useRef, useState } from "react";

import { askAi, type AiTask } from "@/lib/ask-ai";
import {
  applySuggestions,
  getFieldSuggestions,
  type FieldSuggestion,
  type ItemFields,
} from "@/lib/item-fields";
import type { ContentImprovement } from "@/lib/validation/ai";

interface ItemFormAccess {
  readFields: () => ItemFields;
  writeFields: (changes: Partial<ItemFields>) => void;
  canChangeType: boolean;
}

interface Details {
  suggestions: FieldSuggestion[];
  tip: string;
  hasSecrets: boolean;
}

/** AI help for the item form. Nothing is saved until the user submits it. */
export function useItemAssistant({
  readFields,
  writeFields,
  canChangeType,
}: ItemFormAccess) {
  const [pendingTask, setPendingTask] = useState<AiTask | null>(null);
  const [error, setError] = useState<{ task: AiTask; text: string } | null>(
    null,
  );
  const [details, setDetails] = useState<Details | null>(null);
  const [improvement, setImprovement] = useState<ContentImprovement | null>(
    null,
  );
  // What the last accepted answer replaced.
  const [replaced, setReplaced] = useState<{
    task: AiTask;
    fields: Partial<ItemFields>;
  } | null>(null);
  const controller = useRef<AbortController | null>(null);

  useEffect(() => () => controller.current?.abort(), []);

  async function run<Task extends AiTask>(
    task: Task,
    input: Record<string, string | undefined>,
  ) {
    controller.current?.abort();
    const current = new AbortController();
    controller.current = current;
    setPendingTask(task);
    setError(null);
    const result = await askAi(task, input, current.signal);
    // Canceled, or replaced by a newer request.
    if (current.signal.aborted) return null;
    setPendingTask(null);
    if (!result.success) setError({ task, text: result.error });
    return result.data;
  }

  function change(task: AiTask, changes: Partial<ItemFields>) {
    const before = readFields();
    const fields = Object.fromEntries(
      Object.keys(changes).map((name) => [
        name,
        before[name as keyof ItemFields],
      ]),
    );
    writeFields(changes);
    setReplaced({ task, fields });
  }

  async function draft(request: string) {
    const { typeId } = readFields();
    const canWriteType = typeId !== "type_image" && typeId !== "type_url";
    const answer = await run("draft", {
      request,
      typeId: canWriteType ? typeId : undefined,
    });
    if (!answer) return;
    const { tags, collectionId, ...fields } = answer;
    setDetails(null);
    setImprovement(null);
    change("draft", {
      ...fields,
      tags: tags.join(", "),
      // Keeps the collection the form was opened in when none fits better.
      ...(collectionId ? { collectionId } : {}),
    });
  }

  async function suggestDetails() {
    const { typeId, content, url } = readFields();
    setDetails(null);
    const answer = await run("details", {
      typeId,
      content: typeId === "type_url" ? url : content,
    });
    if (!answer) return;
    setReplaced(null);
    setDetails({
      // Compared with the form as it is now, not as it was when asking.
      suggestions: getFieldSuggestions(answer, readFields(), canChangeType),
      tip: answer.tip,
      hasSecrets: answer.hasSecrets,
    });
  }

  async function improve(goal = "") {
    const { typeId, content, language } = readFields();
    setImprovement(null);
    const answer = await run("improve", { typeId, content, language, goal });
    if (answer) setImprovement(answer);
  }

  function accept(accepted: FieldSuggestion[]) {
    change("details", applySuggestions(accepted, readFields()));
    setDetails(
      (current) =>
        current && {
          ...current,
          suggestions: current.suggestions.filter(
            (suggestion) => !accepted.includes(suggestion),
          ),
        },
    );
  }

  function acceptImprovement() {
    if (!improvement) return;
    change("improve", { content: improvement.content });
    setImprovement(null);
    // The tip was about the old content.
    setDetails((current) => current && { ...current, tip: "" });
  }

  function undo() {
    if (!replaced) return;
    writeFields(replaced.fields);
    setReplaced(null);
  }

  return {
    pendingTask,
    error,
    details,
    improvement,
    replacedBy: replaced?.task ?? null,
    draft,
    suggestDetails,
    improve,
    accept,
    acceptImprovement,
    dismissDetails: () => setDetails(null),
    dismissImprovement: () => setImprovement(null),
    undo,
  };
}

export type ItemAssistant = ReturnType<typeof useItemAssistant>;
