import "server-only";

import { z } from "zod";

import { isAiEnabled } from "@/lib/ai";
import { countAiRequest } from "@/lib/ai-limit";
import { getSession } from "@/lib/db/user";
import { ActionError } from "@/lib/run-action";
import type { ActionResult } from "@/types/actions";

const GENERIC_ERROR = "Something went wrong. Please try again.";

function fail(error: string, status: number): Response {
  const result: ActionResult<never> = { success: false, data: null, error };
  return Response.json(result, { status });
}

/**
 * Makes an API route for a Pro user's AI request. These are routes rather than
 * Server Actions because the browser runs actions one at a time, so saving
 * would have to wait for the answer, and because a route can be canceled.
 */
export function createAiRoute<Schema extends z.ZodType, T>(
  schema: Schema,
  run: (
    input: z.output<Schema>,
    userId: string,
    signal: AbortSignal,
  ) => Promise<T>,
) {
  return async function POST(request: Request): Promise<Response> {
    const session = await getSession();
    if (!session) return fail("Sign in again to use AI.", 401);
    const { id: userId, isPro } = session.user;
    if (!isPro) return fail("AI is part of Pro.", 403);
    if (!isAiEnabled()) return fail("AI isn't set up on this site.", 503);

    const input = schema.safeParse(await request.json().catch(() => null));
    if (!input.success) {
      return fail(input.error.issues[0]?.message ?? GENERIC_ERROR, 400);
    }

    try {
      if (!(await countAiRequest(userId))) {
        return fail("You've used AI a lot today. Try again tomorrow.", 429);
      }
      const data = await run(input.data, userId, request.signal);
      const result: ActionResult<T> = { success: true, data, error: null };
      return Response.json(result);
    } catch (error) {
      if (error instanceof ActionError) return fail(error.message, 502);
      console.error("AI request failed", error);
      return fail(GENERIC_ERROR, 500);
    }
  };
}
