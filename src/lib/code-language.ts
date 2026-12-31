import { getTypeFields } from "@/lib/validation/items";

const COMMAND_TYPE_ID = "type_command";

/** Whether the content of this item type is code: snippets and commands. */
export function isCodeType(typeId: string): boolean {
  return getTypeFields(typeId).language;
}

/** The language to highlight; commands without one are shell commands. */
export function getCodeLanguage(
  typeId: string,
  language: string | null,
): string {
  const name = language?.trim().toLowerCase();
  if (name) return name;
  return typeId === COMMAND_TYPE_ID ? "bash" : "";
}
