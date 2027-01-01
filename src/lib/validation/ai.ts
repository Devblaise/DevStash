import { z } from "zod";

// The types AI can write or recognize, by the name it uses for them.
export const AI_TYPES = {
  snippet: { id: "type_snippet", name: "Snippet" },
  command: { id: "type_command", name: "Command" },
  prompt: { id: "type_prompt", name: "Prompt" },
  note: { id: "type_note", name: "Note" },
} as const;

export const AI_TYPE_NAMES = ["snippet", "command", "prompt", "note"] as const;

const AI_TYPE_IDS = AI_TYPE_NAMES.map((name) => AI_TYPES[name].id);

export const AI_REQUEST_MAX_LENGTH = 500;
// Improved content is written out in full, which takes too long for more.
const IMPROVE_MAX_LENGTH = 12_000;
// Enough to describe an item by. The rest isn't sent.
const DETAILS_MAX_LENGTH = 8_000;

const request = z
  .string()
  .trim()
  .max(
    AI_REQUEST_MAX_LENGTH,
    `Use at most ${AI_REQUEST_MAX_LENGTH} characters.`,
  );

const content = z
  .string()
  .refine((value) => value.trim() !== "", "Add some content first.");

export const draftInputSchema = z.object({
  request: request.min(3, "Describe what you need in a few words."),
  // The type chosen in the form; left out when AI can't write that type.
  typeId: z.enum(AI_TYPE_IDS).optional(),
});

export const detailsInputSchema = z.object({
  typeId: z.enum([...AI_TYPE_IDS, "type_url"]),
  // The address, for a link.
  content: content.transform((value) => value.slice(0, DETAILS_MAX_LENGTH)),
});

export const improveInputSchema = z.object({
  typeId: z.enum(AI_TYPE_IDS),
  content: content.refine(
    (value) => value.length <= IMPROVE_MAX_LENGTH,
    `AI can improve up to ${IMPROVE_MAX_LENGTH.toLocaleString("en")} characters at a time.`,
  ),
  language: z.string().trim().max(30).default(""),
  // What to change, such as the tip from the suggested details.
  goal: request.default(""),
});

export interface ItemDetailsSuggestion {
  // Null for a link, whose type is certain.
  typeId: string | null;
  title: string;
  description: string;
  language: string;
  tags: string[];
  collectionId: string;
  // How the content could be made more useful to keep; empty when it's fine.
  tip: string;
  // Something that looks like a password or key was found, and not sent.
  hasSecrets: boolean;
}

export interface ItemDraft {
  typeId: string;
  title: string;
  description: string;
  content: string;
  language: string;
  tags: string[];
  collectionId: string;
}

export interface ContentImprovement {
  content: string;
  // What changed and why, one short sentence each.
  changes: string[];
}
