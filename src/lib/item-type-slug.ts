/** The part of a type's URL after `/items/`, e.g. "Snippet" -> "snippets". */
export function getTypeSlug(name: string): string {
  return `${name.toLowerCase()}s`;
}
