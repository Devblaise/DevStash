import { z } from "zod";

export const SEARCH_MAX_LENGTH = 100;

/**
 * The `?q=` value, cleaned up. Missing or given more than once means no search
 * text.
 */
export const searchSchema = z
  .string()
  .catch("")
  .transform((value) =>
    value
      // Postgres rejects null characters.
      .replaceAll("\0", "")
      .trim()
      .slice(0, SEARCH_MAX_LENGTH)
      // The cut can leave half an emoji behind.
      .replace(/[\uD800-\uDBFF]$/, "")
      .trim(),
  );

/** The different words of a cleaned-up search. */
export function getSearchWords(search: string): string[] {
  return [...new Set(search.toLowerCase().split(/\s+/).filter(Boolean))];
}
