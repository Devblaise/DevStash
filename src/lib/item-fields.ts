import { isCodeType } from "@/lib/code-language";
import type { ItemDetailsSuggestion } from "@/lib/validation/ai";
import { normalizeTags, TAGS_MAX_COUNT } from "@/lib/validation/items";

/** What is in the item form, as text. Tags are separated by commas. */
export interface ItemFields {
  typeId: string;
  title: string;
  description: string;
  content: string;
  language: string;
  url: string;
  tags: string;
  collectionId: string;
}

/** One value the user can accept. Each tag is a suggestion of its own. */
export interface FieldSuggestion {
  field: "typeId" | "title" | "description" | "language" | "collectionId" | "tags";
  value: string;
}

const SINGLE_FIELDS = [
  "typeId",
  "title",
  "description",
  "language",
  "collectionId",
] as const;

/** The suggestions that differ from what is in the form. */
export function getFieldSuggestions(
  details: ItemDetailsSuggestion,
  fields: ItemFields,
  canChangeType: boolean,
): FieldSuggestion[] {
  const typeId = (canChangeType && details.typeId) || fields.typeId;
  const values = {
    ...details,
    typeId,
    language: isCodeType(typeId) ? details.language : "",
  };
  const current = normalizeTags(fields.tags);

  return [
    ...SINGLE_FIELDS.filter(
      (field) => values[field] && values[field] !== fields[field].trim(),
    ).map((field) => ({ field, value: values[field] })),
    ...details.tags
      .filter((tag) => !current.includes(tag))
      .slice(0, Math.max(0, TAGS_MAX_COUNT - current.length))
      .map((value) => ({ field: "tags" as const, value })),
  ];
}

/** The new values of the fields that the accepted suggestions change. */
export function applySuggestions(
  suggestions: FieldSuggestion[],
  fields: ItemFields,
): Partial<ItemFields> {
  const changes: Partial<ItemFields> = {};
  for (const { field, value } of suggestions) {
    changes[field] =
      field === "tags"
        ? normalizeTags(`${changes.tags ?? fields.tags},${value}`).join(", ")
        : value;
  }
  return changes;
}
