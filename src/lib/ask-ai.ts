import { GENERIC_AUTH_ERROR } from "@/lib/auth-errors";
import type {
  ContentImprovement,
  ItemDetailsSuggestion,
  ItemDraft,
} from "@/lib/validation/ai";
import type { ActionResult } from "@/types/actions";

interface AiAnswers {
  draft: ItemDraft;
  details: ItemDetailsSuggestion;
  improve: ContentImprovement;
}

export type AiTask = keyof AiAnswers;

/** Calls one of the routes in src/app/api/ai from the browser. */
export async function askAi<Task extends AiTask>(
  task: Task,
  input: Record<string, string | undefined>,
  signal: AbortSignal,
): Promise<ActionResult<AiAnswers[Task]>> {
  try {
    const response = await fetch(`/api/ai/${task}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
      signal,
    });
    return (await response.json()) as ActionResult<AiAnswers[Task]>;
  } catch {
    return { success: false, data: null, error: GENERIC_AUTH_ERROR };
  }
}
