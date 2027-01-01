import "server-only";

import { createHash } from "node:crypto";

import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import type { z } from "zod";

import { requireEnv } from "@/lib/env";
import { ActionError } from "@/lib/run-action";

const OPENAI_MODEL = "gpt-6-luna";
// For testing without an OpenAI key. Each is tried when the one before it is
// busy or gone; the last picks any free model that can do what is asked.
const [FREE_MODEL, ...FREE_FALLBACKS] = [
  "z-ai/glm-5.3:free",
  "prime-intellect/intellect-4:free",
  "openrouter/free",
];
// Shorter than the 60 seconds the API routes may take.
const TIMEOUT_MS = 50_000;

const UNAVAILABLE_ERROR =
  "AI isn't available right now. Please try again in a moment.";
const TOO_LONG_ERROR =
  "The answer got too long. Try again with less text or a smaller request.";
const UNUSABLE_ERROR = "AI gave an answer that can't be used. Please try again.";
const REFUSED_ERROR =
  "AI couldn't help with this one. Try describing it differently.";

/** "locked" shows that Pro has AI; "hidden" is for a site without an API key. */
export type AiAccess = "on" | "locked" | "hidden";

export function isAiEnabled(): boolean {
  return Boolean(process.env.OPENAI_API_KEY || process.env.OPENROUTER_API_KEY);
}

export function getAiAccess(isPro: boolean): AiAccess {
  if (!isAiEnabled()) return "hidden";
  return isPro ? "on" : "locked";
}

interface AiService {
  client: OpenAI;
  // What only this service needs in a request.
  getParams: (userId: string) => Record<string, unknown>;
}

const CLIENT_OPTIONS = {
  timeout: TIMEOUT_MS,
  // A second try could take longer than the route may.
  maxRetries: 0,
};

function createService(): AiService {
  const openAiKey = process.env.OPENAI_API_KEY;
  if (openAiKey) {
    return {
      client: new OpenAI({ ...CLIENT_OPTIONS, apiKey: openAiKey }),
      getParams: (userId) => ({
        model: OPENAI_MODEL,
        // Lets OpenAI tell users apart without knowing who they are.
        safety_identifier: createHash("sha256").update(userId).digest("hex"),
      }),
    };
  }
  return {
    // OpenRouter understands the same requests as OpenAI.
    client: new OpenAI({
      ...CLIENT_OPTIONS,
      apiKey: requireEnv("OPENROUTER_API_KEY"),
      baseURL: "https://openrouter.ai/api/v1",
    }),
    getParams: () => ({
      model: FREE_MODEL,
      models: FREE_FALLBACKS,
      // Skips models that would ignore the shape the answer must have.
      provider: { require_parameters: true },
    }),
  };
}

let service: AiService | undefined;

// Created on first use, so the app builds without a key.
function getService(): AiService {
  service ??= createService();
  return service;
}

/** Free models don't always keep to the shape they were asked for. */
function parseAnswer<Schema extends z.ZodType>(
  schema: Schema,
  text: string,
): z.output<Schema> {
  try {
    return schema.parse(JSON.parse(text));
  } catch {
    throw new ActionError(UNUSABLE_ERROR);
  }
}

interface AskOptions<Schema extends z.ZodType> {
  userId: string;
  schema: Schema;
  instructions: string;
  // Sent as JSON, which keeps the user's text apart from the instructions.
  input: Record<string, unknown>;
  maxOutputTokens: number;
  // Stops the request, and its costs, when the user has gone.
  signal: AbortSignal;
}

/** Asks the model for an answer in the shape of `schema`. */
export async function askModel<Schema extends z.ZodType>({
  userId,
  schema,
  instructions,
  input,
  maxOutputTokens,
  signal,
}: AskOptions<Schema>): Promise<z.output<Schema>> {
  const { client, getParams } = getService();
  const response = await client.responses
    .create(
      {
        instructions,
        input: JSON.stringify(input),
        reasoning: { effort: "low" },
        max_output_tokens: maxOutputTokens,
        text: { format: zodTextFormat(schema, "answer") },
        store: false,
        ...getParams(userId),
      },
      { signal },
    )
    .catch((error: unknown) => {
      if (!signal.aborted) console.error("AI service request failed", error);
      throw new ActionError(UNAVAILABLE_ERROR);
    });

  if (response.status === "failed") {
    console.error("AI service failed to answer", response.error);
    throw new ActionError(UNAVAILABLE_ERROR);
  }
  if (response.incomplete_details?.reason === "max_output_tokens") {
    throw new ActionError(TOO_LONG_ERROR);
  }
  // Empty when the model refused.
  if (!response.output_text) throw new ActionError(REFUSED_ERROR);
  return parseAnswer(schema, response.output_text);
}
